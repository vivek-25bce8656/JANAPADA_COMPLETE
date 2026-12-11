"""Authentication and user account schemas."""

from datetime import datetime
import uuid

from pydantic import BaseModel, Field, model_validator

from app.core.config import PRIVACY_CONSENT_POLICY_VERSION
from app.db.models import ProviderType, UserRole


class ProviderRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    phone_number: str | None = Field(default=None, min_length=8, max_length=20)
    email: str | None = Field(default=None, min_length=5, max_length=150)
    password: str = Field(..., min_length=8, max_length=128)
    preferred_language: str = Field(default="hi", min_length=2, max_length=16)
    organization_name: str | None = Field(default=None, min_length=2, max_length=200)
    provider_type: ProviderType | None = None
    consent_accepted: bool = Field(default=False)
    consent_policy_version: str = Field(
        default=PRIVACY_CONSENT_POLICY_VERSION, min_length=1, max_length=32
    )

    @model_validator(mode="after")
    def validate_identifier(self) -> "ProviderRegisterRequest":
        if not self.phone_number and not self.email:
            raise ValueError("Either phone_number or email is required.")
        if self.email and "@" not in self.email:
            raise ValueError("Please provide a valid email address.")
        if not self.consent_accepted:
            raise ValueError("Explicit consent is required to register a provider account.")
        return self


class SeekerRegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=150)
    phone_number: str | None = Field(default=None, min_length=8, max_length=20)
    email: str | None = Field(default=None, min_length=5, max_length=150)
    password: str = Field(..., min_length=8, max_length=128)
    preferred_language: str = Field(default="hi", min_length=2, max_length=16)
    consent_accepted: bool = Field(default=False)
    consent_policy_version: str = Field(
        default=PRIVACY_CONSENT_POLICY_VERSION, min_length=1, max_length=32
    )

    @model_validator(mode="after")
    def validate_identifier(self) -> "SeekerRegisterRequest":
        if not self.phone_number and not self.email:
            raise ValueError("Either phone_number or email is required.")
        if self.email and "@" not in self.email:
            raise ValueError("Please provide a valid email address.")
        if not self.consent_accepted:
            raise ValueError("Explicit consent is required to register an account.")
        return self


class LoginRequest(BaseModel):
    identifier: str = Field(..., min_length=3, max_length=150, description="Phone number or email")
    password: str = Field(..., min_length=1, max_length=128)


class UserRead(BaseModel):
    id: uuid.UUID
    full_name: str
    phone_number: str | None
    email: str | None
    preferred_language: str
    role: UserRole
    is_active: bool
    consent_accepted: bool
    consent_accepted_at: datetime | None = None
    consent_policy_version: str | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_at: datetime
    user: UserRead
    has_provider_profile: bool
    has_seeker_profile: bool = False


class AuthMeResponse(BaseModel):
    user: UserRead
    has_provider_profile: bool
    provider_profile_id: uuid.UUID | None = None
    has_seeker_profile: bool = False
    seeker_profile_id: uuid.UUID | None = None
