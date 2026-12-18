from typing import Annotated

from backend.core.database import get_db
from backend.models.user import User as DBUser
from backend.utils.auth import hash, jwt
from backend.utils.auth.middleware import get_current_user
from backend.utils.token_generator import token_generator
from backend.validation.user_validation import (
    Create_User,
    ForgetPasswordRequest,
    Login_User,
    ResetPasswordRequest,
)
from fastapi import Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

db_session = Annotated[AsyncSession, Depends(get_db)]


async def register_user(data: Create_User, db: db_session):
    try:
        user = await db.scalar(select(DBUser).where(DBUser.email == data.email))
        if user:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"The given email {data.email} already exists. Please login",
                },
                status_code=status.HTTP_409_CONFLICT,
            )
        hashed_password = hash.hash_password(data.password)
        create_user = DBUser(
            email=data.email, password_hash=hashed_password, user_status="ACTIVE"
        )
        db.add(create_user)
        await db.commit()
        await db.refresh(create_user)

        access_token = jwt.create_jwt_token(create_user.id)
        return JSONResponse(
            content={
                "success": True,
                "message": "The given user was successfully created",
                "data": {
                    "access_token": access_token,
                    "token_type": "bearer",
                },
            },
            status_code=status.HTTP_201_CREATED,
        )
    except Exception as e:
        await db.rollback()
        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": f"{e!s}",
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def login_user(data: Login_User, db: db_session):
    try:
        user = await db.scalar(select(DBUser).where(DBUser.email == data.email))
        if user == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"The given email {data.email} is doesnt exist in our system",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if user.user_status != "ACTIVE":
            return JSONResponse(
                content={"success": False, "message": "The given user is not Active"}
            )
        verified_password = hash.verify_password(user.password_hash, data.password)
        if verified_password == False:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid password was provided",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        access_token = jwt.create_jwt_token(user_id=user.id)
        return JSONResponse(
            content={
                "success": True,
                "message": "The given user was successfully logged-in",
                "data": {
                    "access_token": access_token,
                    "token_type": "bearer",
                },
            },
            status_code=status.HTTP_201_CREATED,
        )
    except Exception as e:
        await db.rollback()
        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": f"{e!s}",
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def get_user(db: db_session, user_id: str = Depends(get_current_user)):
    try:
        user = await db.get(DBUser, user_id)
        if user == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user doesnt exist in our system",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if user.user_status != "ACTIVE":
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user is not active",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        return JSONResponse(
            content={
                "success": True,
                "message": "User data fetched successfully",
                "data": {
                    "id": user.id,
                    "email": user.email,
                    "user_status": user.user_status.value,
                    "created_at": user.created_at.isoformat(),
                    "updated_at": user.updated_at.isoformat(),
                },
            },
            status_code=status.HTTP_200_OK,
        )
    except Exception as e:
        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": f"{e!s}",
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def forget_password(db: db_session, request: ForgetPasswordRequest):
    try:
        user = await db.scalar(select(DBUser).where(DBUser.email == request.email))
        if user == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user doesnt exist in our system",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if user.user_status != "ACTIVE":
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user is not active",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        token = token_generator(6)

        user.reset_password_token = token
        await db.commit()
        await db.refresh(user)

        return JSONResponse(
            content={
                "success": True,
                "message": "Password reset token generated successfully",
            },
            status_code=status.HTTP_200_OK,
        )
    except Exception as e:
        await db.rollback()
        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": f"{e!s}",
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def new_password(db: db_session, request: ResetPasswordRequest):
    try:
        user = await db.scalar(select(DBUser).where(DBUser.reset_password_token == request.token))
        if user == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user doesnt exist in our system",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if user.user_status != "ACTIVE":
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given user is not active",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        hashed_password = hash.hash_password(request.new_password)
        user.password_hash = hashed_password
        user.reset_password_token = None
        await db.commit()
        await db.refresh(user)
        return JSONResponse(
            content={
                "success": True,
                "message": "Password reset took place successfully",
            },
            status_code=status.HTTP_200_OK,
        )
    except Exception as e:
        await db.rollback()
        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": f"{e!s}",
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )