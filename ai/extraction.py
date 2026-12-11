"""Structured listing extraction module.

Provides:
1. ModelBackedListingExtractor: scaffold that raises AIComponentNotConfiguredError when no LLM is connected.
2. DeterministicListingExtractor: transparent, rule-based extractor that never invents prices,
   quantities, seasonal availability, qualifications, or unstated claims.
"""

import re

from ai.contracts import ExtractionResult, RawListingInput, StructuredListingDraft
from ai.interfaces import AIComponentNotConfiguredError, StructuredListingExtractor

_CATEGORY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "dairy_allied_livelihoods": (
        "milk",
        "dairy",
        "paneer",
        "ghee",
        "curd",
        "dahi",
        "cow",
        "buffalo",
        "goat",
        "poultry",
        "livestock",
        "fodder",
        "doodh",
        "dairy farm",
        # Hindi & Telugu dairy terms
        "दूध",
        "गाय का दूध",
        "भैंस का दूध",
        "घी",
        "दही",
        "पनीर",
        "डेयरी",
        "पशुपालन",
        "పాలు",
        "ఆవు పాలు",
        "గేదె పాలు",
        "నెయ్యి",
        "పెరుగు",
        "డెయిరీ",
    ),
    "agriculture_farm_products": (
        "farm",
        "crop",
        "wheat",
        "rice",
        "paddy",
        "millet",
        "ragi",
        "bajra",
        "jowar",
        "vegetable",
        "fruit",
        "spice",
        "turmeric",
        "honey",
        "organic",
        "seed",
        "nursery",
        "harvest",
        "kisan",
        "fpo",
        "grain",
        # Hindi & Telugu farm terms
        "हल्दी",
        "चावल",
        "धान",
        "गेहूं",
        "बाजरा",
        "सब्जी",
        "सब्जियां",
        "फल",
        "शहद",
        "जैविक",
        "खेती",
        "किसान",
        "अनाज",
        "పసుపు",
        "బియ్యం",
        "వరి",
        "మిరప",
        "తేనె",
        "కూరగాయలు",
        "పండ్లు",
        "సేంద్రియ",
        "వ్యవసాయం",
        "పంట",
        "రైతు",
    ),
    "traditional_food": (
        "pickle",
        "achaar",
        "papad",
        "jaggery",
        "gur",
        "ladoo",
        "snack",
        "masala",
        "spice mix",
        "bakery",
        "traditional food",
        "homemade food",
        "millet flour",
        "sattu",
        # Hindi & Telugu food terms
        "अचार",
        "पापड़",
        "गुड़",
        "लड्डू",
        "मसाला",
        "सत्तू",
        "पारंपरिक भोजन",
        "घर का खाना",
        "ఊరగాయ",
        "బెల్లం",
        "అప్పడాలు",
        "లడ్డు",
        "సంప్రదాయ వంట",
        "ఇంటి ఆహారం",
    ),
    "arts_handicrafts": (
        "handicraft",
        "handloom",
        "weaving",
        "loom",
        "bamboo",
        "pottery",
        "terracotta",
        "embroidery",
        "artisan",
        "craft",
        "woodwork",
        "painting",
        "madhubani",
        "saree",
        "shawl",
        "basket",
        # Hindi & Telugu craft terms
        "हस्तशिल्प",
        "हथकरघा",
        "बुनाई",
        "बांस",
        "मिट्टी के बर्तन",
        "साड़ी",
        "कढ़ाई",
        "शिल्प",
        "చేనేత",
        "హస్తకళ",
        "వెదురు",
        "కుండలు",
        "చీర",
        "బొమ్మలు",
    ),
    "rural_experiences_tourism": (
        "homestay",
        "farm stay",
        "farmstay",
        "village tour",
        "eco-tourism",
        "ecotourism",
        "rural tourism",
        "guest house",
        "stay",
        "guided walk",
        "cultural experience",
        # Hindi & Telugu rural tourism terms
        "होमस्टे",
        "ग्रामीण पर्यटन",
        "गाँव की सैर",
        "హోమ్ స్టే",
        "గ్రామీణ పర్యాటకం",
        "పొలం పర్యటన",
    ),
    "training_skill_opportunities": (
        "training",
        "workshop",
        "apprentice",
        "apprenticeship",
        "course",
        "learn",
        "skill",
        "certification",
        "cohort",
        "mentor",
        # Hindi & Telugu training terms
        "प्रशिक्षण",
        "कौशल",
        "कार्यशाला",
        "कोर्स",
        "सीखें",
        "శిక్షణ",
        "నైపుణ్యం",
        "వర్క్‌షాప్",
        "కోర్సు",
    ),
    "local_services": (
        "repair",
        "electrician",
        "plumber",
        "solar",
        "tailoring",
        "stitching",
        "delivery",
        "transport",
        "mechanic",
        "mason",
        "carpenter",
        "computer",
        "csc",
        "service",
        # Hindi & Telugu service terms
        "मरम्मत",
        "सिलाई",
        "दर्जी",
        "बिजली",
        "सोलर",
        "प्लंबर",
        "सेवा",
        "మరమ్మతు",
        "టైలరింగ్",
        "కుట్టు",
        "సోలార్",
        "ఎలక్ట్రీషియన్",
        "సేవలు",
    ),
}

_LANGUAGE_PATTERNS: dict[str, str] = {
    "hindi": "Hindi",
    "hi": "Hindi",
    "हिन्दी": "Hindi",
    "हिंदी": "Hindi",
    "english": "English",
    "अंग्रेजी": "English",
    "अंग्रेज़ी": "English",
    "ఇంగ్లీష్": "English",
    "ఇంగ్లీషు": "English",
    "marathi": "Marathi",
    "मराठी": "Marathi",
    "tamil": "Tamil",
    "தமிழ்": "Tamil",
    "telugu": "Telugu",
    "తెలుగు": "Telugu",
    "kannada": "Kannada",
    "malayalam": "Malayalam",
    "bengali": "Bengali",
    "gujarati": "Gujarati",
    "odia": "Odia",
    "punjabi": "Punjabi",
    "assamese": "Assamese",
    "bhojpuri": "Bhojpuri",
}

_SKILL_KEYWORDS: tuple[str, ...] = (
    "milking",
    "dairy management",
    "quality testing",
    "organic farming",
    "harvesting",
    "food processing",
    "packaging",
    "hygiene",
    "handloom weaving",
    "embroidery",
    "tailoring",
    "stitching",
    "pottery",
    "bamboo craft",
    "carpentry",
    "solar repair",
    "electrical work",
    "hospitality",
    "cooking",
    "record keeping",
    "bookkeeping",
)

_TOOL_KEYWORDS: tuple[str, ...] = (
    "bicycle",
    "two-wheeler",
    "motorcycle",
    "sewing machine",
    "handloom",
    "pottery wheel",
    "lactometer",
    "milk can",
    "chilling unit",
    "solar toolkit",
    "smartphone",
    "tractor",
    "sprayer",
    "packaging machine",
)

_SEASONAL_PATTERNS: tuple[str, ...] = (
    r"\byear[- ]round\b",
    r"\ball[- ]year\b",
    r"\bkharif\b",
    r"\brabi\b",
    r"\bzaid\b",
    r"\bmonsoon\b",
    r"\bwinter\b",
    r"\bsummer\b",
    r"\bseasonal\b",
    r"\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s*(?:to|-|–)\s*(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b",
)

_PRICE_RANGE_RE = re.compile(
    r"(?:₹|rs\.?|inr|रु\.?|రూ\.?)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:-|to|–)\s*(?:₹|rs\.?|inr|रु\.?|రూ\.?)?\s*(\d[\d,]*(?:\.\d+)?)\s*(?:/|\bper\b)?\s*(month|day|week|kg|kilogram|litre|liter|l|piece|unit|night|person|quintal)?",
    re.IGNORECASE,
)
_PRICE_SINGLE_RE = re.compile(
    r"(?:₹|rs\.?|inr|रु\.?|రూ\.?)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:/|\bper\b)?\s*(month|day|week|kg|kilogram|litre|liter|l|piece|unit|night|person|quintal)?",
    re.IGNORECASE,
)
_CAPACITY_RE = re.compile(
    r"\b(\d[\d,]*(?:\.\d+)?\s*(?:kg|kilograms?|litres?|liters?|l\b|quintals?|tons?|rooms?|beds?|seats?|people|persons|workers|helpers|pieces|packets|jars|bottles|units)(?:\s*/\s*(?:day|week|month))?)\b",
    re.IGNORECASE,
)
_QUALIFICATION_RE = re.compile(
    r"\b((?:8th|10th|12th)\s*(?:pass)?|iti|diploma|graduate|no\s+formal\s+education(?:\s+required)?|basic\s+literacy|experience\s+in\s+[^.,;]+)\b",
    re.IGNORECASE,
)
_CONTACT_RE = re.compile(
    r"\b(whatsapp|phone\s*call|call\s+only|platform\s+enquiry|in[- ]person|morning\s+calls?|evening\s+calls?)\b",
    re.IGNORECASE,
)


def _clean_number(value: str) -> float:
    return float(value.replace(",", ""))


def _keyword_matches(text_lower: str, keyword: str) -> bool:
    if keyword.isascii():
        return bool(re.search(rf"\b{re.escape(keyword)}\b", text_lower))
    # Python \b treats Unicode combining vowel marks (e.g., Telugu/Hindi matras) as \W,
    # so match start-of-token boundary cleanly for Indic scripts.
    return bool(
        re.search(rf"(?:^|[\s,.;:!?()/'\"-]){re.escape(keyword)}", text_lower)
    )


def _infer_category(text_lower: str) -> tuple[str, float]:
    best_cat = "local_services"
    best_score = 0
    for category, keywords in _CATEGORY_KEYWORDS.items():
        hits = sum(1 for kw in keywords if _keyword_matches(text_lower, kw))
        if hits > best_score:
            best_score = hits
            best_cat = category
    if best_score == 0:
        return "local_services", 0.25
    return best_cat, min(0.95, 0.55 + 0.1 * best_score)


def _derive_title(raw_text: str, category: str) -> tuple[str, float]:
    first_sentence = re.split(r"[.\n!?]+", raw_text.strip())[0].strip()
    if 6 <= len(first_sentence) <= 90:
        return first_sentence, 0.75
    if len(first_sentence) > 90:
        truncated = first_sentence[:87].rsplit(" ", 1)[0].strip()
        return f"{truncated}...", 0.65
    readable_cat = category.replace("_", " ").title()
    return readable_cat, 0.3


class ModelBackedListingExtractor(StructuredListingExtractor):
    """Scaffold for extracting structured fields from unstructured rural job text.

    Designed for real NLP / structured-output LLM pipelines with schema validation
    and per-field confidence calibration.
    """

    def __init__(self, model_id: str | None = None) -> None:
        self.model_id = model_id

    def extract_structured_listing(self, raw_input: RawListingInput) -> ExtractionResult:
        raise AIComponentNotConfiguredError(
            "ModelBackedListingExtractor requires a configured extraction pipeline."
        )


class DeterministicListingExtractor(StructuredListingExtractor):
    """Rule-based extractor that extracts only explicitly stated facts from provider text.

    Never fabricates prices, capacities, seasonal windows, qualifications, or claims.
    """

    EXTRACTOR_VERSION = "deterministic-rule-v1"

    def extract_structured_listing(self, raw_input: RawListingInput) -> ExtractionResult:
        text = raw_input.raw_text.strip()
        if not text:
            raise ValueError("Provider description text cannot be empty.")

        text_lower = text.lower()
        confidence: dict[str, float] = {}
        missing_fields: list[str] = []

        category, cat_conf = _infer_category(text_lower)
        confidence["category"] = round(cat_conf, 2)
        if cat_conf < 0.5:
            missing_fields.append("category")

        title, title_conf = _derive_title(text, category)
        confidence["title"] = round(title_conf, 2)

        # Price / expected income extraction (never invented)
        comp_min: float | None = None
        comp_max: float | None = None
        comp_unit: str | None = None

        range_match = _PRICE_RANGE_RE.search(text)
        if range_match:
            comp_min = _clean_number(range_match.group(1))
            comp_max = _clean_number(range_match.group(2))
            if comp_min > comp_max:
                comp_min, comp_max = comp_max, comp_min
            unit = range_match.group(3)
            comp_unit = f"INR/{unit.lower()}" if unit else "INR"
            confidence["price_or_income"] = 0.9
        else:
            single_match = _PRICE_SINGLE_RE.search(text)
            if single_match:
                comp_min = _clean_number(single_match.group(1))
                unit = single_match.group(2)
                comp_unit = f"INR/{unit.lower()}" if unit else "INR"
                confidence["price_or_income"] = 0.85
            else:
                missing_fields.append("price_or_income")

        # Location / service area
        location_parts = [
            part.strip()
            for part in (raw_input.village, raw_input.block, raw_input.district)
            if part and part.strip()
        ]
        location_service_area = ", ".join(location_parts) if location_parts else None
        if location_service_area:
            confidence["location_service_area"] = 0.9
        else:
            missing_fields.append("location_service_area")

        # Quantity or capacity (only if explicitly stated)
        cap_matches = _CAPACITY_RE.findall(text)
        capacity_or_quantity = ", ".join(dict.fromkeys(m.strip() for m in cap_matches)) if cap_matches else None
        if capacity_or_quantity:
            confidence["capacity_or_quantity"] = 0.85
        else:
            missing_fields.append("capacity_or_quantity")

        # Seasonal availability (only if explicitly stated)
        seasonal_hits: list[str] = []
        for pattern in _SEASONAL_PATTERNS:
            for match in re.finditer(pattern, text, re.IGNORECASE):
                seasonal_hits.append(match.group(0).strip())
        seasonal_availability = (
            ", ".join(dict.fromkeys(seasonal_hits)) if seasonal_hits else None
        )
        if seasonal_availability:
            confidence["seasonal_availability"] = 0.85
        else:
            missing_fields.append("seasonal_availability")

        # Skills and tools/assets
        skills = tuple(
            kw
            for kw in _SKILL_KEYWORDS
            if re.search(rf"\b{re.escape(kw)}\b", text_lower)
        )
        tools = tuple(
            kw
            for kw in _TOOL_KEYWORDS
            if re.search(rf"\b{re.escape(kw)}\b", text_lower)
        )

        # Qualifications (only if explicitly stated)
        qual_matches = _QUALIFICATION_RE.findall(text)
        minimum_qualifications = (
            ", ".join(dict.fromkeys(q.strip() for q in qual_matches))
            if qual_matches
            else None
        )

        # Language requirements (only if explicitly stated)
        languages = tuple(
            dict.fromkeys(
                label
                for key, label in _LANGUAGE_PATTERNS.items()
                if len(key) > 2 and _keyword_matches(text_lower, key)
            )
        )
        if languages:
            confidence["language_requirements"] = 0.85
        else:
            missing_fields.append("language_requirements")

        # Contact preferences (only if explicitly stated)
        contact_matches = _CONTACT_RE.findall(text)
        contact_preferences = (
            ", ".join(dict.fromkeys(c.strip() for c in contact_matches))
            if contact_matches
            else None
        )
        if not contact_preferences:
            missing_fields.append("contact_preferences")

        # Merge provider-supplied clarification answers if provided
        clarifications = raw_input.clarifications or {}
        if clarifications.get("title"):
            title = clarifications["title"].strip()
            confidence["title"] = 1.0
        if clarifications.get("category"):
            category = clarifications["category"].strip()
            confidence["category"] = 1.0
            missing_fields = [f for f in missing_fields if f != "category"]
        if clarifications.get("price_or_income"):
            clar_price = clarifications["price_or_income"].strip()
            r_m = _PRICE_RANGE_RE.search(clar_price)
            s_m = _PRICE_SINGLE_RE.search(clar_price)
            if r_m:
                comp_min = _clean_number(r_m.group(1))
                comp_max = _clean_number(r_m.group(2))
                comp_unit = f"INR/{r_m.group(3).lower()}" if r_m.group(3) else "INR"
                missing_fields = [f for f in missing_fields if f != "price_or_income"]
            elif s_m:
                comp_min = _clean_number(s_m.group(1))
                comp_unit = f"INR/{s_m.group(2).lower()}" if s_m.group(2) else "INR"
                missing_fields = [f for f in missing_fields if f != "price_or_income"]
            else:
                # Try bare number like "9000" or "500 per day"
                num_m = re.search(r"(\d[\d,]*(?:\.\d+)?)", clar_price)
                if num_m:
                    comp_min = _clean_number(num_m.group(1))
                    comp_unit = clar_price
                    missing_fields = [f for f in missing_fields if f != "price_or_income"]
        if clarifications.get("location_service_area"):
            location_service_area = clarifications["location_service_area"].strip()
            missing_fields = [f for f in missing_fields if f != "location_service_area"]
        if clarifications.get("capacity_or_quantity"):
            capacity_or_quantity = clarifications["capacity_or_quantity"].strip()
            missing_fields = [f for f in missing_fields if f != "capacity_or_quantity"]
        if clarifications.get("seasonal_availability"):
            seasonal_availability = clarifications["seasonal_availability"].strip()
            missing_fields = [f for f in missing_fields if f != "seasonal_availability"]
        if clarifications.get("language_requirements"):
            languages = tuple(
                lang.strip()
                for lang in clarifications["language_requirements"].split(",")
                if lang.strip()
            )
            missing_fields = [f for f in missing_fields if f != "language_requirements"]
        if clarifications.get("contact_preferences"):
            contact_preferences = clarifications["contact_preferences"].strip()
            missing_fields = [f for f in missing_fields if f != "contact_preferences"]

        draft = StructuredListingDraft(
            title=title,
            category=category,
            description=text,
            required_skills=skills,
            constraints={
                "source_language": raw_input.source_language,
                "provider_type": raw_input.provider_type,
            },
            compensation_min=comp_min,
            compensation_max=comp_max,
            compensation_unit=comp_unit,
            offerings=(),
            location_service_area=location_service_area,
            capacity_or_quantity=capacity_or_quantity,
            seasonal_availability=seasonal_availability,
            required_tools_assets=tools,
            minimum_qualifications=minimum_qualifications,
            language_requirements=languages,
            working_delivery_conditions=None,
            contact_preferences=contact_preferences,
            original_text=text,
            engine_mode="deterministic_rule_based",
        )

        return ExtractionResult(
            draft=draft,
            field_confidence=confidence,
            missing_fields=tuple(dict.fromkeys(missing_fields)),
            extractor_version=self.EXTRACTOR_VERSION,
        )
