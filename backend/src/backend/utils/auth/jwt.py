from datetime import UTC, datetime, timedelta

import jwt

from backend.core.config import settings


def create_jwt_token(user_id: str):
    expires = datetime.now(UTC) + timedelta(
        minutes=settings.jwt_expire_minutes
    )

    payload = {
        "sub":  str(user_id),
        "exp": expires
    }

    return jwt.encode(
        payload,
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm
    )
