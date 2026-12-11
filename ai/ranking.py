"""Community-aware recommendation ranking module (Module 1 + Module 2 Stage C)."""

from dataclasses import dataclass
import math
from typing import Sequence

from ai.contracts import (
    CommunityContext,
    CustomerRequirements,
    DiscoverableOpportunity,
    DiscoveryMatchCandidate,
    MatchResult,
    OpportunitySpec,
    RankedRecommendation,
    SeekerConstraints,
)
from ai.interfaces import AIComponentNotConfiguredError, CommunityRanker
from ai.matching import HybridDiscoveryMatcher, normalize_category


@dataclass(frozen=True)
class RankingWeights:
    """Centralized, configurable weights for the documented scoring formula:

    R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)
    """

    w1_preference: float = 0.40
    w2_location: float = 0.20
    w3_availability: float = 0.10
    w4_category: float = 0.15
    w5_opportunity: float = 0.15

    def __post_init__(self) -> None:
        total = (
            self.w1_preference
            + self.w2_location
            + self.w3_availability
            + self.w4_category
            + self.w5_opportunity
        )
        if any(
            w < 0
            for w in (
                self.w1_preference,
                self.w2_location,
                self.w3_availability,
                self.w4_category,
                self.w5_opportunity,
            )
        ):
            raise ValueError("Ranking weights must be non-negative.")
        if abs(total - 1.0) > 1e-6:
            raise ValueError(f"Ranking weights must sum to 1.0 (got {total:.4f}).")


DEFAULT_RANKING_WEIGHTS = RankingWeights()


class ConfigurableCommunityRanker(CommunityRanker):
    """Interface scaffold for Module 1 seeker-opportunity ranking."""

    def __init__(self, ranker_strategy: str | None = None) -> None:
        self.ranker_strategy = ranker_strategy

    def rank_recommendations(
        self,
        seeker: SeekerConstraints,
        opportunities: Sequence[OpportunitySpec],
        matches: Sequence[MatchResult],
        community_context: CommunityContext,
    ) -> list[RankedRecommendation]:
        raise AIComponentNotConfiguredError(
            "ConfigurableCommunityRanker requires a configured ranking algorithm or "
            "calibrated scoring model."
        )


def compute_opportunity_contribution(provider_total_impressions: int) -> float:
    """Inverse-log exposure score in (0, 1] favoring less-discovered eligible providers."""
    safe_impressions = max(0, provider_total_impressions)
    return round(1.0 / (1.0 + math.log1p(safe_impressions)), 4)


class CommunityAwareDiscoveryRanker:
    """Stage C ranker balancing relevance, constraints, diversity, and provider fairness.

    Never overrides Stage A hard eligibility filters.
    """

    def __init__(self, weights: RankingWeights = DEFAULT_RANKING_WEIGHTS) -> None:
        self.weights = weights

    def rank(
        self,
        eligible_candidates: Sequence[DiscoveryMatchCandidate],
        *,
        limit: int = 20,
    ) -> list[DiscoveryMatchCandidate]:
        if not eligible_candidates:
            return []

        w = self.weights
        scored_pool: list[tuple[float, DiscoveryMatchCandidate]] = []

        for cand in eligible_candidates:
            if not cand.is_eligible:
                continue

            opp_score = compute_opportunity_contribution(
                cand.opportunity.provider_total_impressions
            )
            base_score = (
                (w.w1_preference * cand.preference_score)
                + (w.w2_location * cand.location_score)
                + (w.w3_availability * cand.availability_score)
                + (w.w4_category * cand.category_score)
                + (w.w5_opportunity * opp_score)
            )
            updated = DiscoveryMatchCandidate(
                opportunity=cand.opportunity,
                is_eligible=True,
                exclusion_reasons=(),
                qualifications=cand.qualifications,
                preference_score=cand.preference_score,
                location_score=cand.location_score,
                availability_score=cand.availability_score,
                category_score=cand.category_score,
                opportunity_score=opp_score,
                final_score=round(min(1.0, max(0.0, base_score)), 4),
                matched_keywords=cand.matched_keywords,
                explanation_reasons=cand.explanation_reasons,
            )
            scored_pool.append((updated.final_score, updated))

        # Iterative diversity-aware re-ranking to prevent a single provider from dominating
        remaining = list(scored_pool)
        selected: list[DiscoveryMatchCandidate] = []
        provider_counts: dict[str, int] = {}
        seen_categories: set[str] = set()

        while remaining and len(selected) < limit:
            best_idx = 0
            best_adjusted = -1.0
            best_cat_bonus = 0.0

            for idx, (base_r, cand) in enumerate(remaining):
                pid = cand.opportunity.provider_id
                cat = normalize_category(cand.opportunity.category) or cand.opportunity.category
                prior_count = provider_counts.get(pid, 0)
                # Decay repeated occurrences of the same provider in top-K
                saturation_factor = 0.85 ** prior_count
                cat_diversity_bonus = 0.02 if cat not in seen_categories else 0.0
                adjusted = (base_r * saturation_factor) + cat_diversity_bonus
                if adjusted > best_adjusted:
                    best_adjusted = adjusted
                    best_idx = idx
                    best_cat_bonus = cat_diversity_bonus

            _, chosen = remaining.pop(best_idx)
            pid = chosen.opportunity.provider_id
            cat = normalize_category(chosen.opportunity.category) or chosen.opportunity.category
            prior_count = provider_counts.get(pid, 0)
            provider_counts[pid] = prior_count + 1
            seen_categories.add(cat)

            adjusted_score = min(
                1.0,
                max(0.0, (chosen.final_score * (0.85 ** prior_count)) + best_cat_bonus),
            )
            # Only reflect category diversity boost in final_score if capped cleanly
            selected.append(
                DiscoveryMatchCandidate(
                    opportunity=chosen.opportunity,
                    is_eligible=True,
                    exclusion_reasons=(),
                    qualifications=chosen.qualifications,
                    preference_score=chosen.preference_score,
                    location_score=chosen.location_score,
                    availability_score=chosen.availability_score,
                    category_score=chosen.category_score,
                    opportunity_score=chosen.opportunity_score,
                    final_score=round(adjusted_score, 4),
                    matched_keywords=chosen.matched_keywords,
                    explanation_reasons=chosen.explanation_reasons,
                )
            )

        return selected


class BaselineKeywordPopularityRanker:
    """Baseline ranker for Section 11 evaluation: simple keyword match + popularity."""

    def __init__(self) -> None:
        self._matcher = HybridDiscoveryMatcher()

    def rank(
        self,
        requirements: CustomerRequirements,
        opportunities: Sequence[DiscoverableOpportunity],
        *,
        limit: int = 20,
    ) -> list[DiscoveryMatchCandidate]:
        scored: list[tuple[float, DiscoveryMatchCandidate]] = []
        for opp in opportunities:
            if opp.is_archived or opp.status.lower() != "verified":
                continue
            cand = self._matcher.evaluate_candidate(requirements, opp)
            # Baseline ignores strict budget/location/availability constraints and favors popularity
            popularity = min(
                1.0,
                math.log1p(opp.provider_total_impressions + opp.listing_enquiries * 3) / 6.0,
            )
            baseline_score = (0.65 * cand.preference_score) + (0.35 * popularity)
            if cand.preference_score > 0 or not requirements.keywords:
                scored.append(
                    (
                        baseline_score,
                        DiscoveryMatchCandidate(
                            opportunity=opp,
                            is_eligible=cand.is_eligible,
                            exclusion_reasons=cand.exclusion_reasons,
                            qualifications=cand.qualifications,
                            preference_score=cand.preference_score,
                            location_score=cand.location_score,
                            availability_score=cand.availability_score,
                            category_score=cand.category_score,
                            opportunity_score=0.0,
                            final_score=round(baseline_score, 4),
                            matched_keywords=cand.matched_keywords,
                            explanation_reasons=("Ranked by keyword overlap and popularity.",),
                        ),
                    )
                )
        scored.sort(key=lambda item: item[0], reverse=True)
        return [item[1] for item in scored[:limit]]
