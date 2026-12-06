from typing import TYPE_CHECKING

from sqlalchemy import ForeignKey, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.models.base import Base, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from backend.models.database_instances import Database_instance
    from backend.models.user import User

class Projects(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "projects"
    name: Mapped[str] = mapped_column(Text)
    is_deleted: Mapped[bool] = mapped_column(default=False)
    user_id: Mapped[str | None] = mapped_column (
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=True
    )
    user: Mapped["User | None"] = relationship(back_populates="projects")
    databases: Mapped[list["Database_instance"]] = relationship(
        back_populates="project"
    )
