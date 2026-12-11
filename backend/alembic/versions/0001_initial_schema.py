"""Initial relational schema for JANAPADA foundation.

Revision ID: 0001_initial_schema
Revises:
Create Date: 2026-12-08 00:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0001_initial_schema"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "locations",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("state", sa.String(length=100), nullable=False),
        sa.Column("district", sa.String(length=100), nullable=False),
        sa.Column("block", sa.String(length=100), nullable=True),
        sa.Column("village_or_panchayat", sa.String(length=120), nullable=True),
        sa.Column("pincode", sa.String(length=12), nullable=True),
        sa.Column("latitude", sa.Float(), nullable=True),
        sa.Column("longitude", sa.Float(), nullable=True),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_locations")),
    )
    op.create_index(op.f("ix_locations_block"), "locations", ["block"], unique=False)
    op.create_index(op.f("ix_locations_district"), "locations", ["district"], unique=False)
    op.create_index(op.f("ix_locations_pincode"), "locations", ["pincode"], unique=False)
    op.create_index(op.f("ix_locations_state"), "locations", ["state"], unique=False)

    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("full_name", sa.String(length=150), nullable=False),
        sa.Column("phone_number", sa.String(length=20), nullable=True),
        sa.Column("preferred_language", sa.String(length=16), nullable=False),
        sa.Column("role", sa.String(length=32), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False),
        sa.Column("location_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(
            ["location_id"],
            ["locations.id"],
            name=op.f("fk_users_location_id_locations"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("phone_number", name=op.f("uq_users_phone_number")),
    )
    op.create_index(op.f("ix_users_location_id"), "users", ["location_id"], unique=False)
    op.create_index(op.f("ix_users_phone_number"), "users", ["phone_number"], unique=True)
    op.create_index(op.f("ix_users_role"), "users", ["role"], unique=False)

    op.create_table(
        "provider_profiles",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("organization_name", sa.String(length=200), nullable=False),
        sa.Column("provider_type", sa.String(length=32), nullable=False),
        sa.Column("is_verified", sa.Boolean(), nullable=False),
        sa.Column("location_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.ForeignKeyConstraint(
            ["location_id"],
            ["locations.id"],
            name=op.f("fk_provider_profiles_location_id_locations"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("fk_provider_profiles_user_id_users"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_provider_profiles")),
        sa.UniqueConstraint("user_id", name=op.f("uq_provider_profiles_user_id")),
    )
    op.create_index(
        op.f("ix_provider_profiles_location_id"),
        "provider_profiles",
        ["location_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_provider_profiles_provider_type"),
        "provider_profiles",
        ["provider_type"],
        unique=False,
    )

    op.create_table(
        "seeker_profiles",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("skills", sa.JSON(), nullable=False),
        sa.Column("constraints", sa.JSON(), nullable=False),
        sa.Column("livelihood_goals", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("fk_seeker_profiles_user_id_users"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_seeker_profiles")),
        sa.UniqueConstraint("user_id", name=op.f("uq_seeker_profiles_user_id")),
    )

    op.create_table(
        "opportunities",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("location_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.Column("title", sa.String(length=220), nullable=False),
        sa.Column("category", sa.String(length=40), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("raw_input_text", sa.Text(), nullable=True),
        sa.Column("structured_metadata", sa.JSON(), nullable=False),
        sa.Column("required_skills", sa.JSON(), nullable=False),
        sa.Column("constraints", sa.JSON(), nullable=False),
        sa.Column("compensation_min", sa.Float(), nullable=True),
        sa.Column("compensation_max", sa.Float(), nullable=True),
        sa.Column("compensation_unit", sa.String(length=32), nullable=True),
        sa.Column("status", sa.String(length=24), nullable=False),
        sa.Column("is_community_verified", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(
            ["location_id"],
            ["locations.id"],
            name=op.f("fk_opportunities_location_id_locations"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["provider_id"],
            ["provider_profiles.id"],
            name=op.f("fk_opportunities_provider_id_provider_profiles"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_opportunities")),
    )
    op.create_index(
        op.f("ix_opportunities_category"), "opportunities", ["category"], unique=False
    )
    op.create_index(
        op.f("ix_opportunities_location_id"),
        "opportunities",
        ["location_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_opportunities_provider_id"),
        "opportunities",
        ["provider_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_opportunities_status"), "opportunities", ["status"], unique=False
    )

    op.create_table(
        "recommendation_logs",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("seeker_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("opportunity_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("match_score", sa.Float(), nullable=False),
        sa.Column("rank_position", sa.Integer(), nullable=False),
        sa.Column("constraint_satisfied", sa.Boolean(), nullable=False),
        sa.Column("explanation_payload", sa.JSON(), nullable=False),
        sa.Column("model_version", sa.String(length=64), nullable=False),
        sa.ForeignKeyConstraint(
            ["opportunity_id"],
            ["opportunities.id"],
            name=op.f("fk_recommendation_logs_opportunity_id_opportunities"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["seeker_id"],
            ["seeker_profiles.id"],
            name=op.f("fk_recommendation_logs_seeker_id_seeker_profiles"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_recommendation_logs")),
    )
    op.create_index(
        op.f("ix_recommendation_logs_opportunity_id"),
        "recommendation_logs",
        ["opportunity_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_recommendation_logs_seeker_id"),
        "recommendation_logs",
        ["seeker_id"],
        unique=False,
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_recommendation_logs_seeker_id"), table_name="recommendation_logs")
    op.drop_index(
        op.f("ix_recommendation_logs_opportunity_id"), table_name="recommendation_logs"
    )
    op.drop_table("recommendation_logs")
    op.drop_index(op.f("ix_opportunities_status"), table_name="opportunities")
    op.drop_index(op.f("ix_opportunities_provider_id"), table_name="opportunities")
    op.drop_index(op.f("ix_opportunities_location_id"), table_name="opportunities")
    op.drop_index(op.f("ix_opportunities_category"), table_name="opportunities")
    op.drop_table("opportunities")
    op.drop_table("seeker_profiles")
    op.drop_index(
        op.f("ix_provider_profiles_provider_type"), table_name="provider_profiles"
    )
    op.drop_index(
        op.f("ix_provider_profiles_location_id"), table_name="provider_profiles"
    )
    op.drop_table("provider_profiles")
    op.drop_index(op.f("ix_users_role"), table_name="users")
    op.drop_index(op.f("ix_users_phone_number"), table_name="users")
    op.drop_index(op.f("ix_users_location_id"), table_name="users")
    op.drop_table("users")
    op.drop_index(op.f("ix_locations_state"), table_name="locations")
    op.drop_index(op.f("ix_locations_pincode"), table_name="locations")
    op.drop_index(op.f("ix_locations_district"), table_name="locations")
    op.drop_index(op.f("ix_locations_block"), table_name="locations")
    op.drop_table("locations")
