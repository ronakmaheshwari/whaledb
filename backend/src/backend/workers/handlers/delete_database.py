from backend.core.database import SessionLocal
from backend.models.database_instances import (
    Database_instance as DBDatabase,
)
from backend.models.database_instances import (
    Database_Status,
)
from backend.provisioner.containers import delete_postgres_container
from backend.provisioner.volume import delete_volume
from backend.validation.queue_job_validation import RestartJobQuery
from fastapi.logger import logger
from sqlalchemy import select


async def handle_delete_database(job: RestartJobQuery):
    data = RestartJobQuery.model_validate(job)
    database_id = data.database_id

    async with SessionLocal() as db:
        database = await db.scalar(
            select(DBDatabase).where(
                DBDatabase.id == database_id
            )
        )

        if database is None:
            logger.error(
                f"Database instance {database_id} was not found"
            )
            raise LookupError(
                f"Database instance {database_id} was not found"
            )

        if database.status == Database_Status.DELETED:
            logger.info(f"Database {database_id} already deleted")
            return

        try:
            delete_postgres_container(database_id)
            delete_volume(database_id)
            database.container_id = None
            database.status = Database_Status.DELETED

            await db.commit()

            logger.info(
                f"Database {database_id} successfully deleted"
            )

        except Exception:
            await db.rollback()
            logger.exception(
                f"Failed to delete database {database_id}"
            )
            raise