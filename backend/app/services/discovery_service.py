"""Customer discovery, requirement extraction, matching, analytics, and evaluation services."""

from datetime import datetime, timezone
from pathlib import Path
import sys
import uuid

from fastapi import status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.db.models import (
    DiscoverySearch,
    EnquiryStatus,
    ListingEnquiry,
    ListingEvent,
    Opportunity,
    OpportunityStatus,
    ProviderProfile,
    RecommendationImpression,
)
from app.schemas.discovery import (
    BenchmarkSystemRead,
    CategoryConversionItem,
    ComponentScoresRead,
    DiscoveryAnalyticsResponse,
    DiscoveryMatchRequest,
    DiscoveryMatchResponse,
    EvaluationBenchmarkResponse,
    ExtractRequirementsResponse,
    GeographicDistributionItem,
    ProviderExposureItem,
    RankingFormulaWeightsRead,
    RecommendedListingCard,
    SuggestedAlternativeAction,
)
from app.schemas.provider import LocationRead

# Ensure repository root is importable
_REPO_ROOT = str(Path(__file__).resolve().parents[3])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from ai.contracts import CustomerRequirements, DiscoverableOpportunity  # noqa: E402
from ai.evaluation import compare_baseline_vs_proposed  # noqa: E402
from ai.explanations import GroundedDiscoveryExplanationGenerator  # noqa: E402
from ai.matching import (  # noqa: E402
    HybridDiscoveryMatcher,
    is_immediate_availability_requirement,
    is_supported_category,
    normalize_category,
)
from ai.query_extraction import (  # noqa: E402
    SUPPORTED_CATEGORIES,
    CustomerRequirementExtractor,
)
from ai.ranking import (  # noqa: E402
    DEFAULT_RANKING_WEIGHTS,
    CommunityAwareDiscoveryRanker,
)

CATEGORY_LABELS: dict[str, str] = {
    "agriculture_farm_products": "Agriculture and Farm Products",
    "dairy_allied_livelihoods": "Dairy and Allied Livelihoods",
    "traditional_food": "Traditional Food",
    "arts_handicrafts": "Arts and Handicrafts",
    "rural_experiences_tourism": "Rural Experiences and Tourism",
    "local_services": "Local Services",
    "training_skill_opportunities": "Training and Skill Opportunities",
}


def extract_customer_requirements(query: str) -> ExtractRequirementsResponse:
    """Run deterministic requirement extraction on a natural-language customer query."""
    extractor = CustomerRequirementExtractor()
    extracted = extractor.extract(query)
    return ExtractRequirementsResponse(
        raw_query=extracted.raw_query,
        category=extracted.category,
        category_confident=extracted.category_confident,
        keywords=list(extracted.keywords),
        location=extracted.location,
        max_budget=extracted.max_budget,
        quantity=extracted.quantity,
        availability_requirement=extracted.availability_requirement,
        additional_preferences=list(extracted.additional_preferences),
        uncertain_fields=list(extracted.uncertain_fields),
        clarification_messages=list(extracted.clarification_messages),
        is_unrecognized=extracted.is_unrecognized,
    )


def _load_provider_impression_counts(db: Session) -> dict[uuid.UUID, int]:
    rows = db.execute(
        select(
            RecommendationImpression.provider_id,
            func.count(RecommendationImpression.id),
        ).group_by(RecommendationImpression.provider_id)
    ).all()
    return {row[0]: int(row[1]) for row in rows}


def _to_discoverable_opportunity(
    opp: Opportunity,
    provider_impressions: dict[uuid.UUID, int],
) -> DiscoverableOpportunity:
    loc = opp.location or opp.provider.location
    return DiscoverableOpportunity(
        opportunity_id=str(opp.id),
        provider_id=str(opp.provider_id),
        title=opp.title,
        category=opp.category.value,
        description=opp.description,
        status=opp.status.value,
        is_archived=opp.is_archived,
        offerings=tuple(opp.offerings or ()),
        required_skills=tuple(opp.required_skills or ()),
        language_requirements=tuple(opp.language_requirements or ()),
        compensation_min=opp.compensation_min,
        compensation_max=opp.compensation_max,
        compensation_unit=opp.compensation_unit,
        state=loc.state if loc else None,
        district=loc.district if loc else None,
        block=loc.block if loc else None,
        village_or_panchayat=loc.village_or_panchayat if loc else None,
        pincode=loc.pincode if loc else None,
        service_area=opp.service_area or opp.provider.service_area_description,
        capacity_or_quantity=opp.capacity_or_quantity,
        seasonal_availability=opp.seasonal_availability,
        working_delivery_conditions=opp.working_delivery_conditions,
        organization_name=opp.provider.organization_name,
        provider_type=opp.provider.provider_type.value,
        provider_total_impressions=provider_impressions.get(opp.provider_id, 0),
    )


def _build_no_match_guidance(
    payload: DiscoveryMatchRequest,
    excluded_summary: dict[str, int],
    verified_listings: list[Opportunity],
) -> tuple[str, list[SuggestedAlternativeAction]]:
    suggestions: list[SuggestedAlternativeAction] = []

    if not verified_listings:
        return (
            "There are currently no verified rural opportunity listings available in the network.",
            [
                SuggestedAlternativeAction(
                    action_key="browse_categories",
                    label="Explore Livelihood Categories",
                    description="View supported rural categories while providers complete verification.",
                )
            ],
        )

    reasons: list[str] = []
    if excluded_summary.get("price_exceeds_budget", 0) > 0 and payload.max_budget is not None:
        prices = [
            opp.compensation_min
            for opp in verified_listings
            if opp.compensation_min is not None
        ]
        min_price = min(prices) if prices else None
        if min_price is not None and min_price > payload.max_budget:
            reasons.append(
                f"Your maximum budget of ₹{payload.max_budget:g} is below available verified listing prices (lowest available starts at ₹{min_price:g})."
            )
        else:
            reasons.append(
                f"Available listings in your selected filters exceed your ₹{payload.max_budget:g} budget."
            )
        suggestions.append(
            SuggestedAlternativeAction(
                action_key="clear_budget",
                label="Increase or Clear Max Budget",
                description="Remove or raise the maximum budget constraint to see eligible providers.",
            )
        )

    if excluded_summary.get("location_mismatch", 0) > 0 and payload.location:
        reasons.append(
            f"No verified listings matched your location '{payload.location}' together with your other criteria."
        )
        suggestions.append(
            SuggestedAlternativeAction(
                action_key="clear_location",
                label="Broaden Location",
                description=f"Search across all districts instead of restricting to '{payload.location}'.",
            )
        )

    if excluded_summary.get("category_mismatch", 0) > 0 and payload.category:
        reasons.append(
            "No listings in the selected category matched all of your remaining constraints."
        )
        suggestions.append(
            SuggestedAlternativeAction(
                action_key="clear_category",
                label="Search All Categories",
                description="Remove the category restriction to discover related rural opportunities.",
            )
        )

    if excluded_summary.get("availability_mismatch", 0) > 0 and payload.availability_requirement:
        if is_immediate_availability_requirement(payload.availability_requirement):
            reasons.append(
                "Immediate availability has not been explicitly confirmed by any matching provider "
                "(general descriptions such as 'year-round', 'seasonal', 'subject to stock availability', "
                "or unknown availability do not confirm current stock or immediate delivery). "
                "You can contact providers directly to confirm stock or choose a broader availability preference."
            )
            suggestions.append(
                SuggestedAlternativeAction(
                    action_key="clear_availability",
                    label="Choose Broader Availability & Contact Provider",
                    description="Clear the strict immediate requirement to view matching listings and send an enquiry to confirm current stock.",
                )
            )
        else:
            reasons.append(
                f"No eligible listings matched your availability requirement '{payload.availability_requirement}'."
            )
            suggestions.append(
                SuggestedAlternativeAction(
                    action_key="clear_availability",
                    label="Relax Availability Filter",
                    description="Clear the seasonal/time availability preference to review more listings.",
                )
            )

    if (
        excluded_summary.get("insufficient_keyword_relevance", 0) > 0
        or excluded_summary.get("insufficient_preference_relevance", 0) > 0
    ):
        reasons.append(
            "Your search terms were too specific or did not match any verified rural offerings reliably."
        )
        suggestions.append(
            SuggestedAlternativeAction(
                action_key="broaden_keywords",
                label="Simplify Keywords",
                description="Use simpler product or service words (e.g. 'turmeric', 'milk', 'homestay', 'handicrafts').",
            )
        )

    if not reasons:
        reasons.append(
            "No verified listings satisfied all active constraints simultaneously."
        )
        suggestions.append(
            SuggestedAlternativeAction(
                action_key="reset_filters",
                label="Reset All Filters",
                description="Browse all currently verified rural opportunities.",
            )
        )

    return " ".join(reasons), suggestions


def _weights_schema() -> RankingFormulaWeightsRead:
    w = DEFAULT_RANKING_WEIGHTS
    return RankingFormulaWeightsRead(
        w1_preference=w.w1_preference,
        w2_location=w.w2_location,
        w3_availability=w.w3_availability,
        w4_category=w.w4_category,
        w5_opportunity=w.w5_opportunity,
        formula="R = w1(P) + w2(L) + w3(A) + w4(C) + w5(O)",
    )


def _build_card_from_candidate(
    cand,
    opp_by_id: dict[str, Opportunity],
) -> RecommendedListingCard:
    opp = opp_by_id[cand.opportunity.opportunity_id]
    provider = opp.provider
    loc = opp.location or provider.location
    norm_cat = normalize_category(opp.category.value) or opp.category.value
    return RecommendedListingCard(
        listing_id=opp.id,
        provider_id=opp.provider_id,
        title=opp.title,
        category=opp.category.value,
        category_label=CATEGORY_LABELS.get(norm_cat, opp.category.value),
        description=opp.description,
        offerings=list(opp.offerings or []),
        location=LocationRead.model_validate(loc) if loc else None,
        service_area=opp.service_area or provider.service_area_description,
        compensation_min=opp.compensation_min,
        compensation_max=opp.compensation_max,
        compensation_unit=opp.compensation_unit,
        seasonal_availability=opp.seasonal_availability,
        capacity_or_quantity=opp.capacity_or_quantity,
        organization_name=provider.organization_name,
        provider_type=provider.provider_type.value,
        preferred_contact_channel=provider.preferred_contact_channel,
        public_contact_phone=(
            provider.contact_phone if provider.show_phone_publicly else None
        ),
        public_contact_email=(
            provider.contact_email if provider.show_email_publicly else None
        ),
        photo_urls=list(opp.photo_urls or []),
        match_score=cand.final_score,
        component_scores=ComponentScoresRead(
            preference_relevance=cand.preference_score,
            location_suitability=cand.location_score,
            availability_suitability=cand.availability_score,
            category_relevance=cand.category_score,
            opportunity_contribution=cand.opportunity_score,
        ),
        explanation_reasons=list(cand.explanation_reasons),
        qualifications=list(cand.qualifications),
        matched_keywords=list(cand.matched_keywords),
    )


def run_customer_matching(
    db: Session,
    payload: DiscoveryMatchRequest,
) -> DiscoveryMatchResponse:
    """Execute Stage A-D matching, persist search & impressions, and return results."""
    # Validate category explicitly if provided
    if payload.category and not is_supported_category(payload.category):
        raise AppError(
            f"Unsupported category '{payload.category}'. Supported categories: {', '.join(SUPPORTED_CATEGORIES)}.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="unsupported_category",
        )

    # Extract requirements automatically only if query is present and structured fields were omitted
    extracted_summary: dict = {}
    keywords = list(payload.keywords)
    category = payload.category
    location = payload.location
    max_budget = payload.max_budget
    quantity = payload.quantity
    availability = payload.availability_requirement
    preferences = list(payload.additional_preferences)

    if payload.raw_query.strip():
        extractor = CustomerRequirementExtractor()
        ext = extractor.extract(payload.raw_query)
        extracted_summary = {
            "category": ext.category,
            "category_confident": ext.category_confident,
            "keywords": list(ext.keywords),
            "location": ext.location,
            "max_budget": ext.max_budget,
            "quantity": ext.quantity,
            "availability_requirement": ext.availability_requirement,
            "additional_preferences": list(ext.additional_preferences),
            "is_unrecognized": ext.is_unrecognized,
        }
        if not keywords:
            keywords = list(ext.keywords)
        if not category and ext.category_confident:
            category = ext.category
        if not location:
            location = ext.location
        if max_budget is None:
            max_budget = ext.max_budget
        if not quantity:
            quantity = ext.quantity
        if not availability:
            availability = ext.availability_requirement
        if not preferences:
            preferences = list(ext.additional_preferences)

    requirements = CustomerRequirements(
        raw_query=payload.raw_query.strip(),
        category=category,
        keywords=tuple(keywords),
        location=location,
        max_budget=max_budget,
        quantity=quantity,
        availability_requirement=availability,
        additional_preferences=tuple(preferences),
    )

    # Load all verified non-archived opportunities (plus inspect full table only for verified pool)
    verified_listings = (
        db.execute(
            select(Opportunity).where(
                Opportunity.status == OpportunityStatus.VERIFIED,
                Opportunity.is_archived.is_(False),
            )
        )
        .scalars()
        .all()
    )

    provider_impressions = _load_provider_impression_counts(db)
    opp_by_id = {str(opp.id): opp for opp in verified_listings}
    discoverable = [
        _to_discoverable_opportunity(opp, provider_impressions)
        for opp in verified_listings
    ]

    matcher = HybridDiscoveryMatcher()
    ranker = CommunityAwareDiscoveryRanker()
    explainer = GroundedDiscoveryExplanationGenerator()

    evaluated = [matcher.evaluate_candidate(requirements, item) for item in discoverable]
    eligible = [cand for cand in evaluated if cand.is_eligible]

    excluded_summary: dict[str, int] = {}
    for cand in evaluated:
        if not cand.is_eligible:
            for reason in cand.exclusion_reasons:
                excluded_summary[reason] = excluded_summary.get(reason, 0) + 1

    ranked = ranker.rank(eligible, limit=payload.offset + payload.limit)
    explained = [explainer.explain(requirements, cand) for cand in ranked]
    paged = explained[payload.offset : payload.offset + payload.limit]

    effective_request = DiscoveryMatchRequest(
        raw_query=payload.raw_query,
        category=category,
        keywords=keywords,
        location=location,
        max_budget=max_budget,
        quantity=quantity,
        availability_requirement=availability,
        additional_preferences=preferences,
        limit=payload.limit,
        offset=payload.offset,
    )

    search_row = DiscoverySearch(
        raw_query=payload.raw_query.strip() or None,
        extracted_requirements=extracted_summary,
        applied_filters=effective_request.model_dump(),
        total_eligible=len(eligible),
        returned_count=len(paged),
        algorithm_version="hybrid-community-v1",
    )
    db.add(search_row)
    db.flush()

    cards: list[RecommendedListingCard] = []
    for idx, cand in enumerate(paged, start=payload.offset + 1):
        card = _build_card_from_candidate(cand, opp_by_id)
        cards.append(card)
        db.add(
            RecommendationImpression(
                search_id=search_row.id,
                opportunity_id=card.listing_id,
                provider_id=card.provider_id,
                rank_position=idx,
                final_score=card.match_score,
                component_scores=card.component_scores.model_dump(),
                explanation_reasons=card.explanation_reasons,
            )
        )

    db.commit()

    no_match_reason: str | None = None
    suggested_actions: list[SuggestedAlternativeAction] = []
    if not cards:
        no_match_reason, suggested_actions = _build_no_match_guidance(
            effective_request, excluded_summary, verified_listings
        )

    return DiscoveryMatchResponse(
        search_id=search_row.id,
        algorithm_version="hybrid-community-v1",
        weights=_weights_schema(),
        applied_requirements=effective_request,
        total_evaluated=len(discoverable),
        total_eligible=len(eligible),
        returned_count=len(cards),
        limit=payload.limit,
        offset=payload.offset,
        matches=cards,
        no_match_reason=no_match_reason,
        suggested_actions=suggested_actions,
        excluded_summary=excluded_summary,
    )


def get_saved_search_results(
    db: Session,
    search_id: uuid.UUID,
    *,
    limit: int = 10,
    offset: int = 0,
) -> DiscoveryMatchResponse:
    """Retrieve persisted recommendation results for an earlier search ID."""
    search_row = db.get(DiscoverySearch, search_id)
    if search_row is None:
        raise AppError(
            "Discovery search record not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="search_not_found",
        )

    impressions = (
        db.execute(
            select(RecommendationImpression)
            .where(RecommendationImpression.search_id == search_id)
            .order_by(RecommendationImpression.rank_position.asc())
            .offset(offset)
            .limit(limit)
        )
        .scalars()
        .all()
    )

    cards: list[RecommendedListingCard] = []
    for imp in impressions:
        opp = imp.opportunity
        if opp is None or opp.is_archived or opp.status != OpportunityStatus.VERIFIED:
            continue
        provider = opp.provider
        loc = opp.location or provider.location
        norm_cat = normalize_category(opp.category.value) or opp.category.value
        scores = imp.component_scores or {}
        cards.append(
            RecommendedListingCard(
                listing_id=opp.id,
                provider_id=opp.provider_id,
                title=opp.title,
                category=opp.category.value,
                category_label=CATEGORY_LABELS.get(norm_cat, opp.category.value),
                description=opp.description,
                offerings=list(opp.offerings or []),
                location=LocationRead.model_validate(loc) if loc else None,
                service_area=opp.service_area or provider.service_area_description,
                compensation_min=opp.compensation_min,
                compensation_max=opp.compensation_max,
                compensation_unit=opp.compensation_unit,
                seasonal_availability=opp.seasonal_availability,
                capacity_or_quantity=opp.capacity_or_quantity,
                organization_name=provider.organization_name,
                provider_type=provider.provider_type.value,
                preferred_contact_channel=provider.preferred_contact_channel,
                public_contact_phone=(
                    provider.contact_phone if provider.show_phone_publicly else None
                ),
                public_contact_email=(
                    provider.contact_email if provider.show_email_publicly else None
                ),
                photo_urls=list(opp.photo_urls or []),
                match_score=imp.final_score,
                component_scores=ComponentScoresRead(
                    preference_relevance=float(scores.get("preference_relevance", 0.0)),
                    location_suitability=float(scores.get("location_suitability", 0.0)),
                    availability_suitability=float(scores.get("availability_suitability", 0.0)),
                    category_relevance=float(scores.get("category_relevance", 0.0)),
                    opportunity_contribution=float(scores.get("opportunity_contribution", 0.0)),
                ),
                explanation_reasons=list(imp.explanation_reasons or []),
            )
        )

    applied = DiscoveryMatchRequest(**(search_row.applied_filters or {}))
    return DiscoveryMatchResponse(
        search_id=search_row.id,
        algorithm_version=search_row.algorithm_version,
        weights=_weights_schema(),
        applied_requirements=applied,
        total_evaluated=search_row.total_eligible,
        total_eligible=search_row.total_eligible,
        returned_count=len(cards),
        limit=limit,
        offset=offset,
        matches=cards,
    )


def record_discovery_event(
    db: Session,
    *,
    opportunity_id: uuid.UUID,
    event_type: str,
    search_id: uuid.UUID | None = None,
) -> None:
    """Record a genuine recommendation click or view event for a verified listing."""
    listing = db.get(Opportunity, opportunity_id)
    if (
        listing is None
        or listing.status != OpportunityStatus.VERIFIED
        or listing.is_archived
    ):
        raise AppError(
            "Verified opportunity listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    db.add(
        ListingEvent(
            opportunity_id=listing.id,
            event_type=event_type,
            metadata_json={"search_id": str(search_id)} if search_id else {},
        )
    )
    db.commit()


def compute_discovery_analytics(db: Session) -> DiscoveryAnalyticsResponse:
    """Compute genuine provider fairness and recommendation impression analytics."""
    verified_listings = (
        db.execute(
            select(Opportunity).where(
                Opportunity.status == OpportunityStatus.VERIFIED,
                Opportunity.is_archived.is_(False),
            )
        )
        .scalars()
        .all()
    )

    eligible_provider_ids = {opp.provider_id for opp in verified_listings}
    total_searches = db.execute(select(func.count(DiscoverySearch.id))).scalar_one() or 0
    total_impressions = (
        db.execute(select(func.count(RecommendationImpression.id))).scalar_one() or 0
    )

    # Impression distribution across providers
    imp_rows = db.execute(
        select(
            RecommendationImpression.provider_id,
            func.count(RecommendationImpression.id),
        ).group_by(RecommendationImpression.provider_id)
    ).all()

    provider_names: dict[uuid.UUID, str] = {}
    if imp_rows:
        p_ids = [row[0] for row in imp_rows]
        providers = (
            db.execute(select(ProviderProfile).where(ProviderProfile.id.in_(p_ids)))
            .scalars()
            .all()
        )
        provider_names = {p.id: p.organization_name for p in providers}

    distribution: list[ProviderExposureItem] = []
    hhi = 0.0
    top_share = 0.0
    for pid, count in sorted(imp_rows, key=lambda r: r[1], reverse=True):
        share = (count / total_impressions) if total_impressions > 0 else 0.0
        hhi += share ** 2
        if share > top_share:
            top_share = share
        distribution.append(
            ProviderExposureItem(
                provider_id=pid,
                organization_name=provider_names.get(pid, "Provider"),
                impressions_count=int(count),
                share_percentage=round(share * 100.0, 2),
            )
        )

    # Category coverage & conversion where sufficient data exists
    cat_imp_rows = db.execute(
        select(Opportunity.category, func.count(RecommendationImpression.id))
        .join(
            RecommendationImpression,
            RecommendationImpression.opportunity_id == Opportunity.id,
        )
        .group_by(Opportunity.category)
    ).all()
    cat_impressions: dict[str, int] = {}
    for cat_enum, cnt in cat_imp_rows:
        norm = normalize_category(cat_enum.value) or cat_enum.value
        cat_impressions[norm] = cat_impressions.get(norm, 0) + int(cnt)

    cat_enq_rows = db.execute(
        select(Opportunity.category, func.count(ListingEnquiry.id))
        .join(ListingEnquiry, ListingEnquiry.opportunity_id == Opportunity.id)
        .where(
            ListingEnquiry.consent_withdrawn.is_(False),
            ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
        )
        .group_by(Opportunity.category)
    ).all()
    cat_enquiries: dict[str, int] = {}
    for cat_enum, cnt in cat_enq_rows:
        norm = normalize_category(cat_enum.value) or cat_enum.value
        cat_enquiries[norm] = cat_enquiries.get(norm, 0) + int(cnt)

    all_seen_cats = sorted(set(cat_impressions) | set(cat_enquiries))
    category_breakdown: list[CategoryConversionItem] = []
    for cat_key in all_seen_cats:
        imps = cat_impressions.get(cat_key, 0)
        enqs = cat_enquiries.get(cat_key, 0)
        if imps >= 5:
            conv = round(enqs / imps, 4)
            note = None
        else:
            conv = None
            note = "Insufficient impression volume (< 5 impressions) to report reliable conversion rate."
        category_breakdown.append(
            CategoryConversionItem(
                category=cat_key,
                category_label=CATEGORY_LABELS.get(cat_key, cat_key),
                impressions_count=imps,
                enquiries_count=enqs,
                conversion_rate=conv,
                note=note,
            )
        )

    # Geographic distribution across verified non-archived listings & recorded impressions
    imp_by_opp_rows = db.execute(
        select(
            RecommendationImpression.opportunity_id,
            func.count(RecommendationImpression.id),
        ).group_by(RecommendationImpression.opportunity_id)
    ).all()
    imp_by_opp: dict[uuid.UUID, int] = {row[0]: int(row[1]) for row in imp_by_opp_rows}

    geo_stats: dict[tuple[str, str], dict[str, int]] = {}
    for opp in verified_listings:
        loc = opp.location or (opp.provider.location if opp.provider else None)
        district = (loc.district if loc and loc.district else None) or (
            opp.service_area or "Unspecified"
        )
        state = (loc.state if loc and loc.state else None) or "India"
        key = (district, state)
        bucket = geo_stats.setdefault(key, {"listings": 0, "impressions": 0})
        bucket["listings"] += 1
        bucket["impressions"] += imp_by_opp.get(opp.id, 0)

    geographic_breakdown = [
        GeographicDistributionItem(
            district=district,
            state=state,
            verified_listings_count=counts["listings"],
            impressions_count=counts["impressions"],
        )
        for (district, state), counts in sorted(
            geo_stats.items(),
            key=lambda item: (-item[1]["listings"], item[0][0]),
        )
    ]

    return DiscoveryAnalyticsResponse(
        eligible_providers_count=len(eligible_provider_ids),
        eligible_listings_count=len(verified_listings),
        total_searches=int(total_searches),
        total_impressions=int(total_impressions),
        providers_receiving_recommendations=len(imp_rows),
        category_coverage_count=len(cat_impressions),
        total_supported_categories=len(SUPPORTED_CATEGORIES),
        exposure_concentration_hhi=round(hhi, 4),
        top_provider_exposure_share=round(top_share, 4),
        provider_exposure_distribution=distribution,
        category_breakdown=category_breakdown,
        geographic_breakdown=geographic_breakdown,
        data_disclaimer=(
            "Metrics reflect genuine recorded database events only. "
            "No livelihood impact claims are inferred from impression counts alone."
        ),
    )


def run_evaluation_benchmark(k: int = 3) -> EvaluationBenchmarkResponse:
    """Execute reproducible synthetic comparison between Baseline and Proposed rankers."""
    report = compare_baseline_vs_proposed(k=k)
    return EvaluationBenchmarkResponse(
        is_synthetic_benchmark=report.is_synthetic_benchmark,
        note=(
            "Calculated live from a reproducible synthetic benchmark dataset comparing "
            "a popularity/keyword baseline against the constraint-aware community ranking engine."
        ),
        k=report.k,
        baseline=BenchmarkSystemRead(**report.baseline.__dict__),
        proposed=BenchmarkSystemRead(**report.proposed.__dict__),
        generated_at=datetime.now(timezone.utc),
    )
