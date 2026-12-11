"""Administrator-only listing verification and moderation endpoints."""

import uuid

from fastapi import APIRouter, Depends, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.core.config import Settings, get_settings
from app.db.models import OpportunityStatus, User, UserRole
from app.db.session import get_db
from app.schemas.listing import (
    AdminAuditLogRead,
    ListingRead,
    ListingReportRead,
    ListingReportReviewRequest,
    ListingReviewRequest,
)
from app.services import listing_service

router = APIRouter(prefix="/admin/listings", tags=["Admin Verification"])
admin_ops_router = APIRouter(prefix="/admin", tags=["Admin Verification"])

_require_admin = require_roles(UserRole.ADMIN)


@router.get(
    "",
    response_model=list[ListingRead],
    summary="List submitted and moderated listings (Admin only)",
)
def list_for_review(
    status_filter: OpportunityStatus | None = Query(default=None, alias="status"),
    include_archived: bool = Query(default=False),
    _admin: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> list[ListingRead]:
    return listing_service.list_admin_listings(
        db, status_filter=status_filter, include_archived=include_archived
    )


@router.get(
    "/{listing_id}",
    response_model=ListingRead,
    summary="Inspect a single listing for administrator verification",
)
def get_listing_for_review(
    listing_id: uuid.UUID,
    _admin: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.get_admin_listing(db, listing_id)


@router.get(
    "/{listing_id}/photos/{filename}",
    summary="Serve a listing photograph for administrator review (any status)",
)
def get_admin_listing_photo(
    listing_id: uuid.UUID,
    filename: str,
    _admin: User = Depends(_require_admin),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> FileResponse:
    target = listing_service.get_admin_listing_photo_path(
        db, listing_id, filename, settings
    )
    return FileResponse(path=target)


@router.post(
    "/{listing_id}/review",
    response_model=ListingRead,
    summary="Verify, reject, suspend, or mark under review (Admin only)",
)
def review_listing(
    listing_id: uuid.UUID,
    payload: ListingReviewRequest,
    admin_user: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.review_listing_as_admin(db, admin_user, listing_id, payload)


@router.post(
    "/{listing_id}/archive",
    response_model=ListingRead,
    summary="Archive or unarchive a listing (Admin only)",
)
def archive_listing(
    listing_id: uuid.UUID,
    archived: bool = Query(default=True),
    admin_user: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.archive_listing_as_admin(
        db, admin_user, listing_id, archived=archived
    )


@admin_ops_router.get(
    "/reports",
    response_model=list[ListingReportRead],
    summary="List content reports filed against listings (Admin only)",
)
def list_reports(
    status_filter: str | None = Query(default=None, alias="status"),
    _admin: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> list[ListingReportRead]:
    return listing_service.list_listing_reports_as_admin(db, status_filter=status_filter)


@admin_ops_router.patch(
    "/reports/{report_id}",
    response_model=ListingReportRead,
    summary="Mark a reported listing issue as reviewed or dismissed (Admin only)",
)
def review_report(
    report_id: uuid.UUID,
    payload: ListingReportReviewRequest,
    admin_user: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> ListingReportRead:
    return listing_service.review_listing_report_as_admin(
        db, admin_user, report_id, payload
    )


@admin_ops_router.get(
    "/audit-logs",
    response_model=list[AdminAuditLogRead],
    summary="Inspect moderation and security audit logs (Admin only)",
)
def get_audit_logs(
    limit: int = Query(default=100, ge=1, le=500),
    _admin: User = Depends(_require_admin),
    db: Session = Depends(get_db),
) -> list[AdminAuditLogRead]:
    return listing_service.list_admin_audit_logs(db, limit=limit)
