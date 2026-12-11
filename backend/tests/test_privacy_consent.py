"""Tests for Privacy & Consent Phase 1 controls across API, DB, errors, and config."""

from pathlib import Path
import uuid

from fastapi.testclient import TestClient
import pytest
from sqlalchemy.orm import Session

from app.core.config import PRIVACY_CONSENT_POLICY_VERSION, Settings
from app.core.security import hash_password
from app.db.models import ListingEnquiry, Opportunity, OpportunityStatus, User, UserRole


def test_registration_requires_explicit_consent_and_records_timestamp(
    client: TestClient, test_db_session: Session
) -> None:
    # Missing consent_accepted rejected
    omitted_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "No Consent User",
            "phone_number": "+919890000001",
            "password": "StrongPass123!",
        },
    )
    assert omitted_res.status_code == 422

    # Explicit False rejected
    false_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "False Consent User",
            "phone_number": "+919890000002",
            "password": "StrongPass123!",
            "consent_accepted": False,
        },
    )
    assert false_res.status_code == 422

    # Explicit True accepted and persisted with timestamp + policy version
    ok_res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Consented Provider",
            "phone_number": "+919890000003",
            "password": "StrongPass123!",
            "consent_accepted": True,
        },
    )
    assert ok_res.status_code == 201, ok_res.text
    user_payload = ok_res.json()["user"]
    assert user_payload["consent_accepted"] is True
    assert user_payload["consent_accepted_at"] is not None
    assert user_payload["consent_policy_version"] == PRIVACY_CONSENT_POLICY_VERSION

    db_user = test_db_session.get(User, uuid.UUID(user_payload["id"]))
    assert db_user is not None
    assert db_user.consent_accepted is True
    assert db_user.consent_accepted_at is not None
    assert db_user.consent_policy_version == PRIVACY_CONSENT_POLICY_VERSION


def test_enquiry_requires_explicit_consent_and_records_timestamp(
    client: TestClient, test_db_session: Session
) -> None:
    # Create provider, listing, and verify as admin
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Provider For Enquiry",
            "phone_number": "+919890000010",
            "password": "StrongPass123!",
            "organization_name": "Tanuku Craft Collective",
            "provider_type": "shg",
            "consent_accepted": True,
        },
    )
    assert reg.status_code == 201
    p_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    created = client.post(
        "/api/v1/provider/listings",
        headers=p_headers,
        json={
            "title": "Handwoven Cotton Towels",
            "category": "arts_handicrafts",
            "description": "Soft handwoven cotton towels from Tanuku artisans.",
        },
    )
    listing_id = created.json()["id"]
    client.post(f"/api/v1/provider/listings/{listing_id}/submit", headers=p_headers)

    admin = User(
        full_name="Admin Verifier",
        phone_number="+919890000099",
        password_hash=hash_password("AdminPass123!"),
        role=UserRole.ADMIN,
        is_active=True,
    )
    test_db_session.add(admin)
    test_db_session.commit()
    a_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919890000099", "password": "AdminPass123!"},
    )
    a_headers = {"Authorization": f"Bearer {a_login.json()['access_token']}"}
    client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=a_headers,
        json={"decision": "verified", "feedback": "Approved."},
    )

    # Enquiry without consent rejected
    omitted_enq = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Ravi Kumar",
            "seeker_contact": "+919890000020",
            "message": "Interested in buying 10 towels.",
        },
    )
    assert omitted_enq.status_code == 422

    false_enq = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Ravi Kumar",
            "seeker_contact": "+919890000020",
            "message": "Interested in buying 10 towels.",
            "consent_accepted": False,
        },
    )
    assert false_enq.status_code == 422

    # Enquiry with consent succeeds and persists timestamp + policy version
    ok_enq = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Ravi Kumar",
            "seeker_contact": "+919890000020",
            "message": "Interested in buying 10 towels.",
            "consent_accepted": True,
        },
    )
    assert ok_enq.status_code == 201, ok_enq.text
    enq_data = ok_enq.json()
    assert enq_data["consent_accepted"] is True
    assert enq_data["consent_accepted_at"] is not None
    assert enq_data["consent_policy_version"] == PRIVACY_CONSENT_POLICY_VERSION

    db_enq = test_db_session.get(ListingEnquiry, uuid.UUID(enq_data["id"]))
    assert db_enq is not None
    assert db_enq.consent_accepted is True
    assert db_enq.consent_accepted_at is not None
    assert db_enq.consent_policy_version == PRIVACY_CONSENT_POLICY_VERSION


def test_public_photo_access_restricted_to_verified_non_archived_listings(
    client: TestClient, test_db_session: Session, tmp_path: Path, monkeypatch
) -> None:
    upload_root = tmp_path / "uploads"
    monkeypatch.setattr(
        "app.services.listing_service.Settings.upload_dir",
        str(upload_root),
        raising=False,
    )
    from app.core.config import get_settings

    # Ensure get_listing_photo sees the same temp upload_dir
    test_settings = Settings(
        app_env="test",
        debug=False,
        database_url="sqlite:///:memory:",
        upload_dir=str(upload_root),
    )
    client.app.dependency_overrides[get_settings] = lambda: test_settings  # type: ignore[attr-defined]

    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Photo Provider",
            "phone_number": "+919890000030",
            "password": "StrongPass123!",
            "organization_name": "Photo Collective",
            "provider_type": "artisan",
            "consent_accepted": True,
        },
    )
    p_headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    created = client.post(
        "/api/v1/provider/listings",
        headers=p_headers,
        json={
            "title": "Terracotta Pots",
            "category": "arts_handicrafts",
            "description": "Handmade terracotta water pots from village kiln.",
        },
    )
    listing_id = created.json()["id"]

    # Minimal valid PNG header bytes
    png_bytes = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    up_res = client.post(
        f"/api/v1/provider/listings/{listing_id}/photos",
        headers=p_headers,
        files={"file": ("pot.png", png_bytes, "image/png")},
    )
    assert up_res.status_code == 200, up_res.text
    photo_url = up_res.json()["photo_urls"][0]

    # DRAFT -> photo MUST NOT be publicly accessible
    assert client.get(photo_url).status_code == 404

    # SUBMITTED -> photo MUST NOT be publicly accessible
    client.post(f"/api/v1/provider/listings/{listing_id}/submit", headers=p_headers)
    assert client.get(photo_url).status_code == 404

    # Admin REJECTED -> photo MUST NOT be publicly accessible
    admin = User(
        full_name="Photo Admin",
        phone_number="+919890000031",
        password_hash=hash_password("AdminPass123!"),
        role=UserRole.ADMIN,
        is_active=True,
    )
    test_db_session.add(admin)
    test_db_session.commit()
    a_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919890000031", "password": "AdminPass123!"},
    )
    a_headers = {"Authorization": f"Bearer {a_login.json()['access_token']}"}

    client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=a_headers,
        json={"decision": "rejected", "feedback": "Need clearer photo."},
    )
    assert client.get(photo_url).status_code == 404

    # Resubmit and VERIFY -> photo IS publicly accessible
    client.post(f"/api/v1/provider/listings/{listing_id}/submit", headers=p_headers)
    client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=a_headers,
        json={"decision": "verified", "feedback": "Verified."},
    )
    ok_photo = client.get(photo_url)
    assert ok_photo.status_code == 200
    assert ok_photo.content == png_bytes

    # Path traversal attempt fails
    assert (
        client.get(f"/api/v1/opportunities/{listing_id}/photos/..%2F..%2Fsecret.txt").status_code
        == 404
    )

    # Archive verified listing -> photo becomes inaccessible again
    client.post(
        f"/api/v1/provider/listings/{listing_id}/archive?archived=true",
        headers=p_headers,
    )
    assert client.get(photo_url).status_code == 404

    # Suspended listing -> photo inaccessible
    client.post(
        f"/api/v1/provider/listings/{listing_id}/archive?archived=false",
        headers=p_headers,
    )
    client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=a_headers,
        json={"decision": "suspended", "feedback": "Suspended for audit."},
    )
    assert client.get(photo_url).status_code == 404


def test_validation_error_redacts_submitted_input_values(client: TestClient) -> None:
    secret_pw = "tiny"
    bad_email = "leaked-contact-value"
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Validation Test",
            "email": bad_email,
            "password": secret_pw,
            "consent_accepted": True,
        },
    )
    assert res.status_code == 422
    raw_body = res.text
    assert secret_pw not in raw_body
    assert bad_email not in raw_body
    details = res.json()["error"]["details"]
    assert len(details) >= 1
    for item in details:
        assert "input" not in item
        assert "loc" in item
        assert "msg" in item
        assert "type" in item

    # Also test invalid contact on enquiry validation
    bad_contact = "x99"
    enq_res = client.post(
        f"/api/v1/opportunities/{uuid.uuid4()}/enquiries",
        json={
            "seeker_name": "A",
            "seeker_contact": bad_contact,
            "message": "hi",
            "consent_accepted": True,
        },
    )
    assert enq_res.status_code == 422
    assert bad_contact not in enq_res.text
    for item in enq_res.json()["error"]["details"]:
        assert "input" not in item


def test_production_mode_rejects_default_or_weak_secret_key() -> None:
    with pytest.raises(ValueError, match="SECRET_KEY"):
        Settings(app_env="production")

    with pytest.raises(ValueError, match="SECRET_KEY"):
        Settings(app_env="production", secret_key="CHANGE_ME_LOCAL_DEV_SECRET_KEY")

    with pytest.raises(ValueError, match="SECRET_KEY"):
        Settings(app_env="production", secret_key="short-secret")

    prod_ok = Settings(
        app_env="production",
        secret_key="prod-super-strong-random-key-at-least-32-chars",
    )
    assert prod_ok.app_env == "production"

    dev_ok = Settings(app_env="development")
    assert dev_ok.app_env == "development"
