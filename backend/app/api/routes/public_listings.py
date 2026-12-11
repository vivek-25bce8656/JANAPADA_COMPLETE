"""Public verified opportunities endpoints (privacy-filtered, genuine events)."""

from pathlib import Path
import uuid

from fastapi import APIRouter, Depends, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import AppError
from app.db.models import Opportunity, OpportunityStatus
from app.db.session import get_db
from app.schemas.listing import (
    ListingReportCreateRequest,
    ListingReportRead,
    PublicListingRead,
)
from app.schemas.provider import (
    EnquiryCreateRequest,
    EnquiryCreateResponse,
    EnquiryWithdrawRequest,
    EnquiryWithdrawResponse,
)
from app.services import listing_service

router = APIRouter(prefix="/opportunities", tags=["Public Verified Opportunities"])


@router.get(
    "",
    response_model=list[PublicListingRead],
    summary="List publicly verified rural opportunities",
)
def list_verified_opportunities(
    category: str | None = Query(default=None),
    q: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[PublicListingRead]:
    return listing_service.list_public_verified_listings(db, category=category, q=q)


@router.get(
    "/{listing_id}",
    response_model=PublicListingRead,
    summary="View a verified opportunity listing (privacy-filtered contact info)",
)
def get_verified_opportunity(
    listing_id: uuid.UUID,
    db: Session = Depends(get_db),
) -> PublicListingRead:
    return listing_service.get_public_verified_listing(db, listing_id, record_view=True)


@router.post(
    "/{listing_id}/enquiries",
    response_model=EnquiryCreateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Submit an enquiry on a verified opportunity",
)
def submit_enquiry(
    listing_id: uuid.UUID,
    payload: EnquiryCreateRequest,
    db: Session = Depends(get_db),
) -> EnquiryCreateResponse:
    return listing_service.create_public_enquiry(db, listing_id, payload)


@router.post(
    "/{listing_id}/enquiries/{enquiry_id}/withdraw",
    response_model=EnquiryWithdrawResponse,
    summary="Withdraw an enquiry and retract customer consent using its private withdrawal token",
)
def withdraw_opportunity_enquiry(
    listing_id: uuid.UUID,
    enquiry_id: uuid.UUID,
    payload: EnquiryWithdrawRequest,
    db: Session = Depends(get_db),
) -> EnquiryWithdrawResponse:
    return listing_service.withdraw_public_enquiry(
        db,
        enquiry_id=enquiry_id,
        withdrawal_token=payload.withdrawal_token,
        expected_listing_id=listing_id,
    )


@router.post(
    "/{listing_id}/report",
    response_model=ListingReportRead,
    status_code=status.HTTP_201_CREATED,
    summary="Report inaccurate, unavailable, or unsafe content on a verified listing",
)
def report_opportunity(
    listing_id: uuid.UUID,
    payload: ListingReportCreateRequest,
    db: Session = Depends(get_db),
) -> ListingReportRead:
    return listing_service.create_public_listing_report(db, listing_id, payload)


@router.get(
    "/{listing_id}/photos/{filename}",
    summary="Serve an uploaded photograph for a verified, non-archived listing",
)
def get_listing_photo(
    listing_id: uuid.UUID,
    filename: str,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> FileResponse:
    listing = db.get(Opportunity, listing_id)
    if (
        listing is None
        or listing.status != OpportunityStatus.VERIFIED
        or listing.is_archived
    ):
        raise AppError(
            "Photo not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="photo_not_found",
        )

    safe_name = Path(filename).name
    base_dir = (Path(settings.upload_dir) / "listings" / str(listing_id)).resolve()
    target = (base_dir / safe_name).resolve()
    if not str(target).startswith(str(base_dir)) or not target.is_file():
        raise AppError(
            "Photo not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="photo_not_found",
        )
    return FileResponse(path=target)
