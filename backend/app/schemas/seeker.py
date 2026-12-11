"""Seeker profile and constraint-aware livelihood matching schemas."""

from datetime import datetime
import uuid

from pydantic import BaseModel, Field

from app.schemas.provider import LocationInput, LocationRead


class SeekerConstraintsInput(BaseModel):
    max_travel_km: float | None = Field(default=None, ge=0, le=500)
    available_hours_per_week: float | None = Field(default=None, ge=0, le=168)
    assets_owned: list[str] = Field(default_factory=list)
    preferred_categories: list[str] = Field(default_factory=list)


class SeekerProfileUpsert(BaseModel):
    preferred_language: str = Field(default="hi", min_length=2, max_length=16)
    skills: list[str] = Field(default_factory=list)
    livelihood_goals: str | None = Field(default=None, max_length=2000)
    constraints: SeekerConstraintsInput = Field(default_factory=SeekerConstraintsInput)
    location: LocationInput | None = None


class SeekerProfileRead(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    full_name: str
    preferred_language: str
    skills: list[str]
    livelihood_goals: str | None
    constraints: SeekerConstraintsInput
    location: LocationRead | None
    created_at: datetime
    updated_at: datetime


class SeekerConstraintViolationRead(BaseModel):
    constraint_name: str
    severity: str
    expected: str
    actual: str


class SeekerMatchItem(BaseModel):
    listing_id: uuid.UUID
    title: str
    category: str
    organization_name: str
    description: str
    location: LocationRead | None
    service_area: str | None
    compensation_min: float | None
    compensation_max: float | None
    compensation_unit: str | None
    required_skills: list[str]
    required_tools_assets: list[str]
    language_requirements: list[str]
    is_eligible: bool
    skill_overlap_score: float
    matched_skills: list[str]
    violations: list[SeekerConstraintViolationRead]
    explanation: str


class SeekerRecommendationsResponse(BaseModel):
    seeker_id: uuid.UUID
    total_evaluated: int
    eligible_count: int
    recommendations: list[SeekerMatchItem]
