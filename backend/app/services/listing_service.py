"""Opportunity listing creation, AI approval, workflow transitions, photos, and review."""

from datetime import datetime, timezone
import hashlib
import hmac
from pathlib import Path
import secrets
import uuid

from fastapi import UploadFile, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.exceptions import AppError
from app.db.models import (
    AuditLog,
    EnquiryStatus,
    ListingEnquiry,
    ListingEvent,
    ListingReport,
    ListingReportStatus,
    Opportunity,
    OpportunityCategory,
    OpportunityStatus,
    ProviderProfile,
    User,
)
from app.schemas.listing import (
    AdminAuditLogRead,
    AdminProviderSummary,
    ListingCreateRequest,
    ListingRead,
    ListingReportCreateRequest,
    ListingReportRead,
    ListingReportReviewRequest,
    ListingReviewRequest,
    ListingUpdateRequest,
    PublicListingRead,
)
from app.schemas.provider import (
    EnquiryCreateRequest,
    EnquiryCreateResponse,
    EnquiryRead,
    EnquiryWithdrawResponse,
    LocationRead,
)
from app.services.audit import record_audit_log
from app.services.provider_service import get_provider_profile_for_user, upsert_location

_ALLOWED_IMAGE_TYPES: dict[str, str] = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}


def serialize_listing(
    db: Session,
    listing: Opportunity,
    *,
    include_provider_details: bool = False,
) -> ListingRead:
    """Serialize an Opportunity row with genuine view/enquiry counts."""
    view_count = (
        db.execute(
            select(func.count(ListingEvent.id)).where(
                ListingEvent.opportunity_id == listing.id,
                ListingEvent.event_type == "view",
            )
        ).scalar_one()
        or 0
    )
    enquiry_count = (
        db.execute(
            select(func.count(ListingEnquiry.id)).where(
                ListingEnquiry.opportunity_id == listing.id,
                ListingEnquiry.consent_withdrawn.is_(False),
                ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
            )
        ).scalar_one()
        or 0
    )

    provider_summary: AdminProviderSummary | None = None
    if include_provider_details and listing.provider is not None:
        prov = listing.provider
        prov_loc = prov.location
        loc_parts = (
            [p for p in [prov_loc.village_or_panchayat, prov_loc.block, prov_loc.district, prov_loc.state] if p]
            if prov_loc
            else []
        )
        provider_summary = AdminProviderSummary(
            provider_id=prov.id,
            organization_name=prov.organization_name,
            provider_type=prov.provider_type.value,
            contact_name=prov.user.full_name if prov.user else None,
            contact_phone=prov.contact_phone,
            contact_email=prov.contact_email,
            location_summary=", ".join(loc_parts) if loc_parts else prov.service_area_description,
            is_verified=prov.is_verified,
        )

    return ListingRead(
        id=listing.id,
        provider_id=listing.provider_id,
        organization_name=listing.provider.organization_name,
        provider=provider_summary,
        title=listing.title,
        category=listing.category,
        description=listing.description,
        raw_input_text=listing.raw_input_text,
        offerings=listing.offerings or [],
        compensation_min=listing.compensation_min,
        compensation_max=listing.compensation_max,
        compensation_unit=listing.compensation_unit,
        service_area=listing.service_area,
        location=LocationRead.model_validate(listing.location) if listing.location else None,
        capacity_or_quantity=listing.capacity_or_quantity,
        seasonal_availability=listing.seasonal_availability,
        required_skills=listing.required_skills or [],
        required_tools_assets=listing.required_tools_assets or [],
        minimum_qualifications=listing.minimum_qualifications,
        language_requirements=listing.language_requirements or [],
        working_delivery_conditions=listing.working_delivery_conditions,
        enquiry_preferences=listing.enquiry_preferences or {},
        photo_urls=listing.photo_urls or [],
        status=listing.status,
        ai_assisted=listing.ai_assisted,
        ai_approved_by_provider=listing.ai_approved_by_provider,
        ai_approved_at=listing.ai_approved_at,
        submitted_at=listing.submitted_at,
        verified_at=listing.verified_at,
        verification_feedback=listing.verification_feedback,
        is_archived=listing.is_archived,
        archived_at=listing.archived_at,
        view_count=int(view_count),
        enquiry_count=int(enquiry_count),
        created_at=listing.created_at,
        updated_at=listing.updated_at,
    )


def _get_owned_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
) -> tuple[ProviderProfile, Opportunity]:
    profile = get_provider_profile_for_user(db, user)
    listing = db.get(Opportunity, listing_id)
    if listing is None:
        raise AppError(
            "Listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    if listing.provider_id != profile.id:
        raise AppError(
            "You do not have permission to access or modify this listing.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="forbidden",
        )
    return profile, listing


def list_provider_listings(
    db: Session,
    user: User,
    *,
    status_filter: OpportunityStatus | None = None,
    include_archived: bool = False,
) -> list[ListingRead]:
    """List listings belonging strictly to the authenticated provider."""
    profile = get_provider_profile_for_user(db, user)
    stmt = select(Opportunity).where(Opportunity.provider_id == profile.id)
    if not include_archived:
        stmt = stmt.where(Opportunity.is_archived.is_(False))
    if status_filter is not None:
        stmt = stmt.where(Opportunity.status == status_filter)
    stmt = stmt.order_by(Opportunity.updated_at.desc())

    rows = db.execute(stmt).scalars().all()
    return [serialize_listing(db, row) for row in rows]


def get_provider_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
) -> ListingRead:
    """Return a single listing owned by the authenticated provider."""
    _, listing = _get_owned_listing(db, user, listing_id)
    return serialize_listing(db, listing)


def create_listing(
    db: Session,
    user: User,
    payload: ListingCreateRequest,
) -> ListingRead:
    """Create a new listing in DRAFT status."""
    profile = get_provider_profile_for_user(db, user)

    location_id = profile.location_id
    if payload.location is not None:
        loc = upsert_location(db, payload.location)
        location_id = loc.id

    now = datetime.now(timezone.utc)
    approved = bool(payload.ai_assisted and payload.ai_approved_by_provider)

    listing = Opportunity(
        provider_id=profile.id,
        location_id=location_id,
        title=payload.title.strip(),
        category=payload.category,
        description=payload.description.strip(),
        raw_input_text=payload.raw_input_text.strip() if payload.raw_input_text else None,
        offerings=[item.strip() for item in payload.offerings if item.strip()],
        compensation_min=payload.compensation_min,
        compensation_max=payload.compensation_max,
        compensation_unit=payload.compensation_unit.strip() if payload.compensation_unit else None,
        service_area=payload.service_area.strip() if payload.service_area else None,
        capacity_or_quantity=(
            payload.capacity_or_quantity.strip() if payload.capacity_or_quantity else None
        ),
        seasonal_availability=(
            payload.seasonal_availability.strip()
            if payload.seasonal_availability
            else None
        ),
        required_skills=[s.strip() for s in payload.required_skills if s.strip()],
        required_tools_assets=[t.strip() for t in payload.required_tools_assets if t.strip()],
        minimum_qualifications=(
            payload.minimum_qualifications.strip()
            if payload.minimum_qualifications
            else None
        ),
        language_requirements=[l.strip() for l in payload.language_requirements if l.strip()],
        working_delivery_conditions=(
            payload.working_delivery_conditions.strip()
            if payload.working_delivery_conditions
            else None
        ),
        enquiry_preferences=payload.enquiry_preferences,
        photo_urls=payload.photo_urls,
        status=OpportunityStatus.DRAFT,
        ai_assisted=payload.ai_assisted,
        ai_approved_by_provider=approved,
        ai_approved_at=now if approved else None,
    )
    db.add(listing)
    db.flush()

    record_audit_log(
        db,
        action="listing.created",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
        details={
            "category": listing.category.value,
            "ai_assisted": listing.ai_assisted,
            "ai_approved_by_provider": listing.ai_approved_by_provider,
        },
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def update_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
    payload: ListingUpdateRequest,
) -> ListingRead:
    """Update an owned listing. Editing a verified listing returns it to DRAFT for re-review."""
    _, listing = _get_owned_listing(db, user, listing_id)

    if listing.status == OpportunityStatus.SUSPENDED:
        raise AppError(
            "Suspended listings cannot be edited. Review feedback from administrators.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="listing_suspended",
        )
    if listing.is_archived:
        raise AppError(
            "Archived listings must be unarchived before editing.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="listing_archived",
        )

    updates = payload.model_dump(exclude_unset=True)

    new_min = updates.get("compensation_min", listing.compensation_min)
    new_max = updates.get("compensation_max", listing.compensation_max)
    if new_min is not None and new_max is not None and new_min > new_max:
        raise AppError(
            "compensation_min cannot exceed compensation_max.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="invalid_compensation_range",
        )

    if "location" in updates and updates["location"] is not None:
        loc_input = payload.location
        assert loc_input is not None
        loc = upsert_location(db, loc_input)
        listing.location_id = loc.id
        updates.pop("location")
    elif "location" in updates:
        updates.pop("location")

    for field, value in updates.items():
        if field == "ai_approved_by_provider":
            listing.ai_approved_by_provider = bool(value)
            listing.ai_approved_at = datetime.now(timezone.utc) if value else None
        elif isinstance(value, str):
            setattr(listing, field, value.strip())
        else:
            setattr(listing, field, value)

    # Any substantive edit to a verified or submitted listing resets status to DRAFT
    if listing.status in {OpportunityStatus.VERIFIED, OpportunityStatus.SUBMITTED}:
        listing.status = OpportunityStatus.DRAFT
        listing.verified_at = None

    record_audit_log(
        db,
        action="listing.updated",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
        details={"updated_fields": sorted(updates.keys())},
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def approve_ai_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
) -> ListingRead:
    """Record explicit provider approval of an AI-assisted listing draft."""
    _, listing = _get_owned_listing(db, user, listing_id)
    listing.ai_approved_by_provider = True
    listing.ai_approved_at = datetime.now(timezone.utc)

    record_audit_log(
        db,
        action="listing.ai_approved",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def submit_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
) -> ListingRead:
    """Submit a DRAFT or REJECTED listing for administrator verification."""
    _, listing = _get_owned_listing(db, user, listing_id)

    if listing.is_archived:
        raise AppError(
            "Archived listings cannot be submitted.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="listing_archived",
        )
    if listing.status not in {OpportunityStatus.DRAFT, OpportunityStatus.REJECTED}:
        raise AppError(
            f"Cannot submit listing from status '{listing.status.value}'.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="invalid_status_transition",
        )
    if listing.ai_assisted and not listing.ai_approved_by_provider:
        raise AppError(
            "AI-assisted listings require explicit provider review and approval before submission.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="ai_approval_required",
        )

    listing.status = OpportunityStatus.SUBMITTED
    listing.submitted_at = datetime.now(timezone.utc)
    listing.verification_feedback = None

    record_audit_log(
        db,
        action="listing.submitted",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def archive_listing(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
    *,
    archived: bool = True,
) -> ListingRead:
    """Archive or unarchive a provider's own listing."""
    _, listing = _get_owned_listing(db, user, listing_id)
    listing.is_archived = archived
    listing.archived_at = datetime.now(timezone.utc) if archived else None

    record_audit_log(
        db,
        action="listing.archived" if archived else "listing.unarchived",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


async def save_listing_photo(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
    file: UploadFile,
    settings: Settings,
) -> ListingRead:
    """Validate and save a supporting photograph for an owned listing."""
    _, listing = _get_owned_listing(db, user, listing_id)

    content_type = (file.content_type or "").lower()
    if content_type not in _ALLOWED_IMAGE_TYPES:
        raise AppError(
            "Unsupported image format. Please upload JPEG, PNG, or WebP.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="unsupported_media_type",
        )

    contents = await file.read()
    if not contents:
        raise AppError(
            "Uploaded image file is empty.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="empty_file",
        )
    if len(contents) > settings.max_photo_size_bytes:
        raise AppError(
            "Image exceeds maximum allowed size of 2 MB.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="file_too_large",
        )

    ext = _ALLOWED_IMAGE_TYPES[content_type]
    content_sha256 = hashlib.sha256(contents).hexdigest()
    filename = f"{content_sha256[:24]}{ext}"
    listing_dir = Path(settings.upload_dir) / "listings" / str(listing.id)
    photo_url = f"{settings.api_v1_prefix}/opportunities/{listing.id}/photos/{filename}"
    current_photos = list(listing.photo_urls or [])

    # Safe per-listing content-hash deduplication: prevents duplicate attachments
    # if a retry fires after an earlier upload succeeded on the server.
    if photo_url in current_photos and (listing_dir / filename).is_file():
        return serialize_listing(db, listing)

    if listing_dir.is_dir():
        resolved_base = listing_dir.resolve()
        for existing_url in current_photos:
            existing_name = Path(existing_url).name
            existing_path = (resolved_base / existing_name).resolve()
            if (
                str(existing_path).startswith(str(resolved_base))
                and existing_path.is_file()
                and hashlib.sha256(existing_path.read_bytes()).hexdigest() == content_sha256
            ):
                return serialize_listing(db, listing)

    listing_dir.mkdir(parents=True, exist_ok=True)
    target_path = listing_dir / filename
    target_path.write_bytes(contents)

    current_photos.append(photo_url)
    listing.photo_urls = current_photos

    record_audit_log(
        db,
        action="listing.photo_uploaded",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
        details={"filename": filename, "bytes": len(contents)},
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def _resolve_listing_photo_path(
    settings: Settings,
    listing_id: uuid.UUID,
    filename: str,
) -> Path:
    safe_name = Path(filename).name
    if not safe_name or safe_name != filename:
        raise AppError(
            "Photo not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="photo_not_found",
        )
    base_dir = (Path(settings.upload_dir) / "listings" / str(listing_id)).resolve()
    target = (base_dir / safe_name).resolve()
    if not str(target).startswith(str(base_dir)) or not target.is_file():
        raise AppError(
            "Photo not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="photo_not_found",
        )
    return target


def get_owned_listing_photo_path(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
    filename: str,
    settings: Settings,
) -> Path:
    """Return filesystem path to a photo on an owned listing (any status)."""
    _, listing = _get_owned_listing(db, user, listing_id)
    target = _resolve_listing_photo_path(settings, listing.id, filename)
    return target


def get_admin_listing_photo_path(
    db: Session,
    listing_id: uuid.UUID,
    filename: str,
    settings: Settings,
) -> Path:
    """Return filesystem path to a photo on any listing for administrator review."""
    listing = db.get(Opportunity, listing_id)
    if listing is None:
        raise AppError(
            "Listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    return _resolve_listing_photo_path(settings, listing.id, filename)


def delete_listing_photo(
    db: Session,
    user: User,
    listing_id: uuid.UUID,
    filename: str,
    settings: Settings,
) -> ListingRead:
    """Remove an uploaded photograph from an owned listing."""
    _, listing = _get_owned_listing(db, user, listing_id)
    if listing.status == OpportunityStatus.SUSPENDED:
        raise AppError(
            "Suspended listings cannot be edited. Review feedback from administrators.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="listing_suspended",
        )
    if listing.is_archived:
        raise AppError(
            "Archived listings must be unarchived before editing.",
            status_code=status.HTTP_400_BAD_REQUEST,
            code="listing_archived",
        )

    safe_name = Path(filename).name
    current_photos = list(listing.photo_urls or [])
    remaining = [url for url in current_photos if Path(url).name != safe_name]
    if len(remaining) == len(current_photos):
        raise AppError(
            "Photo not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="photo_not_found",
        )

    listing.photo_urls = remaining
    if listing.status in {OpportunityStatus.VERIFIED, OpportunityStatus.SUBMITTED}:
        listing.status = OpportunityStatus.DRAFT
        listing.verified_at = None

    base_dir = (Path(settings.upload_dir) / "listings" / str(listing.id)).resolve()
    target = (base_dir / safe_name).resolve()
    if str(target).startswith(str(base_dir)) and target.is_file():
        target.unlink()

    record_audit_log(
        db,
        action="listing.photo_deleted",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=user,
        details={"filename": safe_name},
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing)


def review_listing_as_admin(
    db: Session,
    admin_user: User,
    listing_id: uuid.UUID,
    payload: ListingReviewRequest,
) -> ListingRead:
    """Administrator verification workflow transitioning SUBMITTED/UNDER_REVIEW/VERIFIED listings."""
    listing = db.get(Opportunity, listing_id)
    if listing is None:
        raise AppError(
            "Listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )

    decision_map = {
        "under_review": OpportunityStatus.UNDER_REVIEW,
        "verified": OpportunityStatus.VERIFIED,
        "rejected": OpportunityStatus.REJECTED,
        "suspended": OpportunityStatus.SUSPENDED,
    }
    target_status = decision_map[payload.decision]
    listing.status = target_status
    listing.reviewed_by_user_id = admin_user.id
    listing.verification_feedback = payload.feedback.strip() if payload.feedback else None
    if target_status == OpportunityStatus.VERIFIED:
        listing.verified_at = datetime.now(timezone.utc)
        listing.is_community_verified = True
    else:
        listing.is_community_verified = False

    record_audit_log(
        db,
        action=f"admin.listing_{payload.decision}",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=admin_user,
        details={"feedback": listing.verification_feedback},
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing, include_provider_details=True)


def get_admin_listing(
    db: Session,
    listing_id: uuid.UUID,
) -> ListingRead:
    """Return full listing details for administrator moderation."""
    listing = db.get(Opportunity, listing_id)
    if listing is None:
        raise AppError(
            "Listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    return serialize_listing(db, listing, include_provider_details=True)


def list_admin_listings(
    db: Session,
    status_filter: OpportunityStatus | None = None,
    include_archived: bool = False,
) -> list[ListingRead]:
    """List listings for administrator moderation."""
    stmt = select(Opportunity)
    if not include_archived:
        stmt = stmt.where(Opportunity.is_archived.is_(False))
    if status_filter is not None:
        stmt = stmt.where(Opportunity.status == status_filter)
    else:
        stmt = stmt.where(
            Opportunity.status.in_(
                [
                    OpportunityStatus.SUBMITTED,
                    OpportunityStatus.UNDER_REVIEW,
                    OpportunityStatus.VERIFIED,
                    OpportunityStatus.REJECTED,
                    OpportunityStatus.SUSPENDED,
                ]
            )
        )
    stmt = stmt.order_by(Opportunity.submitted_at.desc(), Opportunity.updated_at.desc())
    rows = db.execute(stmt).scalars().all()
    return [serialize_listing(db, row, include_provider_details=True) for row in rows]


def _serialize_public_listing(listing: Opportunity) -> PublicListingRead:
    provider = listing.provider
    notices: list[str] = []
    if listing.compensation_min is None and listing.compensation_max is None:
        notices.append("Price or expected income is not listed by the provider — confirm via enquiry.")
    if not (listing.seasonal_availability and listing.seasonal_availability.strip()):
        notices.append("Seasonal or schedule availability is not specified by the provider.")
    if not (listing.location or provider.location or listing.service_area):
        notices.append("Exact service location is not specified by the provider.")
    if not provider.show_phone_publicly and not provider.show_email_publicly:
        notices.append("Direct phone/email contact is private; please use the platform enquiry form.")

    return PublicListingRead(
        id=listing.id,
        title=listing.title,
        category=listing.category,
        description=listing.description,
        offerings=listing.offerings or [],
        compensation_min=listing.compensation_min,
        compensation_max=listing.compensation_max,
        compensation_unit=listing.compensation_unit,
        service_area=listing.service_area or provider.service_area_description,
        location=LocationRead.model_validate(listing.location or provider.location)
        if (listing.location or provider.location)
        else None,
        capacity_or_quantity=listing.capacity_or_quantity,
        seasonal_availability=listing.seasonal_availability,
        required_skills=listing.required_skills or [],
        required_tools_assets=listing.required_tools_assets or [],
        minimum_qualifications=listing.minimum_qualifications,
        language_requirements=listing.language_requirements or [],
        working_delivery_conditions=listing.working_delivery_conditions,
        photo_urls=listing.photo_urls or [],
        organization_name=provider.organization_name,
        provider_type=provider.provider_type.value,
        preferred_contact_channel=provider.preferred_contact_channel,
        public_contact_phone=(
            provider.contact_phone if provider.show_phone_publicly else None
        ),
        public_contact_email=(
            provider.contact_email if provider.show_email_publicly else None
        ),
        verified_at=listing.verified_at,
        missing_info_notices=notices,
    )


def list_public_verified_listings(
    db: Session,
    *,
    category: str | None = None,
    q: str | None = None,
) -> list[PublicListingRead]:
    """Return publicly visible VERIFIED non-archived listings with privacy controls."""
    stmt = select(Opportunity).where(
        Opportunity.status == OpportunityStatus.VERIFIED,
        Opportunity.is_archived.is_(False),
    )
    if category and category.strip():
        try:
            cat_enum = OpportunityCategory(category.strip())
            stmt = stmt.where(Opportunity.category == cat_enum)
        except ValueError:
            return []
    rows = (
        db.execute(
            stmt.order_by(Opportunity.verified_at.desc(), Opportunity.created_at.desc())
        )
        .scalars()
        .all()
    )
    if q and q.strip():
        needle = q.strip().lower()
        filtered: list[Opportunity] = []
        for row in rows:
            loc = row.location or row.provider.location
            haystack = " ".join(
                [
                    row.title,
                    row.description,
                    row.provider.organization_name,
                    row.service_area or "",
                    " ".join(row.offerings or []),
                    loc.district if loc else "",
                    loc.state if loc else "",
                ]
            ).lower()
            if needle in haystack:
                filtered.append(row)
        rows = filtered
    return [_serialize_public_listing(row) for row in rows]


def get_public_verified_listing(
    db: Session,
    listing_id: uuid.UUID,
    *,
    record_view: bool = True,
) -> PublicListingRead:
    """Fetch one verified public listing and optionally record a genuine view event."""
    listing = db.get(Opportunity, listing_id)
    if (
        listing is None
        or listing.status != OpportunityStatus.VERIFIED
        or listing.is_archived
    ):
        raise AppError(
            "Verified opportunity listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )

    if record_view:
        db.add(ListingEvent(opportunity_id=listing.id, event_type="view"))
        db.commit()

    return _serialize_public_listing(listing)


def _hash_withdrawal_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def create_public_enquiry(
    db: Session,
    listing_id: uuid.UUID,
    payload: EnquiryCreateRequest,
) -> EnquiryCreateResponse:
    """Submit a genuine enquiry on a verified opportunity listing."""
    if not payload.consent_accepted:
        raise AppError(
            "Explicit consent is required before submitting an enquiry.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="consent_required",
        )

    listing = db.get(Opportunity, listing_id)
    if (
        listing is None
        or listing.status != OpportunityStatus.VERIFIED
        or listing.is_archived
    ):
        raise AppError(
            "Enquiries can only be submitted on verified opportunities.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )

    cleaned_contact = payload.seeker_contact.strip()
    cleaned_message = payload.message.strip()
    duplicate = db.execute(
        select(ListingEnquiry).where(
            ListingEnquiry.opportunity_id == listing.id,
            ListingEnquiry.seeker_contact == cleaned_contact,
            ListingEnquiry.message == cleaned_message,
            ListingEnquiry.consent_withdrawn.is_(False),
            ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
        )
    ).scalar_one_or_none()
    if duplicate is not None:
        raise AppError(
            "A duplicate enquiry with the same contact and message was already submitted for this listing.",
            status_code=status.HTTP_409_CONFLICT,
            code="duplicate_enquiry",
        )

    consent_timestamp = datetime.now(timezone.utc)
    raw_withdrawal_token = secrets.token_urlsafe(32)
    enquiry = ListingEnquiry(
        opportunity_id=listing.id,
        provider_id=listing.provider_id,
        seeker_name=payload.seeker_name.strip(),
        seeker_contact=cleaned_contact,
        message=cleaned_message,
        status=EnquiryStatus.NEW,
        consent_accepted=True,
        consent_accepted_at=consent_timestamp,
        consent_policy_version=payload.consent_policy_version.strip(),
        consent_withdrawn=False,
        consent_withdrawn_at=None,
        withdrawal_token_hash=_hash_withdrawal_token(raw_withdrawal_token),
    )
    db.add(enquiry)
    db.add(ListingEvent(opportunity_id=listing.id, event_type="enquiry"))
    db.commit()
    db.refresh(enquiry)

    return EnquiryCreateResponse(
        id=enquiry.id,
        opportunity_id=enquiry.opportunity_id,
        listing_title=listing.title,
        seeker_name=enquiry.seeker_name,
        seeker_contact=enquiry.seeker_contact,
        message=enquiry.message,
        status=enquiry.status,
        consent_accepted=enquiry.consent_accepted,
        consent_accepted_at=enquiry.consent_accepted_at,
        consent_policy_version=enquiry.consent_policy_version,
        consent_withdrawn=enquiry.consent_withdrawn,
        consent_withdrawn_at=enquiry.consent_withdrawn_at,
        created_at=enquiry.created_at,
        withdrawal_token=raw_withdrawal_token,
    )


def withdraw_public_enquiry(
    db: Session,
    *,
    enquiry_id: uuid.UUID,
    withdrawal_token: str,
    expected_listing_id: uuid.UUID | None = None,
) -> EnquiryWithdrawResponse:
    """Allow a customer holding the enquiry's private withdrawal token to retract consent."""
    enquiry = db.get(ListingEnquiry, enquiry_id)
    if enquiry is None or (
        expected_listing_id is not None and enquiry.opportunity_id != expected_listing_id
    ):
        raise AppError(
            "Enquiry not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="enquiry_not_found",
        )

    provided_hash = _hash_withdrawal_token(withdrawal_token.strip())
    if not enquiry.withdrawal_token_hash or not hmac.compare_digest(
        enquiry.withdrawal_token_hash, provided_hash
    ):
        raise AppError(
            "You are not authorized to withdraw this enquiry. A valid withdrawal token is required.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="withdrawal_unauthorized",
        )

    if enquiry.consent_withdrawn or enquiry.status == EnquiryStatus.WITHDRAWN:
        raise AppError(
            "This enquiry has already been withdrawn.",
            status_code=status.HTTP_409_CONFLICT,
            code="enquiry_already_withdrawn",
        )

    previous_status = enquiry.status
    withdrawn_at = datetime.now(timezone.utc)
    enquiry.status = EnquiryStatus.WITHDRAWN
    enquiry.consent_withdrawn = True
    enquiry.consent_withdrawn_at = withdrawn_at

    # Privacy-safe audit record: omits customer name, contact, message, and withdrawal token.
    record_audit_log(
        db,
        action="enquiry.withdrawn",
        resource_type="listing_enquiry",
        resource_id=enquiry.id,
        actor=None,
        actor_role="customer",
        details={
            "opportunity_id": str(enquiry.opportunity_id),
            "previous_status": previous_status.value,
            "status": EnquiryStatus.WITHDRAWN.value,
            "consent_withdrawn_at": withdrawn_at.isoformat(),
        },
    )
    db.commit()
    db.refresh(enquiry)

    return EnquiryWithdrawResponse(
        id=enquiry.id,
        opportunity_id=enquiry.opportunity_id,
        listing_title=enquiry.opportunity.title,
        status=enquiry.status,
        consent_accepted=enquiry.consent_accepted,
        consent_withdrawn=enquiry.consent_withdrawn,
        consent_withdrawn_at=withdrawn_at,
        consent_policy_version=enquiry.consent_policy_version,
        notice=(
            "Your enquiry has been withdrawn and consent for sharing your details with "
            "this provider has been retracted. It will no longer appear as an active "
            "enquiry to the provider. This record and timestamp remain stored for audit "
            "transparency. Note: withdrawing an enquiry does not cancel a purchase, "
            "booking, or payment."
        ),
    )


def archive_listing_as_admin(
    db: Session,
    admin_user: User,
    listing_id: uuid.UUID,
    *,
    archived: bool = True,
) -> ListingRead:
    """Archive or unarchive a listing as an administrator."""
    listing = db.get(Opportunity, listing_id)
    if listing is None:
        raise AppError(
            "Listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    listing.is_archived = archived
    listing.archived_at = datetime.now(timezone.utc) if archived else None
    record_audit_log(
        db,
        action="admin.listing_archived" if archived else "admin.listing_unarchived",
        resource_type="opportunity",
        resource_id=listing.id,
        actor=admin_user,
        details={"title": listing.title},
    )
    db.commit()
    db.refresh(listing)
    return serialize_listing(db, listing, include_provider_details=True)


def _serialize_listing_report(report: ListingReport) -> ListingReportRead:
    opp = report.opportunity
    return ListingReportRead(
        id=report.id,
        opportunity_id=report.opportunity_id,
        listing_title=opp.title if opp else "Listing",
        organization_name=(
            opp.provider.organization_name if opp and opp.provider else "Provider"
        ),
        reporter_name=report.reporter_name,
        reporter_contact=report.reporter_contact,
        reason=report.reason,
        details=report.details,
        status=report.status.value,
        admin_notes=report.admin_notes,
        reviewed_by_user_id=report.reviewed_by_user_id,
        reviewed_at=report.reviewed_at,
        created_at=report.created_at,
    )


def create_public_listing_report(
    db: Session,
    listing_id: uuid.UUID,
    payload: ListingReportCreateRequest,
) -> ListingReportRead:
    """Allow seekers/members of the public to report inaccurate or unsafe verified listings."""
    listing = db.get(Opportunity, listing_id)
    if (
        listing is None
        or listing.status != OpportunityStatus.VERIFIED
        or listing.is_archived
    ):
        raise AppError(
            "Verified opportunity listing not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="listing_not_found",
        )
    report = ListingReport(
        opportunity_id=listing.id,
        reporter_name=payload.reporter_name.strip() if payload.reporter_name else None,
        reporter_contact=payload.reporter_contact.strip() if payload.reporter_contact else None,
        reason=payload.reason,
        details=payload.details.strip(),
        status=ListingReportStatus.OPEN,
    )
    db.add(report)
    db.flush()
    record_audit_log(
        db,
        action="listing.reported",
        resource_type="listing_report",
        resource_id=report.id,
        actor=None,
        actor_role="public",
        details={"opportunity_id": str(listing.id), "reason": payload.reason},
    )
    db.commit()
    db.refresh(report)
    return _serialize_listing_report(report)


def list_listing_reports_as_admin(
    db: Session,
    status_filter: str | None = None,
) -> list[ListingReportRead]:
    """List submitted listing reports for admin moderation review."""
    stmt = select(ListingReport).order_by(ListingReport.created_at.desc())
    if status_filter and status_filter.strip():
        try:
            st = ListingReportStatus(status_filter.strip())
            stmt = stmt.where(ListingReport.status == st)
        except ValueError:
            return []
    rows = db.execute(stmt).scalars().all()
    return [_serialize_listing_report(row) for row in rows]


def review_listing_report_as_admin(
    db: Session,
    admin_user: User,
    report_id: uuid.UUID,
    payload: ListingReportReviewRequest,
) -> ListingReportRead:
    """Mark a reported listing issue as reviewed or dismissed."""
    report = db.get(ListingReport, report_id)
    if report is None:
        raise AppError(
            "Listing report not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="report_not_found",
        )
    report.status = ListingReportStatus(payload.status)
    report.admin_notes = payload.admin_notes.strip() if payload.admin_notes else None
    report.reviewed_by_user_id = admin_user.id
    report.reviewed_at = datetime.now(timezone.utc)
    record_audit_log(
        db,
        action=f"admin.report_{payload.status}",
        resource_type="listing_report",
        resource_id=report.id,
        actor=admin_user,
        details={
            "opportunity_id": str(report.opportunity_id),
            "admin_notes": report.admin_notes,
        },
    )
    db.commit()
    db.refresh(report)
    return _serialize_listing_report(report)


def list_admin_audit_logs(
    db: Session,
    *,
    limit: int = 100,
) -> list[AdminAuditLogRead]:
    """Return recent platform moderation and security audit logs for administrators."""
    rows = (
        db.execute(
            select(AuditLog)
            .order_by(AuditLog.created_at.desc())
            .limit(max(1, min(limit, 500)))
        )
        .scalars()
        .all()
    )
    return [AdminAuditLogRead.model_validate(row) for row in rows]
