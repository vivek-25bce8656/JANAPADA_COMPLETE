"""Core relational database models for JANAPADA.

All column types are portable across SQLite (local dev) and PostgreSQL (production).
"""

from datetime import datetime
from enum import StrEnum
import uuid

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SAEnum,
    Float,
    ForeignKey,
    Index,
    Integer,
    JSON,
    String,
    Text,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class UserRole(StrEnum):
    SEEKER = "seeker"
    PROVIDER = "provider"
    COORDINATOR = "coordinator"
    ADMIN = "admin"


class ProviderType(StrEnum):
    FPO = "fpo"
    SHG = "shg"
    MSME = "msme"
    NGO = "ngo"
    GOVT_SCHEME = "govt_scheme"
    LOCAL_ENTERPRISE = "local_enterprise"
    INDIVIDUAL = "individual"
    PRODUCER = "producer"
    ARTISAN = "artisan"
    DAIRY_ENTERPRISE = "dairy_enterprise"
    TRADITIONAL_FOOD_MAKER = "traditional_food_maker"
    HOMESTAY_OWNER = "homestay_owner"
    MICRO_ENTERPRISE = "micro_enterprise"


class OpportunityCategory(StrEnum):
    # Module 1 canonical categories
    AGRICULTURE_FARM_PRODUCTS = "agriculture_farm_products"
    DAIRY_ALLIED_LIVELIHOODS = "dairy_allied_livelihoods"
    TRADITIONAL_FOOD = "traditional_food"
    ARTS_HANDICRAFTS = "arts_handicrafts"
    RURAL_EXPERIENCES_TOURISM = "rural_experiences_tourism"
    LOCAL_SERVICES = "local_services"
    TRAINING_SKILL_OPPORTUNITIES = "training_skill_opportunities"
    # Foundation backward-compatible values
    AGRICULTURE = "agriculture"
    DAIRY_LIVESTOCK = "dairy_livestock"
    HANDICRAFTS = "handicrafts"
    SKILL_TRAINING = "skill_training"
    RURAL_SERVICES = "rural_services"
    MICRO_ENTERPRISE = "micro_enterprise"
    SEASONAL_WORK = "seasonal_work"


class OpportunityStatus(StrEnum):
    DRAFT = "draft"
    SUBMITTED = "submitted"
    UNDER_REVIEW = "under_review"
    VERIFIED = "verified"
    REJECTED = "rejected"
    SUSPENDED = "suspended"
    # Foundation backward-compatible values
    ACTIVE = "active"
    PAUSED = "paused"
    CLOSED = "closed"


class EnquiryStatus(StrEnum):
    NEW = "new"
    READ = "read"
    RESPONDED = "responded"
    CLOSED = "closed"
    WITHDRAWN = "withdrawn"


class ListingReportStatus(StrEnum):
    OPEN = "open"
    REVIEWED = "reviewed"
    DISMISSED = "dismissed"


class Location(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Rural administrative geography (state -> district -> block -> village/panchayat)."""

    __tablename__ = "locations"

    state: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    district: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    block: Mapped[str | None] = mapped_column(String(100), nullable=True, index=True)
    village_or_panchayat: Mapped[str | None] = mapped_column(String(120), nullable=True)
    pincode: Mapped[str | None] = mapped_column(String(12), nullable=True, index=True)
    latitude: Mapped[float | None] = mapped_column(Float, nullable=True)
    longitude: Mapped[float | None] = mapped_column(Float, nullable=True)


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Platform user account (seeker, provider, community coordinator, or admin)."""

    __tablename__ = "users"

    full_name: Mapped[str] = mapped_column(String(150), nullable=False)
    phone_number: Mapped[str | None] = mapped_column(
        String(20), nullable=True, unique=True, index=True
    )
    email: Mapped[str | None] = mapped_column(
        String(150), nullable=True, unique=True, index=True
    )
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    preferred_language: Mapped[str] = mapped_column(
        String(16), nullable=False, default="hi"
    )
    role: Mapped[UserRole] = mapped_column(
        SAEnum(UserRole, native_enum=False, length=32),
        nullable=False,
        default=UserRole.SEEKER,
        index=True,
    )
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    consent_accepted: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    consent_accepted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    consent_policy_version: Mapped[str | None] = mapped_column(
        String(32), nullable=True
    )
    location_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("locations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    location: Mapped[Location | None] = relationship("Location")
    provider_profile: Mapped["ProviderProfile | None"] = relationship(
        "ProviderProfile", back_populates="user", uselist=False
    )
    seeker_profile: Mapped["SeekerProfile | None"] = relationship(
        "SeekerProfile", back_populates="user", uselist=False
    )
    auth_sessions: Mapped[list["AuthSession"]] = relationship(
        "AuthSession", back_populates="user", cascade="all, delete-orphan"
    )


class AuthSession(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Tracks issued access tokens for server-side logout and revocation."""

    __tablename__ = "auth_sessions"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    token_jti: Mapped[str] = mapped_column(
        String(64), nullable=False, unique=True, index=True
    )
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    user: Mapped[User] = relationship("User", back_populates="auth_sessions")


class ProviderProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Livelihood opportunity provider profile (FPO, SHG, MSME, artisan, homestay, etc.)."""

    __tablename__ = "provider_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    organization_name: Mapped[str] = mapped_column(String(200), nullable=False)
    provider_type: Mapped[ProviderType] = mapped_column(
        SAEnum(ProviderType, native_enum=False, length=40),
        nullable=False,
        index=True,
    )
    enterprise_category: Mapped[str | None] = mapped_column(String(80), nullable=True)
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    contact_phone: Mapped[str | None] = mapped_column(String(20), nullable=True)
    contact_email: Mapped[str | None] = mapped_column(String(150), nullable=True)
    whatsapp_number: Mapped[str | None] = mapped_column(String(20), nullable=True)
    show_phone_publicly: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    show_email_publicly: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    preferred_contact_channel: Mapped[str] = mapped_column(
        String(32), nullable=False, default="platform_enquiry"
    )
    service_area_description: Mapped[str | None] = mapped_column(
        String(255), nullable=True
    )
    is_verified: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    location_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("locations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )

    user: Mapped[User] = relationship("User", back_populates="provider_profile")
    location: Mapped[Location | None] = relationship("Location")
    opportunities: Mapped[list["Opportunity"]] = relationship(
        "Opportunity", back_populates="provider", cascade="all, delete-orphan"
    )
    enquiries: Mapped[list["ListingEnquiry"]] = relationship(
        "ListingEnquiry", back_populates="provider", cascade="all, delete-orphan"
    )


class SeekerProfile(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Rural livelihood seeker profile capturing skills and real-world constraints."""

    __tablename__ = "seeker_profiles"

    user_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
    )
    skills: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    constraints: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    livelihood_goals: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped[User] = relationship("User", back_populates="seeker_profile")
    recommendation_logs: Mapped[list["RecommendationLog"]] = relationship(
        "RecommendationLog", back_populates="seeker", cascade="all, delete-orphan"
    )


class Opportunity(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Structured rural livelihood opportunity listing."""

    __tablename__ = "opportunities"

    provider_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("provider_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    location_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("locations.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(220), nullable=False)
    category: Mapped[OpportunityCategory] = mapped_column(
        SAEnum(OpportunityCategory, native_enum=False, length=48),
        nullable=False,
        index=True,
    )
    description: Mapped[str] = mapped_column(Text, nullable=False)
    raw_input_text: Mapped[str | None] = mapped_column(Text, nullable=True)
    offerings: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    structured_metadata: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    required_skills: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    required_tools_assets: Mapped[list[str]] = mapped_column(
        JSON, nullable=False, default=list
    )
    minimum_qualifications: Mapped[str | None] = mapped_column(Text, nullable=True)
    language_requirements: Mapped[list[str]] = mapped_column(
        JSON, nullable=False, default=list
    )
    constraints: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    compensation_min: Mapped[float | None] = mapped_column(Float, nullable=True)
    compensation_max: Mapped[float | None] = mapped_column(Float, nullable=True)
    compensation_unit: Mapped[str | None] = mapped_column(String(32), nullable=True)
    service_area: Mapped[str | None] = mapped_column(String(255), nullable=True)
    capacity_or_quantity: Mapped[str | None] = mapped_column(String(120), nullable=True)
    seasonal_availability: Mapped[str | None] = mapped_column(String(160), nullable=True)
    working_delivery_conditions: Mapped[str | None] = mapped_column(Text, nullable=True)
    enquiry_preferences: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    photo_urls: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    status: Mapped[OpportunityStatus] = mapped_column(
        SAEnum(OpportunityStatus, native_enum=False, length=24),
        nullable=False,
        default=OpportunityStatus.DRAFT,
        index=True,
    )
    is_community_verified: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    ai_assisted: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    ai_approved_by_provider: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    ai_approved_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    submitted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    verified_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    verification_feedback: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    is_archived: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, index=True
    )
    archived_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    provider: Mapped[ProviderProfile] = relationship(
        "ProviderProfile", back_populates="opportunities"
    )
    location: Mapped[Location | None] = relationship("Location")
    recommendation_logs: Mapped[list["RecommendationLog"]] = relationship(
        "RecommendationLog", back_populates="opportunity", cascade="all, delete-orphan"
    )
    enquiries: Mapped[list["ListingEnquiry"]] = relationship(
        "ListingEnquiry", back_populates="opportunity", cascade="all, delete-orphan"
    )
    events: Mapped[list["ListingEvent"]] = relationship(
        "ListingEvent", back_populates="opportunity", cascade="all, delete-orphan"
    )


class ListingEnquiry(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Genuine enquiry submitted on a verified opportunity listing."""

    __tablename__ = "listing_enquiries"
    __table_args__ = (
        Index(
            "ix_listing_enquiries_opp_contact",
            "opportunity_id",
            "seeker_contact",
        ),
    )

    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    provider_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("provider_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    seeker_name: Mapped[str] = mapped_column(String(150), nullable=False)
    seeker_contact: Mapped[str] = mapped_column(String(100), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[EnquiryStatus] = mapped_column(
        SAEnum(EnquiryStatus, native_enum=False, length=24),
        nullable=False,
        default=EnquiryStatus.NEW,
        index=True,
    )
    consent_accepted: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False
    )
    consent_accepted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    consent_policy_version: Mapped[str | None] = mapped_column(
        String(32), nullable=True
    )
    consent_withdrawn: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=False, index=True
    )
    consent_withdrawn_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    withdrawal_token_hash: Mapped[str | None] = mapped_column(
        String(64), nullable=True, index=True
    )

    opportunity: Mapped[Opportunity] = relationship(
        "Opportunity", back_populates="enquiries"
    )
    provider: Mapped[ProviderProfile] = relationship(
        "ProviderProfile", back_populates="enquiries"
    )


class ListingEvent(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Genuine listing performance events (e.g., view, enquiry) for real analytics."""

    __tablename__ = "listing_events"

    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    event_type: Mapped[str] = mapped_column(String(40), nullable=False, index=True)
    actor_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    metadata_json: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)

    opportunity: Mapped[Opportunity] = relationship(
        "Opportunity", back_populates="events"
    )


class AuditLog(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Immutable audit log recording key provider, listing, auth, and review actions."""

    __tablename__ = "audit_logs"

    actor_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
        index=True,
    )
    actor_role: Mapped[str | None] = mapped_column(String(32), nullable=True)
    action: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    resource_type: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    resource_id: Mapped[str | None] = mapped_column(String(64), nullable=True, index=True)
    details: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)


class RecommendationLog(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Audit and evaluation log for AI matching, ranking, and explanations."""

    __tablename__ = "recommendation_logs"

    seeker_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("seeker_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    match_score: Mapped[float] = mapped_column(Float, nullable=False)
    rank_position: Mapped[int] = mapped_column(Integer, nullable=False)
    constraint_satisfied: Mapped[bool] = mapped_column(Boolean, nullable=False)
    explanation_payload: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    model_version: Mapped[str] = mapped_column(String(64), nullable=False)

    seeker: Mapped[SeekerProfile] = relationship(
        "SeekerProfile", back_populates="recommendation_logs"
    )
    opportunity: Mapped[Opportunity] = relationship(
        "Opportunity", back_populates="recommendation_logs"
    )


class DiscoverySearch(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Customer discovery search session recording extracted requirements and outcome."""

    __tablename__ = "discovery_searches"

    raw_query: Mapped[str | None] = mapped_column(Text, nullable=True)
    extracted_requirements: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    applied_filters: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    total_eligible: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    returned_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    algorithm_version: Mapped[str] = mapped_column(
        String(64), nullable=False, default="hybrid-community-v1"
    )

    impressions: Mapped[list["RecommendationImpression"]] = relationship(
        "RecommendationImpression",
        back_populates="search",
        cascade="all, delete-orphan",
    )


class RecommendationImpression(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Persisted recommendation impression & component score breakdown for fairness analytics."""

    __tablename__ = "recommendation_impressions"

    search_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("discovery_searches.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    provider_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("provider_profiles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    rank_position: Mapped[int] = mapped_column(Integer, nullable=False)
    final_score: Mapped[float] = mapped_column(Float, nullable=False)
    component_scores: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    explanation_reasons: Mapped[list[str]] = mapped_column(
        JSON, nullable=False, default=list
    )

    search: Mapped[DiscoverySearch] = relationship(
        "DiscoverySearch", back_populates="impressions"
    )
    opportunity: Mapped[Opportunity] = relationship("Opportunity")
    provider: Mapped[ProviderProfile] = relationship("ProviderProfile")


class ListingReport(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    """Public or seeker content report filed against a verified listing for admin moderation."""

    __tablename__ = "listing_reports"

    opportunity_id: Mapped[uuid.UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("opportunities.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    reporter_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    reporter_contact: Mapped[str | None] = mapped_column(String(100), nullable=True)
    reason: Mapped[str] = mapped_column(String(120), nullable=False)
    details: Mapped[str] = mapped_column(Text, nullable=False)
    status: Mapped[ListingReportStatus] = mapped_column(
        SAEnum(ListingReportStatus, native_enum=False, length=24),
        nullable=False,
        default=ListingReportStatus.OPEN,
        index=True,
    )
    admin_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    reviewed_by_user_id: Mapped[uuid.UUID | None] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="SET NULL"),
        nullable=True,
    )
    reviewed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    opportunity: Mapped[Opportunity] = relationship("Opportunity")
