"""AI-assisted provider listing creation module.

Provides:
1. ModelBackedListingAssistant: raises AIComponentNotConfiguredError until an external LLM is configured.
2. DeterministicListingAssistant: deterministic extraction + clarification + faithful summary builder
   that preserves original meaning and never fabricates missing fields.
"""

from ai.contracts import ExtractionResult, RawListingInput, StructuredListingDraft
from ai.extraction import DeterministicListingExtractor
from ai.interfaces import AIComponentNotConfiguredError, ListingAssistant

_CLARIFICATION_PROMPTS_BY_LANG: dict[str, dict[str, str]] = {
    "en": {
        "category": "Which livelihood category fits best (e.g., Agriculture, Dairy, Traditional Food, Handicrafts, Rural Tourism, Local Services, or Training)?",
        "price_or_income": "What is the price, rate, or expected income (for example: ₹80/litre, ₹9,000/month, or ₹1,200/night)? Leave blank if not fixed.",
        "location_service_area": "Which village, block, district, or delivery radius does this cover?",
        "capacity_or_quantity": "What quantity, stock, batch size, or number of openings/rooms is available?",
        "seasonal_availability": "During which months or seasons is this available (or is it year-round)?",
        "language_requirements": "Which languages are comfortable for communication or required for the work?",
        "contact_preferences": "How should interested seekers or buyers contact you (Platform enquiry, Phone call, or WhatsApp)?",
    },
    "te": {
        "category": "ఏ జీవనోపాధి వర్గం సరిపోతుంది (వ్యవసాయం, పాల ఉత్పత్తులు, సంప్రదాయ ఆహారం, హస్తకళలు, గ్రామీణ పర్యాటకం, స్థానిక సేవలు, లేదా శిక్షణ)?",
        "price_or_income": "ధర, రేటు లేదా ఆదాయం ఎంత (ఉదా: ₹80/లీటర్, ₹9,000/నెల, లేదా ₹1,200/రాత్రి)? ఖచ్చితంగా తెలియకపోతే ఖాళీగా ఉంచండి.",
        "location_service_area": "ఇది ఏ గ్రామం, మండలం/బ్లాక్, జిల్లా లేదా సేవా ప్రాంతానికి అందుబాటులో ఉంది?",
        "capacity_or_quantity": "ప్రస్తుతం ఎంత పరిమాణం, స్టాక్ లేదా సామర్థ్యం అందుబాటులో ఉంది?",
        "seasonal_availability": "ఇది ఏ నెలలు లేదా సీజన్లలో అందుబాటులో ఉంటుంది (లేదా సంవత్సరం పొడవునా)?",
        "language_requirements": "సంప్రదించడానికి లేదా పని కోసం ఏ భాషలు అనుకూలంగా ఉంటాయి?",
        "contact_preferences": "ఆసక్తి ఉన్నవారు మిమ్మల్ని ఎలా సంప్రదించాలి (ప్లాట్‌ఫారమ్ విచారణ, ఫోన్ కాల్, లేదా వాట్సాప్)?",
    },
    "hi": {
        "category": "कौन सी आजीविका श्रेणी सबसे उपयुक्त है (कृषि, डेयरी, पारंपरिक भोजन, हस्तशिल्प, ग्रामीण पर्यटन, स्थानीय सेवाएं, या प्रशिक्षण)?",
        "price_or_income": "मूल्य, दर या अपेक्षित आय क्या है (जैसे: ₹80/लीटर, ₹9,000/माह, या ₹1,200/रात)? निश्चित न हो तो खाली छोड़ें।",
        "location_service_area": "यह किस गांव, ब्लॉक, जिले या सेवा क्षेत्र में उपलब्ध है?",
        "capacity_or_quantity": "कितनी मात्रा, स्टॉक या क्षमता उपलब्ध है?",
        "seasonal_availability": "यह किन महीनों या मौसम में उपलब्ध है (या पूरे वर्ष उपलब्ध है)?",
        "language_requirements": "संवाद या कार्य के लिए कौन सी भाषाएं उपयुक्त हैं?",
        "contact_preferences": "इच्छुक ग्राहक या व्यक्ति आपसे कैसे संपर्क करें (प्लेटफ़ॉर्म पूछताछ, फ़ोन कॉल, या व्हाट्सएप)?",
    },
}


def _normalize_prompt_language(source_language: str) -> str:
    cleaned = (source_language or "").strip().lower()
    if cleaned in {"te", "telugu"}:
        return "te"
    if cleaned in {"hi", "hindi"}:
        return "hi"
    return "en"


class ModelBackedListingAssistant(ListingAssistant):
    """Scaffold for LLM/NLP-backed rural provider listing assistance."""

    def __init__(self, model_id: str | None = None) -> None:
        self.model_id = model_id

    def assist_listing_creation(
        self,
        raw_input: RawListingInput,
        existing_draft: StructuredListingDraft | None = None,
    ) -> StructuredListingDraft:
        raise AIComponentNotConfiguredError(
            "ModelBackedListingAssistant requires a configured model backend "
            "before generating or refining provider listings."
        )


class DeterministicListingAssistant(ListingAssistant):
    """Deterministic assistant for turning simple provider notes into a reviewable draft.

    Preserves the provider's original wording and adds only explicitly extracted or
    provider-confirmed details—never inventing prices, quantities, or claims.
    """

    def __init__(self) -> None:
        self._extractor = DeterministicListingExtractor()

    def assist_with_extraction(
        self,
        raw_input: RawListingInput,
        existing_draft: StructuredListingDraft | None = None,
    ) -> ExtractionResult:
        result = self._extractor.extract_structured_listing(raw_input)
        draft = result.draft

        prompt_lang = _normalize_prompt_language(raw_input.source_language)
        prompts = _CLARIFICATION_PROMPTS_BY_LANG[prompt_lang]
        questions = tuple(
            prompts[field]
            for field in result.missing_fields
            if field in prompts
        )

        # Build a clean, faithful description preserving original meaning without inventing facts.
        lines = [raw_input.raw_text.strip()]
        facts: list[str] = []
        if draft.location_service_area:
            facts.append(f"Service area: {draft.location_service_area}")
        if draft.capacity_or_quantity:
            facts.append(f"Available quantity/capacity: {draft.capacity_or_quantity}")
        if draft.seasonal_availability:
            facts.append(f"Availability: {draft.seasonal_availability}")
        if draft.compensation_min is not None:
            if draft.compensation_max is not None:
                facts.append(
                    f"Price / expected income: INR {draft.compensation_min:g}–{draft.compensation_max:g}"
                    + (f" ({draft.compensation_unit})" if draft.compensation_unit else "")
                )
            else:
                facts.append(
                    f"Price / expected income: INR {draft.compensation_min:g}"
                    + (f" ({draft.compensation_unit})" if draft.compensation_unit else "")
                )
        if draft.language_requirements:
            facts.append(f"Languages: {', '.join(draft.language_requirements)}")
        if draft.contact_preferences:
            facts.append(f"Preferred contact: {draft.contact_preferences}")

        generated_description = lines[0]
        if facts:
            generated_description = f"{lines[0]}\n\nConfirmed Details:\n- " + "\n- ".join(facts)

        updated_draft = StructuredListingDraft(
            title=existing_draft.title if existing_draft and existing_draft.title else draft.title,
            category=draft.category,
            description=generated_description,
            required_skills=draft.required_skills,
            constraints=draft.constraints,
            compensation_min=draft.compensation_min,
            compensation_max=draft.compensation_max,
            compensation_unit=draft.compensation_unit,
            clarifying_questions=questions,
            offerings=draft.offerings,
            location_service_area=draft.location_service_area,
            capacity_or_quantity=draft.capacity_or_quantity,
            seasonal_availability=draft.seasonal_availability,
            required_tools_assets=draft.required_tools_assets,
            minimum_qualifications=draft.minimum_qualifications,
            language_requirements=draft.language_requirements,
            working_delivery_conditions=draft.working_delivery_conditions,
            contact_preferences=draft.contact_preferences,
            original_text=raw_input.raw_text.strip(),
            engine_mode="deterministic_rule_based",
        )

        return ExtractionResult(
            draft=updated_draft,
            field_confidence=result.field_confidence,
            missing_fields=result.missing_fields,
            extractor_version=result.extractor_version,
        )

    def assist_listing_creation(
        self,
        raw_input: RawListingInput,
        existing_draft: StructuredListingDraft | None = None,
    ) -> StructuredListingDraft:
        return self.assist_with_extraction(raw_input, existing_draft).draft
