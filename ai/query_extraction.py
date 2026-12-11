"""Deterministic customer requirement extraction for Module 2 discovery."""

import re

from ai.contracts import ExtractedCustomerQuery

SUPPORTED_CATEGORIES: tuple[str, ...] = (
    "agriculture_farm_products",
    "dairy_allied_livelihoods",
    "traditional_food",
    "arts_handicrafts",
    "rural_experiences_tourism",
    "local_services",
    "training_skill_opportunities",
)

_CATEGORY_KEYWORDS: dict[str, tuple[str, ...]] = {
    "agriculture_farm_products": (
        "turmeric",
        "haldi",
        "organic",
        "wheat",
        "rice",
        "paddy",
        "millet",
        "ragi",
        "bajra",
        "jowar",
        "grain",
        "spice",
        "spices",
        "vegetable",
        "vegetables",
        "fruit",
        "fruits",
        "honey",
        "seed",
        "seeds",
        "crop",
        "farm product",
        "farm products",
        "produce",
        "mango",
        "chilli",
        "pulses",
        "dal",
        "flour",
        "हल्दी",
        "चावल",
        "धान",
        "गेहूं",
        "बाजरा",
        "शहद",
        "जैविक",
        "పసుపు",
        "బియ్యం",
        "తేనె",
        "సేంద్రియ",
    ),
    "dairy_allied_livelihoods": (
        "milk",
        "cow milk",
        "buffalo milk",
        "a2 milk",
        "dairy",
        "ghee",
        "bilona",
        "paneer",
        "curd",
        "dahi",
        "butter",
        "livestock",
        "goat",
        "poultry",
        "egg",
        "eggs",
        "fodder",
        "दूध",
        "घी",
        "दही",
        "पनीर",
        "डेयरी",
        "పాలు",
        "నెయ్యి",
        "పెరుగు",
        "డెయిరీ",
    ),
    "traditional_food": (
        "traditional food",
        "village food",
        "traditional meal",
        "pickle",
        "achaar",
        "papad",
        "jaggery",
        "gur",
        "ladoo",
        "snack",
        "snacks",
        "masala",
        "sattu",
        "homemade",
        "meal",
        "tiffin",
        "thali",
        "sweets",
        "mithai",
        "अचार",
        "पापड़",
        "गुड़",
        "लड्डू",
        "पारंपरिक भोजन",
        "ఊరగాయ",
        "బెల్లం",
        "అప్పడాలు",
        "లడ్డు",
        "సంప్రదాయ వంట",
    ),
    "arts_handicrafts": (
        "handicraft",
        "handicrafts",
        "handloom",
        "weaving",
        "woven",
        "bamboo",
        "basket",
        "baskets",
        "pottery",
        "terracotta",
        "embroidery",
        "artisan",
        "craft",
        "crafts",
        "saree",
        "shawl",
        "woodwork",
        "painting",
        "madhubani",
        "kalamkari",
        "lampshade",
        "हस्तशिल्प",
        "हथकरघा",
        "बुनाई",
        "साड़ी",
        "చేనేత",
        "హస్తకళ",
        "చీర",
        "కుండలు",
    ),
    "rural_experiences_tourism": (
        "homestay",
        "home stay",
        "farm stay",
        "farmstay",
        "village tour",
        "rural tourism",
        "eco-tourism",
        "ecotourism",
        "experience",
        "food experience",
        "local guide",
        "guided tour",
        "cultural stay",
        "stay",
        "होमस्टे",
        "ग्रामीण पर्यटन",
        "హోమ్ స్టే",
        "గ్రామీణ పర్యాటకం",
    ),
    "local_services": (
        "repair",
        "electrician",
        "plumber",
        "tailor",
        "tailoring",
        "stitching",
        "solar",
        "mechanic",
        "carpenter",
        "mason",
        "delivery",
        "transport",
        "service",
        "services",
        "csc",
        "मरम्मत",
        "सिलाई",
        "दर्जी",
        "సోలార్",
        "మరమ్మతు",
        "టైలరింగ్",
    ),
    "training_skill_opportunities": (
        "training",
        "workshop",
        "course",
        "learn",
        "skill",
        "skills",
        "apprenticeship",
        "cohort",
        "certification",
        "class",
        "प्रशिक्षण",
        "कौशल",
        "శిక్షణ",
        "నైపుణ్యం",
    ),
}

_BUDGET_RE = re.compile(
    r"(?:under|within|below|up\s+to|upto|max(?:imum)?|budget(?:\s+of)?|less\s+than)\s*(?:₹|rs\.?|inr)?\s*(\d[\d,]*(?:\.\d+)?)"
    r"|(?:₹|rs\.?|inr)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:or\s+less|max(?:imum)?|budget)?",
    re.IGNORECASE,
)

_QUANTITY_RE = re.compile(
    r"\b(\d+(?:\.\d+)?\s*(?:kg|kilograms?|g|grams?|litres?|liters?|l\b|quintals?|packets?|pieces?|jars?|bottles?|rooms?|nights?|people|persons|guests|members|seats))\b"
    r"|\b(for\s+(?:my\s+family|a\s+family|\d+\s+(?:people|persons|guests|members)))\b",
    re.IGNORECASE,
)

_LOCATION_CANDIDATE_RE = re.compile(
    r"\b(?P<prep>near|around|in|at|from)\s+"
    r"(?P<phrase>[A-Za-z][A-Za-z\s-]{0,40}?"
    r"(?:,\s*(?!within\b|under\b|below\b|for\b|with\b|budget\b|near\b|in\b|around\b|at\b|from\b|and\b|or\b)[A-Za-z][A-Za-z\s-]{1,30}?)?)"
    r"(?=\s+(?:near|around|in|at|from|within|under|below|for|with|budget|during|available|₹|rs\.?|inr|\d)|[.;!?]|,\s*(?:within|under|below|for|with|budget|₹|rs\.?|inr|\d)|$)",
    re.IGNORECASE,
)

_NON_LOCATION_WORDS: frozenset[str] = frozenset(
    {
        "producer",
        "producers",
        "provider",
        "providers",
        "farmer",
        "farmers",
        "artisan",
        "artisans",
        "seller",
        "sellers",
        "vendor",
        "vendors",
        "group",
        "groups",
        "collective",
        "enterprise",
        "enterprises",
        "shg",
        "fpo",
        "msme",
        "ngo",
        "shop",
        "store",
        "market",
        "village",
        "area",
        "city",
        "town",
        "district",
        "state",
        "region",
        "home",
        "house",
        "farm",
        "budget",
        "price",
        "cost",
        "bulk",
        "cash",
        "person",
        "family",
        "winter",
        "summer",
        "monsoon",
        "kharif",
        "rabi",
        "zaid",
        "weekend",
        "weekday",
        "morning",
        "evening",
        "hindi",
        "english",
        "telugu",
        "tamil",
        "marathi",
        "kannada",
        "malayalam",
        "bengali",
        "gujarati",
        "odia",
        "punjabi",
        "assamese",
        "bhojpuri",
        "urdu",
        "india",
        "rural",
        "local",
        "nearby",
        "organic",
        "traditional",
        "handmade",
        "fresh",
        "natural",
    }
)

_LEADING_DETERMINER_RE = re.compile(
    r"^(?:a|an|the|my|our|your|this|that|any|some)\s+",
    re.IGNORECASE,
)

_PREPOSITION_PRIORITY: dict[str, int] = {
    "near": 4,
    "around": 4,
    "in": 3,
    "at": 2,
    "from": 1,
}


def _clean_location_phrase(raw_phrase: str) -> str | None:
    """Validate and normalize a candidate location phrase, rejecting non-location descriptors."""
    trimmed = raw_phrase.strip(" ,.-")
    if not trimmed:
        return None
    # Strip leading determiner only if followed by a real place; determiners like "a local producer" are rejected
    had_determiner = bool(_LEADING_DETERMINER_RE.match(trimmed))
    candidate = _LEADING_DETERMINER_RE.sub("", trimmed).strip(" ,.-")
    if not candidate:
        return None

    # Split comma-separated parts (e.g. "Vijayawada, Andhra Pradesh")
    parts = [part.strip() for part in candidate.split(",") if part.strip()]
    if not parts:
        return None

    for part in parts:
        words = re.findall(r"[A-Za-z-]+", part.lower())
        if not words or len(words) > 4:
            return None
        # Reject if it is a known non-location term (provider type, season, language, generic noun)
        if all(w in _NON_LOCATION_WORDS for w in words):
            return None
        if any(
            w in {
                "producer",
                "producers",
                "provider",
                "providers",
                "farmer",
                "farmers",
                "artisan",
                "artisans",
                "seller",
                "sellers",
                "vendor",
                "vendors",
                "shg",
                "fpo",
                "msme",
                "ngo",
                "budget",
                "price",
                "cost",
                "bulk",
                "family",
                "organic",
                "traditional",
                "handmade",
            }
            for w in words
        ):
            return None
        # Indefinite phrases like "a small village" are descriptors, not proper place names
        if had_determiner and part == parts[0] and not part[0].isupper():
            return None

    normalized_parts = [
        part.title() if part.islower() else part
        for part in parts
    ]
    return ", ".join(normalized_parts)

_AVAILABILITY_PATTERNS: tuple[tuple[str, str], ...] = (
    (r"\byear[- ]round\b|\ball[- ]year\b", "year-round"),
    (r"\bweekends?\b", "weekend"),
    (r"\bweekdays?\b", "weekday"),
    (
        r"\b(?:available\s+(?:only\s+)?for\s+)?(?:immediate(?:\s+(?:delivery|availability|fulfilment|pickup))?|immediately|today|ready\s+now|same[- ]day)\b",
        "immediate",
    ),
    (r"\bmornings?\b", "morning"),
    (r"\bevenings?\b", "evening"),
    (r"\bkharif\b", "kharif"),
    (r"\brabi\b", "rabi"),
    (r"\bzaid\b", "zaid"),
    (r"\bmonsoon\b", "monsoon"),
    (r"\bwinter\b", "winter"),
    (r"\bsummer\b", "summer"),
    (
        r"\b(january|february|march|april|may|june|july|august|september|october|november|december)\b",
        "",
    ),
)

_PREFERENCE_PHRASES: tuple[str, ...] = (
    "organic",
    "natural",
    "chemical-free",
    "local producer",
    "women-led",
    "shg",
    "fpo",
    "artisan",
    "homemade",
    "traditional",
    "fresh",
    "a2",
    "bilona",
    "family",
    "eco-friendly",
    "handmade",
    "hindi",
    "english",
    "telugu",
    "tamil",
    "marathi",
    "जैविक",
    "पारंपरिक",
    "हस्तनिर्मित",
    "సేంద్రియ",
    "సంప్రదాయ",
)

_STOP_WORDS: frozenset[str] = frozenset(
    {
        "i",
        "we",
        "my",
        "our",
        "me",
        "want",
        "need",
        "looking",
        "look",
        "find",
        "buy",
        "get",
        "book",
        "search",
        "for",
        "to",
        "a",
        "an",
        "the",
        "of",
        "from",
        "near",
        "in",
        "around",
        "at",
        "with",
        "within",
        "under",
        "below",
        "less",
        "than",
        "up",
        "budget",
        "max",
        "maximum",
        "rs",
        "inr",
        "rupees",
        "please",
        "can",
        "you",
        "is",
        "are",
        "on",
        "and",
        "or",
        "local",
        "producer",
        "provider",
        "something",
        "anything",
        "available",
        "only",
        "immediate",
        "immediately",
    }
)


def _term_matches(text_lower: str, term: str) -> bool:
    if term.isascii():
        return bool(re.search(rf"\b{re.escape(term)}\b", text_lower))
    return bool(re.search(rf"(?:^|[\s,.;:!?()/'\"-]){re.escape(term)}", text_lower))


class CustomerRequirementExtractor:
    """Extracts structured requirements deterministically from customer text.

    Never invents missing requirements. Flags ambiguous or unrecognized queries so
    customers can review and edit criteria before running matching.
    """

    def extract(self, raw_query: str) -> ExtractedCustomerQuery:
        text = raw_query.strip()
        if not text:
            return ExtractedCustomerQuery(
                raw_query="",
                uncertain_fields=("query",),
                clarification_messages=(
                    "Enter a description of what you need or select filters directly below.",
                ),
                is_unrecognized=True,
            )

        text_lower = text.lower()

        # 1. Category inference (keep confident score threshold; allow food+experience combo)
        category_scores: dict[str, int] = {}
        for category, terms in _CATEGORY_KEYWORDS.items():
            score = 0
            for term in terms:
                if _term_matches(text_lower, term):
                    # Multi-word phrases carry higher specificity
                    score += 2 if " " in term else 1
            if score > 0:
                category_scores[category] = score

        category: str | None = None
        category_confident = False
        if category_scores:
            ranked_cats = sorted(
                category_scores.items(), key=lambda item: item[1], reverse=True
            )
            top_cat, top_score = ranked_cats[0]
            # If user explicitly says "food experience" / "village food experience", favor traditional_food or tourism cleanly
            if (
                "food experience" in text_lower
                and "rural_experiences_tourism" in category_scores
                and "traditional_food" in category_scores
            ):
                category = "traditional_food"
                category_confident = True
            elif len(ranked_cats) == 1 or top_score > ranked_cats[1][1]:
                category = top_cat
                category_confident = top_score >= 1
            else:
                # Tie between two categories: surface top candidate as uncertain
                category = top_cat
                category_confident = False

        # 2. Budget extraction
        max_budget: float | None = None
        budget_match = _BUDGET_RE.search(text)
        if budget_match:
            num_str = budget_match.group(1) or budget_match.group(2)
            if num_str:
                max_budget = float(num_str.replace(",", ""))

        # 3. Quantity extraction
        quantity: str | None = None
        qty_match = _QUANTITY_RE.search(text)
        if qty_match:
            quantity = (qty_match.group(1) or qty_match.group(2)).strip()

        # 4. Location extraction (evaluate all candidates and select highest-priority valid place entity)
        location: str | None = None
        location_match_span: tuple[int, int] | None = None
        best_priority = -1
        for loc_match in _LOCATION_CANDIDATE_RE.finditer(text):
            prep = loc_match.group("prep").lower()
            cleaned_loc = _clean_location_phrase(loc_match.group("phrase"))
            if cleaned_loc is None:
                continue
            priority = _PREPOSITION_PRIORITY.get(prep, 0)
            if priority > best_priority:
                best_priority = priority
                location = cleaned_loc
                location_match_span = loc_match.span()

        # 5. Availability requirement extraction
        availability_requirement: str | None = None
        availability_match_span: tuple[int, int] | None = None
        for pattern, label in _AVAILABILITY_PATTERNS:
            m = re.search(pattern, text_lower)
            if m:
                availability_requirement = label or m.group(1).lower()
                if availability_requirement == "immediate":
                    availability_match_span = m.span()
                break

        # 6. Additional preferences
        additional_preferences = tuple(
            phrase
            for phrase in _PREFERENCE_PHRASES
            if _term_matches(text_lower, phrase)
        )

        # 7. Product/service keywords (strip matched location/availability spans, budget digits, and stopwords)
        scrubbed_chars = list(text)
        for span in (location_match_span, availability_match_span):
            if span is not None:
                for idx in range(span[0], span[1]):
                    scrubbed_chars[idx] = " "
        scrubbed = "".join(scrubbed_chars).lower()
        location_tokens: set[str] = set()
        if location:
            location_tokens = set(re.findall(r"[a-z]{2,}", location.lower()))
            scrubbed = re.sub(
                rf"\b(?:near|in|around|at|from)\s+{re.escape(location.lower())}\b",
                " ",
                scrubbed,
            )
        scrubbed = re.sub(r"[₹\d,]+", " ", scrubbed)
        tokens = re.findall(r"[a-z]{2,}|[\u0900-\u097F]{2,}|[\u0C00-\u0C7F]{2,}", scrubbed)
        keywords_list: list[str] = []
        for token in tokens:
            if (
                token not in _STOP_WORDS
                and token not in location_tokens
                and token not in keywords_list
            ):
                if token not in {"kg", "kilogram", "kilograms", "litre", "litres", "liter", "liters"}:
                    keywords_list.append(token)
        keywords = tuple(keywords_list)

        # 8. Uncertainty & unrecognized detection
        uncertain_fields: list[str] = []
        clarifications: list[str] = []

        is_unrecognized = (
            category is None
            and max_budget is None
            and location is None
            and quantity is None
            and availability_requirement is None
            and not additional_preferences
        )

        if is_unrecognized:
            uncertain_fields.append("query")
            clarifications.append(
                "We could not confidently understand this request. Please choose a category, location, or clearer product/service keywords below."
            )
        else:
            if category is None or not category_confident:
                uncertain_fields.append("category")
                clarifications.append(
                    "Category could not be confirmed automatically. Please verify or select the right category."
                )
            if location is None:
                uncertain_fields.append("location")
                clarifications.append(
                    "No location was detected. Add a village, district, or state if you want local results."
                )

        return ExtractedCustomerQuery(
            raw_query=text,
            category=category,
            category_confident=category_confident,
            keywords=keywords,
            location=location,
            max_budget=max_budget,
            quantity=quantity,
            availability_requirement=availability_requirement,
            additional_preferences=additional_preferences,
            uncertain_fields=tuple(uncertain_fields),
            clarification_messages=tuple(clarifications),
            is_unrecognized=is_unrecognized,
        )
