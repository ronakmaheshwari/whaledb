from fastapi import APIRouter
from backend.controllers.project_controller import (
    add_project,
    delete_project,
    get_all_projects,
    get_project,
)

project_router = APIRouter()

project_router.get("/")(get_all_projects)
project_router.get("/{project_id}")(get_project)
project_router.post("/add")(add_project)
project_router.delete("/{project_id}")(delete_project)