"""Provider profile, location, dashboard, and enquiry services."""

import uuid

from fastapi import status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.exceptions import AppError
from app.db.models import (
    AuditLog,
    EnquiryStatus,
    ListingEnquiry,
    ListingEvent,
    Location,
    Opportunity,
    OpportunityStatus,
    ProviderProfile,
    User,
)
from app.schemas.provider import (
    AuditLogRead,
    DailyActivityItem,
    DashboardStatusCounts,
    EnquiryRead,
    ListingPerformanceItem,
    LocationInput,
    LocationRead,
    ProviderDashboardResponse,
    ProviderProfileRead,
    ProviderProfileUpsert,
)
from app.services.audit import record_audit_log


def upsert_location(
    db: Session,
    loc_input: LocationInput,
    existing: Location | None = None,
) -> Location:
    """Create or update a rural location record."""
    if existing is None:
        location = Location(
            state=loc_input.state.strip(),
            district=loc_input.district.strip(),
            block=loc_input.block.strip() if loc_input.block else None,
            village_or_panchayat=(
                loc_input.village_or_panchayat.strip()
                if loc_input.village_or_panchayat
                else None
            ),
            pincode=loc_input.pincode.strip() if loc_input.pincode else None,
        )
        db.add(location)
        db.flush()
        return location

    existing.state = loc_input.state.strip()
    existing.district = loc_input.district.strip()
    existing.block = loc_input.block.strip() if loc_input.block else None
    existing.village_or_panchayat = (
        loc_input.village_or_panchayat.strip()
        if loc_input.village_or_panchayat
        else None
    )
    existing.pincode = loc_input.pincode.strip() if loc_input.pincode else None
    db.flush()
    return existing


def serialize_provider_profile(profile: ProviderProfile) -> ProviderProfileRead:
    """Convert ProviderProfile ORM object to response schema."""
    return ProviderProfileRead(
        id=profile.id,
        user_id=profile.user_id,
        organization_name=profile.organization_name,
        provider_type=profile.provider_type,
        enterprise_category=profile.enterprise_category,
        bio=profile.bio,
        preferred_language=profile.user.preferred_language,
        contact_phone=profile.contact_phone,
        contact_email=profile.contact_email,
        whatsapp_number=profile.whatsapp_number,
        show_phone_publicly=profile.show_phone_publicly,
        show_email_publicly=profile.show_email_publicly,
        preferred_contact_channel=profile.preferred_contact_channel,
        service_area_description=profile.service_area_description,
        is_verified=profile.is_verified,
        location=LocationRead.model_validate(profile.location) if profile.location else None,
        created_at=profile.created_at,
        updated_at=profile.updated_at,
    )


def get_provider_profile_for_user(db: Session, user: User) -> ProviderProfile:
    """Fetch the authenticated user's provider profile or raise 404."""
    profile = db.execute(
        select(ProviderProfile).where(ProviderProfile.user_id == user.id)
    ).scalar_one_or_none()
    if profile is None:
        raise AppError(
            "Provider profile has not been created yet.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="provider_profile_not_found",
        )
    return profile


def upsert_provider_profile(
    db: Session,
    user: User,
    payload: ProviderProfileUpsert,
    *,
    create_only: bool = False,
) -> ProviderProfileRead:
    """Create or update a provider's profile, location, language, and contact privacy."""
    existing = db.execute(
        select(ProviderProfile).where(ProviderProfile.user_id == user.id)
    ).scalar_one_or_none()

    if create_only and existing is not None:
        raise AppError(
            "Provider profile already exists. Use PUT to update it.",
            status_code=status.HTTP_409_CONFLICT,
            code="provider_profile_exists",
        )

    user.preferred_language = payload.preferred_language.strip()

    if existing is None:
        location = upsert_location(db, payload.location)
        user.location_id = location.id
        profile = ProviderProfile(
            user_id=user.id,
            organization_name=payload.organization_name.strip(),
            provider_type=payload.provider_type,
            enterprise_category=(
                payload.enterprise_category.strip()
                if payload.enterprise_category
                else None
            ),
            bio=payload.bio.strip() if payload.bio else None,
            contact_phone=payload.contact_phone.strip() if payload.contact_phone else None,
            contact_email=payload.contact_email.strip() if payload.contact_email else None,
            whatsapp_number=(
                payload.whatsapp_number.strip() if payload.whatsapp_number else None
            ),
            show_phone_publicly=payload.show_phone_publicly,
            show_email_publicly=payload.show_email_publicly,
            preferred_contact_channel=payload.preferred_contact_channel,
            service_area_description=(
                payload.service_area_description.strip()
                if payload.service_area_description
                else None
            ),
            location_id=location.id,
        )
        db.add(profile)
        db.flush()
        action = "provider.profile_created"
    else:
        location = upsert_location(db, payload.location, existing=existing.location)
        existing.location_id = location.id
        user.location_id = location.id
        existing.organization_name = payload.organization_name.strip()
        existing.provider_type = payload.provider_type
        existing.enterprise_category = (
            payload.enterprise_category.strip() if payload.enterprise_category else None
        )
        existing.bio = payload.bio.strip() if payload.bio else None
        existing.contact_phone = (
            payload.contact_phone.strip() if payload.contact_phone else None
        )
        existing.contact_email = (
            payload.contact_email.strip() if payload.contact_email else None
        )
        existing.whatsapp_number = (
            payload.whatsapp_number.strip() if payload.whatsapp_number else None
        )
        existing.show_phone_publicly = payload.show_phone_publicly
        existing.show_email_publicly = payload.show_email_publicly
        existing.preferred_contact_channel = payload.preferred_contact_channel
        existing.service_area_description = (
            payload.service_area_description.strip()
            if payload.service_area_description
            else None
        )
        profile = existing
        action = "provider.profile_updated"

    record_audit_log(
        db,
        action=action,
        resource_type="provider_profile",
        resource_id=profile.id,
        actor=user,
        details={
            "provider_type": profile.provider_type.value,
            "district": location.district,
            "state": location.state,
        },
    )
    db.commit()
    db.refresh(profile)
    return serialize_provider_profile(profile)


def get_provider_dashboard(db: Session, user: User) -> ProviderDashboardResponse:
    """Compute genuine listing counts, enquiry counts, activity logs, and event metrics."""
    profile = db.execute(
        select(ProviderProfile).where(ProviderProfile.user_id == user.id)
    ).scalar_one_or_none()

    if profile is None:
        return ProviderDashboardResponse(
            provider_name=user.full_name,
            organization_name="Complete your provider profile",
            is_profile_complete=False,
            counts=DashboardStatusCounts(
                total_listings=0,
                draft_listings=0,
                submitted_listings=0,
                under_review_listings=0,
                verified_listings=0,
                rejected_listings=0,
                suspended_listings=0,
                archived_listings=0,
                new_enquiries=0,
            ),
            recent_activity=[],
            listing_performance=[],
        )

    listings = (
        db.execute(
            select(Opportunity)
            .where(Opportunity.provider_id == profile.id)
            .order_by(Opportunity.updated_at.desc())
        )
        .scalars()
        .all()
    )

    non_archived = [item for item in listings if not item.is_archived]
    archived_count = sum(1 for item in listings if item.is_archived)

    def _count_status(target: OpportunityStatus) -> int:
        return sum(1 for item in non_archived if item.status == target)

    new_enquiries_count = (
        db.execute(
            select(func.count(ListingEnquiry.id)).where(
                ListingEnquiry.provider_id == profile.id,
                ListingEnquiry.status == EnquiryStatus.NEW,
                ListingEnquiry.consent_withdrawn.is_(False),
            )
        ).scalar_one()
        or 0
    )

    # Genuine performance counts from ListingEvent and ListingEnquiry tables
    listing_ids = [item.id for item in listings]
    view_counts: dict[uuid.UUID, int] = {}
    enquiry_counts: dict[uuid.UUID, int] = {}
    if listing_ids:
        view_rows = db.execute(
            select(ListingEvent.opportunity_id, func.count(ListingEvent.id))
            .where(
                ListingEvent.opportunity_id.in_(listing_ids),
                ListingEvent.event_type == "view",
            )
            .group_by(ListingEvent.opportunity_id)
        ).all()
        view_counts = {row[0]: int(row[1]) for row in view_rows}

        enq_rows = db.execute(
            select(ListingEnquiry.opportunity_id, func.count(ListingEnquiry.id))
            .where(
                ListingEnquiry.opportunity_id.in_(listing_ids),
                ListingEnquiry.consent_withdrawn.is_(False),
                ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
            )
            .group_by(ListingEnquiry.opportunity_id)
        ).all()
        enquiry_counts = {row[0]: int(row[1]) for row in enq_rows}

    performance = [
        ListingPerformanceItem(
            listing_id=item.id,
            title=item.title,
            status=item.status.value,
            view_count=view_counts.get(item.id, 0),
            enquiry_count=enquiry_counts.get(item.id, 0),
        )
        for item in non_archived
        if view_counts.get(item.id, 0) > 0 or enquiry_counts.get(item.id, 0) > 0
    ]

    recent_logs = (
        db.execute(
            select(AuditLog)
            .where(AuditLog.actor_user_id == user.id)
            .order_by(AuditLog.created_at.desc())
            .limit(10)
        )
        .scalars()
        .all()
    )

    daily_map: dict[str, dict[str, int]] = {}
    if listing_ids:
        event_dates = db.execute(
            select(ListingEvent.created_at).where(
                ListingEvent.opportunity_id.in_(listing_ids),
                ListingEvent.event_type == "view",
            )
        ).scalars().all()
        for dt in event_dates:
            day_key = dt.date().isoformat()
            bucket = daily_map.setdefault(day_key, {"views": 0, "enquiries": 0})
            bucket["views"] += 1

        enq_dates = db.execute(
            select(ListingEnquiry.created_at).where(
                ListingEnquiry.opportunity_id.in_(listing_ids),
                ListingEnquiry.consent_withdrawn.is_(False),
                ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
            )
        ).scalars().all()
        for dt in enq_dates:
            day_key = dt.date().isoformat()
            bucket = daily_map.setdefault(day_key, {"views": 0, "enquiries": 0})
            bucket["enquiries"] += 1

    daily_activity = [
        DailyActivityItem(
            date=day_key,
            views_count=vals["views"],
            enquiries_count=vals["enquiries"],
        )
        for day_key, vals in sorted(daily_map.items(), reverse=True)[:14]
    ]

    return ProviderDashboardResponse(
        provider_name=user.full_name,
        organization_name=profile.organization_name,
        is_profile_complete=profile.location_id is not None,
        counts=DashboardStatusCounts(
            total_listings=len(non_archived),
            draft_listings=_count_status(OpportunityStatus.DRAFT),
            submitted_listings=_count_status(OpportunityStatus.SUBMITTED),
            under_review_listings=_count_status(OpportunityStatus.UNDER_REVIEW),
            verified_listings=_count_status(OpportunityStatus.VERIFIED),
            rejected_listings=_count_status(OpportunityStatus.REJECTED),
            suspended_listings=_count_status(OpportunityStatus.SUSPENDED),
            archived_listings=archived_count,
            new_enquiries=int(new_enquiries_count),
        ),
        recent_activity=[AuditLogRead.model_validate(log) for log in recent_logs],
        listing_performance=performance,
        daily_activity_summary=daily_activity,
    )


def list_provider_enquiries(db: Session, user: User) -> list[EnquiryRead]:
    """List active (non-withdrawn) enquiries belonging strictly to the authenticated provider."""
    profile = get_provider_profile_for_user(db, user)
    rows = (
        db.execute(
            select(ListingEnquiry)
            .where(
                ListingEnquiry.provider_id == profile.id,
                ListingEnquiry.consent_withdrawn.is_(False),
                ListingEnquiry.status != EnquiryStatus.WITHDRAWN,
            )
            .order_by(ListingEnquiry.created_at.desc())
        )
        .scalars()
        .all()
    )
    return [
        EnquiryRead(
            id=row.id,
            opportunity_id=row.opportunity_id,
            listing_title=row.opportunity.title,
            seeker_name=row.seeker_name,
            seeker_contact=row.seeker_contact,
            message=row.message,
            status=row.status,
            consent_accepted=row.consent_accepted,
            consent_accepted_at=row.consent_accepted_at,
            consent_policy_version=row.consent_policy_version,
            consent_withdrawn=row.consent_withdrawn,
            consent_withdrawn_at=row.consent_withdrawn_at,
            created_at=row.created_at,
        )
        for row in rows
    ]


def update_enquiry_status(
    db: Session,
    user: User,
    enquiry_id: uuid.UUID,
    new_status: EnquiryStatus,
) -> EnquiryRead:
    """Update status of an active enquiry owned by the authenticated provider."""
    profile = get_provider_profile_for_user(db, user)
    enquiry = db.get(ListingEnquiry, enquiry_id)
    if enquiry is None:
        raise AppError(
            "Enquiry not found.",
            status_code=status.HTTP_404_NOT_FOUND,
            code="enquiry_not_found",
        )
    if enquiry.provider_id != profile.id:
        raise AppError(
            "You do not have permission to update this enquiry.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="forbidden",
        )
    if new_status == EnquiryStatus.WITHDRAWN:
        raise AppError(
            "Providers cannot withdraw enquiries or modify customer consent.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="consent_modification_forbidden",
        )
    if enquiry.consent_withdrawn or enquiry.status == EnquiryStatus.WITHDRAWN:
        raise AppError(
            "This enquiry has been withdrawn by the customer and is no longer active.",
            status_code=status.HTTP_409_CONFLICT,
            code="enquiry_withdrawn",
        )
    enquiry.status = new_status
    record_audit_log(
        db,
        action="enquiry.status_updated",
        resource_type="listing_enquiry",
        resource_id=enquiry.id,
        actor=user,
        details={"status": new_status.value},
    )
    db.commit()
    db.refresh(enquiry)
    return EnquiryRead(
        id=enquiry.id,
        opportunity_id=enquiry.opportunity_id,
        listing_title=enquiry.opportunity.title,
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
    )
