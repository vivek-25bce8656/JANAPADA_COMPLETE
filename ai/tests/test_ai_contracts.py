"""Unit tests for the decoupled JANAPADA AI module."""

import pytest

from ai.contracts import (
    CommunityContext,
    EvaluationSample,
    OpportunitySpec,
    RankedRecommendation,
    RawListingInput,
    SeekerConstraints,
)
from ai.evaluation import (
    evaluate_recommendations,
    extraction_field_f1,
    ndcg_at_k,
    precision_at_k,
    recall_at_k,
)
from ai.explanations import ModelBackedExplanationGenerator
from ai.extraction import (
    DeterministicListingExtractor,
    ModelBackedListingExtractor,
)
from ai.interfaces import AIComponentNotConfiguredError
from ai.listing_assistant import (
    DeterministicListingAssistant,
    ModelBackedListingAssistant,
)
from ai.matching import DeterministicConstraintMatcher
from ai.ranking import ConfigurableCommunityRanker


def test_deterministic_constraint_matcher_eligible() -> None:
    matcher = DeterministicConstraintMatcher()
    seeker = SeekerConstraints(
        seeker_id="seeker-1",
        skills=("dairy_management", "record_keeping"),
        languages=("hi",),
        max_travel_km=15.0,
        available_hours_per_week=30.0,
        assets_owned=("bicycle",),
    )
    opportunity = OpportunitySpec(
        opportunity_id="opp-1",
        title="Milk Collection Associate",
        category="dairy_livestock",
        required_skills=("dairy_management", "milking"),
        required_languages=("hi",),
        distance_km=8.0,
        min_hours_per_week=20.0,
        required_assets=("bicycle",),
    )

    result = matcher.evaluate_match(seeker, opportunity)
    assert result.is_eligible is True
    assert result.skill_overlap_score == 0.5
    assert result.matched_skills == ("dairy_management",)
    assert result.constraint_violations == ()


def test_deterministic_constraint_matcher_hard_and_soft_violations() -> None:
    matcher = DeterministicConstraintMatcher()
    seeker = SeekerConstraints(
        seeker_id="seeker-2",
        skills=("tailoring",),
        languages=("hi",),
        max_travel_km=5.0,
        available_hours_per_week=15.0,
        assets_owned=(),
    )
    opportunity = OpportunitySpec(
        opportunity_id="opp-2",
        title="Block Craft Trainer",
        category="handicrafts",
        required_skills=("tailoring",),
        required_languages=("en",),
        distance_km=18.0,
        min_hours_per_week=25.0,
        required_assets=("sewing_machine",),
    )

    result = matcher.evaluate_match(seeker, opportunity)
    assert result.is_eligible is False
    violation_names = {v.constraint_name for v in result.constraint_violations}
    assert violation_names == {
        "max_travel_km",
        "language",
        "weekly_availability",
        "required_assets",
    }


def test_unconfigured_ai_components_raise_explicit_error() -> None:
    raw = RawListingInput(raw_text="We need 2 dairy helpers in Sehore block.")
    seeker = SeekerConstraints(seeker_id="s1")
    opp = OpportunitySpec(opportunity_id="o1", title="Helper", category="agriculture")
    match = DeterministicConstraintMatcher().evaluate_match(seeker, opp)

    with pytest.raises(AIComponentNotConfiguredError):
        ModelBackedListingAssistant().assist_listing_creation(raw)

    with pytest.raises(AIComponentNotConfiguredError):
        ModelBackedListingExtractor().extract_structured_listing(raw)

    with pytest.raises(AIComponentNotConfiguredError):
        ConfigurableCommunityRanker().rank_recommendations(
            seeker, [opp], [match], CommunityContext()
        )

    rec = RankedRecommendation(
        opportunity_id="o1",
        rank=1,
        final_score=0.8,
        match_result=match,
    )
    with pytest.raises(AIComponentNotConfiguredError):
        ModelBackedExplanationGenerator().generate_explanation(seeker, opp, rec)


def test_evaluation_metrics() -> None:
    assert precision_at_k(["a", "b", "c"], frozenset({"a", "c"}), k=3) == pytest.approx(2 / 3)
    assert recall_at_k(["a", "b", "c"], frozenset({"a", "c", "d"}), k=3) == pytest.approx(2 / 3)
    assert ndcg_at_k(["a", "b"], frozenset({"a", "b"}), k=2) == pytest.approx(1.0)
    assert extraction_field_f1(
        {"title": "Dairy Helper", "district": "Sehore"},
        {"title": "dairy helper", "district": "Sehore"},
    ) == pytest.approx(1.0)

    report = evaluate_recommendations(
        [
            EvaluationSample(
                seeker_id="s1",
                recommended_ids=("opp-1", "opp-2"),
                relevant_ids=frozenset({"opp-1", "opp-3"}),
                constraint_satisfied_flags=(True, False),
            )
        ],
        k=2,
    )
    assert report.sample_count == 1
    assert report.precision_at_k == 0.5
    assert report.recall_at_k == 0.5
    assert report.constraint_satisfaction_rate == 0.5


def test_deterministic_extractor_and_assistant_never_invent_fields() -> None:
    extractor = DeterministicListingExtractor()
    raw = RawListingInput(
        raw_text="Fresh turmeric and organic wheat available from our FPO in Sehore.",
        source_language="en",
        district="Sehore",
    )
    result = extractor.extract_structured_listing(raw)
    assert result.draft.category == "agriculture_farm_products"
    assert result.draft.compensation_min is None
    assert result.draft.capacity_or_quantity is None
    assert result.draft.seasonal_availability is None
    assert "price_or_income" in result.missing_fields
    assert "capacity_or_quantity" in result.missing_fields

    assistant = DeterministicListingAssistant()
    full_raw = RawListingInput(
        raw_text=(
            "We offer fresh cow milk 40 litres/day at ₹60/litre year-round in Hindi via WhatsApp."
        ),
        source_language="en",
        district="Sehore",
        block="Ichhawar",
        clarifications={"contact_preferences": "WhatsApp 9 AM - 6 PM"},
    )
    assisted = assistant.assist_with_extraction(full_raw)
    assert assisted.draft.category == "dairy_allied_livelihoods"
    assert assisted.draft.compensation_min == pytest.approx(60.0)
    assert assisted.draft.compensation_unit == "INR/litre"
    assert assisted.draft.capacity_or_quantity == "40 litres/day"
    assert assisted.draft.seasonal_availability == "year-round"
    assert assisted.draft.language_requirements == ("Hindi",)
    assert assisted.draft.original_text == full_raw.raw_text
    assert "WhatsApp 9 AM - 6 PM" in assisted.draft.description

    no_lang_raw = RawListingInput(
        raw_text="I sell turmeric powder in Tanuku.",
        source_language="te",
    )
    no_lang_res = extractor.extract_structured_listing(no_lang_raw)
    assert no_lang_res.draft.language_requirements == ()
    assert "language_requirements" in no_lang_res.missing_fields
