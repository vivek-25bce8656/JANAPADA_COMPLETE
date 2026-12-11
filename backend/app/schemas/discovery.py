"""Pydantic schemas for Module 2: Customer Discovery, Matching, Analytics & Evaluation."""

from datetime import datetime
import uuid

from pydantic import BaseModel, Field

from app.schemas.provider import LocationRead


class ExtractRequirementsRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=1000)


class ExtractRequirementsResponse(BaseModel):
    raw_query: str
    category: str | None = None
    category_confident: bool = False
    keywords: list[str] = Field(default_factory=list)
    location: str | None = None
    max_budget: float | None = None
    quantity: str | None = None
    availability_requirement: str | None = None
    additional_preferences: list[str] = Field(default_factory=list)
    uncertain_fields: list[str] = Field(default_factory=list)
    clarification_messages: list[str] = Field(default_factory=list)
    is_unrecognized: bool = False


class DiscoveryMatchRequest(BaseModel):
    raw_query: str = Field(default="", max_length=1000)
    category: str | None = Field(default=None, max_length=64)
    keywords: list[str] = Field(default_factory=list)
    location: str | None = Field(default=None, max_length=120)
    max_budget: float | None = Field(default=None, gt=0)
    quantity: str | None = Field(default=None, max_length=120)
    availability_requirement: str | None = Field(default=None, max_length=120)
    additional_preferences: list[str] = Field(default_factory=list)
    limit: int = Field(default=10, ge=1, le=50)
    offset: int = Field(default=0, ge=0)


class ComponentScoresRead(BaseModel):
    preference_relevance: float
    location_suitability: float
    availability_suitability: float
    category_relevance: float
    opportunity_contribution: float


class RecommendedListingCard(BaseModel):
    listing_id: uuid.UUID
    provider_id: uuid.UUID
    title: str
    category: str
    category_label: str
    description: str
    offerings: list[str]
    location: LocationRead | None
    service_area: str | None
    compensation_min: float | None
    compensation_max: float | None
    compensation_unit: str | None
    seasonal_availability: str | None
    capacity_or_quantity: str | None
    organization_name: str
    provider_type: str
    preferred_contact_channel: str
    public_contact_phone: str | None = None
    public_contact_email: str | None = None
    photo_urls: list[str] = Field(default_factory=list)
    match_score: float
    component_scores: ComponentScoresRead
    explanation_reasons: list[str]
    qualifications: list[str] = Field(default_factory=list)
    matched_keywords: list[str] = Field(default_factory=list)


class SuggestedAlternativeAction(BaseModel):
    action_key: str
    label: str
    description: str


class RankingFormulaWeightsRead(BaseModel):
    w1_preference: float
    w2_location: float
    w3_availability: float
    w4_category: float
    w5_opportunity: float
    formula: str


class DiscoveryMatchResponse(BaseModel):
    search_id: uuid.UUID
    algorithm_version: str
    weights: RankingFormulaWeightsRead
    applied_requirements: DiscoveryMatchRequest
    total_evaluated: int
    total_eligible: int
    returned_count: int
    limit: int
    offset: int
    matches: list[RecommendedListingCard]
    no_match_reason: str | None = None
    suggested_actions: list[SuggestedAlternativeAction] = Field(default_factory=list)
    excluded_summary: dict[str, int] = Field(default_factory=dict)


class RecordImpressionRequest(BaseModel):
    search_id: uuid.UUID | None = None
    opportunity_id: uuid.UUID
    event_type: str = Field(default="impression_click", pattern="^(impression_click|view)$")


class ProviderExposureItem(BaseModel):
    provider_id: uuid.UUID
    organization_name: str
    impressions_count: int
    share_percentage: float


class CategoryConversionItem(BaseModel):
    category: str
    category_label: str
    impressions_count: int
    enquiries_count: int
    conversion_rate: float | None = None
    note: str | None = None


class GeographicDistributionItem(BaseModel):
    district: str
    state: str
    verified_listings_count: int
    impressions_count: int


class DiscoveryAnalyticsResponse(BaseModel):
    eligible_providers_count: int
    eligible_listings_count: int
    total_searches: int
    total_impressions: int
    providers_receiving_recommendations: int
    category_coverage_count: int
    total_supported_categories: int
    exposure_concentration_hhi: float
    top_provider_exposure_share: float
    provider_exposure_distribution: list[ProviderExposureItem]
    category_breakdown: list[CategoryConversionItem]
    geographic_breakdown: list[GeographicDistributionItem] = Field(default_factory=list)
    data_disclaimer: str


class BenchmarkSystemRead(BaseModel):
    system_name: str
    k: int
    query_count: int
    precision_at_k: float
    constraint_satisfaction_rate: float
    provider_exposure_diversity: float
    category_coverage: float
    mean_relevance_score: float
    exposure_concentration_hhi: float
    unique_providers_surfaced: int
    total_catalog_providers: int
    unique_categories_surfaced: int


class EvaluationBenchmarkResponse(BaseModel):
    is_synthetic_benchmark: bool
    note: str
    k: int
    baseline: BenchmarkSystemRead
    proposed: BenchmarkSystemRead
    generated_at: datetime
