from fastapi import APIRouter

from backend.controllers.database_controller import (
    createDatabase,
    deleteDatabase,
    getAllDatabase,
    getDatabaseDetails,
    restartDatabase,
    stopDatabase,
)

database_router = APIRouter()

database_router.get("/projects/{project_id}/databases")(getAllDatabase)
database_router.post("/projects/{project_id}/databases")(createDatabase)
database_router.get("/databases/{database_id}")(getDatabaseDetails)
database_router.post("/databases/{database_id}/stop")(stopDatabase)
database_router.post("/databases/{database_id}/restart")(restartDatabase)
database_router.delete("/databases/{database_id}")(deleteDatabase)