from fastapi import APIRouter, Depends
from backend.controllers.user_controller import (
    login_user,
    register_user,
    forget_password,
    get_user,
    new_password,
)

user_router = APIRouter()

user_router.get("/")(get_user)
user_router.post("/signup")(register_user)
user_router.post("/login")(login_user)
user_router.post("/forget-password")(forget_password)
user_router.post("/reset-password")(new_password)