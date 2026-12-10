from backend.provisioner.docker import docker_client


def find_image(name:str, version: str):
    image = docker_client.images.pull(
        repository="ronakmaheshwari077/whaledb-postgres",
        tag={version},
    )