from backend.provisioner.docker import docker, docker_client

repository_name = "ronakmaheshwari077/whaledb-postgres"

def find_image(version: str):
    image_tag = f"{repository_name}:{version}"
    try:
        image = docker_client.images.get(image_tag)
        print(f"Found local image: {image_tag}")
        return image
    except docker.errors.ImageNotFound:
        print(f"Image not found locally. Pulling {image_tag}...")
        image = docker_client.images.pull(
            repository=repository_name,
            tag=version,
        )
        return image
    except docker.errors.APIError as e:
        print(f"Docker API error: {e}")
        raise