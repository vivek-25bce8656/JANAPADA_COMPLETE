"""Tests for Telugu and Hindi deterministic AI extraction and localized clarification prompts."""

from ai.contracts import RawListingInput
from ai.extraction import DeterministicListingExtractor
from ai.listing_assistant import DeterministicListingAssistant
from ai.query_extraction import CustomerRequirementExtractor


def test_telugu_and_hindi_listing_extraction_and_clarifications() -> None:
    assistant = DeterministicListingAssistant()

    # Telugu dairy description without price -> dairy category + Telugu clarifications + no invented price
    te_input = RawListingInput(
        raw_text="మా గ్రామంలో స్వచ్ఛమైన ఆవు పాలు మరియు నెయ్యి అందుబాటులో ఉన్నాయి. తెలుగులో సంప్రదించండి.",
        source_language="te",
        district="West Godavari",
    )
    te_result = assistant.assist_with_extraction(te_input)
    assert te_result.draft.category == "dairy_allied_livelihoods"
    assert te_result.draft.compensation_min is None
    assert "Telugu" in te_result.draft.language_requirements
    assert "price_or_income" in te_result.missing_fields
    assert any("ధర" in q for q in te_result.draft.clarifying_questions)

    # Hindi farm product description -> agriculture category + Hindi clarifications + no invented price
    hi_input = RawListingInput(
        raw_text="हम गुंटूर के पास जैविक हल्दी पाउडर और शहद बेचते हैं। हिन्दी में बात कर सकते हैं।",
        source_language="hi",
        district="Guntur",
    )
    hi_result = assistant.assist_with_extraction(hi_input)
    assert hi_result.draft.category == "agriculture_farm_products"
    assert hi_result.draft.compensation_min is None
    assert "Hindi" in hi_result.draft.language_requirements
    assert "price_or_income" in hi_result.missing_fields
    assert any("मूल्य" in q for q in hi_result.draft.clarifying_questions)


def test_deterministic_extractor_does_not_fabricate_on_vague_indic_text() -> None:
    extractor = DeterministicListingExtractor()
    vague = extractor.extract_structured_listing(
        RawListingInput(
            raw_text="మా వద్ద స్థానిక సహాయం అందుబాటులో ఉంది.",
            source_language="te",
        )
    )
    assert vague.draft.compensation_min is None
    assert vague.draft.capacity_or_quantity is None
    assert vague.draft.seasonal_availability is None
    assert "price_or_income" in vague.missing_fields


def test_telugu_and_hindi_customer_query_keyword_extraction() -> None:
    extractor = CustomerRequirementExtractor()

    te_q = extractor.extract("సేంద్రియ పసుపు 5 kg under ₹500")
    assert te_q.category == "agriculture_farm_products"
    assert te_q.max_budget == 500.0
    assert te_q.quantity == "5 kg"
    assert "పసుపు" in te_q.keywords

    hi_q = extractor.extract("हस्तशिल्प साड़ी ₹800 तक")
    assert hi_q.category == "arts_handicrafts"
    assert "साड़ी" in hi_q.keywords
