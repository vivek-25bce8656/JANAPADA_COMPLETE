"""Tests for relational database models, relationships, and FK constraints."""

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.db.models import (
    Location,
    Opportunity,
    OpportunityCategory,
    OpportunityStatus,
    ProviderProfile,
    ProviderType,
    RecommendationLog,
    SeekerProfile,
    User,
    UserRole,
)


def test_relational_schema_round_trip(test_db_session: Session) -> None:
    location = Location(
        state="Madhya Pradesh",
        district="Sehore",
        block="Ichhawar",
        village_or_panchayat="Brijishnagar",
        pincode="466115",
    )
    test_db_session.add(location)
    test_db_session.flush()

    provider_user = User(
        full_name="Ramesh Verma",
        phone_number="+919800000001",
        preferred_language="hi",
        role=UserRole.PROVIDER,
        location_id=location.id,
    )
    seeker_user = User(
        full_name="Sunita Devi",
        phone_number="+919800000002",
        preferred_language="hi",
        role=UserRole.SEEKER,
        location_id=location.id,
    )
    test_db_session.add_all([provider_user, seeker_user])
    test_db_session.flush()

    provider = ProviderProfile(
        user_id=provider_user.id,
        organization_name="Ichhawar Krishi FPO",
        provider_type=ProviderType.FPO,
        is_verified=True,
        location_id=location.id,
    )
    seeker = SeekerProfile(
        user_id=seeker_user.id,
        skills=["dairy_management", "milking"],
        constraints={"max_travel_km": 10, "languages": ["hi"]},
        livelihood_goals="Local dairy collection or processing role",
    )
    test_db_session.add_all([provider, seeker])
    test_db_session.flush()

    opportunity = Opportunity(
        provider_id=provider.id,
        location_id=location.id,
        title="Village Dairy Collection Associate",
        category=OpportunityCategory.DAIRY_LIVESTOCK,
        description="Morning and evening milk quality testing and collection.",
        required_skills=["dairy_management"],
        constraints={"max_travel_km": 12, "languages": ["hi"]},
        compensation_min=8500.0,
        compensation_max=11000.0,
        compensation_unit="INR/month",
        status=OpportunityStatus.ACTIVE,
        is_community_verified=True,
    )
    test_db_session.add(opportunity)
    test_db_session.flush()

    rec_log = RecommendationLog(
        seeker_id=seeker.id,
        opportunity_id=opportunity.id,
        match_score=0.92,
        rank_position=1,
        constraint_satisfied=True,
        explanation_payload={"matched_skills": ["dairy_management"]},
        model_version="foundation-v0",
    )
    test_db_session.add(rec_log)
    test_db_session.commit()

    fetched = test_db_session.get(Opportunity, opportunity.id)
    assert fetched is not None
    assert fetched.provider.organization_name == "Ichhawar Krishi FPO"
    assert fetched.location is not None
    assert fetched.location.district == "Sehore"
    assert len(fetched.recommendation_logs) == 1


def test_sqlite_foreign_key_enforcement(test_db_session: Session) -> None:
    import uuid

    orphan_opp = Opportunity(
        provider_id=uuid.uuid4(),
        title="Orphan Listing",
        category=OpportunityCategory.AGRICULTURE,
        description="Should fail FK check.",
    )
    test_db_session.add(orphan_opp)
    with pytest.raises(IntegrityError):
        test_db_session.commit()
    test_db_session.rollback()
