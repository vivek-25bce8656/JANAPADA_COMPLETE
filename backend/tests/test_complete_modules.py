"""Integration tests for JANAPADA_COMPLETE additions: photo access/delete, seeker matching, admin detail, and seeding."""

from pathlib import Path

from fastapi.testclient import TestClient
import pytest
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.security import hash_password
from app.db.models import RecommendationLog, User, UserRole
from app.db.seed import seed_demo_data


def _create_admin_headers(client: TestClient, db: Session) -> dict[str, str]:
    admin = db.execute(
        select(User).where(User.phone_number == "+919900001111")
    ).scalar_one_or_none()
    if admin is None:
        admin = User(
            full_name="Complete Admin",
            phone_number="+919900001111",
            password_hash=hash_password("AdminPass123!"),
            preferred_language="en",
            role=UserRole.ADMIN,
            is_active=True,
            consent_accepted=True,
        )
        db.add(admin)
        db.commit()
    res = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919900001111", "password": "AdminPass123!"},
    )
    assert res.status_code == 200
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_draft_photo_authenticated_access_admin_inspection_and_deletion(
    client: TestClient,
    test_db_session: Session,
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))

    reg1 = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Lakshmi SHG",
            "phone_number": "+919811112221",
            "password": "StrongPass123!",
            "preferred_language": "te",
            "organization_name": "Tanuku Spice SHG",
            "provider_type": "shg",
            "consent_accepted": True,
        },
    )
    assert reg1.status_code == 201
    p1_headers = {"Authorization": f"Bearer {reg1.json()['access_token']}"}

    reg2 = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Other Provider",
            "phone_number": "+919811112222",
            "password": "StrongPass123!",
            "preferred_language": "hi",
            "organization_name": "Other FPO",
            "provider_type": "fpo",
            "consent_accepted": True,
        },
    )
    assert reg2.status_code == 201
    p2_headers = {"Authorization": f"Bearer {reg2.json()['access_token']}"}

    created = client.post(
        "/api/v1/provider/listings",
        headers=p1_headers,
        json={
            "title": "Draft Turmeric Batch",
            "category": "agriculture_farm_products",
            "description": "Sun-dried organic turmeric ready for review.",
        },
    )
    assert created.status_code == 201
    listing_id = created.json()["id"]

    png_bytes = b"\x89PNG\r\n\x1a\nfake_png_for_complete_test"
    uploaded = client.post(
        f"/api/v1/provider/listings/{listing_id}/photos",
        headers=p1_headers,
        files={"file": ("batch.png", png_bytes, "image/png")},
    )
    assert uploaded.status_code == 200
    photo_url = uploaded.json()["photo_urls"][0]
    filename = Path(photo_url).name

    # Public photo URL remains 404 while listing is DRAFT
    assert (
        client.get(f"/api/v1/opportunities/{listing_id}/photos/{filename}").status_code
        == 404
    )

    # Owning provider CAN view draft photo via authenticated endpoint
    own_photo = client.get(
        f"/api/v1/provider/listings/{listing_id}/photos/{filename}",
        headers=p1_headers,
    )
    assert own_photo.status_code == 200
    assert own_photo.content == png_bytes

    # Other provider CANNOT view draft photo
    assert (
        client.get(
            f"/api/v1/provider/listings/{listing_id}/photos/{filename}",
            headers=p2_headers,
        ).status_code
        == 403
    )

    # Admin CAN inspect listing and view its photo even before verification
    admin_headers = _create_admin_headers(client, test_db_session)
    admin_detail = client.get(
        f"/api/v1/admin/listings/{listing_id}", headers=admin_headers
    )
    assert admin_detail.status_code == 200
    assert admin_detail.json()["title"] == "Draft Turmeric Batch"

    admin_photo = client.get(
        f"/api/v1/admin/listings/{listing_id}/photos/{filename}",
        headers=admin_headers,
    )
    assert admin_photo.status_code == 200
    assert admin_photo.content == png_bytes

    # Owning provider can delete the uploaded photo cleanly
    deleted = client.delete(
        f"/api/v1/provider/listings/{listing_id}/photos/{filename}",
        headers=p1_headers,
    )
    assert deleted.status_code == 200
    assert deleted.json()["photo_urls"] == []
    assert (
        client.get(
            f"/api/v1/provider/listings/{listing_id}/photos/{filename}",
            headers=p1_headers,
        ).status_code
        == 404
    )


def test_seeker_registration_profile_and_constraint_matching(
    client: TestClient, test_db_session: Session
) -> None:
    # Provider creates & admin verifies 2 listings (one matching Telugu + bamboo craft, one Hindi-only)
    p_reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Ramesh Artisan",
            "phone_number": "+919822223331",
            "password": "StrongPass123!",
            "preferred_language": "te",
            "organization_name": "Kondapalli Craft Guild",
            "provider_type": "artisan",
            "consent_accepted": True,
        },
    )
    p_headers = {"Authorization": f"Bearer {p_reg.json()['access_token']}"}
    client.put(
        "/api/v1/provider/profile",
        headers=p_headers,
        json={
            "organization_name": "Kondapalli Craft Guild",
            "provider_type": "artisan",
            "preferred_language": "te",
            "location": {"state": "Andhra Pradesh", "district": "Guntur", "block": "Tenali"},
        },
    )

    l1 = client.post(
        "/api/v1/provider/listings",
        headers=p_headers,
        json={
            "title": "Bamboo Basketry & Weaving Cohort",
            "category": "arts_handicrafts",
            "description": "Local bamboo craft production in Tenali.",
            "required_skills": ["bamboo craft", "weaving"],
            "required_tools_assets": ["bicycle"],
            "language_requirements": ["Telugu", "English"],
        },
    ).json()["id"]
    l2 = client.post(
        "/api/v1/provider/listings",
        headers=p_headers,
        json={
            "title": "Hindi-Only Solar Repair",
            "category": "local_services",
            "description": "Solar repair needing Hindi.",
            "required_skills": ["solar repair"],
            "language_requirements": ["Hindi"],
        },
    ).json()["id"]

    client.post(f"/api/v1/provider/listings/{l1}/submit", headers=p_headers)
    client.post(f"/api/v1/provider/listings/{l2}/submit", headers=p_headers)

    admin_headers = _create_admin_headers(client, test_db_session)
    client.post(
        f"/api/v1/admin/listings/{l1}/review",
        headers=admin_headers,
        json={"decision": "verified"},
    )
    client.post(
        f"/api/v1/admin/listings/{l2}/review",
        headers=admin_headers,
        json={"decision": "verified"},
    )

    # Public opportunities category & search query params work
    cat_filtered = client.get("/api/v1/opportunities?category=arts_handicrafts&q=Bamboo")
    assert cat_filtered.status_code == 200
    assert len(cat_filtered.json()) == 1
    assert cat_filtered.json()[0]["id"] == l1

    # Register Seeker
    s_reg = client.post(
        "/api/v1/auth/register-seeker",
        json={
            "full_name": "Ananya Seeker",
            "phone_number": "+919722223331",
            "password": "SeekerPass123!",
            "preferred_language": "te",
            "consent_accepted": True,
        },
    )
    assert s_reg.status_code == 201, s_reg.text
    assert s_reg.json()["user"]["role"] == "seeker"
    assert s_reg.json()["has_seeker_profile"] is True
    s_headers = {"Authorization": f"Bearer {s_reg.json()['access_token']}"}

    # Update seeker skills & constraints
    prof_res = client.put(
        "/api/v1/seeker/profile",
        headers=s_headers,
        json={
            "preferred_language": "te",
            "skills": ["bamboo craft", "weaving"],
            "livelihood_goals": "Local SHG craft work",
            "constraints": {
                "max_travel_km": 25,
                "available_hours_per_week": 20,
                "assets_owned": ["bicycle"],
                "preferred_categories": [],
            },
            "location": {"state": "Andhra Pradesh", "district": "Guntur", "block": "Tenali"},
        },
    )
    assert prof_res.status_code == 200
    assert prof_res.json()["skills"] == ["bamboo craft", "weaving"]

    # Fetch constraint-checked recommendations
    rec_res = client.get("/api/v1/seeker/recommendations", headers=s_headers)
    assert rec_res.status_code == 200, rec_res.text
    rec_data = rec_res.json()
    assert rec_data["total_evaluated"] == 2
    assert rec_data["eligible_count"] == 1
    assert rec_data["recommendations"][0]["listing_id"] == l1
    assert rec_data["recommendations"][0]["is_eligible"] is True
    assert rec_data["recommendations"][1]["listing_id"] == l2
    assert rec_data["recommendations"][1]["is_eligible"] is False

    # Persisted RecommendationLog records exist
    logs = test_db_session.execute(select(RecommendationLog)).scalars().all()
    assert len(logs) == 2


def test_seed_demo_data_is_idempotent_and_populates_all_categories(
    test_db_session: Session, tmp_path: Path
) -> None:
    first = seed_demo_data(test_db_session, upload_dir=str(tmp_path / "uploads"))
    assert first["created_users"] >= 8
    assert first["created_listings"] >= 8

    second = seed_demo_data(test_db_session, upload_dir=str(tmp_path / "uploads"))
    assert second["created_users"] == 0
    assert second["created_listings"] == 0


def test_public_listing_report_admin_reports_archive_audit_and_analytics(
    client: TestClient,
    test_db_session: Session,
) -> None:
    seed_demo_data(test_db_session)

    admin_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "admin@janapada.in", "password": "AdminPass123!"},
    )
    assert admin_login.status_code == 200
    admin_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    # Fetch public listings & check geographic breakdown on analytics
    public_list = client.get("/api/v1/opportunities").json()
    assert len(public_list) >= 1
    target_id = public_list[0]["id"]

    # Visit detail + run discovery match so genuine events exist
    detail_res = client.get(f"/api/v1/opportunities/{target_id}")
    assert detail_res.status_code == 200

    analytics_res = client.get(
        "/api/v1/discovery/analytics",
        headers={"Accept-Encoding": "gzip"},
    )
    assert analytics_res.status_code == 200
    analytics_data = analytics_res.json()
    assert len(analytics_data["geographic_breakdown"]) >= 1

    # Submit a public listing report
    report_res = client.post(
        f"/api/v1/opportunities/{target_id}/report",
        json={
            "reason": "inaccurate_information",
            "details": "Price unit needs clarification for bulk seasonal buyers.",
            "reporter_name": "Ramesh",
        },
    )
    assert report_res.status_code == 201, report_res.text
    report_id = report_res.json()["id"]
    assert report_res.json()["status"] == "open"

    # Admin inspects reports & marks reviewed
    reports_list = client.get("/api/v1/admin/reports", headers=admin_headers)
    assert reports_list.status_code == 200
    assert any(item["id"] == report_id for item in reports_list.json())

    patched_report = client.patch(
        f"/api/v1/admin/reports/{report_id}",
        headers=admin_headers,
        json={"status": "reviewed", "admin_notes": "Follow up requested with FPO."},
    )
    assert patched_report.status_code == 200
    assert patched_report.json()["status"] == "reviewed"

    # Admin inspects listing with full provider summary & archives it
    admin_detail = client.get(f"/api/v1/admin/listings/{target_id}", headers=admin_headers)
    assert admin_detail.status_code == 200
    assert admin_detail.json()["provider"]["organization_name"]

    archive_res = client.post(
        f"/api/v1/admin/listings/{target_id}/archive?archived=true",
        headers=admin_headers,
    )
    assert archive_res.status_code == 200
    assert archive_res.json()["is_archived"] is True

    # Archived listing is hidden from public directory
    after_public = client.get("/api/v1/opportunities").json()
    assert all(item["id"] != target_id for item in after_public)

    # Admin can inspect moderation & reporting audit logs
    audit_res = client.get("/api/v1/admin/audit-logs?limit=50", headers=admin_headers)
    assert audit_res.status_code == 200
    actions = {entry["action"] for entry in audit_res.json()}
    assert "listing.reported" in actions
    assert "admin.report_reviewed" in actions
    assert "admin.listing_archived" in actions


def test_production_settings_postgres_and_cors_env_parsing(monkeypatch) -> None:
    from app.core.config import Settings

    monkeypatch.setenv("APP_ENV", "production")
    monkeypatch.setenv("SECRET_KEY", "x" * 48)
    monkeypatch.setenv("DATABASE_URL", "postgres://user:pass@db.example.com:5432/janapada")
    monkeypatch.setenv(
        "CORS_ORIGINS",
        "https://janapada-app.vercel.app/, https://preview.vercel.app",
    )

    cfg = Settings()
    assert cfg.database_url == "postgresql+psycopg://user:pass@db.example.com:5432/janapada"
    assert cfg.cors_origins == [
        "https://janapada-app.vercel.app",
        "https://preview.vercel.app",
    ]


def test_production_seed_requires_explicit_passwords(
    test_db_session: Session, monkeypatch, tmp_path: Path
) -> None:
    from app.core.config import Settings, get_settings
    import pytest

    prod_settings = Settings(
        app_env="production",
        secret_key="prod-secret-key-at-least-32-chars-long-0001",
        database_url="sqlite:///./ignored.db",
    )
    monkeypatch.setattr("app.db.seed.get_settings", lambda: prod_settings)
    monkeypatch.delenv("SEED_ADMIN_PASSWORD", raising=False)
    monkeypatch.delenv("SEED_DEMO_PASSWORD", raising=False)

    with pytest.raises(RuntimeError, match="Refusing to run seed"):
        seed_demo_data(test_db_session, upload_dir=str(tmp_path / "uploads"))

    monkeypatch.setenv("SEED_ADMIN_PASSWORD", "ProdAdminStrongPass99!")
    monkeypatch.setenv("SEED_DEMO_PASSWORD", "ProdDemoStrongPass99!")
    summary = seed_demo_data(test_db_session, upload_dir=str(tmp_path / "uploads"))
    assert summary["created_users"] >= 8
    assert summary["created_listings"] >= 8
