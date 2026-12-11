"""Add discovery searches, recommendation impressions, and enquiry duplicate index.

Revision ID: 0003_matching_discovery
Revises: 0002_provider_access_desk
Create Date: 2026-12-09 12:30:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0003_matching_discovery"
down_revision: Union[str, None] = "0002_provider_access_desk"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_index(
        "ix_listing_enquiries_opp_contact",
        "listing_enquiries",
        ["opportunity_id", "seeker_contact"],
        unique=False,
    )

    op.create_table(
        "discovery_searches",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("raw_query", sa.Text(), nullable=True),
        sa.Column("extracted_requirements", sa.JSON(), nullable=False),
        sa.Column("applied_filters", sa.JSON(), nullable=False),
        sa.Column("total_eligible", sa.Integer(), nullable=False),
        sa.Column("returned_count", sa.Integer(), nullable=False),
        sa.Column("algorithm_version", sa.String(length=64), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_discovery_searches")),
    )

    op.create_table(
        "recommendation_impressions",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("search_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("opportunity_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("rank_position", sa.Integer(), nullable=False),
        sa.Column("final_score", sa.Float(), nullable=False),
        sa.Column("component_scores", sa.JSON(), nullable=False),
        sa.Column("explanation_reasons", sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(
            ["opportunity_id"],
            ["opportunities.id"],
            name=op.f("fk_recommendation_impressions_opportunity_id_opportunities"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["provider_id"],
            ["provider_profiles.id"],
            name=op.f("fk_recommendation_impressions_provider_id_provider_profiles"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["search_id"],
            ["discovery_searches.id"],
            name=op.f("fk_recommendation_impressions_search_id_discovery_searches"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_recommendation_impressions")),
    )
    op.create_index(
        op.f("ix_recommendation_impressions_opportunity_id"),
        "recommendation_impressions",
        ["opportunity_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_recommendation_impressions_provider_id"),
        "recommendation_impressions",
        ["provider_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_recommendation_impressions_search_id"),
        "recommendation_impressions",
        ["search_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(
        op.f("ix_recommendation_impressions_search_id"),
        table_name="recommendation_impressions",
    )
    op.drop_index(
        op.f("ix_recommendation_impressions_provider_id"),
        table_name="recommendation_impressions",
    )
    op.drop_index(
        op.f("ix_recommendation_impressions_opportunity_id"),
        table_name="recommendation_impressions",
    )
    op.drop_table("recommendation_impressions")
    op.drop_table("discovery_searches")
    op.drop_index("ix_listing_enquiries_opp_contact", table_name="listing_enquiries")
