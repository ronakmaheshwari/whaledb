import socket
import time

import psycopg
from docker.models.containers import Container
from fastapi.logger import logger

from backend.provisioner.docker import docker, docker_client
from backend.provisioner.postgres import find_image, repository_name

SECOND = 1_000_000_000

def get_free_port(start: int = 5432, exclude: set[int] | None = None) -> int:
    used = exclude or set()
    port = start
    while port < 65535:
        if port in used:
            port += 1
            continue
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
            try:
                sock.bind(("0.0.0.0", port))
                return port
            except OSError:
                port += 1
    raise RuntimeError("No free host port available")

def _container_name(database_id: str) -> str:
    return f"whaledb-{database_id}"

def container_health_checks(container: Container, timeout: int = 90):
    deadline = time.monotonic() + timeout

    while time.monotonic() < deadline:
        container.reload()
        state = container.attr.get("State", {})
        container_status = state.get("Status")

        if container_status in ("exited", "dead"):
            raise RuntimeError(
                f"{container.name} stopped unexpectedly. "
                f"Exit code: {state.get('ExitCode')}"
            )
        health = state.get("Health")

        if health is None:
            raise RuntimeError(
                f"{container.name} has no Docker HEALTHCHECK configured"
            )
        
        health_status = health.get("Status")

        if health_status == "healthy":
            logger.info(f"{container.name} is healthy.")
            return True

        if health_status == "unhealthy":
            raise RuntimeError(
                f"Container {container.name} failed its health check"
            )

        logger.info(f"{container.name} health: {health_status}")
        time.sleep(2)

    raise TimeoutError(
        f"{container.name} did not become healthy within {timeout}s"
    )

def check_postgres_login(
    host_port: int,
    username: str,
    password: str,
    database_name: str,
    host: str = "127.0.0.1",
) -> bool:
    with psycopg.connect(
        host=host,
        port=host_port,
        user=username,
        password=password,
        dbname=database_name,
        connect_timeout=5,
    ) as conn:
        return conn.execute("SELECT 1").fetchone() == (1,)
        
def create_postgres_container(
    database_id: str,
    postgres_version: str,
    volume_name: str,
    username: str,
    password: str,
    database_name: str,
    host_port: int,
):
    container_name = f"whaledb-{database_id}"

    try:
        container = docker_client.containers.get(container_name)
        container.reload()

        if container.status == "running":
            logger.info(f"{container_name} is already running.")
            return container

        elif container.status in ("exited", "created"):
            logger.info(f"Starting {container_name}...")
            container.start()
            return container

        elif container.status == "paused":
            logger.info(f"Unpausing {container_name}...")
            container.unpause()
            return container

    except docker.errors.NotFound:
        logger.info(f"{container_name} not found. Creating...")

        try:
            find_image(postgres_version)
            container = docker_client.containers.create(
                image=f"{repository_name}:{postgres_version}",
                name=container_name,
                environment={
                    "POSTGRES_USER": username,
                    "POSTGRES_PASSWORD": password,
                    "POSTGRES_DB": database_name,
                },
                volumes={
                    volume_name: {
                        "bind": "/var/lib/postgresql/data",
                        "mode": "rw",
                    }
                },
                ports={
                    "5432/tcp": host_port,
                },
                labels={
                    "managed_by": "whaledb",
                    "database_id": database_id,
                },
                healthcheck={
                    "test": [
                        "CMD-SHELL",
                        'pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
                    ],
                    "interval": 2 * SECOND,
                    "timeout": 5 * SECOND,
                    "retries": 10,
                    "start_period": 30 * SECOND,
                },
            )

            container.start()
            postgres_login = check_postgres_login(host_port, username, password, database_name)
            if postgres_login != True:
                logger.error("The postgres db had some config problems")
                raise RuntimeError("The postgres db had some config problems")
            
            return container

        except docker.errors.APIError as e:
            logger.error(f"Docker API error while creating {container_name}: {e}")
            raise

    except docker.errors.APIError as e:
        logger.error(f"Docker API error while provisioning {container_name}: {e}")
        raise


def stop_postgres_container(database_id: str):
    container_name = f"whaledb-{database_id}"

    try:
        container = docker_client.containers.get(container_name)
        container.stop()
        logger.info(f"{container_name} stopped successfully.")

    except docker.errors.NotFound:
        logger.warning(f"{container_name} not found. Nothing to stop.")
        return

    except docker.errors.APIError as e:
        logger.error(f"Docker API error while stopping {container_name}: {e}")
        raise


def restart_postgres_container(database_id: str):
    container_name = f"whaledb-{database_id}"

    try:
        container = docker_client.containers.get(container_name)
        container.restart()

        logger.info(f"{container_name} restarted successfully")
        return container

    except docker.errors.NotFound:
        logger.warning(f"{container_name} not found. Cannot restart.")
        return None

    except docker.errors.APIError as e:
        logger.error(f"Docker API error while restarting {container_name}: {e}")
        raise

def delete_postgres_container(database_id: str):
    container_name = f"whaledb-{database_id}"
    try:
        container = docker_client.containers.get(container_name)
        container.remove(force=True)
        logger.info(f"{container_name} killed successfully")
        return True
    except docker.errors.NotFound:
        logger.warning(f"{container_name} not found. Cannot restart.")
        return False

    except docker.errors.APIError as e:
        logger.error(f"Docker API error while restarting {container_name}: {e}")
        raise