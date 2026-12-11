"""Provider listing creation, editing, AI approval, submission, archive, and photos."""

import uuid

from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.core.config import Settings, get_settings
from app.db.models import OpportunityStatus, User, UserRole
from app.db.session import get_db
from app.schemas.listing import ListingCreateRequest, ListingRead, ListingUpdateRequest
from app.services import listing_service

router = APIRouter(prefix="/provider/listings", tags=["Provider Listings"])

_require_provider = require_roles(UserRole.PROVIDER, UserRole.ADMIN)


@router.get(
    "",
    response_model=list[ListingRead],
    summary="List all listings owned by the authenticated provider",
)
def list_my_listings(
    status_filter: OpportunityStatus | None = Query(default=None, alias="status"),
    include_archived: bool = Query(default=False),
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> list[ListingRead]:
    return listing_service.list_provider_listings(
        db,
        current_user,
        status_filter=status_filter,
        include_archived=include_archived,
    )


@router.post(
    "",
    response_model=ListingRead,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new livelihood listing draft",
)
def create_listing(
    payload: ListingCreateRequest,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.create_listing(db, current_user, payload)


@router.get(
    "/{listing_id}",
    response_model=ListingRead,
    summary="Get an owned listing with verification feedback and metrics",
)
def get_listing(
    listing_id: uuid.UUID,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.get_provider_listing(db, current_user, listing_id)


@router.put(
    "/{listing_id}",
    response_model=ListingRead,
    summary="Edit an owned listing",
)
def update_listing(
    listing_id: uuid.UUID,
    payload: ListingUpdateRequest,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.update_listing(db, current_user, listing_id, payload)


@router.post(
    "/{listing_id}/approve-ai",
    response_model=ListingRead,
    summary="Explicitly approve AI-assisted listing content prior to submission",
)
def approve_ai_listing(
    listing_id: uuid.UUID,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.approve_ai_listing(db, current_user, listing_id)


@router.post(
    "/{listing_id}/submit",
    response_model=ListingRead,
    summary="Submit a draft or rejected listing for administrator review",
)
def submit_listing(
    listing_id: uuid.UUID,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.submit_listing(db, current_user, listing_id)


@router.post(
    "/{listing_id}/archive",
    response_model=ListingRead,
    summary="Archive or unarchive an owned listing",
)
def archive_listing(
    listing_id: uuid.UUID,
    archived: bool = Query(default=True),
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> ListingRead:
    return listing_service.archive_listing(
        db, current_user, listing_id, archived=archived
    )


@router.post(
    "/{listing_id}/photos",
    response_model=ListingRead,
    summary="Upload a supporting photograph for an owned listing",
)
async def upload_listing_photo(
    listing_id: uuid.UUID,
    file: UploadFile = File(...),
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ListingRead:
    return await listing_service.save_listing_photo(
        db, current_user, listing_id, file, settings
    )


@router.get(
    "/{listing_id}/photos/{filename}",
    summary="Serve an uploaded photograph for an owned listing (any status)",
)
def get_owned_listing_photo(
    listing_id: uuid.UUID,
    filename: str,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> FileResponse:
    target = listing_service.get_owned_listing_photo_path(
        db, current_user, listing_id, filename, settings
    )
    return FileResponse(path=target)


@router.delete(
    "/{listing_id}/photos/{filename}",
    response_model=ListingRead,
    summary="Delete an uploaded photograph from an owned listing",
)
def delete_listing_photo(
    listing_id: uuid.UUID,
    filename: str,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> ListingRead:
    return listing_service.delete_listing_photo(
        db, current_user, listing_id, filename, settings
    )
