from pydantic import BaseModel, Field


class Create_database(BaseModel):
    name: str = Field(min_length=3, max_length=30)
    postgres_version: str = Field(default="17", min_length=1, max_length=30)