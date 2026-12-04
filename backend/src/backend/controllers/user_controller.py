from backend.core.database import get_db
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from fastapi import Depends, status
from backend.utils.auth import middleware
from fastapi.responses import JSONResponse
from backend.utils.auth import hash, jwt
from backend.models.user import User as DBUser
from sqlalchemy import select
from backend.validation.user_validation import Create_User, Login_User

db_session = Annotated[AsyncSession, Depends(get_db)]

async def register_user(data: Create_User, db: db_session):
    try:
        user = await db.scalar(select(user).where(DBUser.email == data.email))
        if user:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"The given email {data.email} already exists. Please login"
                },
                status_code = status.HTTP_409_CONFLICT
            )
        hashed_password = hash.hash_password(data.password)
        create_user = DBUser(email=data.email, password=hashed_password,user_status = "ACTIVE")
        db.add(create_user)
        await db.commit()
        await db.refresh(create_user)

        access_token = jwt.create_jwt_token(create_user.id)
        return JSONResponse(
            content={
                "success": True,
                "message": f"The given user was successfully created",
                "data": {
                    "access_token": access_token,
                    "token_type": "bearer",
                },
            },
            status_code=status.HTTP_201_CREATED,
        )
    except Exception as e:
        return JSONResponse(
            content={
                "success": False,
                "message": f"Internal Error occured",
                "error": f"{str(e)}"
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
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
                content = {
                    "success": False,
                    "message": f"The given user is not Active"
                }
            )
        verified_password = hash.verify_password(user.password_hash, data.password)
        if verified_password == False:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"Invalid password was provided",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        access_token = jwt.create_jwt_token(user_id=user.id)
        return JSONResponse(
            content={
                "success": True,
                "message": f"The given user was successfully logged-in",
                "data": {
                    "access_token": access_token,
                    "token_type": "bearer",
                },
            },
            status_code=status.HTTP_201_CREATED,
        )
    except Exception as e:
        return JSONResponse(
            content={
                "success": False,
                "message": f"Internal Error occured",
                "error": f"{str(e)}"
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR
        )