from fastapi import APIRouter

project_router = APIRouter

project_router.get("/")
project_router.get("/{project_id}")
project_router.post("/add")