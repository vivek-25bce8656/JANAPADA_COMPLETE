"""Seeker profile management and DeterministicConstraintMatcher service."""

from pathlib import Path
import sys
import uuid

from fastapi import status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.db.models import (
    Opportunity,
    OpportunityStatus,
    RecommendationLog,
    SeekerProfile,
    User,
)
from app.schemas.provider import LocationRead
from app.schemas.seeker import (
    SeekerConstraintsInput,
    SeekerConstraintViolationRead,
    SeekerMatchItem,
    SeekerProfileRead,
    SeekerProfileUpsert,
    SeekerRecommendationsResponse,
)
from app.services.audit import record_audit_log
from app.services.provider_service import upsert_location

_REPO_ROOT = str(Path(__file__).resolve().parents[3])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from ai.contracts import OpportunitySpec, SeekerConstraints  # noqa: E402
from ai.matching import DeterministicConstraintMatcher, normalize_category  # noqa: E402
from ai.query_extraction import SUPPORTED_CATEGORIES  # noqa: E402

_LANG_CODE_TO_NAME: dict[str, str] = {
    "hi": "hindi",
    "en": "english",
    "te": "telugu",
    "ta": "tamil",
    "mr": "marathi",
    "kn": "kannada",
    "bn": "bengali",
    "gu": "gujarati",
    "or": "odia",
    "pa": "punjabi",
}


def _serialize_seeker_profile(profile: SeekerProfile) -> SeekerProfileRead:
    raw_constraints = profile.constraints or {}
    return SeekerProfileRead(
        id=profile.id,
        user_id=profile.user_id,
        full_name=profile.user.full_name,
        preferred_language=profile.user.preferred_language,
        skills=list(profile.skills or []),
        livelihood_goals=profile.livelihood_goals,
        constraints=SeekerConstraintsInput(
            max_travel_km=raw_constraints.get("max_travel_km"),
            available_hours_per_week=raw_constraints.get("available_hours_per_week"),
            assets_owned=list(raw_constraints.get("assets_owned", [])),
            preferred_categories=list(raw_constraints.get("preferred_categories", [])),
        ),
        location=(
            LocationRead.model_validate(profile.user.location)
            if profile.user.location
            else None
        ),
        created_at=profile.created_at,
        updated_at=profile.updated_at,
    )


def get_seeker_profile_for_user(db: Session, user: User) -> SeekerProfileRead:
    """Return existing seeker profile or initialize a default one for the seeker user."""
    profile = db.execute(
        select(SeekerProfile).where(SeekerProfile.user_id == user.id)
    ).scalar_one_or_none()
    if profile is None:
        profile = SeekerProfile(user_id=user.id, skills=[], constraints={})
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return _serialize_seeker_profile(profile)


def upsert_seeker_profile(
    db: Session,
    user: User,
    payload: SeekerProfileUpsert,
) -> SeekerProfileRead:
    """Create or update a seeker's skills, constraints, language, and location."""
    profile = db.execute(
        select(SeekerProfile).where(SeekerProfile.user_id == user.id)
    ).scalar_one_or_none()

    user.preferred_language = payload.preferred_language.strip()
    if payload.location is not None:
        loc = upsert_location(db, payload.location, existing=user.location)
        user.location_id = loc.id

    cleaned_skills = [s.strip() for s in payload.skills if s.strip()]
    cleaned_cats = [
        c for c in payload.constraints.preferred_categories if c in SUPPORTED_CATEGORIES
    ]
    constraints_json = {
        "max_travel_km": payload.constraints.max_travel_km,
        "available_hours_per_week": payload.constraints.available_hours_per_week,
        "assets_owned": [a.strip() for a in payload.constraints.assets_owned if a.strip()],
        "preferred_categories": cleaned_cats,
    }

    if profile is None:
        profile = SeekerProfile(
            user_id=user.id,
            skills=cleaned_skills,
            constraints=constraints_json,
            livelihood_goals=(
                payload.livelihood_goals.strip() if payload.livelihood_goals else None
            ),
        )
        db.add(profile)
        action = "seeker.profile_created"
    else:
        profile.skills = cleaned_skills
        profile.constraints = constraints_json
        profile.livelihood_goals = (
            payload.livelihood_goals.strip() if payload.livelihood_goals else None
        )
        action = "seeker.profile_updated"

    db.flush()
    record_audit_log(
        db,
        action=action,
        resource_type="seeker_profile",
        resource_id=profile.id,
        actor=user,
        details={"skills_count": len(cleaned_skills)},
    )
    db.commit()
    db.refresh(profile)
    return _serialize_seeker_profile(profile)


def _seeker_languages(user: User) -> tuple[str, ...]:
    code = (user.preferred_language or "hi").strip().lower()
    langs = {code}
    if code in _LANG_CODE_TO_NAME:
        langs.add(_LANG_CODE_TO_NAME[code])
    return tuple(sorted(langs))


def _estimate_distance_km(user: User, opp: Opportunity) -> float | None:
    """Estimate rough geographic compatibility when both locations have district/state."""
    user_loc = user.location
    opp_loc = opp.location or opp.provider.location
    if user_loc is None or opp_loc is None:
        return None
    if (
        user_loc.block
        and opp_loc.block
        and user_loc.block.strip().lower() == opp_loc.block.strip().lower()
        and user_loc.district.strip().lower() == opp_loc.district.strip().lower()
    ):
        return 5.0
    if user_loc.district.strip().lower() == opp_loc.district.strip().lower():
        return 20.0
    if user_loc.state.strip().lower() == opp_loc.state.strip().lower():
        return 120.0
    return 400.0


def run_seeker_constraint_matching(
    db: Session,
    user: User,
) -> SeekerRecommendationsResponse:
    """Evaluate verified opportunities against seeker's skills and real-world constraints."""
    profile = db.execute(
        select(SeekerProfile).where(SeekerProfile.user_id == user.id)
    ).scalar_one_or_none()
    if profile is None:
        raise AppError(
            "Complete your seeker profile before running personalized matching.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="seeker_profile_not_found",
        )

    raw_constraints = profile.constraints or {}
    preferred_cats = {
        normalize_category(c) or c
        for c in raw_constraints.get("preferred_categories", [])
        if c
    }

    seeker_spec = SeekerConstraints(
        seeker_id=str(profile.id),
        skills=tuple(profile.skills or ()),
        languages=_seeker_languages(user),
        district=user.location.district if user.location else None,
        block=user.location.block if user.location else None,
        max_travel_km=raw_constraints.get("max_travel_km"),
        available_hours_per_week=raw_constraints.get("available_hours_per_week"),
        assets_owned=tuple(raw_constraints.get("assets_owned", [])),
    )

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

    matcher = DeterministicConstraintMatcher()
    scored_items: list[tuple[float, SeekerMatchItem]] = []

    for opp in verified_listings:
        opp_cat = normalize_category(opp.category.value) or opp.category.value
        if preferred_cats and opp_cat not in preferred_cats:
            continue

        loc = opp.location or opp.provider.location
        opp_langs = tuple(
            lang.strip().lower() for lang in (opp.language_requirements or []) if lang.strip()
        )
        opp_spec = OpportunitySpec(
            opportunity_id=str(opp.id),
            title=opp.title,
            category=opp.category.value,
            required_skills=tuple(opp.required_skills or ()),
            required_languages=opp_langs,
            district=loc.district if loc else None,
            block=loc.block if loc else None,
            distance_km=_estimate_distance_km(user, opp),
            required_assets=tuple(opp.required_tools_assets or ()),
            is_community_verified=opp.is_community_verified,
        )
        res = matcher.evaluate_match(seeker_spec, opp_spec)

        soft_penalty = 0.1 * sum(
            1 for v in res.constraint_violations if v.severity == "soft"
        )
        rank_score = (1.0 if res.is_eligible else 0.0) + max(
            0.0, res.skill_overlap_score - soft_penalty
        )

        if res.is_eligible:
            if res.matched_skills:
                explanation = (
                    f"Meets your travel and language constraints; matches skills: "
                    f"{', '.join(res.matched_skills)}."
                )
            elif res.constraint_violations:
                explanation = (
                    "Meets hard travel/language constraints, though some tools/assets may be needed."
                )
            else:
                explanation = "Meets your active travel, language, and asset constraints."
        else:
            hard_names = ", ".join(
                v.constraint_name.replace("_", " ")
                for v in res.constraint_violations
                if v.severity == "hard"
            )
            explanation = f"Does not satisfy hard constraint(s): {hard_names}."

        item = SeekerMatchItem(
            listing_id=opp.id,
            title=opp.title,
            category=opp.category.value,
            organization_name=opp.provider.organization_name,
            description=opp.description,
            location=LocationRead.model_validate(loc) if loc else None,
            service_area=opp.service_area or opp.provider.service_area_description,
            compensation_min=opp.compensation_min,
            compensation_max=opp.compensation_max,
            compensation_unit=opp.compensation_unit,
            required_skills=list(opp.required_skills or []),
            required_tools_assets=list(opp.required_tools_assets or []),
            language_requirements=list(opp.language_requirements or []),
            is_eligible=res.is_eligible,
            skill_overlap_score=res.skill_overlap_score,
            matched_skills=list(res.matched_skills),
            violations=[
                SeekerConstraintViolationRead(
                    constraint_name=v.constraint_name,
                    severity=v.severity,
                    expected=v.expected,
                    actual=v.actual,
                )
                for v in res.constraint_violations
            ],
            explanation=explanation,
        )
        scored_items.append((rank_score, item))

    scored_items.sort(key=lambda pair: (pair[1].is_eligible, pair[0]), reverse=True)
    ordered = [pair[1] for pair in scored_items]

    for idx, rec in enumerate(ordered[:10], start=1):
        db.add(
            RecommendationLog(
                seeker_id=profile.id,
                opportunity_id=rec.listing_id,
                match_score=round(rec.skill_overlap_score, 4),
                rank_position=idx,
                constraint_satisfied=rec.is_eligible,
                explanation_payload={
                    "explanation": rec.explanation,
                    "matched_skills": rec.matched_skills,
                    "violations": [v.model_dump() for v in rec.violations],
                },
                model_version="deterministic-constraint-v1",
            )
        )
    db.commit()

    return SeekerRecommendationsResponse(
        seeker_id=profile.id,
        total_evaluated=len(ordered),
        eligible_count=sum(1 for item in ordered if item.is_eligible),
        recommendations=ordered,
    )
