"""Comprehensive integration tests for Module 1: Rural Provider Access Desk."""

from pathlib import Path
import uuid

from fastapi.testclient import TestClient
import pytest
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.models import User, UserRole


def _register_and_get_headers(
    client: TestClient,
    *,
    full_name: str,
    phone: str,
    email: str | None = None,
    password: str = "StrongPass123!",
    org_name: str | None = None,
    provider_type: str | None = None,
) -> tuple[dict[str, str], dict]:
    payload: dict = {
        "full_name": full_name,
        "phone_number": phone,
        "password": password,
        "preferred_language": "hi",
        "consent_accepted": True,
    }
    if email:
        payload["email"] = email
    if org_name and provider_type:
        payload["organization_name"] = org_name
        payload["provider_type"] = provider_type
    res = client.post("/api/v1/auth/register", json=payload)
    assert res.status_code == 201, res.text
    data = res.json()
    return {"Authorization": f"Bearer {data['access_token']}"}, data


def _create_user_with_role(
    test_db_session: Session,
    *,
    full_name: str,
    phone: str,
    role: UserRole,
    password: str = "AdminPass123!",
) -> User:
    user = User(
        full_name=full_name,
        phone_number=phone,
        password_hash=hash_password(password),
        preferred_language="hi",
        role=role,
        is_active=True,
    )
    test_db_session.add(user)
    test_db_session.commit()
    test_db_session.refresh(user)
    return user


def _login_headers(client: TestClient, identifier: str, password: str) -> dict[str, str]:
    res = client.post(
        "/api/v1/auth/login",
        json={"identifier": identifier, "password": password},
    )
    assert res.status_code == 200, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_registration_login_logout_and_password_security(client: TestClient) -> None:
    headers, reg_data = _register_and_get_headers(
        client,
        full_name="Kavita Patel",
        phone="+919811111111",
        email="kavita@rural.in",
    )
    assert reg_data["user"]["role"] == "provider"
    assert "password_hash" not in reg_data["user"]

    # Duplicate registration fails with 409
    dup = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Kavita Duplicate",
            "phone_number": "+919811111111",
            "password": "AnotherPass123!",
            "consent_accepted": True,
        },
    )
    assert dup.status_code == 409

    # Wrong password rejected
    bad_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919811111111", "password": "WrongPassword"},
    )
    assert bad_login.status_code == 401

    # Valid login via email succeeds
    email_headers = _login_headers(client, "kavita@rural.in", "StrongPass123!")
    me_res = client.get("/api/v1/auth/me", headers=email_headers)
    assert me_res.status_code == 200
    assert me_res.json()["user"]["full_name"] == "Kavita Patel"

    # Logout revokes token immediately
    logout_res = client.post("/api/v1/auth/logout", headers=email_headers)
    assert logout_res.status_code == 204
    revoked_me = client.get("/api/v1/auth/me", headers=email_headers)
    assert revoked_me.status_code == 401

    # Initial token still works until logged out
    assert client.get("/api/v1/auth/me", headers=headers).status_code == 200


def test_role_based_access_control(
    client: TestClient, test_db_session: Session
) -> None:
    _create_user_with_role(
        test_db_session,
        full_name="Seeker User",
        phone="+919822222222",
        role=UserRole.SEEKER,
        password="SeekerPass123!",
    )
    seeker_headers = _login_headers(client, "+919822222222", "SeekerPass123!")

    # Seeker cannot access provider desk routes
    resp = client.get("/api/v1/provider/dashboard", headers=seeker_headers)
    assert resp.status_code == 403

    # Provider cannot access admin moderation routes
    provider_headers, _ = _register_and_get_headers(
        client,
        full_name="Ramesh FPO",
        phone="+919833333333",
        org_name="Sehore Krishi FPO",
        provider_type="fpo",
    )
    admin_check = client.get("/api/v1/admin/listings", headers=provider_headers)
    assert admin_check.status_code == 403


def test_provider_profile_create_edit_and_privacy(
    client: TestClient, test_db_session: Session
) -> None:
    headers, _ = _register_and_get_headers(
        client,
        full_name="Meena Devi",
        phone="+919844444444",
    )

    profile_payload = {
        "organization_name": "Narmada Mahila Dairy SHG",
        "provider_type": "shg",
        "enterprise_category": "Dairy & Milk Processing",
        "bio": "Women-led A2 milk and bilona ghee enterprise.",
        "preferred_language": "hi",
        "contact_phone": "+919844444444",
        "contact_email": "meena@shg.in",
        "show_phone_publicly": False,
        "show_email_publicly": False,
        "preferred_contact_channel": "platform_enquiry",
        "service_area_description": "Ichhawar block and nearby 10 villages",
        "location": {
            "state": "Madhya Pradesh",
            "district": "Sehore",
            "block": "Ichhawar",
            "village_or_panchayat": "Brijishnagar",
            "pincode": "466115",
        },
    }
    create_res = client.post(
        "/api/v1/provider/profile", json=profile_payload, headers=headers
    )
    assert create_res.status_code == 201, create_res.text
    created = create_res.json()
    assert created["location"]["village_or_panchayat"] == "Brijishnagar"
    assert created["show_phone_publicly"] is False

    # Edit profile
    profile_payload["bio"] = "Updated women-led dairy collective."
    profile_payload["preferred_language"] = "mr"
    update_res = client.put(
        "/api/v1/provider/profile", json=profile_payload, headers=headers
    )
    assert update_res.status_code == 200
    assert update_res.json()["preferred_language"] == "mr"
    assert update_res.json()["bio"] == "Updated women-led dairy collective."


def test_listing_lifecycle_ownership_verification_and_analytics(
    client: TestClient, test_db_session: Session, tmp_path: Path, monkeypatch
) -> None:
    # Point upload_dir to pytest tmp_path
    from app.core.config import Settings
    from app.core.config import get_settings

    # Ensure photos save under tmp_path
    monkeypatch.setattr(
        "app.services.listing_service.Settings.upload_dir",
        str(tmp_path / "uploads"),
        raising=False,
    )

    provider_a_headers, _ = _register_and_get_headers(
        client,
        full_name="Provider A",
        phone="+919855555551",
        org_name="A Artisans Collective",
        provider_type="artisan",
    )
    client.put(
        "/api/v1/provider/profile",
        headers=provider_a_headers,
        json={
            "organization_name": "A Artisans Collective",
            "provider_type": "artisan",
            "preferred_language": "hi",
            "contact_phone": "+919855555551",
            "show_phone_publicly": False,
            "show_email_publicly": False,
            "preferred_contact_channel": "platform_enquiry",
            "location": {
                "state": "Madhya Pradesh",
                "district": "Sehore",
                "block": "Ichhawar",
                "village_or_panchayat": "Kheri",
            },
        },
    )

    provider_b_headers, _ = _register_and_get_headers(
        client,
        full_name="Provider B",
        phone="+919855555552",
        org_name="B Farm FPO",
        provider_type="fpo",
    )

    # Create structured listing (15 fields)
    listing_payload = {
        "title": "Bamboo Craft Weaving & Training",
        "category": "arts_handicrafts",
        "description": "Hands-on bamboo basketry production and artisan livelihood cohort.",
        "offerings": ["Bamboo baskets", "Woven lampshades"],
        "compensation_min": 7500,
        "compensation_max": 11000,
        "compensation_unit": "INR/month",
        "service_area": "Ichhawar block & nearby panchayats",
        "capacity_or_quantity": "8 artisans per batch",
        "seasonal_availability": "October to May",
        "required_skills": ["bamboo craft", "weaving"],
        "required_tools_assets": ["handloom"],
        "minimum_qualifications": "No formal education required",
        "language_requirements": ["Hindi"],
        "working_delivery_conditions": "Daytime workshop 10 AM - 4 PM",
        "enquiry_preferences": {"preferred_channel": "platform_enquiry"},
        "photo_urls": [],
        "ai_assisted": False,
        "ai_approved_by_provider": False,
    }
    create_res = client.post(
        "/api/v1/provider/listings", json=listing_payload, headers=provider_a_headers
    )
    assert create_res.status_code == 201, create_res.text
    listing = create_res.json()
    listing_id = listing["id"]
    assert listing["status"] == "draft"

    # Provider B cannot access, edit, submit, or archive Provider A's listing
    assert (
        client.get(
            f"/api/v1/provider/listings/{listing_id}", headers=provider_b_headers
        ).status_code
        == 403
    )
    assert (
        client.put(
            f"/api/v1/provider/listings/{listing_id}",
            json={"title": "Hijacked"},
            headers=provider_b_headers,
        ).status_code
        == 403
    )
    assert (
        client.post(
            f"/api/v1/provider/listings/{listing_id}/submit",
            headers=provider_b_headers,
        ).status_code
        == 403
    )

    # Edit own listing
    edit_res = client.put(
        f"/api/v1/provider/listings/{listing_id}",
        json={"capacity_or_quantity": "10 artisans per batch"},
        headers=provider_a_headers,
    )
    assert edit_res.status_code == 200
    assert edit_res.json()["capacity_or_quantity"] == "10 artisans per batch"

    # Upload invalid photo type rejected
    bad_upload = client.post(
        f"/api/v1/provider/listings/{listing_id}/photos",
        headers=provider_a_headers,
        files={"file": ("notes.txt", b"not an image", "text/plain")},
    )
    assert bad_upload.status_code == 400

    # Submit for review
    submit_res = client.post(
        f"/api/v1/provider/listings/{listing_id}/submit", headers=provider_a_headers
    )
    assert submit_res.status_code == 200
    assert submit_res.json()["status"] == "submitted"

    # Admin rejects with feedback, then provider resubmits, then admin verifies
    _create_user_with_role(
        test_db_session,
        full_name="Verifier Admin",
        phone="+919800009999",
        role=UserRole.ADMIN,
        password="AdminPass123!",
    )
    admin_headers = _login_headers(client, "+919800009999", "AdminPass123!")

    reject_res = client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=admin_headers,
        json={"decision": "rejected", "feedback": "Please clarify tool allowance."},
    )
    assert reject_res.status_code == 200
    assert reject_res.json()["status"] == "rejected"
    assert reject_res.json()["verification_feedback"] == "Please clarify tool allowance."

    # Provider updates & resubmits -> admin verifies
    client.put(
        f"/api/v1/provider/listings/{listing_id}",
        headers=provider_a_headers,
        json={"working_delivery_conditions": "Tools provided on site, 10 AM - 4 PM"},
    )
    assert (
        client.post(
            f"/api/v1/provider/listings/{listing_id}/submit",
            headers=provider_a_headers,
        ).json()["status"]
        == "submitted"
    )
    verify_res = client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=admin_headers,
        json={"decision": "verified", "feedback": "Verified against FPO records."},
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["status"] == "verified"

    # Public view records genuine view event and respects phone privacy
    pub_res = client.get(f"/api/v1/opportunities/{listing_id}")
    assert pub_res.status_code == 200
    assert pub_res.json()["public_contact_phone"] is None

    # Public enquiry records genuine enquiry event
    enq_res = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Sita Ram",
            "seeker_contact": "+919877777777",
            "message": "Interested in joining the next weaving batch.",
            "consent_accepted": True,
        },
    )
    assert enq_res.status_code == 201

    # Provider dashboard reflects real counts and genuine performance metrics
    dash_res = client.get("/api/v1/provider/dashboard", headers=provider_a_headers)
    assert dash_res.status_code == 200
    dash = dash_res.json()
    assert dash["counts"]["verified_listings"] == 1
    assert dash["counts"]["new_enquiries"] == 1
    assert len(dash["listing_performance"]) == 1
    assert dash["listing_performance"][0]["view_count"] == 1
    assert dash["listing_performance"][0]["enquiry_count"] == 1
    assert len(dash["recent_activity"]) > 0

    # Archive listing removes it from default active list and public view
    arch_res = client.post(
        f"/api/v1/provider/listings/{listing_id}/archive?archived=true",
        headers=provider_a_headers,
    )
    assert arch_res.status_code == 200
    assert arch_res.json()["is_archived"] is True
    assert client.get(f"/api/v1/opportunities/{listing_id}").status_code == 404


def test_ai_assisted_extraction_missing_fields_and_approval_gate(
    client: TestClient,
) -> None:
    headers, _ = _register_and_get_headers(
        client,
        full_name="Harish Dairy",
        phone="+919866666666",
        org_name="Sehore Dairy Collective",
        provider_type="dairy_enterprise",
    )

    # 1. Unstructured text intentionally missing price, capacity, season, language, contact
    ai_res = client.post(
        "/api/v1/provider/ai/assist-listing",
        headers=headers,
        json={
            "raw_text": "We need help with daily cow milk collection in our village.",
            "source_language": "en",
            "district": "Sehore",
        },
    )
    assert ai_res.status_code == 200, ai_res.text
    ai_data = ai_res.json()
    assert ai_data["external_llm_connected"] is False
    assert ai_data["engine_mode"] == "deterministic_rule_based"
    assert ai_data["category"] == "dairy_allied_livelihoods"
    # Never invents missing values
    assert ai_data["compensation_min"] is None
    assert ai_data["capacity_or_quantity"] is None
    assert ai_data["seasonal_availability"] is None
    assert "price_or_income" in ai_data["missing_fields"]
    assert len(ai_data["clarifying_questions"]) >= 1

    # 2. Save AI-assisted draft without explicit approval -> submission MUST be blocked
    draft_res = client.post(
        "/api/v1/provider/listings",
        headers=headers,
        json={
            "title": ai_data["title"],
            "category": ai_data["category"],
            "description": ai_data["generated_description"],
            "raw_input_text": ai_data["original_text"],
            "ai_assisted": True,
            "ai_approved_by_provider": False,
        },
    )
    assert draft_res.status_code == 201
    listing_id = draft_res.json()["id"]

    blocked_submit = client.post(
        f"/api/v1/provider/listings/{listing_id}/submit", headers=headers
    )
    assert blocked_submit.status_code == 400
    assert blocked_submit.json()["error"]["code"] == "ai_approval_required"

    # 3. Provider explicitly approves -> submission succeeds
    approve_res = client.post(
        f"/api/v1/provider/listings/{listing_id}/approve-ai", headers=headers
    )
    assert approve_res.status_code == 200
    assert approve_res.json()["ai_approved_by_provider"] is True

    allowed_submit = client.post(
        f"/api/v1/provider/listings/{listing_id}/submit", headers=headers
    )
    assert allowed_submit.status_code == 200
    assert allowed_submit.json()["status"] == "submitted"


def test_ai_assist_does_not_invent_language_when_not_in_description(
    client: TestClient,
) -> None:
    res = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Lakshmi Telugu Provider",
            "phone_number": "+919866666699",
            "password": "StrongPass123!",
            "preferred_language": "te",
            "organization_name": "Tanuku SHG",
            "provider_type": "shg",
            "consent_accepted": True,
        },
    )
    assert res.status_code == 201
    headers = {"Authorization": f"Bearer {res.json()['access_token']}"}

    ai_res = client.post(
        "/api/v1/provider/ai/assist-listing",
        headers=headers,
        json={
            "raw_text": "I sell turmeric powder in Tanuku.",
            "source_language": "te",
            "district": "West Godavari",
        },
    )
    assert ai_res.status_code == 200, ai_res.text
    ai_data = ai_res.json()
    assert ai_data["language_requirements"] == []
    assert "language_requirements" in ai_data["missing_fields"]


def test_photo_upload_deduplication_prevents_duplicate_retry_attachments(
    client: TestClient,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.core.config import get_settings

    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))

    headers, _ = _register_and_get_headers(
        client,
        full_name="Meera Weaver",
        phone="+919866667788",
        org_name="Ikkat Cooperative",
        provider_type="artisan",
    )
    client.put(
        "/api/v1/provider/profile",
        headers=headers,
        json={
            "organization_name": "Ikkat Cooperative",
            "provider_type": "artisan",
            "preferred_language": "te",
            "location": {"state": "Andhra Pradesh", "district": "Nalgonda"},
        },
    )

    l1 = client.post(
        "/api/v1/provider/listings",
        headers=headers,
        json={
            "title": "Handloom Sarees Batch 1",
            "category": "arts_handicrafts",
            "description": "Natural dye cotton handloom sarees.",
        },
    ).json()["id"]
    l2 = client.post(
        "/api/v1/provider/listings",
        headers=headers,
        json={
            "title": "Handloom Sarees Batch 2",
            "category": "arts_handicrafts",
            "description": "Natural dye silk-cotton sarees.",
        },
    ).json()["id"]

    photo_bytes_a = b"\x89PNG\r\n\x1a\nfake_png_payload_alpha_001"
    photo_bytes_b = b"\x89PNG\r\n\x1a\nfake_png_payload_beta_002"

    res1 = client.post(
        f"/api/v1/provider/listings/{l1}/photos",
        headers=headers,
        files={"file": ("weave.png", photo_bytes_a, "image/png")},
    )
    assert res1.status_code == 200
    assert len(res1.json()["photo_urls"]) == 1

    # Retrying identical photo on the same listing does NOT duplicate photo_urls
    retry_same = client.post(
        f"/api/v1/provider/listings/{l1}/photos",
        headers=headers,
        files={"file": ("weave-retry.png", photo_bytes_a, "image/png")},
    )
    assert retry_same.status_code == 200
    assert len(retry_same.json()["photo_urls"]) == 1
    assert retry_same.json()["photo_urls"] == res1.json()["photo_urls"]

    # Distinct image still appends cleanly
    res2 = client.post(
        f"/api/v1/provider/listings/{l1}/photos",
        headers=headers,
        files={"file": ("weave2.png", photo_bytes_b, "image/png")},
    )
    assert res2.status_code == 200
    assert len(res2.json()["photo_urls"]) == 2

    # Identical image on a DIFFERENT listing attaches independently
    other_res = client.post(
        f"/api/v1/provider/listings/{l2}/photos",
        headers=headers,
        files={"file": ("weave.png", photo_bytes_a, "image/png")},
    )
    assert other_res.status_code == 200
    assert len(other_res.json()["photo_urls"]) == 1
