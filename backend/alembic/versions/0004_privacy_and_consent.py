"""Add consent tracking columns to users and listing_enquiries.

Revision ID: 0004_privacy_and_consent
Revises: 0003_matching_discovery
Create Date: 2026-12-10 01:30:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0004_privacy_and_consent"
down_revision: Union[str, None] = "0003_matching_discovery"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                "consent_accepted",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column("consent_accepted_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("consent_policy_version", sa.String(length=32), nullable=True)
        )

    with op.batch_alter_table("listing_enquiries", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                "consent_accepted",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column("consent_accepted_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("consent_policy_version", sa.String(length=32), nullable=True)
        )


def downgrade() -> None:
    with op.batch_alter_table("listing_enquiries", schema=None) as batch_op:
        batch_op.drop_column("consent_policy_version")
        batch_op.drop_column("consent_accepted_at")
        batch_op.drop_column("consent_accepted")

    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.drop_column("consent_policy_version")
        batch_op.drop_column("consent_accepted_at")
        batch_op.drop_column("consent_accepted")
