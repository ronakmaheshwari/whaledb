from logging.config import fileConfig

from sqlalchemy import create_engine, text
from sqlalchemy.engine import make_url
from sqlalchemy import pool

from alembic import context
from backend.core.config import settings
from backend.models.base import Base
from backend.models.user import User
from backend.models.projects import Projects
from backend.models.database_instances import Database_instance

# this is the Alembic Config object, which provides
# access to the values within the .ini file in use.
config = context.config

# Interpret the config file for Python logging.
# This line sets up loggers basically.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Importing the model classes registers their tables with Base.metadata.
target_metadata = Base.metadata

def ensure_database_exists() -> None:
    """Create the configured PostgreSQL database if it does not exist."""
    url = make_url(migration_database_url())
    database = url.database
    if not database or not url.drivername.startswith("postgresql"):
        return
    admin_engine = create_engine(url.set(database="postgres"), poolclass=pool.NullPool)
    try:
        with admin_engine.connect().execution_options(
            isolation_level="AUTOCOMMIT"
        ) as connection:
            exists = connection.execute(
                text("SELECT 1 FROM pg_database WHERE datname = :dbname"),
                {"dbname": database},
            )
            if exists.scalar() is None:
                quoted_database = connection.dialect.identifier_preparer.quote(database)
                connection.exec_driver_sql(f"CREATE DATABASE {quoted_database}")
    finally:
        admin_engine.dispose()

def migration_database_url() -> str:
    """Use the application .env URL with a synchronous driver for Alembic."""
    url = make_url(settings.database_url)
    if url.drivername in {"postgresql", "postgresql+asyncpg"}:
        url = url.set(drivername="postgresql+psycopg")
    return url.render_as_string(hide_password=False)

# other values from the config, defined by the needs of env.py,
# can be acquired:
# my_important_option = config.get_main_option("my_important_option")
# ... etc.


def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode.

    This configures the context with just a URL
    and not an Engine, though an Engine is acceptable
    here as well.  By skipping the Engine creation
    we don't even need a DBAPI to be available.

    Calls to context.execute() here emit the given string to the
    script output.

    """
    url = migration_database_url()
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode.

    In this scenario we need to create an Engine
    and associate a connection with the context.

    """
    connectable = create_engine(
        migration_database_url(),
        poolclass=pool.NullPool,
    )

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    ensure_database_exists()
    run_migrations_online()
