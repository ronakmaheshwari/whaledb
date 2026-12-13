from backend.provisioner.docker import docker, docker_client

def get_volume_name(database_id: str):
    return f"whaledb-{database_id}"

def create_volume(database_id: str):
    volume_name = get_volume_name(database_id)
    try:
        return docker_client.volumes.get(volume_name)
    except docker.errors.NotFound:
        return docker_client.volumes.create(
            name=volume_name,
            labels={
                "managed_by": "whaledb",
                "database_id": database_id,
            },
        )
    except docker.errors.APIError as e:
        print(f"Docker API error while managing volume {volume_name}: {e}")
        raise

def delete_volume(database_id: str):
    volume_name = f"whaledb-{database_id}"
    try:
        vol = docker_client.volumes.get(volume_name)
        vol.remove()
        return True

    except docker.errors.NotFound:
        return False

    except docker.errors.APIError as e:
        print(f"Docker API error while deleting volume {volume_name}: {e}")
        raise