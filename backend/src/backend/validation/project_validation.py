from pydantic import BaseModel, Field


class Add_project(BaseModel):
    name: str = Field(min_length=3,max_length=64)