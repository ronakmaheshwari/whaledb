"""Changed container_id and volume to null

Revision ID: c70222acba1e
Revises: d530afb11a9f
Create Date: 2026-12-13 10:57:02.527714

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = 'c70222acba1e'
down_revision: str | Sequence[str] | None = 'd530afb11a9f'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.alter_column(
        "database_instance", "container_id", existing_type=sa.String(), nullable=True
    )
    op.alter_column(
        "database_instance", "volume_name", existing_type=sa.Text(), nullable=True
    )
    op.alter_column(
        "database_instance",
        "internal_hostname",
        existing_type=sa.String(),
        nullable=True,
    )
    op.execute("ALTER TYPE database_status ADD VALUE IF NOT EXISTS 'PROVISIONING'")


def downgrade() -> None:
    """Downgrade schema."""
    op.alter_column(
        "database_instance",
        "internal_hostname",
        existing_type=sa.String(),
        nullable=False,
    )
    op.alter_column(
        "database_instance", "volume_name", existing_type=sa.Text(), nullable=False
    )
    op.alter_column(
        "database_instance", "container_id", existing_type=sa.String(), nullable=False
    )
