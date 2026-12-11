"""Typed domain contracts for the JANAPADA AI module."""

from dataclasses import dataclass, field
from typing import Any


@dataclass(frozen=True)
class RawListingInput:
    """Unstructured input from a rural opportunity provider (text or ASR transcript)."""

    raw_text: str
    source_language: str = ""
    district: str | None = None
    block: str | None = None
    village: str | None = None
    provider_type: str | None = None
    clarifications: dict[str, str] = field(default_factory=dict)


@dataclass(frozen=True)
class StructuredListingDraft:
    """Structured representation of a livelihood opportunity ready for review."""

    title: str
    category: str
    description: str
    required_skills: tuple[str, ...] = ()
    constraints: dict[str, Any] = field(default_factory=dict)
    compensation_min: float | None = None
    compensation_max: float | None = None
    compensation_unit: str | None = None
    clarifying_questions: tuple[str, ...] = ()
    offerings: tuple[str, ...] = ()
    location_service_area: str | None = None
    capacity_or_quantity: str | None = None
    seasonal_availability: str | None = None
    required_tools_assets: tuple[str, ...] = ()
    minimum_qualifications: str | None = None
    language_requirements: tuple[str, ...] = ()
    working_delivery_conditions: str | None = None
    contact_preferences: str | None = None
    original_text: str | None = None
    engine_mode: str = "deterministic_rule_based"


@dataclass(frozen=True)
class ExtractionResult:
    """Output of structured listing extraction with field-level confidence."""

    draft: StructuredListingDraft
    field_confidence: dict[str, float] = field(default_factory=dict)
    missing_fields: tuple[str, ...] = ()
    extractor_version: str = "unconfigured"


@dataclass(frozen=True)
class SeekerConstraints:
    """Seeker skills, geography, mobility, and schedule constraints."""

    seeker_id: str
    skills: tuple[str, ...] = ()
    languages: tuple[str, ...] = ("hi",)
    district: str | None = None
    block: str | None = None
    max_travel_km: float | None = None
    available_hours_per_week: float | None = None
    assets_owned: tuple[str, ...] = ()


@dataclass(frozen=True)
class OpportunitySpec:
    """Canonical opportunity specification used by matching and ranking algorithms."""

    opportunity_id: str
    title: str
    category: str
    required_skills: tuple[str, ...] = ()
    required_languages: tuple[str, ...] = ()
    district: str | None = None
    block: str | None = None
    distance_km: float | None = None
    max_travel_km_allowed: float | None = None
    min_hours_per_week: float | None = None
    required_assets: tuple[str, ...] = ()
    is_community_verified: bool = False
    provider_trust_score: float = 0.0
    metadata: dict[str, Any] = field(default_factory=dict)


@dataclass(frozen=True)
class ConstraintViolation:
    """Specific constraint mismatch discovered during matching."""

    constraint_name: str
    severity: str  # "hard" | "soft"
    expected: str
    actual: str


@dataclass(frozen=True)
class MatchResult:
    """Result of evaluating a seeker against a single opportunity."""

    opportunity_id: str
    is_eligible: bool
    skill_overlap_score: float
    constraint_violations: tuple[ConstraintViolation, ...] = ()
    matched_skills: tuple[str, ...] = ()


@dataclass(frozen=True)
class CommunityContext:
    """Local community signals influencing ranking (verification, peer outcomes, proximity)."""

    district: str | None = None
    block: str | None = None
    community_endorsement_counts: dict[str, int] = field(default_factory=dict)
    local_demand_weights: dict[str, float] = field(default_factory=dict)


@dataclass(frozen=True)
class RankedRecommendation:
    """Ranked opportunity recommendation produced by a CommunityRanker."""

    opportunity_id: str
    rank: int
    final_score: float
    match_result: MatchResult
    score_breakdown: dict[str, float] = field(default_factory=dict)


@dataclass(frozen=True)
class RecommendationExplanation:
    """Human-readable, grounded explanation for why an opportunity was recommended."""

    opportunity_id: str
    language: str
    summary: str
    reasons: tuple[str, ...] = ()
    caveats: tuple[str, ...] = ()


@dataclass(frozen=True)
class EvaluationSample:
    """Single labeled query sample for offline ranking & matching evaluation."""

    seeker_id: str
    recommended_ids: tuple[str, ...]
    relevant_ids: frozenset[str]
    constraint_satisfied_flags: tuple[bool, ...] = ()


@dataclass(frozen=True)
class EvaluationReport:
    """Aggregated offline evaluation metrics across a benchmark dataset."""

    k: int
    sample_count: int
    precision_at_k: float
    recall_at_k: float
    ndcg_at_k: float
    constraint_satisfaction_rate: float


# --- Module 2: Customer Discovery & Hybrid Matching Contracts ---


@dataclass(frozen=True)
class ExtractedCustomerQuery:
    """Structured requirements extracted deterministically from a customer query."""

    raw_query: str
    category: str | None = None
    category_confident: bool = False
    keywords: tuple[str, ...] = ()
    location: str | None = None
    max_budget: float | None = None
    quantity: str | None = None
    availability_requirement: str | None = None
    additional_preferences: tuple[str, ...] = ()
    uncertain_fields: tuple[str, ...] = ()
    clarification_messages: tuple[str, ...] = ()
    is_unrecognized: bool = False


@dataclass(frozen=True)
class CustomerRequirements:
    """Confirmed or manually edited customer search constraints and preferences."""

    raw_query: str = ""
    category: str | None = None
    keywords: tuple[str, ...] = ()
    location: str | None = None
    max_budget: float | None = None
    quantity: str | None = None
    availability_requirement: str | None = None
    additional_preferences: tuple[str, ...] = ()


@dataclass(frozen=True)
class DiscoverableOpportunity:
    """Canonical representation of a listing for Stage A-D customer matching."""

    opportunity_id: str
    provider_id: str
    title: str
    category: str
    description: str
    status: str
    is_archived: bool = False
    offerings: tuple[str, ...] = ()
    required_skills: tuple[str, ...] = ()
    language_requirements: tuple[str, ...] = ()
    compensation_min: float | None = None
    compensation_max: float | None = None
    compensation_unit: str | None = None
    state: str | None = None
    district: str | None = None
    block: str | None = None
    village_or_panchayat: str | None = None
    pincode: str | None = None
    service_area: str | None = None
    capacity_or_quantity: str | None = None
    seasonal_availability: str | None = None
    working_delivery_conditions: str | None = None
    organization_name: str = ""
    provider_type: str = ""
    provider_total_impressions: int = 0
    listing_impressions: int = 0
    listing_enquiries: int = 0


@dataclass(frozen=True)
class DiscoveryMatchCandidate:
    """Result of Stage A eligibility filtering + Stage B-D scoring & explanation."""

    opportunity: DiscoverableOpportunity
    is_eligible: bool
    exclusion_reasons: tuple[str, ...] = ()
    qualifications: tuple[str, ...] = ()
    preference_score: float = 0.0
    location_score: float = 0.0
    availability_score: float = 0.0
    category_score: float = 0.0
    opportunity_score: float = 0.0
    final_score: float = 0.0
    matched_keywords: tuple[str, ...] = ()
    explanation_reasons: tuple[str, ...] = ()


@dataclass(frozen=True)
class DiscoveryOutcome:
    """Complete output of the hybrid discovery matching engine."""

    recommendations: tuple[DiscoveryMatchCandidate, ...]
    total_evaluated: int
    total_eligible: int
    excluded_summary: dict[str, int] = field(default_factory=dict)
    suggested_actions: tuple[str, ...] = ()
    algorithm_version: str = "hybrid-community-v1"

