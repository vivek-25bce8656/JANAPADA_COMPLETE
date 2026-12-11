"""Unit tests for Module 2 AI requirement extraction, matching, ranking, explanations, and evaluation."""

import pytest

from ai.contracts import CustomerRequirements, DiscoverableOpportunity
from ai.evaluation import compare_baseline_vs_proposed
from ai.explanations import GroundedDiscoveryExplanationGenerator
from ai.matching import HybridDiscoveryMatcher
from ai.query_extraction import CustomerRequirementExtractor
from ai.ranking import CommunityAwareDiscoveryRanker, RankingWeights


def test_requirement_extraction_turmeric_and_food_examples() -> None:
    extractor = CustomerRequirementExtractor()

    q1 = extractor.extract(
        "I need 5 kg of organic turmeric near Guntur under ₹800."
    )
    assert q1.is_unrecognized is False
    assert q1.category == "agriculture_farm_products"
    assert q1.category_confident is True
    assert "organic" in q1.keywords
    assert "turmeric" in q1.keywords
    assert q1.location == "Guntur"
    assert q1.quantity == "5 kg"
    assert q1.max_budget == 800.0

    q2 = extractor.extract(
        "I want a traditional village food experience for my family near Vijayawada."
    )
    assert q2.is_unrecognized is False
    assert q2.category == "traditional_food"
    assert q2.location == "Vijayawada"
    assert "family" in q2.additional_preferences

    # Unrecognized query flagged cleanly without inventing requirements
    q3 = extractor.extract("xyzzy qwerty")
    assert q3.is_unrecognized is True
    assert q3.category is None
    assert q3.max_budget is None
    assert q3.location is None


def test_location_extraction_patterns_and_keyword_exclusion() -> None:
    extractor = CustomerRequirementExtractor()

    # Exact regression case from prompt
    turmeric = extractor.extract(
        "I want to buy organic turmeric powder from a local producer near Guntur within ₹500."
    )
    assert turmeric.category == "agriculture_farm_products"
    assert turmeric.location == "Guntur"
    assert turmeric.keywords == ("organic", "turmeric", "powder")
    assert turmeric.max_budget == 500.0
    assert turmeric.additional_preferences == ("organic", "local producer")

    # Location prepositions: near, in, around, from
    for prep in ("near", "in", "around", "from"):
        res = extractor.extract(f"Looking for handmade bamboo baskets {prep} Guntur under ₹700")
        assert res.location == "Guntur"
        assert "guntur" not in res.keywords
        assert "handmade" in res.additional_preferences
        assert res.max_budget == 700.0

    # City, State format
    city_state = extractor.extract(
        "Traditional village food near Vijayawada, Andhra Pradesh within ₹600"
    )
    assert city_state.location == "Vijayawada, Andhra Pradesh"
    assert "vijayawada" not in city_state.keywords
    assert "andhra" not in city_state.keywords
    assert "pradesh" not in city_state.keywords
    assert "traditional" in city_state.additional_preferences
    assert city_state.max_budget == 600.0

    # Multi-word locations
    east_godavari = extractor.extract(
        "Need 2 kg organic honey from East Godavari under ₹900"
    )
    assert east_godavari.location == "East Godavari"
    assert east_godavari.quantity == "2 kg"
    assert east_godavari.max_budget == 900.0
    assert "east" not in east_godavari.keywords
    assert "godavari" not in east_godavari.keywords

    sri_sathya_sai = extractor.extract(
        "Dairy farm training in Sri Sathya Sai in winter"
    )
    assert sri_sathya_sai.location == "Sri Sathya Sai"
    assert sri_sathya_sai.availability_requirement == "winter"
    assert "sri" not in sri_sathya_sai.keywords
    assert "sathya" not in sri_sathya_sai.keywords
    assert "sai" not in sri_sathya_sai.keywords

    # Do not invent locations when none are mentioned
    no_loc = extractor.extract("I want organic turmeric powder from a local producer in Hindi")
    assert no_loc.location is None
    assert no_loc.keywords == ("organic", "turmeric", "powder", "hindi")
    assert no_loc.additional_preferences == ("organic", "local producer", "hindi")


def test_stage_a_hard_eligibility_filters_and_missing_info() -> None:
    matcher = HybridDiscoveryMatcher()
    req = CustomerRequirements(
        raw_query="organic turmeric near Guntur under ₹500",
        category="agriculture_farm_products",
        keywords=("organic", "turmeric"),
        location="Guntur",
        max_budget=500.0,
        availability_requirement="winter",
    )

    eligible_opp = DiscoverableOpportunity(
        opportunity_id="opp-ok",
        provider_id="p1",
        title="Organic Turmeric Powder",
        category="agriculture_farm_products",
        description="Fresh organic turmeric powder in Guntur.",
        status="verified",
        offerings=("organic turmeric",),
        compensation_min=450.0,
        district="Guntur",
        seasonal_availability="Year-round",
    )
    draft_opp = DiscoverableOpportunity(
        opportunity_id="opp-draft",
        provider_id="p2",
        title="Organic Turmeric Draft",
        category="agriculture_farm_products",
        description="Organic turmeric in Guntur.",
        status="draft",
        compensation_min=300.0,
        district="Guntur",
    )
    over_budget_opp = DiscoverableOpportunity(
        opportunity_id="opp-price",
        provider_id="p3",
        title="Expensive Organic Turmeric",
        category="agriculture_farm_products",
        description="Organic turmeric in Guntur.",
        status="verified",
        compensation_min=950.0,
        district="Guntur",
    )
    wrong_location_opp = DiscoverableOpportunity(
        opportunity_id="opp-loc",
        provider_id="p4",
        title="Sehore Organic Turmeric",
        category="agriculture_farm_products",
        description="Organic turmeric in Sehore.",
        status="verified",
        compensation_min=400.0,
        district="Sehore",
    )
    wrong_season_opp = DiscoverableOpportunity(
        opportunity_id="opp-season",
        provider_id="p5",
        title="Summer Turmeric",
        category="agriculture_farm_products",
        description="Organic turmeric in Guntur.",
        status="verified",
        compensation_min=400.0,
        district="Guntur",
        seasonal_availability="Summer (May to June)",
    )
    missing_price_avail_opp = DiscoverableOpportunity(
        opportunity_id="opp-missing",
        provider_id="p6",
        title="Village Organic Turmeric",
        category="agriculture_farm_products",
        description="Organic turmeric in Guntur.",
        status="verified",
        compensation_min=None,
        district="Guntur",
        seasonal_availability=None,
    )

    assert matcher.evaluate_candidate(req, eligible_opp).is_eligible is True
    assert "not_publicly_verified" in matcher.evaluate_candidate(req, draft_opp).exclusion_reasons
    assert "price_exceeds_budget" in matcher.evaluate_candidate(req, over_budget_opp).exclusion_reasons
    assert "location_mismatch" in matcher.evaluate_candidate(req, wrong_location_opp).exclusion_reasons
    assert "availability_mismatch" in matcher.evaluate_candidate(req, wrong_season_opp).exclusion_reasons

    # Missing price/availability must NOT be silently treated as confirmed or receive perfect score
    missing_res = matcher.evaluate_candidate(req, missing_price_avail_opp)
    assert missing_res.is_eligible is True
    assert len(missing_res.qualifications) == 2
    assert missing_res.availability_score < 0.5


def test_community_aware_ranking_promotes_less_visible_eligible_provider_and_explains() -> None:
    matcher = HybridDiscoveryMatcher()
    ranker = CommunityAwareDiscoveryRanker()
    explainer = GroundedDiscoveryExplanationGenerator()

    req = CustomerRequirements(
        raw_query="organic turmeric near Guntur under ₹500",
        category="agriculture_farm_products",
        keywords=("organic", "turmeric"),
        location="Guntur",
        max_budget=500.0,
    )

    popular = DiscoverableOpportunity(
        opportunity_id="pop-1",
        provider_id="prov-popular",
        title="Guntur Organic Turmeric Powder",
        category="agriculture_farm_products",
        description="Organic turmeric powder from Guntur FPO.",
        status="verified",
        offerings=("organic turmeric",),
        compensation_min=450.0,
        district="Guntur",
        seasonal_availability="Year-round",
        provider_total_impressions=500,
    )
    less_visible = DiscoverableOpportunity(
        opportunity_id="new-1",
        provider_id="prov-new",
        title="Guntur Organic Turmeric Powder",
        category="agriculture_farm_products",
        description="Organic turmeric powder from Guntur SHG.",
        status="verified",
        offerings=("organic turmeric",),
        compensation_min=450.0,
        district="Guntur",
        seasonal_availability="Year-round",
        provider_total_impressions=0,
    )

    candidates = [
        matcher.evaluate_candidate(req, popular),
        matcher.evaluate_candidate(req, less_visible),
    ]
    ranked = ranker.rank(candidates, limit=5)
    assert len(ranked) == 2
    assert ranked[0].opportunity.opportunity_id == "new-1"
    assert ranked[0].opportunity_score > ranked[1].opportunity_score

    explained = explainer.explain(req, ranked[0])
    assert any("less-visible eligible local provider" in r for r in explained.explanation_reasons)
    assert any("budget" in r.lower() for r in explained.explanation_reasons)
    assert any("guntur" in r.lower() for r in explained.explanation_reasons)


def test_ranking_weights_validation() -> None:
    with pytest.raises(ValueError):
        RankingWeights(w1_preference=0.9, w2_location=0.9)


def test_synthetic_benchmark_comparison_baseline_vs_proposed() -> None:
    report = compare_baseline_vs_proposed(k=3)
    assert report.is_synthetic_benchmark is True
    assert report.proposed.constraint_satisfaction_rate == 1.0
    assert report.proposed.constraint_satisfaction_rate > report.baseline.constraint_satisfaction_rate
    assert report.proposed.precision_at_k > report.baseline.precision_at_k
    assert report.proposed.mean_relevance_score >= report.baseline.mean_relevance_score
    assert report.proposed.exposure_concentration_hhi <= 0.25


def test_immediate_availability_strict_matching_cases() -> None:
    extractor = CustomerRequirementExtractor()
    extracted = extractor.extract(
        "I want organic turmeric powder near Tanuku available only for immediate delivery."
    )
    assert extracted.location == "Tanuku"
    assert extracted.availability_requirement == "immediate"
    assert extracted.keywords == ("organic", "turmeric", "powder")

    matcher = HybridDiscoveryMatcher()
    explainer = GroundedDiscoveryExplanationGenerator()

    immediate_req = CustomerRequirements(
        raw_query="I want organic turmeric powder near Tanuku available only for immediate delivery.",
        category="agriculture_farm_products",
        keywords=("organic", "turmeric", "powder"),
        location="Tanuku",
        availability_requirement="immediate",
    )

    def _make_opp(opp_id: str, availability: str | None) -> DiscoverableOpportunity:
        return DiscoverableOpportunity(
            opportunity_id=opp_id,
            provider_id=f"prov-{opp_id}",
            title="Organic Turmeric Powder",
            category="agriculture_farm_products",
            description="Fresh organic turmeric powder from Tanuku producer.",
            status="verified",
            offerings=("organic turmeric powder",),
            compensation_min=450.0,
            district="Tanuku",
            seasonal_availability=availability,
        )

    # 1. Immediate request + explicitly confirmed immediate stock -> eligible
    confirmed_opp = _make_opp("confirmed", "In stock — immediate delivery confirmed")
    confirmed_res = matcher.evaluate_candidate(immediate_req, confirmed_opp)
    assert confirmed_res.is_eligible is True
    assert confirmed_res.availability_score == 1.0
    explained = explainer.explain(immediate_req, confirmed_res)
    assert any("Explicitly confirms current stock and immediate availability" in r for r in explained.explanation_reasons)

    # 2. Immediate request + year-round availability -> ineligible
    year_round_opp = _make_opp("yr", "Year-round")
    yr_res = matcher.evaluate_candidate(immediate_req, year_round_opp)
    assert yr_res.is_eligible is False
    assert "availability_mismatch" in yr_res.exclusion_reasons

    # 3. Immediate request + unknown availability -> ineligible
    unknown_opp = _make_opp("unk", None)
    unk_res = matcher.evaluate_candidate(immediate_req, unknown_opp)
    assert unk_res.is_eligible is False
    assert "availability_mismatch" in unk_res.exclusion_reasons

    # 4. Immediate request + subject to stock availability -> ineligible
    subject_opp = _make_opp("subj", "Year-round, subject to stock availability")
    subj_res = matcher.evaluate_candidate(immediate_req, subject_opp)
    assert subj_res.is_eligible is False
    assert "availability_mismatch" in subj_res.exclusion_reasons

    # 5. General year-round request + year-round listing -> eligible
    general_req = CustomerRequirements(
        raw_query="organic turmeric powder near Tanuku",
        category="agriculture_farm_products",
        keywords=("organic", "turmeric", "powder"),
        location="Tanuku",
        availability_requirement="year-round",
    )
    gen_res = matcher.evaluate_candidate(general_req, year_round_opp)
    assert gen_res.is_eligible is True
    assert gen_res.availability_score == 1.0
