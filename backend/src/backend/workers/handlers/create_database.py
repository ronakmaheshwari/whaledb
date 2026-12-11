from backend.validation.queue_job_validation import JobQuery

async def handle_create_database(job: JobQuery):
    data = JobQuery.model_validate(job.data)
    database_id = data.database_id
    postgres_version = data.postgres_version

    