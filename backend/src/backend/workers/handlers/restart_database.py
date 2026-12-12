from backend.core.database import SessionLocal
from backend.models.database_instances import Database_instance as DBDatabase
from backend.models.database_instances import Database_Status
from backend.provisioner.containers import restart_postgres_container
from backend.validation.queue_job_validation import RestartJobQuery
from fastapi.logger import logger
from sqlalchemy import select


async def handle_restart_database(job: RestartJobQuery):
    data = RestartJobQuery.model_validate(job)
    database_id = data.database_id

    async with SessionLocal() as db:
        database = await db.scalar(
            select(DBDatabase).where(DBDatabase.id == database_id)
        )

        if database is None:
            logger.error("The given database instance was not found")
            raise LookupError(f"Database instance {database_id} was not found")

        container = restart_postgres_container(database_id)
        database.container_id = container.id
        database.status = Database_Status.ACTIVE
        await db.commit()
        await db.refresh(database)

        return {
            "database_id": database_id,
            "status": "READY",
            "container": container.id,
        }
