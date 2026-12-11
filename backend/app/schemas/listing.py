"""Opportunity listing, AI-assisted creation, and admin verification schemas."""

from datetime import datetime
from typing import Any, Literal
import uuid

from pydantic import BaseModel, Field, model_validator

from app.db.models import OpportunityCategory, OpportunityStatus
from app.schemas.provider import LocationInput, LocationRead


class ListingBaseFields(BaseModel):
    title: str = Field(..., min_length=3, max_length=220)
    category: OpportunityCategory
    description: str = Field(..., min_length=10, max_length=5000)
    offerings: list[str] = Field(default_factory=list)
    compensation_min: float | None = Field(default=None, ge=0)
    compensation_max: float | None = Field(default=None, ge=0)
    compensation_unit: str | None = Field(default=None, max_length=32)
    service_area: str | None = Field(default=None, max_length=255)
    location: LocationInput | None = None
    capacity_or_quantity: str | None = Field(default=None, max_length=120)
    seasonal_availability: str | None = Field(default=None, max_length=160)
    required_skills: list[str] = Field(default_factory=list)
    required_tools_assets: list[str] = Field(default_factory=list)
    minimum_qualifications: str | None = Field(default=None, max_length=1000)
    language_requirements: list[str] = Field(default_factory=list)
    working_delivery_conditions: str | None = Field(default=None, max_length=2000)
    enquiry_preferences: dict[str, Any] = Field(default_factory=dict)
    photo_urls: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_compensation_bounds(self) -> "ListingBaseFields":
        if (
            self.compensation_min is not None
            and self.compensation_max is not None
            and self.compensation_min > self.compensation_max
        ):
            raise ValueError("compensation_min cannot exceed compensation_max.")
        return self


class ListingCreateRequest(ListingBaseFields):
    raw_input_text: str | None = Field(default=None, max_length=5000)
    ai_assisted: bool = False
    ai_approved_by_provider: bool = False


class ListingUpdateRequest(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=220)
    category: OpportunityCategory | None = None
    description: str | None = Field(default=None, min_length=10, max_length=5000)
    offerings: list[str] | None = None
    compensation_min: float | None = Field(default=None, ge=0)
    compensation_max: float | None = Field(default=None, ge=0)
    compensation_unit: str | None = Field(default=None, max_length=32)
    service_area: str | None = Field(default=None, max_length=255)
    location: LocationInput | None = None
    capacity_or_quantity: str | None = Field(default=None, max_length=120)
    seasonal_availability: str | None = Field(default=None, max_length=160)
    required_skills: list[str] | None = None
    required_tools_assets: list[str] | None = None
    minimum_qualifications: str | None = Field(default=None, max_length=1000)
    language_requirements: list[str] | None = None
    working_delivery_conditions: str | None = Field(default=None, max_length=2000)
    enquiry_preferences: dict[str, Any] | None = None
    photo_urls: list[str] | None = None
    raw_input_text: str | None = Field(default=None, max_length=5000)
    ai_approved_by_provider: bool | None = None


class AdminProviderSummary(BaseModel):
    provider_id: uuid.UUID
    organization_name: str
    provider_type: str
    contact_name: str | None = None
    contact_phone: str | None = None
    contact_email: str | None = None
    location_summary: str | None = None
    is_verified: bool = False


class ListingRead(BaseModel):
    id: uuid.UUID
    provider_id: uuid.UUID
    organization_name: str
    provider: AdminProviderSummary | None = None
    title: str
    category: OpportunityCategory
    description: str
    raw_input_text: str | None
    offerings: list[str]
    compensation_min: float | None
    compensation_max: float | None
    compensation_unit: str | None
    service_area: str | None
    location: LocationRead | None
    capacity_or_quantity: str | None
    seasonal_availability: str | None
    required_skills: list[str]
    required_tools_assets: list[str]
    minimum_qualifications: str | None
    language_requirements: list[str]
    working_delivery_conditions: str | None
    enquiry_preferences: dict[str, Any]
    photo_urls: list[str]
    status: OpportunityStatus
    ai_assisted: bool
    ai_approved_by_provider: bool
    ai_approved_at: datetime | None
    submitted_at: datetime | None
    verified_at: datetime | None
    verification_feedback: str | None
    is_archived: bool
    archived_at: datetime | None
    view_count: int = 0
    enquiry_count: int = 0
    created_at: datetime
    updated_at: datetime


class PublicListingRead(BaseModel):
    id: uuid.UUID
    title: str
    category: OpportunityCategory
    description: str
    offerings: list[str]
    compensation_min: float | None
    compensation_max: float | None
    compensation_unit: str | None
    service_area: str | None
    location: LocationRead | None
    capacity_or_quantity: str | None
    seasonal_availability: str | None
    required_skills: list[str]
    required_tools_assets: list[str]
    minimum_qualifications: str | None
    language_requirements: list[str]
    working_delivery_conditions: str | None
    photo_urls: list[str]
    organization_name: str
    provider_type: str
    preferred_contact_channel: str
    public_contact_phone: str | None = None
    public_contact_email: str | None = None
    verified_at: datetime | None
    missing_info_notices: list[str] = Field(default_factory=list)


class ListingReviewRequest(BaseModel):
    decision: Literal["under_review", "verified", "rejected", "suspended"]
    feedback: str | None = Field(default=None, max_length=2000)

    @model_validator(mode="after")
    def require_feedback_on_rejection(self) -> "ListingReviewRequest":
        if self.decision in {"rejected", "suspended"} and not (
            self.feedback and self.feedback.strip()
        ):
            raise ValueError("Feedback reason is required when rejecting or suspending a listing.")
        return self


class AIAssistListingRequest(BaseModel):
    raw_text: str = Field(..., min_length=10, max_length=5000)
    source_language: str = Field(default="", max_length=16)
    district: str | None = Field(default=None, max_length=100)
    block: str | None = Field(default=None, max_length=100)
    village: str | None = Field(default=None, max_length=120)
    clarifications: dict[str, str] = Field(default_factory=dict)


class AIAssistListingResponse(BaseModel):
    engine_mode: str
    extractor_version: str
    external_llm_connected: bool
    notice: str
    original_text: str
    title: str
    category: OpportunityCategory
    generated_description: str
    offerings: list[str]
    compensation_min: float | None
    compensation_max: float | None
    compensation_unit: str | None
    location_service_area: str | None
    capacity_or_quantity: str | None
    seasonal_availability: str | None
    required_skills: list[str]
    required_tools_assets: list[str]
    minimum_qualifications: str | None
    language_requirements: list[str]
    contact_preferences: str | None
    missing_fields: list[str]
    clarifying_questions: list[str]
    field_confidence: dict[str, float]


class ListingReportCreateRequest(BaseModel):
    reason: Literal[
        "inaccurate_information",
        "unavailable_or_closed",
        "misleading_pricing",
        "safety_or_quality_concern",
        "spam_or_duplicate",
        "other",
    ]
    details: str = Field(..., min_length=10, max_length=2000)
    reporter_name: str | None = Field(default=None, max_length=150)
    reporter_contact: str | None = Field(default=None, max_length=100)


class ListingReportRead(BaseModel):
    id: uuid.UUID
    opportunity_id: uuid.UUID
    listing_title: str
    organization_name: str
    reporter_name: str | None
    reporter_contact: str | None
    reason: str
    details: str
    status: str
    admin_notes: str | None
    reviewed_by_user_id: uuid.UUID | None
    reviewed_at: datetime | None
    created_at: datetime


class ListingReportReviewRequest(BaseModel):
    status: Literal["reviewed", "dismissed"]
    admin_notes: str | None = Field(default=None, max_length=2000)


class AdminAuditLogRead(BaseModel):
    id: uuid.UUID
    actor_user_id: uuid.UUID | None
    actor_role: str | None
    action: str
    resource_type: str
    resource_id: str | None
    details: dict[str, Any]
    created_at: datetime

    model_config = {"from_attributes": True}
