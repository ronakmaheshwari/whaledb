from enum import StrEnum

from bullmq import Queue

from backend.core.redis import r

DATABASE_QUEUE = "database_provisioning"

class DatabaseAction(StrEnum):
  CREATE = "create-database"
  RESTART = "restart-database"
  STOP = "stop-database"
  DELETE = "delete-database"

database_queue = Queue(
    DATABASE_QUEUE,
    {
        "connection": r,
        "defaultJobOptions": {
            "attempts": 3,
            "backoff": {
                "type": "exponential",
                "delay": 3000,
            },
            "removeOnComplete": {"count": 1000},
            "removeOnFail": {"count": 5000},
        },
    },
)


async def enqueue_database_creation(
    database_id: str,
    project_id: str,
    postgres_version: str,
    action_type: DatabaseAction
):
    try:
        job = await database_queue.add(
            action_type,
            {
                "database_id": database_id,
                "project_id": project_id,
                "postgres_version": postgres_version,
            },
            {
                "jobId":f"create-{database_id}",
            },
        )
        return job
    except Exception as e:
        print(f"Error took place on queue: {e}")