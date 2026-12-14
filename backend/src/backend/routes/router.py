from typing import TypedDict

from fastapi import APIRouter

from backend.routes.database_router import database_router
from backend.routes.project_router import project_router
from backend.routes.user_router import user_router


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

for config in all_router:
    router.include_router(
        config["router"],
        prefix=config["path"],
        tags=config["tags"],
    )
