"""JANAPADA AI Package.

Decoupled domain contracts, interfaces, algorithm pipelines, and evaluation metrics
for rural livelihood intelligence. Intentionally independent of FastAPI and SQLAlchemy.
"""

from ai.contracts import (
    CommunityContext,
    ConstraintViolation,
    CustomerRequirements,
    DiscoverableOpportunity,
    DiscoveryMatchCandidate,
    DiscoveryOutcome,
    EvaluationReport,
    EvaluationSample,
    ExtractedCustomerQuery,
    ExtractionResult,
    MatchResult,
    OpportunitySpec,
    RankedRecommendation,
    RawListingInput,
    RecommendationExplanation,
    SeekerConstraints,
    StructuredListingDraft,
)
from ai.explanations import (
    GroundedDiscoveryExplanationGenerator,
    ModelBackedExplanationGenerator,
)
from ai.interfaces import (
    AIComponentNotConfiguredError,
    CommunityRanker,
    ConstraintMatcher,
    ExplanationGenerator,
    ListingAssistant,
    StructuredListingExtractor,
)
from ai.extraction import DeterministicListingExtractor
from ai.listing_assistant import DeterministicListingAssistant
from ai.matching import DeterministicConstraintMatcher, HybridDiscoveryMatcher
from ai.query_extraction import CustomerRequirementExtractor
from ai.ranking import (
    BaselineKeywordPopularityRanker,
    CommunityAwareDiscoveryRanker,
    RankingWeights,
)

__all__ = [
    "AIComponentNotConfiguredError",
    "BaselineKeywordPopularityRanker",
    "CommunityAwareDiscoveryRanker",
    "CommunityContext",
    "CommunityRanker",
    "ConstraintMatcher",
    "ConstraintViolation",
    "CustomerRequirementExtractor",
    "CustomerRequirements",
    "DeterministicConstraintMatcher",
    "DeterministicListingAssistant",
    "DeterministicListingExtractor",
    "DiscoverableOpportunity",
    "DiscoveryMatchCandidate",
    "DiscoveryOutcome",
    "EvaluationReport",
    "EvaluationSample",
    "ExplanationGenerator",
    "ExtractedCustomerQuery",
    "ExtractionResult",
    "GroundedDiscoveryExplanationGenerator",
    "HybridDiscoveryMatcher",
    "ListingAssistant",
    "MatchResult",
    "ModelBackedExplanationGenerator",
    "OpportunitySpec",
    "RankedRecommendation",
    "RankingWeights",
    "RawListingInput",
    "RecommendationExplanation",
    "SeekerConstraints",
    "StructuredListingDraft",
    "StructuredListingExtractor",
]
