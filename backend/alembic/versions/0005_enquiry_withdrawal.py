"""Add customer enquiry withdrawal and consent retraction columns.

Revision ID: 0005_enquiry_withdrawal
Revises: 0004_privacy_and_consent
Create Date: 2026-12-10 09:45:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0005_enquiry_withdrawal"
down_revision: Union[str, None] = "0004_privacy_and_consent"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    with op.batch_alter_table("listing_enquiries", schema=None) as batch_op:
        batch_op.add_column(
            sa.Column(
                "consent_withdrawn",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column("consent_withdrawn_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("withdrawal_token_hash", sa.String(length=64), nullable=True)
        )
        batch_op.create_index(
            "ix_listing_enquiries_consent_withdrawn",
            ["consent_withdrawn"],
            unique=False,
        )
        batch_op.create_index(
            "ix_listing_enquiries_withdrawal_token_hash",
            ["withdrawal_token_hash"],
            unique=False,
        )


def downgrade() -> None:
    with op.batch_alter_table("listing_enquiries", schema=None) as batch_op:
        batch_op.drop_index("ix_listing_enquiries_withdrawal_token_hash")
        batch_op.drop_index("ix_listing_enquiries_consent_withdrawn")
        batch_op.drop_column("withdrawal_token_hash")
        batch_op.drop_column("consent_withdrawn_at")
        batch_op.drop_column("consent_withdrawn")
