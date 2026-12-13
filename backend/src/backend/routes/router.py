from typing import TypedDict

from fastapi import APIRouter

from backend.routes import database_router, project_router, user_router


class RouterConfig(TypedDict):
    path: str
    router: APIRouter
    tags: list[str]


router = APIRouter()

all_router: list[RouterConfig] = [
    {"path": "/user", "router": user_router, "tags": ["user"]},
    {"path": "/project", "router": project_router, "tags": ["project"]},
    {"path": "", "router": database_router, "tags": ["database"]},
]

for x in all_router:
    router.include_router(x["router"], x["path"], x["tags"])
