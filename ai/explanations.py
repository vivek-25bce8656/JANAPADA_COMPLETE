"""Recommendation explanation generation module (Module 1 + Module 2 Stage D)."""

from ai.contracts import (
    CustomerRequirements,
    DiscoveryMatchCandidate,
    OpportunitySpec,
    RankedRecommendation,
    RecommendationExplanation,
    SeekerConstraints,
)
from ai.interfaces import AIComponentNotConfiguredError, ExplanationGenerator
from ai.matching import is_immediate_availability_requirement, normalize_category

_CATEGORY_DISPLAY: dict[str, str] = {
    "agriculture_farm_products": "Agriculture and Farm Products",
    "dairy_allied_livelihoods": "Dairy and Allied Livelihoods",
    "traditional_food": "Traditional Food",
    "arts_handicrafts": "Arts and Handicrafts",
    "rural_experiences_tourism": "Rural Experiences and Tourism",
    "local_services": "Local Services",
    "training_skill_opportunities": "Training and Skill Opportunities",
}


class ModelBackedExplanationGenerator(ExplanationGenerator):
    """Scaffold for multilingual, grounded recommendation explanations (Module 1)."""

    def __init__(self, model_id: str | None = None) -> None:
        self.model_id = model_id

    def generate_explanation(
        self,
        seeker: SeekerConstraints,
        opportunity: OpportunitySpec,
        recommendation: RankedRecommendation,
        target_language: str = "hi",
    ) -> RecommendationExplanation:
        raise AIComponentNotConfiguredError(
            "ModelBackedExplanationGenerator requires a configured language template "
            "or NLG adapter."
        )


class GroundedDiscoveryExplanationGenerator:
    """Stage D explainable recommendation generator grounded strictly in listing data."""

    def explain(
        self,
        requirements: CustomerRequirements,
        candidate: DiscoveryMatchCandidate,
    ) -> DiscoveryMatchCandidate:
        opp = candidate.opportunity
        reasons: list[str] = []

        norm_req_cat = normalize_category(requirements.category)
        norm_opp_cat = normalize_category(opp.category) or opp.category
        cat_label = _CATEGORY_DISPLAY.get(norm_opp_cat, opp.category.replace("_", " ").title())

        if norm_req_cat is not None and norm_req_cat == norm_opp_cat:
            reasons.append(f"Matches your selected category ({cat_label}).")
        elif candidate.category_score >= 0.8:
            reasons.append(f"Relevant to the {cat_label} category.")

        if requirements.max_budget is not None and opp.compensation_min is not None:
            if opp.compensation_min <= requirements.max_budget:
                reasons.append(
                    f"Fits within your ₹{requirements.max_budget:g} budget (starts at ₹{opp.compensation_min:g})."
                )

        if requirements.location and candidate.location_score >= 0.8:
            loc_label = ", ".join(
                part
                for part in (opp.village_or_panchayat, opp.block, opp.district, opp.state)
                if part
            ) or (opp.service_area or requirements.location)
            reasons.append(f"Located in or serving your preferred area ({loc_label}).")

        if candidate.matched_keywords:
            shown = ", ".join(candidate.matched_keywords[:5])
            reasons.append(f"Matches your product or preference terms: {shown}.")

        if (
            requirements.availability_requirement
            and opp.seasonal_availability
            and candidate.availability_score >= 0.8
        ):
            if is_immediate_availability_requirement(requirements.availability_requirement):
                reasons.append(
                    f"Explicitly confirms current stock and immediate availability ({opp.seasonal_availability})."
                )
            else:
                reasons.append(
                    f"Matches your availability preference ({opp.seasonal_availability})."
                )

        if candidate.opportunity_score >= 0.5 and opp.provider_total_impressions <= 5:
            reasons.append(
                "Helps discover a less-visible eligible local provider."
            )

        if not reasons:
            reasons.append(
                f"Meets your active search filters in {cat_label}."
            )

        return DiscoveryMatchCandidate(
            opportunity=candidate.opportunity,
            is_eligible=candidate.is_eligible,
            exclusion_reasons=candidate.exclusion_reasons,
            qualifications=candidate.qualifications,
            preference_score=candidate.preference_score,
            location_score=candidate.location_score,
            availability_score=candidate.availability_score,
            category_score=candidate.category_score,
            opportunity_score=candidate.opportunity_score,
            final_score=candidate.final_score,
            matched_keywords=candidate.matched_keywords,
            explanation_reasons=tuple(reasons),
        )
