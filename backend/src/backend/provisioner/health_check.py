import time

from fastapi.logger import logger


def wait_for_container_health(container, timeout: int = 90):
    deadline = time.monotonic() + timeout

    while time.monotonic() < deadline:
        container.reload()

        state = container.attrs.get("State", {})
        container_status = state.get("Status")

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
            logger.error(f"{container.name} is unhealthy.")
            raise RuntimeError(
                f"Container {container.name} failed its health check"
            )

        if container_status in ("exited", "dead"):
            raise RuntimeError(
                f"{container.name} stopped unexpectedly. "
                f"Exit code: {state.get('ExitCode')}"
            )

        logger.info(
            f"{container.name} health: {health_status}"
        )

        time.sleep(2)

    raise TimeoutError(
        f"{container.name} did not become healthy within {timeout}s"
    )