"""Provider profile, location, enquiry, and dashboard schemas."""

from datetime import datetime
from typing import Literal
import uuid

from pydantic import BaseModel, Field, model_validator

from app.core.config import PRIVACY_CONSENT_POLICY_VERSION
from app.db.models import EnquiryStatus, ProviderType


class LocationInput(BaseModel):
    state: str = Field(..., min_length=2, max_length=100)
    district: str = Field(..., min_length=2, max_length=100)
    block: str | None = Field(default=None, max_length=100)
    village_or_panchayat: str | None = Field(default=None, max_length=120)
    pincode: str | None = Field(default=None, min_length=4, max_length=12)


class LocationRead(BaseModel):
    id: uuid.UUID
    state: str
    district: str
    block: str | None
    village_or_panchayat: str | None
    pincode: str | None

    model_config = {"from_attributes": True}


class ProviderProfileUpsert(BaseModel):
    organization_name: str = Field(..., min_length=2, max_length=200)
    provider_type: ProviderType
    enterprise_category: str | None = Field(default=None, max_length=80)
    bio: str | None = Field(default=None, max_length=2000)
    preferred_language: str = Field(default="hi", min_length=2, max_length=16)
    contact_phone: str | None = Field(default=None, max_length=20)
    contact_email: str | None = Field(default=None, max_length=150)
    whatsapp_number: str | None = Field(default=None, max_length=20)
    show_phone_publicly: bool = False
    show_email_publicly: bool = False
    preferred_contact_channel: Literal["platform_enquiry", "phone", "whatsapp", "email"] = "platform_enquiry"
    service_area_description: str | None = Field(default=None, max_length=255)
    location: LocationInput


class ProviderProfileRead(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    organization_name: str
    provider_type: ProviderType
    enterprise_category: str | None
    bio: str | None
    preferred_language: str
    contact_phone: str | None
    contact_email: str | None
    whatsapp_number: str | None
    show_phone_publicly: bool
    show_email_publicly: bool
    preferred_contact_channel: str
    service_area_description: str | None
    is_verified: bool
    location: LocationRead | None
    created_at: datetime
    updated_at: datetime


class DashboardStatusCounts(BaseModel):
    total_listings: int
    draft_listings: int
    submitted_listings: int
    under_review_listings: int
    verified_listings: int
    rejected_listings: int
    suspended_listings: int
    archived_listings: int
    new_enquiries: int


class AuditLogRead(BaseModel):
    id: uuid.UUID
    action: str
    resource_type: str
    resource_id: str | None
    details: dict
    created_at: datetime

    model_config = {"from_attributes": True}


class ListingPerformanceItem(BaseModel):
    listing_id: uuid.UUID
    title: str
    status: str
    view_count: int
    enquiry_count: int


class DailyActivityItem(BaseModel):
    date: str
    views_count: int
    enquiries_count: int


class ProviderDashboardResponse(BaseModel):
    provider_name: str
    organization_name: str
    is_profile_complete: bool
    counts: DashboardStatusCounts
    recent_activity: list[AuditLogRead]
    listing_performance: list[ListingPerformanceItem]
    daily_activity_summary: list[DailyActivityItem] = Field(default_factory=list)


class EnquiryCreateRequest(BaseModel):
    seeker_name: str = Field(..., min_length=2, max_length=150)
    seeker_contact: str = Field(..., min_length=5, max_length=100)
    message: str = Field(..., min_length=5, max_length=2000)
    consent_accepted: bool = Field(default=False)
    consent_policy_version: str = Field(
        default=PRIVACY_CONSENT_POLICY_VERSION, min_length=1, max_length=32
    )

    @model_validator(mode="after")
    def validate_consent(self) -> "EnquiryCreateRequest":
        if not self.consent_accepted:
            raise ValueError("Explicit consent is required before submitting an enquiry.")
        return self


class EnquiryUpdateRequest(BaseModel):
    status: EnquiryStatus


class EnquiryRead(BaseModel):
    id: uuid.UUID
    opportunity_id: uuid.UUID
    listing_title: str
    seeker_name: str
    seeker_contact: str
    message: str
    status: EnquiryStatus
    consent_accepted: bool = False
    consent_accepted_at: datetime | None = None
    consent_policy_version: str | None = None
    consent_withdrawn: bool = False
    consent_withdrawn_at: datetime | None = None
    created_at: datetime


class EnquiryCreateResponse(EnquiryRead):
    """Returned once upon enquiry creation, including the private withdrawal token."""

    withdrawal_token: str


class EnquiryWithdrawRequest(BaseModel):
    withdrawal_token: str = Field(..., min_length=16, max_length=256)


class EnquiryWithdrawResponse(BaseModel):
    id: uuid.UUID
    opportunity_id: uuid.UUID
    listing_title: str
    status: EnquiryStatus
    consent_accepted: bool
    consent_withdrawn: bool
    consent_withdrawn_at: datetime
    consent_policy_version: str | None = None
    notice: str
