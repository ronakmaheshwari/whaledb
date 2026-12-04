from fastapi import APIRouter
from backend.controllers.user_controller import register_user, login_user
user_router = APIRouter()

user_router.post("/signup", register_user)
user_router.post("/login", login_user)