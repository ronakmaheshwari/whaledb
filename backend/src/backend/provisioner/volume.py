from backend.provisioner.docker import docker_client


def create_volume(database_id: str):
    return docker_client.volumes.create(
        name="whaledb-{database_id}",
        labels={
            "managed_by": "minineon",
            "database_id": database_id,
        },
    )