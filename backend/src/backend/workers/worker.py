from bullmq import Worker

from backend.core.redis import r
from backend.queue.database_queue import DATABASE_QUEUE
from backend.workers.handlers.create_database import handle_create_database
from backend.workers.handlers.delete_database import handle_delete_database
from backend.workers.handlers.restart_database import handle_restart_database
from backend.workers.handlers.stop_database import handle_stop_database


async def process_job(job, token):
    match job.name:
        case "create-database":
            return await handle_create_database(job)
        case "restart-database":
            return await handle_restart_database(job)
        case "stop-database":
            return await handle_stop_database(job)
        case "delete-database":
            return await handle_delete_database(job)
        case _:
            return ValueError(f"Unknown job: {job.name}")


def create_worker():
    return Worker(
        DATABASE_QUEUE,
        process_job,
        {
            "connection": r,
            "concurrency": 3,
        },
    )
