"""Provider profile, dashboard, and enquiry management endpoints."""

import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.db.models import User, UserRole
from app.db.session import get_db
from app.schemas.provider import (
    EnquiryRead,
    EnquiryUpdateRequest,
    ProviderDashboardResponse,
    ProviderProfileRead,
    ProviderProfileUpsert,
)
from app.services import provider_service

router = APIRouter(prefix="/provider", tags=["Provider Desk"])

_require_provider = require_roles(UserRole.PROVIDER, UserRole.ADMIN)


@router.get(
    "/profile",
    response_model=ProviderProfileRead,
    summary="Get authenticated provider profile",
)
def get_profile(
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ProviderProfileRead:
    profile = provider_service.get_provider_profile_for_user(db, current_user)
    return provider_service.serialize_provider_profile(profile)


@router.post(
    "/profile",
    response_model=ProviderProfileRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create provider profile",
)
def create_profile(
    payload: ProviderProfileUpsert,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ProviderProfileRead:
    return provider_service.upsert_provider_profile(
        db, current_user, payload, create_only=True
    )


@router.put(
    "/profile",
    response_model=ProviderProfileRead,
    summary="Create or update provider profile and privacy controls",
)
def update_profile(
    payload: ProviderProfileUpsert,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ProviderProfileRead:
    return provider_service.upsert_provider_profile(
        db, current_user, payload, create_only=False
    )


@router.get(
    "/dashboard",
    response_model=ProviderDashboardResponse,
    summary="Get provider dashboard counts, activity logs, and genuine performance metrics",
)
def get_dashboard(
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ProviderDashboardResponse:
    return provider_service.get_provider_dashboard(db, current_user)


@router.get(
    "/enquiries",
    response_model=list[EnquiryRead],
    summary="List enquiries received on provider listings",
)
def list_enquiries(
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> list[EnquiryRead]:
    return provider_service.list_provider_enquiries(db, current_user)


@router.patch(
    "/enquiries/{enquiry_id}",
    response_model=EnquiryRead,
    summary="Update enquiry status",
)
def update_enquiry(
    enquiry_id: uuid.UUID,
    payload: EnquiryUpdateRequest,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> EnquiryRead:
    return provider_service.update_enquiry_status(
        db, current_user, enquiry_id, payload.status
    )
