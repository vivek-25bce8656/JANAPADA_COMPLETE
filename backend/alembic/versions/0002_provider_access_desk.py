"""Extend schema for Module 1 Rural Provider Access Desk.

Revision ID: 0002_provider_access_desk
Revises: 0001_initial_schema
Create Date: 2026-12-08 18:00:00.000000
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

revision: str = "0002_provider_access_desk"
down_revision: Union[str, None] = "0001_initial_schema"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Extend users table
    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.add_column(sa.Column("email", sa.String(length=150), nullable=True))
        batch_op.add_column(
            sa.Column("password_hash", sa.String(length=255), nullable=True)
        )
        batch_op.create_index(op.f("ix_users_email"), ["email"], unique=True)

    # 2. Extend provider_profiles table
    with op.batch_alter_table("provider_profiles", schema=None) as batch_op:
        batch_op.alter_column(
            "provider_type",
            existing_type=sa.String(length=32),
            type_=sa.String(length=40),
            existing_nullable=False,
        )
        batch_op.add_column(
            sa.Column("enterprise_category", sa.String(length=80), nullable=True)
        )
        batch_op.add_column(sa.Column("bio", sa.Text(), nullable=True))
        batch_op.add_column(
            sa.Column("contact_phone", sa.String(length=20), nullable=True)
        )
        batch_op.add_column(
            sa.Column("contact_email", sa.String(length=150), nullable=True)
        )
        batch_op.add_column(
            sa.Column("whatsapp_number", sa.String(length=20), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                "show_phone_publicly",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column(
                "show_email_publicly",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column(
                "preferred_contact_channel",
                sa.String(length=32),
                nullable=False,
                server_default="platform_enquiry",
            )
        )
        batch_op.add_column(
            sa.Column("service_area_description", sa.String(length=255), nullable=True)
        )

    # 3. Extend opportunities table
    with op.batch_alter_table("opportunities", schema=None) as batch_op:
        batch_op.alter_column(
            "category",
            existing_type=sa.String(length=40),
            type_=sa.String(length=48),
            existing_nullable=False,
        )
        batch_op.add_column(
            sa.Column("offerings", sa.JSON(), nullable=False, server_default="[]")
        )
        batch_op.add_column(
            sa.Column(
                "required_tools_assets",
                sa.JSON(),
                nullable=False,
                server_default="[]",
            )
        )
        batch_op.add_column(
            sa.Column("minimum_qualifications", sa.Text(), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                "language_requirements",
                sa.JSON(),
                nullable=False,
                server_default="[]",
            )
        )
        batch_op.add_column(
            sa.Column("service_area", sa.String(length=255), nullable=True)
        )
        batch_op.add_column(
            sa.Column("capacity_or_quantity", sa.String(length=120), nullable=True)
        )
        batch_op.add_column(
            sa.Column("seasonal_availability", sa.String(length=160), nullable=True)
        )
        batch_op.add_column(
            sa.Column("working_delivery_conditions", sa.Text(), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                "enquiry_preferences",
                sa.JSON(),
                nullable=False,
                server_default="{}",
            )
        )
        batch_op.add_column(
            sa.Column("photo_urls", sa.JSON(), nullable=False, server_default="[]")
        )
        batch_op.add_column(
            sa.Column(
                "ai_assisted",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column(
                "ai_approved_by_provider",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column("ai_approved_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("verified_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column("verification_feedback", sa.Text(), nullable=True)
        )
        batch_op.add_column(
            sa.Column("reviewed_by_user_id", sa.Uuid(as_uuid=True), nullable=True)
        )
        batch_op.add_column(
            sa.Column(
                "is_archived",
                sa.Boolean(),
                nullable=False,
                server_default=sa.false(),
            )
        )
        batch_op.add_column(
            sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True)
        )
        batch_op.create_foreign_key(
            op.f("fk_opportunities_reviewed_by_user_id_users"),
            "users",
            ["reviewed_by_user_id"],
            ["id"],
            ondelete="SET NULL",
        )
        batch_op.create_index(
            op.f("ix_opportunities_is_archived"), ["is_archived"], unique=False
        )

    # 4. Create auth_sessions table
    op.create_table(
        "auth_sessions",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("token_jti", sa.String(length=64), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("revoked_at", sa.DateTime(timezone=True), nullable=True),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["users.id"],
            name=op.f("fk_auth_sessions_user_id_users"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_auth_sessions")),
    )
    op.create_index(
        op.f("ix_auth_sessions_token_jti"), "auth_sessions", ["token_jti"], unique=True
    )
    op.create_index(
        op.f("ix_auth_sessions_user_id"), "auth_sessions", ["user_id"], unique=False
    )

    # 5. Create listing_enquiries table
    op.create_table(
        "listing_enquiries",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("opportunity_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("provider_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("seeker_name", sa.String(length=150), nullable=False),
        sa.Column("seeker_contact", sa.String(length=100), nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        sa.Column("status", sa.String(length=24), nullable=False),
        sa.ForeignKeyConstraint(
            ["opportunity_id"],
            ["opportunities.id"],
            name=op.f("fk_listing_enquiries_opportunity_id_opportunities"),
            ondelete="CASCADE",
        ),
        sa.ForeignKeyConstraint(
            ["provider_id"],
            ["provider_profiles.id"],
            name=op.f("fk_listing_enquiries_provider_id_provider_profiles"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_listing_enquiries")),
    )
    op.create_index(
        op.f("ix_listing_enquiries_opportunity_id"),
        "listing_enquiries",
        ["opportunity_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_listing_enquiries_provider_id"),
        "listing_enquiries",
        ["provider_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_listing_enquiries_status"),
        "listing_enquiries",
        ["status"],
        unique=False,
    )

    # 6. Create listing_events table
    op.create_table(
        "listing_events",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("opportunity_id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("event_type", sa.String(length=40), nullable=False),
        sa.Column("actor_user_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.Column("metadata_json", sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(
            ["actor_user_id"],
            ["users.id"],
            name=op.f("fk_listing_events_actor_user_id_users"),
            ondelete="SET NULL",
        ),
        sa.ForeignKeyConstraint(
            ["opportunity_id"],
            ["opportunities.id"],
            name=op.f("fk_listing_events_opportunity_id_opportunities"),
            ondelete="CASCADE",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_listing_events")),
    )
    op.create_index(
        op.f("ix_listing_events_event_type"),
        "listing_events",
        ["event_type"],
        unique=False,
    )
    op.create_index(
        op.f("ix_listing_events_opportunity_id"),
        "listing_events",
        ["opportunity_id"],
        unique=False,
    )

    # 7. Create audit_logs table
    op.create_table(
        "audit_logs",
        sa.Column("id", sa.Uuid(as_uuid=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("actor_user_id", sa.Uuid(as_uuid=True), nullable=True),
        sa.Column("actor_role", sa.String(length=32), nullable=True),
        sa.Column("action", sa.String(length=80), nullable=False),
        sa.Column("resource_type", sa.String(length=64), nullable=False),
        sa.Column("resource_id", sa.String(length=64), nullable=True),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.ForeignKeyConstraint(
            ["actor_user_id"],
            ["users.id"],
            name=op.f("fk_audit_logs_actor_user_id_users"),
            ondelete="SET NULL",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_audit_logs")),
    )
    op.create_index(op.f("ix_audit_logs_action"), "audit_logs", ["action"], unique=False)
    op.create_index(
        op.f("ix_audit_logs_actor_user_id"), "audit_logs", ["actor_user_id"], unique=False
    )
    op.create_index(
        op.f("ix_audit_logs_resource_id"), "audit_logs", ["resource_id"], unique=False
    )
    op.create_index(
        op.f("ix_audit_logs_resource_type"), "audit_logs", ["resource_type"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_audit_logs_resource_type"), table_name="audit_logs")
    op.drop_index(op.f("ix_audit_logs_resource_id"), table_name="audit_logs")
    op.drop_index(op.f("ix_audit_logs_actor_user_id"), table_name="audit_logs")
    op.drop_index(op.f("ix_audit_logs_action"), table_name="audit_logs")
    op.drop_table("audit_logs")

    op.drop_index(op.f("ix_listing_events_opportunity_id"), table_name="listing_events")
    op.drop_index(op.f("ix_listing_events_event_type"), table_name="listing_events")
    op.drop_table("listing_events")

    op.drop_index(op.f("ix_listing_enquiries_status"), table_name="listing_enquiries")
    op.drop_index(
        op.f("ix_listing_enquiries_provider_id"), table_name="listing_enquiries"
    )
    op.drop_index(
        op.f("ix_listing_enquiries_opportunity_id"), table_name="listing_enquiries"
    )
    op.drop_table("listing_enquiries")

    op.drop_index(op.f("ix_auth_sessions_user_id"), table_name="auth_sessions")
    op.drop_index(op.f("ix_auth_sessions_token_jti"), table_name="auth_sessions")
    op.drop_table("auth_sessions")

    with op.batch_alter_table("opportunities", schema=None) as batch_op:
        batch_op.drop_index(op.f("ix_opportunities_is_archived"))
        batch_op.drop_constraint(
            op.f("fk_opportunities_reviewed_by_user_id_users"), type_="foreignkey"
        )
        batch_op.drop_column("archived_at")
        batch_op.drop_column("is_archived")
        batch_op.drop_column("reviewed_by_user_id")
        batch_op.drop_column("verification_feedback")
        batch_op.drop_column("verified_at")
        batch_op.drop_column("submitted_at")
        batch_op.drop_column("ai_approved_at")
        batch_op.drop_column("ai_approved_by_provider")
        batch_op.drop_column("ai_assisted")
        batch_op.drop_column("photo_urls")
        batch_op.drop_column("enquiry_preferences")
        batch_op.drop_column("working_delivery_conditions")
        batch_op.drop_column("seasonal_availability")
        batch_op.drop_column("capacity_or_quantity")
        batch_op.drop_column("service_area")
        batch_op.drop_column("language_requirements")
        batch_op.drop_column("minimum_qualifications")
        batch_op.drop_column("required_tools_assets")
        batch_op.drop_column("offerings")
        batch_op.alter_column(
            "category",
            existing_type=sa.String(length=48),
            type_=sa.String(length=40),
            existing_nullable=False,
        )

    with op.batch_alter_table("provider_profiles", schema=None) as batch_op:
        batch_op.drop_column("service_area_description")
        batch_op.drop_column("preferred_contact_channel")
        batch_op.drop_column("show_email_publicly")
        batch_op.drop_column("show_phone_publicly")
        batch_op.drop_column("whatsapp_number")
        batch_op.drop_column("contact_email")
        batch_op.drop_column("contact_phone")
        batch_op.drop_column("bio")
        batch_op.drop_column("enterprise_category")
        batch_op.alter_column(
            "provider_type",
            existing_type=sa.String(length=40),
            type_=sa.String(length=32),
            existing_nullable=False,
        )

    with op.batch_alter_table("users", schema=None) as batch_op:
        batch_op.drop_index(op.f("ix_users_email"))
        batch_op.drop_column("password_hash")
        batch_op.drop_column("email")
