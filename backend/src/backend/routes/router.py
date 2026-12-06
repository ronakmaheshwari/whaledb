from typing import TypedDict

from fastapi import APIRouter

from backend.routes import user_router


class RouterConfig(TypedDict):
    path: str
    router: APIRouter
    tags: list[str]

router = APIRouter()

all_router: list[RouterConfig] = [
    {
        "path":"/user",
        "router": user_router,
        "tags": ["user"]
    },
]

for x in all_router:
    router.include_router(
        x["router"],
        x["path"],
        x["tags"]
    )