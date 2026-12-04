from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from backend.core.database import get_db, SessionLocal
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Annotated
from fastapi.responses import JSONResponse
from sqlalchemy import text
from backend.routes.router import router
import uvicorn

app = FastAPI()
db_session = Annotated[AsyncSession, Depends(get_db)]

def main():
    uvicorn.run(
        "backend.server:app",
        host="127.0.0.1",
        port=8000,
        reload=True,
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET","POST","PATCH","DELETE","OPTIONS","PUT"],
    allow_headers=["*"]
)

app.include_router(
    router=router,
    prefix="/api/v1"
)

@app.get("/")
def get_hello():
    return {
        "success": True,
        "message": "The server is running"
    }

@app.get("/health")
async def get_health(db: db_session):
    try:
        await db.execute(text("SELECT 1"))
    except Exception as e:
        return JSONResponse(
            content= {
                "success": False,
                "status": "error",
                "message": "Database unavailable",
                "error": str(e)
            },
            status_code=500
        )
    return {
        "success": True,
        "status": "ok",
        "message": "The server is healthy"
    }