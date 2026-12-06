import enum
from typing import TYPE_CHECKING

from sqlalchemy import Enum as SAEnum
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.models.base import Base, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from backend.models.projects import Projects

class Status(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    LOCKED = "LOCKED"
    UNVERIFIED = "UNVERIFIED"
    DELETED = "DELETED"

class User(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "users"
    email: Mapped[str] = mapped_column(
        String,
        unique=True,
        index=True
    )
    password_hash: Mapped[str] = mapped_column(
        String,
    ),
    reset_password_token: Mapped[str | None] = mapped_column(String, unique=True, nullable=True),
    user_status: Mapped[Status] = mapped_column(SAEnum(Status), default=Status.UNVERIFIED)
    projects: Mapped[list["Projects"]] = relationship(
        back_populates="user"
    )
