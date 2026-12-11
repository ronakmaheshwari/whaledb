from pydantic import BaseModel, Field


class JobQuery(BaseModel):
    database_id: str = Field(min_length=3, max_length=30),
    project_id: str = Field(min_length=3, max_length=30),
    postgres_version: str = Field(min_length=3, max_length=30),

class RestartJobQuery(BaseModel):
    database_id: str = Field(min_length=3, max_length=30)