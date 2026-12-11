"""Constraint-aware opportunity matching module (Module 1 + Module 2 Stage A & B)."""

from collections import Counter
import math
import re
from typing import Sequence

from ai.contracts import (
    ConstraintViolation,
    CustomerRequirements,
    DiscoverableOpportunity,
    DiscoveryMatchCandidate,
    MatchResult,
    OpportunitySpec,
    SeekerConstraints,
)
from ai.interfaces import ConstraintMatcher
from ai.query_extraction import SUPPORTED_CATEGORIES

_CATEGORY_ALIASES: dict[str, str] = {
    "agriculture": "agriculture_farm_products",
    "dairy_livestock": "dairy_allied_livelihoods",
    "handicrafts": "arts_handicrafts",
    "skill_training": "training_skill_opportunities",
    "rural_services": "local_services",
}

_SEASON_MONTHS: dict[str, set[str]] = {
    "winter": {"october", "november", "december", "january", "february", "oct", "nov", "dec", "jan", "feb", "rabi"},
    "rabi": {"october", "november", "december", "january", "february", "march", "oct", "nov", "dec", "jan", "feb", "mar", "winter"},
    "summer": {"march", "april", "may", "june", "mar", "apr", "jun", "zaid"},
    "monsoon": {"june", "july", "august", "september", "jun", "jul", "aug", "sep", "kharif"},
    "kharif": {"june", "july", "august", "september", "october", "jun", "jul", "aug", "sep", "oct", "monsoon"},
}

_STOP_TOKENS: frozenset[str] = frozenset(
    {"and", "the", "for", "with", "from", "near", "our", "this", "that", "are", "is", "in", "of", "to", "a", "an"}
)


def normalize_category(category: str | None) -> str | None:
    if category is None:
        return None
    cleaned = category.strip().lower()
    if not cleaned:
        return None
    return _CATEGORY_ALIASES.get(cleaned, cleaned)


def is_supported_category(category: str | None) -> bool:
    norm = normalize_category(category)
    return norm is not None and norm in SUPPORTED_CATEGORIES


def _tokenize(text: str) -> list[str]:
    tokens = re.findall(r"[a-z0-9]+", text.lower())
    return [t for t in tokens if len(t) >= 2 and t not in _STOP_TOKENS]


def _cosine_similarity(tokens_a: Sequence[str], tokens_b: Sequence[str]) -> float:
    if not tokens_a or not tokens_b:
        return 0.0
    counts_a = Counter(tokens_a)
    counts_b = Counter(tokens_b)
    common = set(counts_a).intersection(counts_b)
    if not common:
        return 0.0
    dot = sum(counts_a[t] * counts_b[t] for t in common)
    mag_a = math.sqrt(sum(v * v for v in counts_a.values()))
    mag_b = math.sqrt(sum(v * v for v in counts_b.values()))
    if mag_a == 0 or mag_b == 0:
        return 0.0
    return dot / (mag_a * mag_b)


def _check_location_match(
    requested_location: str,
    opp: DiscoverableOpportunity,
) -> tuple[bool, float]:
    """Return (matches, location_suitability_score)."""
    req_norm = requested_location.strip().lower()
    req_tokens = _tokenize(req_norm)
    if not req_norm:
        return True, 0.5

    primary_fields = [
        opp.village_or_panchayat or "",
        opp.block or "",
        opp.district or "",
        opp.pincode or "",
    ]
    secondary_fields = [
        opp.state or "",
        opp.service_area or "",
    ]

    for field in primary_fields:
        f_low = field.strip().lower()
        if not f_low:
            continue
        if req_norm in f_low or f_low in req_norm:
            return True, 1.0
        if req_tokens and any(tok in f_low for tok in req_tokens):
            return True, 0.9

    for field in secondary_fields:
        f_low = field.strip().lower()
        if not f_low:
            continue
        if req_norm in f_low or f_low in req_norm:
            return True, 0.85
        if req_tokens and all(tok in f_low for tok in req_tokens):
            return True, 0.8

    return False, 0.0


_IMMEDIATE_REQUEST_TERMS: tuple[str, ...] = (
    "immediate",
    "immediately",
    "immediate delivery",
    "immediate availability",
    "today",
    "in stock",
    "ready stock",
    "ready now",
    "same day",
    "same-day",
    "right now",
    "available now",
)

_CONDITIONAL_AVAILABILITY_PHRASES: tuple[str, ...] = (
    "subject to stock",
    "subject to availability",
    "on order",
    "on request",
    "upon enquiry",
    "pre-order",
    "preorder",
    "made to order",
    "advance booking",
    "not immediate",
    "out of stock",
    "confirm availability",
    "if available",
)

_STOCK_CONFIRMED_PHRASES: tuple[str, ...] = (
    "in stock",
    "ready stock",
    "current stock",
    "stock confirmed",
    "stock available",
    "stock ready",
    "stocks available",
)

_IMMEDIATE_FULFILMENT_PHRASES: tuple[str, ...] = (
    "immediate",
    "immediately",
    "same day",
    "same-day",
    "today",
    "instant",
    "within 24 hours",
    "within 24h",
    "ready for dispatch",
    "ready to ship",
    "ready for pickup",
    "ready for delivery",
)


def is_immediate_availability_requirement(requested_avail: str | None) -> bool:
    """Return True when the customer requests strict immediate stock/delivery."""
    if not requested_avail:
        return False
    req_low = requested_avail.strip().lower()
    return any(term in req_low for term in _IMMEDIATE_REQUEST_TERMS)


def _check_availability_match(
    requested_avail: str | None,
    listing_avail: str | None,
) -> tuple[bool, float, str | None]:
    """Return (is_eligible, availability_score, qualification_note)."""
    listing_clean = (listing_avail or "").strip()
    listing_lower = listing_clean.lower()

    if not requested_avail or not requested_avail.strip():
        if listing_clean:
            if "subject to stock" in listing_lower or "subject to availability" in listing_lower:
                return (
                    True,
                    0.55,
                    "Provider notes availability is subject to stock — confirm readiness before ordering.",
                )
            return True, 0.65, None
        return (
            True,
            0.35,
            "Availability is not specified by the provider — confirm schedule before committing.",
        )

    req_lower = requested_avail.strip().lower()

    # Strict rule: immediate requests require explicit stock + immediate fulfilment confirmation
    if is_immediate_availability_requirement(req_lower):
        if not listing_clean:
            return False, 0.0, None
        if any(phrase in listing_lower for phrase in _CONDITIONAL_AVAILABILITY_PHRASES):
            return False, 0.0, None
        has_stock_confirmation = any(
            phrase in listing_lower for phrase in _STOCK_CONFIRMED_PHRASES
        )
        has_immediate_fulfilment = any(
            phrase in listing_lower for phrase in _IMMEDIATE_FULFILMENT_PHRASES
        )
        if has_stock_confirmation and has_immediate_fulfilment:
            return True, 1.0, None
        return False, 0.0, None

    if not listing_clean:
        # Unknown availability is NOT silently confirmed
        return (
            True,
            0.35,
            "Availability is not specified by the provider — confirm schedule via enquiry.",
        )

    if any(
        phrase in listing_lower
        for phrase in ("year-round", "year round", "all-year", "all year", "daily", "everyday")
    ):
        if "subject to stock" in listing_lower or "subject to availability" in listing_lower:
            return (
                True,
                0.85,
                "Provider notes availability is subject to stock — confirm stock before ordering.",
            )
        return True, 1.0, None

    if req_lower in listing_lower or listing_lower in req_lower:
        return True, 1.0, None

    # Check season/month compatibility
    req_related = _SEASON_MONTHS.get(req_lower, set()) | {req_lower}
    listing_tokens = set(_tokenize(listing_lower))
    for item in req_related:
        if item in listing_tokens or item in listing_lower:
            return True, 0.9, None

    return False, 0.0, None


class DeterministicConstraintMatcher(ConstraintMatcher):
    """Baseline deterministic constraint and skill-overlap evaluator (Module 1)."""

    def evaluate_match(
        self, seeker: SeekerConstraints, opportunity: OpportunitySpec
    ) -> MatchResult:
        violations: list[ConstraintViolation] = []

        if (
            seeker.max_travel_km is not None
            and opportunity.distance_km is not None
            and opportunity.distance_km > seeker.max_travel_km
        ):
            violations.append(
                ConstraintViolation(
                    constraint_name="max_travel_km",
                    severity="hard",
                    expected=f"<= {seeker.max_travel_km} km",
                    actual=f"{opportunity.distance_km} km",
                )
            )

        if opportunity.required_languages:
            seeker_langs = {lang.lower() for lang in seeker.languages}
            opp_langs = {lang.lower() for lang in opportunity.required_languages}
            if not seeker_langs.intersection(opp_langs):
                violations.append(
                    ConstraintViolation(
                        constraint_name="language",
                        severity="hard",
                        expected=", ".join(opportunity.required_languages),
                        actual=", ".join(seeker.languages) or "none",
                    )
                )

        if (
            seeker.available_hours_per_week is not None
            and opportunity.min_hours_per_week is not None
            and seeker.available_hours_per_week < opportunity.min_hours_per_week
        ):
            violations.append(
                ConstraintViolation(
                    constraint_name="weekly_availability",
                    severity="hard",
                    expected=f">= {opportunity.min_hours_per_week} hrs/week",
                    actual=f"{seeker.available_hours_per_week} hrs/week",
                )
            )

        if opportunity.required_assets:
            seeker_assets = {asset.strip().lower() for asset in seeker.assets_owned}
            missing_assets = [
                asset
                for asset in opportunity.required_assets
                if asset.strip().lower() not in seeker_assets
            ]
            if missing_assets:
                violations.append(
                    ConstraintViolation(
                        constraint_name="required_assets",
                        severity="soft",
                        expected=", ".join(opportunity.required_assets),
                        actual=f"missing: {', '.join(missing_assets)}",
                    )
                )

        seeker_skills = {s.strip().lower(): s.strip() for s in seeker.skills if s.strip()}
        req_skills = [s.strip() for s in opportunity.required_skills if s.strip()]
        matched = tuple(s for s in req_skills if s.lower() in seeker_skills)

        if req_skills:
            skill_overlap_score = len(matched) / len(req_skills)
        else:
            skill_overlap_score = 1.0

        has_hard_violation = any(v.severity == "hard" for v in violations)

        return MatchResult(
            opportunity_id=opportunity.opportunity_id,
            is_eligible=not has_hard_violation,
            skill_overlap_score=round(skill_overlap_score, 4),
            constraint_violations=tuple(violations),
            matched_skills=matched,
        )

    def match_opportunities(
        self, seeker: SeekerConstraints, opportunities: Sequence[OpportunitySpec]
    ) -> list[MatchResult]:
        return [self.evaluate_match(seeker, opp) for opp in opportunities]


class HybridDiscoveryMatcher:
    """Module 2 Stage A (hard eligibility filters) + Stage B (preference matching)."""

    def evaluate_candidate(
        self,
        requirements: CustomerRequirements,
        opp: DiscoverableOpportunity,
    ) -> DiscoveryMatchCandidate:
        exclusion_reasons: list[str] = []
        qualifications: list[str] = []

        # --- STAGE A: HARD ELIGIBILITY FILTERS ---
        # 1. Public discovery status (must be verified and not archived)
        if opp.is_archived or opp.status.lower() != "verified":
            exclusion_reasons.append("not_publicly_verified")

        # 2. Category filter
        req_cat = normalize_category(requirements.category)
        opp_cat = normalize_category(opp.category)
        if req_cat is not None:
            if not is_supported_category(req_cat):
                exclusion_reasons.append("unsupported_category")
            elif opp_cat != req_cat:
                exclusion_reasons.append("category_mismatch")

        # 3. Budget filter (do not silently treat missing price as confirmed)
        if requirements.max_budget is not None:
            if opp.compensation_min is not None:
                if opp.compensation_min > requirements.max_budget:
                    exclusion_reasons.append("price_exceeds_budget")
            elif opp.compensation_max is not None:
                if opp.compensation_max > requirements.max_budget:
                    exclusion_reasons.append("price_exceeds_budget")
            else:
                qualifications.append(
                    "Price is not listed by the provider — confirm price before proceeding."
                )
        elif opp.compensation_min is None and opp.compensation_max is None:
            qualifications.append("Price is not specified by the provider.")

        # 4. Location filter
        if requirements.location and requirements.location.strip():
            loc_ok, location_score = _check_location_match(requirements.location, opp)
            if not loc_ok:
                exclusion_reasons.append("location_mismatch")
        else:
            has_any_loc = any(
                [opp.district, opp.block, opp.village_or_panchayat, opp.state, opp.service_area]
            )
            location_score = 0.5 if has_any_loc else 0.2
            if not has_any_loc:
                qualifications.append("Exact village/district location is not specified.")

        # 5. Availability filter
        avail_ok, availability_score, avail_qual = _check_availability_match(
            requirements.availability_requirement, opp.seasonal_availability
        )
        if not avail_ok:
            exclusion_reasons.append("availability_mismatch")
        if avail_qual:
            qualifications.append(avail_qual)

        # --- STAGE B: PREFERENCE & CONTENT MATCHING ---
        listing_corpus_parts = [
            opp.title,
            opp.description,
            " ".join(opp.offerings),
            " ".join(opp.required_skills),
            opp.organization_name,
            opp.provider_type.replace("_", " "),
            opp.working_delivery_conditions or "",
        ]
        listing_corpus = " ".join(listing_corpus_parts)
        listing_corpus_lower = listing_corpus.lower()
        listing_tokens = _tokenize(listing_corpus)
        listing_token_set = set(listing_tokens)

        query_terms = [k.strip().lower() for k in requirements.keywords if k.strip()]
        if not query_terms and requirements.raw_query.strip():
            query_terms = _tokenize(requirements.raw_query)

        pref_terms = [p.strip().lower() for p in requirements.additional_preferences if p.strip()]

        matched_keywords: list[str] = []
        for term in query_terms:
            if term in listing_token_set or re.search(rf"\b{re.escape(term)}\b", listing_corpus_lower):
                matched_keywords.append(term)

        matched_prefs: list[str] = []
        for pref in pref_terms:
            if pref in listing_corpus_lower or any(
                tok in listing_token_set for tok in _tokenize(pref)
            ):
                matched_prefs.append(pref)

        if query_terms:
            kw_overlap = len(matched_keywords) / len(query_terms)
            desc_sim = _cosine_similarity(query_terms, listing_tokens)
            pref_match = (
                len(matched_prefs) / len(pref_terms) if pref_terms else kw_overlap
            )
            preference_score = (0.55 * kw_overlap) + (0.30 * desc_sim) + (0.15 * pref_match)

            # Enforce semantic relevance floor when customer gave specific keywords
            if len(matched_keywords) == 0 and desc_sim < 0.05 and len(matched_prefs) == 0:
                exclusion_reasons.append("insufficient_keyword_relevance")
        elif pref_terms:
            pref_match = len(matched_prefs) / len(pref_terms)
            preference_score = 0.35 + (0.65 * pref_match)
            if pref_match == 0:
                exclusion_reasons.append("insufficient_preference_relevance")
        else:
            # Structured-only browse (e.g., category + location): moderate base score, penalized if info missing
            completeness = 0.45
            if opp.offerings:
                completeness += 0.1
            if opp.compensation_min is not None:
                completeness += 0.1
            if opp.seasonal_availability:
                completeness += 0.05
            preference_score = completeness

        # Penalize missing price slightly on preference/suitability when budget was specified
        if (
            requirements.max_budget is not None
            and opp.compensation_min is None
            and opp.compensation_max is None
        ):
            preference_score = min(preference_score, 0.75)

        if req_cat is not None and opp_cat == req_cat:
            category_score = 1.0
        else:
            category_score = 0.6

        is_eligible = len(exclusion_reasons) == 0
        all_matched = tuple(dict.fromkeys([*matched_keywords, *matched_prefs]))

        return DiscoveryMatchCandidate(
            opportunity=opp,
            is_eligible=is_eligible,
            exclusion_reasons=tuple(exclusion_reasons),
            qualifications=tuple(dict.fromkeys(qualifications)),
            preference_score=round(min(1.0, max(0.0, preference_score)), 4),
            location_score=round(min(1.0, max(0.0, location_score)), 4),
            availability_score=round(min(1.0, max(0.0, availability_score)), 4),
            category_score=round(min(1.0, max(0.0, category_score)), 4),
            opportunity_score=0.0,
            final_score=0.0,
            matched_keywords=all_matched,
            explanation_reasons=(),
        )
