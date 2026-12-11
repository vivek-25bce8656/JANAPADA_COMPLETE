"""Seeker profile and constraint-aware recommendation endpoints."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.db.models import User, UserRole
from app.db.session import get_db
from app.schemas.seeker import (
    SeekerProfileRead,
    SeekerProfileUpsert,
    SeekerRecommendationsResponse,
)
from app.services import seeker_service

router = APIRouter(prefix="/seeker", tags=["Seeker Profile & Matching"])

_require_seeker = require_roles(UserRole.SEEKER, UserRole.ADMIN)


@router.get(
    "/profile",
    response_model=SeekerProfileRead,
    summary="Get or initialize authenticated seeker profile",
)
def get_seeker_profile(
    current_user: User = Depends(_require_seeker),
    db: Session = Depends(get_db),
) -> SeekerProfileRead:
    return seeker_service.get_seeker_profile_for_user(db, current_user)


@router.put(
    "/profile",
    response_model=SeekerProfileRead,
    summary="Update seeker skills, real-world constraints, language, and location",
)
def update_seeker_profile(
    payload: SeekerProfileUpsert,
    current_user: User = Depends(_require_seeker),
    db: Session = Depends(get_db),
) -> SeekerProfileRead:
    return seeker_service.upsert_seeker_profile(db, current_user, payload)


@router.get(
    "/recommendations",
    response_model=SeekerRecommendationsResponse,
    summary="Run DeterministicConstraintMatcher against verified opportunities",
)
def get_seeker_recommendations(
    current_user: User = Depends(_require_seeker),
    db: Session = Depends(get_db),
) -> SeekerRecommendationsResponse:
    return seeker_service.run_seeker_constraint_matching(db, current_user)
