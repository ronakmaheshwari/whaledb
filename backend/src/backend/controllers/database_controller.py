from typing import Annotated

from fastapi import Depends, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import joinedload

from backend.core.database import get_db
from backend.models.database_instances import Database_instance as DBDatabase
from backend.models.database_instances import Database_Status
from backend.models.projects import Projects as DBProjects
from backend.utils.auth.middleware import get_current_user
from backend.utils.token_generator import token_generator
from backend.validation.database_validation import Create_database
from backend.queue.database_queue import enqueue_database_creation, DatabaseAction
from backend.provisioner.containers import get_free_port

db_session = Annotated[AsyncSession, Depends(get_db)]


class DatabaseOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    name: str


async def getAllDatabase(
    project_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        result = await db.execute(
            select(DBProjects).where(
                DBProjects.id == project_id,
            )
        )

        project = result.scalar_one_or_none()

        if project is None:
            return JSONResponse(
                content={"success": False, "message": "No projects were found"},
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

        result = await db.execute(
            select(DBDatabase).where(DBDatabase.project_id == project_id)
        )

        databases = result.scalars().all()

        if len(databases) <= 0:
            return JSONResponse(
                content={
                    "success": True,
                    "message": "Please create database to get all of it",
                },
                status_code=status.HTTP_200_OK,
            )

        return JSONResponse(
            content={
                "success": True,
                "data": [
                    DatabaseOut.model_validate(d).model_dump(mode="json")
                    for d in databases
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


async def getDatabaseDetails(
    database_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        result = await db.scalar(
            select(DBDatabase)
            .where(DBDatabase.id == database_id)
            .options(joinedload(DBDatabase.project))
        )

        if result == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Database ID was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if result.project.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given database doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        return JSONResponse(
            content={
                "success": True,
                "message": "The given database details were fetched",
                "data": {
                    "id": result.id,
                    "project_id": result.project_id,
                    "name": result.name,
                    "postgres_version": result.postgres_version,
                    "container_id": result.container_id,
                    "volume_name": result.volume_name,
                    "internal_hostname": result.internal_hostname,
                    "host_port": result.host_port,
                    "status": result.status.value,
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


async def createDatabase(
    project_id: str,
    data: Create_database,
    db: db_session,
    user_id: str = Depends(get_current_user),
):
    try:
        result = await db.scalar(select(DBProjects).where(DBProjects.id == project_id))

        if result == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid project id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if result.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given project doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        password = token_generator(10)

        used_ports = set(
            (
                await db.execute(
                    select(DBDatabase.host_port).where(
                        DBDatabase.status != Database_Status.DELETED
                    )
                )
            )
            .scalars()
            .all()
        )

        add_database = DBDatabase(
            name=data.name,
            project_id=project_id,
            postgres_version=data.postgres_version,
            host_port=get_free_port(exclude=used_ports),
            secret_ref=password,
        )

        db.add(add_database)
        await db.commit()
        await db.refresh(add_database)

        await enqueue_database_creation(
            database_id=add_database.id,
            project_id=add_database.project_id,
            postgres_version=add_database.postgres_version,
            action_type=DatabaseAction.CREATE,
        )

        return JSONResponse(
            content={
                "success": True,
                "message": "Database creation started",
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


async def restartDatabase(
    database_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        find_database = await db.scalar(
            select(DBDatabase)
            .where(DBDatabase.id == database_id)
            .options(joinedload(DBDatabase.project))
        )
        if find_database == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Database Id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if find_database.project.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given database doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        if find_database.status in {"DELETED", "PROVISIONING"}:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"Cannot perform action while database is {find_database.status}",
                },
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        await enqueue_database_creation(
            database_id=find_database.id,
            project_id=find_database.project_id,
            postgres_version=find_database.postgres_version,
            action_type=DatabaseAction.RESTART,
        )

        return JSONResponse(
            content={"success": True, "message": "The database will be restarted"},
            status_code=status.HTTP_202_ACCEPTED,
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


async def stopDatabase(
    database_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        find_database = await db.scalar(
            select(DBDatabase)
            .where(DBDatabase.id == database_id)
            .options(joinedload(DBDatabase.project))
        )
        if find_database == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Database Id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if find_database.project.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given database doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        if find_database.status in {"DELETED", "PROVISIONING", "INACTIVE"}:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"Cannot perform action while database is {find_database.status}",
                },
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        await enqueue_database_creation(
            database_id=find_database.id,
            project_id=find_database.project_id,
            postgres_version=find_database.postgres_version,
            action_type=DatabaseAction.STOP,
        )

        return JSONResponse(
            content={"success": True, "message": "The database will be stopped"},
            status_code=status.HTTP_202_ACCEPTED,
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

async def deleteDatabase(
    database_id: str, db: db_session, user_id: str = Depends(get_current_user)
):
    try:
        find_database = await db.scalar(
            select(DBDatabase)
            .where(DBDatabase.id == database_id)
            .options(joinedload(DBDatabase.project))
        )
        if find_database == None:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "Invalid Database Id was provided",
                },
                status_code=status.HTTP_404_NOT_FOUND,
            )

        if find_database.project.user_id != user_id:
            return JSONResponse(
                content={
                    "success": False,
                    "message": "The given database doesnt belong to you",
                },
                status_code=status.HTTP_401_UNAUTHORIZED,
            )

        if find_database.status in {"DELETED", "PROVISIONING"}:
            return JSONResponse(
                content={
                    "success": False,
                    "message": f"Cannot perform action while database is {find_database.status}",
                },
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        await enqueue_database_creation(
            database_id=find_database.id,
            project_id=find_database.project_id,
            postgres_version=find_database.postgres_version,
            action_type=DatabaseAction.DELETE,
        )

        return JSONResponse(
            content={"success": True, "message": "The database will be deleted"},
            status_code=status.HTTP_202_ACCEPTED,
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