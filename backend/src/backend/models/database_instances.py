import enum
from typing import TYPE_CHECKING

from sqlalchemy import Enum as SAEnum
from sqlalchemy import ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from backend.models.base import Base, TimestampMixin, UUIDMixin

if TYPE_CHECKING:
    from backend.models.projects import Projects

class Database_Status(str, enum.Enum):
    ACTIVE = "ACTIVE"
    INACTIVE = "INACTIVE"
    DELETED = "DELETED"
    PROVISIONING = "PROVISIONING"

class Database_instance(Base, UUIDMixin, TimestampMixin):
    __tablename__ = "database_instance"
    project_id: Mapped[str] = mapped_column (
        ForeignKey(
            "projects.id",
            ondelete="CASCADE"
        ),
        nullable=False
    )
    project: Mapped["Projects"] = relationship(back_populates="databases")
    name: Mapped[str] = mapped_column(Text)
    postgres_version: Mapped[str] = mapped_column(String)
    container_id: Mapped["str | None"] = mapped_column(String, nullable=True)
    volume_name: Mapped["str | None"] = mapped_column(Text, nullable=True)
    internal_hostname: Mapped["str | None"] = mapped_column(String, nullable=True)
    host_port: Mapped[int] = mapped_column(Integer)
    secret_ref: Mapped[str] = mapped_column(String)
    status: Mapped[Database_Status] = mapped_column(
        SAEnum(Database_Status),
        default=Database_Status.PROVISIONING
    )
