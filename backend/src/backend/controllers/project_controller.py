from typing import Annotated

from backend.core.database import get_db
from backend.models.database_instances import Database_instance as DBDatabase_instance
from backend.models.projects import Projects as DBProject
from backend.utils.auth.middleware import get_current_user
from backend.validation.project_validation import Add_project
from fastapi import Depends, status
from fastapi.responses import JSONResponse
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

db_session = Annotated[AsyncSession, Depends(get_db)]


async def get_all_projects(db: db_session, user_id: str = Depends(get_current_user)):
    try:
        result = await db.execute(
            select(DBProject).where(
                DBProject.user_id == user_id, DBProject.is_deleted == False
            )
        )
        projects = result.scalars().all()
        if not projects:
            return JSONResponse(
                content={
                    "success": True,
                    "message": "No projects were found",
                    "data": [],
                },
                status_code=status.HTTP_200_OK,
            )

        return JSONResponse(
            content={
                "success": True,
                "message": "Projects fetched successfully",
                "data": [
                    {
                        "id": str(project.id),
                        "name": project.name,
                        "user_id": str(project.user_id),
                    }
                    for project in projects
                ],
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


async def get_project(
    project_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        result = await db.scalar(
            select(DBProject)
            .where(DBProject.id == project_id)
            .join(DBDatabase_instance)
        )
        if result == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid project id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if result.is_deleted:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given project was not found",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if result.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "You are unauthorized to access this project",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        return JSONResponse(
            content={
                "success": True,
                "message": "The project details were fetched",
                "data": {
                    "id": result.id,
                    "name": result.name,
                    "user_id": result.user_id,
                    "is_deleted": result.is_deleted,
                    "created_at": result.created_at.isoformat(),
                    "updated_at": result.updated_at.isoformat(),
                },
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


async def add_project(
    data: Add_project, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        find_project = await db.scalar(
            select(DBProject).where(
                DBProject.name == data.name,
                DBProject.user_id == user_id,
                DBProject.is_deleted == False,
            )
        )

        if find_project:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given project already exists in the system",
                },
                status_code=status.HTTP_409_CONFLICT,
            )

        add_new_project = DBProject(name=data.name, user_id=user_id)

        db.add(add_new_project)

        await db.commit()
        await db.refresh(add_new_project)

        return JSONResponse(
            content={
                "success": True,
                "message": "Project created successfully",
                "data": {
                    "id": str(add_new_project.id),
                    "name": add_new_project.name,
                    "user_id": str(add_new_project.user_id),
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
                "error": str(e),
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )


async def delete_project(
    project_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        project = await db.scalar(select(DBProject).where(DBProject.id == project_id))
        if project == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Project Id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if project.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given project doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )
        if project.is_deleted:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Project Id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )
        project.is_deleted = True
        await db.commit()
        await db.refresh(project)
        return JSONResponse(
            content={
                "success": True,
                "message":"The given project was successfully deleted"
            },
            status_code=status.HTTP_200_OK
        )
    except Exception as e:
        await db.rollback()

        return JSONResponse(
            content={
                "success": False,
                "message": "Internal Error occured",
                "error": str(e),
            },
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
