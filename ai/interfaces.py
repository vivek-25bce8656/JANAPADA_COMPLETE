"""Abstract interfaces and exceptions for JANAPADA AI components."""

from abc import ABC, abstractmethod
from typing import Sequence

from ai.contracts import (
    CommunityContext,
    ExtractionResult,
    MatchResult,
    OpportunitySpec,
    RankedRecommendation,
    RawListingInput,
    RecommendationExplanation,
    SeekerConstraints,
    StructuredListingDraft,
)


class AIComponentNotConfiguredError(NotImplementedError):
    """Raised when an AI capability requires a model or algorithm implementation."""


class ListingAssistant(ABC):
    """Assists rural providers in turning rough ideas into complete opportunity drafts."""

    @abstractmethod
    def assist_listing_creation(
        self,
        raw_input: RawListingInput,
        existing_draft: StructuredListingDraft | None = None,
    ) -> StructuredListingDraft:
        """Produce or refine a structured draft and identify clarifying questions."""


class StructuredListingExtractor(ABC):
    """Extracts structured schema fields from unstructured provider descriptions."""

    @abstractmethod
    def extract_structured_listing(self, raw_input: RawListingInput) -> ExtractionResult:
        """Extract structured listing fields with per-field confidence scores."""


class ConstraintMatcher(ABC):
    """Evaluates hard and soft seeker-opportunity constraints."""

    @abstractmethod
    def evaluate_match(
        self, seeker: SeekerConstraints, opportunity: OpportunitySpec
    ) -> MatchResult:
        """Evaluate eligibility and skill alignment for one seeker-opportunity pair."""

    @abstractmethod
    def match_opportunities(
        self, seeker: SeekerConstraints, opportunities: Sequence[OpportunitySpec]
    ) -> list[MatchResult]:
        """Evaluate a seeker against a candidate set of opportunities."""


class CommunityRanker(ABC):
    """Ranks eligible opportunities using match quality and community trust signals."""

    @abstractmethod
    def rank_recommendations(
        self,
        seeker: SeekerConstraints,
        opportunities: Sequence[OpportunitySpec],
        matches: Sequence[MatchResult],
        community_context: CommunityContext,
    ) -> list[RankedRecommendation]:
        """Produce an ordered list of recommendations with score breakdowns."""


class ExplanationGenerator(ABC):
    """Generates transparent, grounded explanations for ranked recommendations."""

    @abstractmethod
    def generate_explanation(
        self,
        seeker: SeekerConstraints,
        opportunity: OpportunitySpec,
        recommendation: RankedRecommendation,
        target_language: str = "hi",
    ) -> RecommendationExplanation:
        """Generate a concise explanation grounded in matched skills and constraints."""
