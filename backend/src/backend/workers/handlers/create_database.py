from backend.core.database import SessionLocal
from backend.models.database_instances import Database_instance as DBDatabase
from backend.models.database_instances import Database_Status
from backend.models.projects import Projects
from backend.provisioner.containers import create_postgres_container
from backend.provisioner.volume import create_volume, get_volume_name
from backend.validation.queue_job_validation import JobQuery
from fastapi.logger import logger
from sqlalchemy import select
from sqlalchemy.orm import selectinload


async def handle_create_database(job):
    data = JobQuery.model_validate(job.data)
    database_id = data.database_id
    postgres_version = data.postgres_version

    async with SessionLocal() as db:
        database = await db.scalar(
            select(DBDatabase)
            .options(
                selectinload(DBDatabase.project).selectinload(Projects.user)
            )
            .where(DBDatabase.id == database_id)
        )
        if database is None:
            logger.error("The given database instance was not found")
            raise LookupError(f"Database instance {database_id} was not found")

        if database.project is None or database.project.user is None:
            logger.error("The database instance has no associated user")
            raise ValueError(f"Database instance {database_id} has no associated user")

        email = database.project.user.email
        password = database.secret_ref
        database_name = database.name
        host_port = database.host_port
        volume = create_volume(database_id)

        container = create_postgres_container(
            database_id=database_id,
            postgres_version=postgres_version,
            volume_name=volume.name,
            username=email,
            password=password,
            database_name=database_name,
            host_port=host_port,
        )

        database.container_id = container.id
        database.status = Database_Status.ACTIVE
        database.volume_name = get_volume_name(database_id)
        await db.commit()
        await db.refresh(database)

        return {
            "database_id": database_id,
            "status": "READY",
            "container": container.id,
        }
