from sqlalchemy.engine.url import make_url
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from backend.core.config import settings

engine = create_async_engine (
    url=settings.database_url,
    pool_pre_ping = True
)

SessionLocal = async_sessionmaker (
    bind= engine,
    expire_on_commit=False,
    autoflush=False
)

async def get_db():
    async with SessionLocal() as session:
        yield session