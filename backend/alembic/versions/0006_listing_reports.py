"""Add listing_reports table for content moderation and public reporting.

Revision ID: 0006_listing_reports
Revises: 0005_enquiry_withdrawal
Create Date: 2026-12-11 10:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0006_listing_reports"
down_revision: Union[str, None] = "0005_enquiry_withdrawal"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "listing_reports",
        sa.Column("opportunity_id", sa.Uuid(), nullable=False),
        sa.Column("reporter_name", sa.String(length=150), nullable=True),
        sa.Column("reporter_contact", sa.String(length=100), nullable=True),
        sa.Column("reason", sa.String(length=120), nullable=False),
        sa.Column("details", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False),
        sa.Column("admin_notes", sa.Text(), nullable=True),
        sa.Column("reviewed_by_user_id", sa.Uuid(), nullable=True),
        sa.Column("reviewed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.ForeignKeyConstraint(
            ["opportunity_id"],
            ["opportunities.id"],
            name=op.f("fk_listing_reports_opportunity_id_opportunities"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["reviewed_by_user_id"],
            ["users.id"],
            name=op.f("fk_listing_reports_reviewed_by_user_id_users"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_listing_reports")),
    )
    op.create_index(
        op.f("ix_listing_reports_opportunity_id"),
        "listing_reports",
        ["opportunity_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_listing_reports_status"),
        "listing_reports",
        ["status"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_listing_reports_status"), table_name="listing_reports")
    op.drop_index(op.f("ix_listing_reports_opportunity_id"), table_name="listing_reports")
    op.drop_table("listing_reports")
