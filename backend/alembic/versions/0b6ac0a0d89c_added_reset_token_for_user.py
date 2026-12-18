"""Added reset token for user

Revision ID: 0b6ac0a0d89c
Revises: d44bb8b5e5e3
Create Date: 2026-12-06 21:50:34.885744

"""
from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = '0b6ac0a0d89c'
down_revision: str | Sequence[str] | None = 'd44bb8b5e5e3'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column(
        "users",
        sa.Column("reset_password_token", sa.String(), nullable=True),
    )
    op.create_unique_constraint(
        "uq_users_reset_password_token", "users", ["reset_password_token"]
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_constraint(
        "uq_users_reset_password_token", "users", type_="unique"
    )
    op.drop_column("users", "reset_password_token")
