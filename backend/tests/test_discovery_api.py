"""Comprehensive API integration tests for Module 2: Customer Discovery & Matching."""

from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from app.core.security import hash_password
from app.db.models import User, UserRole


def _setup_verified_listing(
    client: TestClient,
    test_db_session: Session,
    *,
    phone: str,
    org_name: str,
    provider_type: str,
    state: str,
    district: str,
    block: str | None = None,
    show_phone_publicly: bool = False,
    listing_payload: dict,
) -> str:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": org_name,
            "phone_number": phone,
            "password": "ProviderPass123!",
            "preferred_language": "hi",
            "organization_name": org_name,
            "provider_type": provider_type,
            "consent_accepted": True,
        },
    )
    assert reg.status_code == 201, reg.text
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    prof = client.put(
        "/api/v1/provider/profile",
        headers=headers,
        json={
            "organization_name": org_name,
            "provider_type": provider_type,
            "preferred_language": "hi",
            "contact_phone": phone,
            "show_phone_publicly": show_phone_publicly,
            "show_email_publicly": False,
            "preferred_contact_channel": "platform_enquiry",
            "location": {
                "state": state,
                "district": district,
                "block": block,
            },
        },
    )
    assert prof.status_code == 200, prof.text

    created = client.post(
        "/api/v1/provider/listings", json=listing_payload, headers=headers
    )
    assert created.status_code == 201, created.text
    listing_id = created.json()["id"]

    sub = client.post(f"/api/v1/provider/listings/{listing_id}/submit", headers=headers)
    assert sub.status_code == 200

    # Ensure admin exists and verify listing
    admin = (
        test_db_session.query(User)
        .filter(User.phone_number == "+919900000000")
        .first()
    )
    if admin is None:
        admin = User(
            full_name="Module2 Admin",
            phone_number="+919900000000",
            password_hash=hash_password("AdminPass123!"),
            preferred_language="en",
            role=UserRole.ADMIN,
            is_active=True,
        )
        test_db_session.add(admin)
        test_db_session.commit()

    admin_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919900000000", "password": "AdminPass123!"},
    )
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    ver = client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=admin_headers,
        json={"decision": "verified", "feedback": "Verified for discovery."},
    )
    assert ver.status_code == 200, ver.text
    return listing_id


def test_requirement_extraction_endpoint(client: TestClient) -> None:
    res = client.post(
        "/api/v1/discovery/extract-requirements",
        json={"query": "I need 5 kg of organic turmeric near Guntur under ₹800."},
    )
    assert res.status_code == 200
    data = res.json()
    assert data["category"] == "agriculture_farm_products"
    assert data["location"] == "Guntur"
    assert data["max_budget"] == 800.0
    assert data["quantity"] == "5 kg"
    assert data["is_unrecognized"] is False

    turmeric_local = client.post(
        "/api/v1/discovery/extract-requirements",
        json={
            "query": "I want to buy organic turmeric powder from a local producer near Guntur within ₹500."
        },
    )
    assert turmeric_local.status_code == 200
    tl = turmeric_local.json()
    assert tl["category"] == "agriculture_farm_products"
    assert tl["location"] == "Guntur"
    assert tl["keywords"] == ["organic", "turmeric", "powder"]
    assert tl["max_budget"] == 500.0
    assert tl["additional_preferences"] == ["organic", "local producer"]

    unrec = client.post(
        "/api/v1/discovery/extract-requirements",
        json={"query": "blabla12345"},
    )
    assert unrec.status_code == 200
    assert unrec.json()["is_unrecognized"] is True


def test_discovery_matching_privacy_explanations_and_failure_cases(
    client: TestClient, test_db_session: Session
) -> None:
    turmeric_id = _setup_verified_listing(
        client,
        test_db_session,
        phone="+919810000001",
        org_name="Tenali Women Spice SHG",
        provider_type="shg",
        state="Andhra Pradesh",
        district="Guntur",
        block="Tenali",
        show_phone_publicly=False,
        listing_payload={
            "title": "Organic Turmeric Powder — Direct Farm Pack",
            "category": "agriculture_farm_products",
            "description": "Sun-dried organic turmeric powder grown without chemicals near Guntur.",
            "offerings": ["organic turmeric powder", "haldi"],
            "compensation_min": 420,
            "compensation_max": 480,
            "compensation_unit": "INR/kg",
            "service_area": "Guntur & Tenali",
            "seasonal_availability": "Year-round",
            "capacity_or_quantity": "50 kg/week",
        },
    )
    _setup_verified_listing(
        client,
        test_db_session,
        phone="+919810000002",
        org_name="Vijayawada Village Kitchen",
        provider_type="traditional_food_maker",
        state="Andhra Pradesh",
        district="Vijayawada",
        show_phone_publicly=True,
        listing_payload={
            "title": "Traditional Village Food Family Experience",
            "category": "traditional_food",
            "description": "Home-cooked traditional Andhra village food meal for families near Vijayawada.",
            "offerings": ["traditional village food", "family meal"],
            "compensation_min": 350,
            "compensation_unit": "INR/person",
            "service_area": "Vijayawada",
            "seasonal_availability": "Weekend",
        },
    )

    # 1. Successful match for Guntur turmeric within ₹500 + privacy verified
    match_res = client.post(
        "/api/v1/discovery/match",
        json={
            "raw_query": "I want to buy organic turmeric powder from a local producer near Guntur within ₹500."
        },
    )
    assert match_res.status_code == 200, match_res.text
    payload = match_res.json()
    assert payload["total_eligible"] == 1
    card = payload["matches"][0]
    assert card["listing_id"] == turmeric_id
    assert card["public_contact_phone"] is None  # Privacy enforced
    assert len(card["explanation_reasons"]) >= 2
    search_id = payload["search_id"]

    # Saved search retrieval works
    saved = client.get(f"/api/v1/discovery/searches/{search_id}")
    assert saved.status_code == 200
    assert saved.json()["returned_count"] == 1

    # 2. Failure Case: Budget below all available prices
    low_budget = client.post(
        "/api/v1/discovery/match",
        json={
            "category": "agriculture_farm_products",
            "location": "Guntur",
            "max_budget": 100,
        },
    )
    assert low_budget.status_code == 200
    assert low_budget.json()["total_eligible"] == 0
    assert "₹100" in low_budget.json()["no_match_reason"]
    assert any(
        a["action_key"] == "clear_budget"
        for a in low_budget.json()["suggested_actions"]
    )

    # 3. Failure Case: Location has no eligible listing
    no_loc = client.post(
        "/api/v1/discovery/match",
        json={"location": "Shimla"},
    )
    assert no_loc.status_code == 200
    assert no_loc.json()["total_eligible"] == 0
    assert any(
        a["action_key"] == "clear_location" for a in no_loc.json()["suggested_actions"]
    )

    # 4. Failure Case: Unsupported category rejected cleanly with 422
    bad_cat = client.post(
        "/api/v1/discovery/match",
        json={"category": "luxury_yachts"},
    )
    assert bad_cat.status_code == 422
    assert bad_cat.json()["error"]["code"] == "unsupported_category"

    # 5. Listing details & duplicate enquiry prevention
    detail = client.get(f"/api/v1/opportunities/{turmeric_id}")
    assert detail.status_code == 200
    assert detail.json()["public_contact_phone"] is None

    enq_payload = {
        "seeker_name": "Ananya Rao",
        "seeker_contact": "+919877711122",
        "message": "Need 5 kg organic turmeric next week.",
        "consent_accepted": True,
    }
    enq1 = client.post(f"/api/v1/opportunities/{turmeric_id}/enquiries", json=enq_payload)
    assert enq1.status_code == 201
    enq_dup = client.post(
        f"/api/v1/opportunities/{turmeric_id}/enquiries", json=enq_payload
    )
    assert enq_dup.status_code == 409
    assert enq_dup.json()["error"]["code"] == "duplicate_enquiry"

    # 6. Analytics & Benchmark endpoints return genuine calculated metrics
    analytics = client.get("/api/v1/discovery/analytics")
    assert analytics.status_code == 200
    assert analytics.json()["eligible_providers_count"] == 2
    assert analytics.json()["total_impressions"] >= 1

    evaluation = client.get("/api/v1/discovery/evaluation?k=3")
    assert evaluation.status_code == 200
    assert evaluation.json()["is_synthetic_benchmark"] is True
    assert evaluation.json()["proposed"]["constraint_satisfaction_rate"] == 1.0


def test_immediate_availability_api_rejection_and_confirmed_match(
    client: TestClient, test_db_session: Session
) -> None:
    _setup_verified_listing(
        client,
        test_db_session,
        phone="+919810000011",
        org_name="Tanuku Turmeric Farmers",
        provider_type="fpo",
        state="Andhra Pradesh",
        district="Tanuku",
        listing_payload={
            "title": "Organic Turmeric Powder",
            "category": "agriculture_farm_products",
            "description": "Sun-dried organic turmeric powder from Tanuku.",
            "offerings": ["organic turmeric powder"],
            "compensation_min": 420,
            "compensation_unit": "INR/kg",
            "service_area": "Tanuku",
            "seasonal_availability": "Year-round, subject to stock availability",
        },
    )

    # Strict immediate query must NOT return the "Year-round, subject to stock availability" listing
    no_imm = client.post(
        "/api/v1/discovery/match",
        json={
            "raw_query": "I want organic turmeric powder near Tanuku available only for immediate delivery."
        },
    )
    assert no_imm.status_code == 200, no_imm.text
    data = no_imm.json()
    assert data["total_eligible"] == 0
    assert data["matches"] == []
    assert "immediate availability has not been explicitly confirmed" in data["no_match_reason"].lower()
    assert any(
        a["action_key"] == "clear_availability" for a in data["suggested_actions"]
    )

    # General year-round query finds the listing with an honest stock qualification
    gen_res = client.post(
        "/api/v1/discovery/match",
        json={
            "category": "agriculture_farm_products",
            "location": "Tanuku",
            "keywords": ["organic", "turmeric", "powder"],
            "availability_requirement": "year-round",
        },
    )
    assert gen_res.status_code == 200
    assert gen_res.json()["total_eligible"] == 1
    assert any(
        "subject to stock" in q.lower()
        for q in gen_res.json()["matches"][0]["qualifications"]
    )

    # Confirmed immediate stock listing IS eligible for immediate query
    _setup_verified_listing(
        client,
        test_db_session,
        phone="+919810000012",
        org_name="Tanuku Express Spice SHG",
        provider_type="shg",
        state="Andhra Pradesh",
        district="Tanuku",
        listing_payload={
            "title": "Ready-Stock Organic Turmeric Powder",
            "category": "agriculture_farm_products",
            "description": "Organic turmeric powder packed and ready in Tanuku.",
            "offerings": ["organic turmeric powder"],
            "compensation_min": 450,
            "compensation_unit": "INR/kg",
            "service_area": "Tanuku",
            "seasonal_availability": "In stock — immediate delivery confirmed",
        },
    )

    imm_ok = client.post(
        "/api/v1/discovery/match",
        json={
            "raw_query": "I want organic turmeric powder near Tanuku available only for immediate delivery."
        },
    )
    assert imm_ok.status_code == 200
    ok_data = imm_ok.json()
    assert ok_data["total_eligible"] == 1
    assert ok_data["matches"][0]["title"] == "Ready-Stock Organic Turmeric Powder"
    assert any(
        "explicitly confirms current stock and immediate availability" in r.lower()
        for r in ok_data["matches"][0]["explanation_reasons"]
    )
