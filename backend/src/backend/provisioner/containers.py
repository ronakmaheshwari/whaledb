from fastapi.logger import logger

from backend.provisioner.docker import docker, docker_client
from backend.provisioner.postgres import repository_name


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
            )

            container.start()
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
        container.kill()
        logger.info(f"{container_name} killed successfully")
    except docker.errors.NotFound:
        logger.warning(f"{container_name} not found. Cannot restart.")
        return

    except docker.errors.APIError as e:
        logger.error(f"Docker API error while restarting {container_name}: {e}")
        raise