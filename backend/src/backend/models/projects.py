from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy import String, ForeignKey, Text
from backend.models.base import UUIDMixin, TimestampMixin, Base
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from backend.models.user import User

class Projects(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "projects"
    name: Mapped[String] = mapped_column(Text),
    is_deleted: Mapped[bool] = mapped_column(default=False),
    user_id: Mapped[str | None] = mapped_column (
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=True
    ),
    user: Mapped["User | None"] = relationship(back_populates="projects")