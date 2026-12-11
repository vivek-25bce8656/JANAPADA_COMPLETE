"""Tests for Privacy & Consent Phase 2: customer enquiry withdrawal and provider isolation."""

from pathlib import Path
import uuid

from alembic import command as alembic_command
from alembic.config import Config as AlembicConfig
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, inspect, select
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import Settings, get_settings
from app.core.security import hash_password
from app.db.base import Base
from app.db.models import (
    AuditLog,
    EnquiryStatus,
    ListingEnquiry,
    User,
    UserRole,
)
from app.db.session import get_db
from app.main import create_app


def _create_provider_and_verified_listing(
    client: TestClient,
    db: Session,
    *,
    phone: str,
    title: str,
) -> tuple[dict[str, str], str]:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": f"Provider {phone}",
            "phone_number": phone,
            "password": "StrongPass123!",
            "organization_name": f"Org {phone}",
            "provider_type": "shg",
            "consent_accepted": True,
        },
    )
    assert reg.status_code == 201, reg.text
    headers = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    created = client.post(
        "/api/v1/provider/listings",
        headers=headers,
        json={
            "title": title,
            "category": "agriculture_farm_products",
            "description": "Naturally processed rural farm product from Andhra Pradesh.",
        },
    )
    assert created.status_code == 201, created.text
    listing_id = created.json()["id"]

    submit_res = client.post(
        f"/api/v1/provider/listings/{listing_id}/submit", headers=headers
    )
    assert submit_res.status_code == 200, submit_res.text

    admin = db.execute(
        select(User).where(User.phone_number == "+919890099999")
    ).scalar_one_or_none()
    if admin is None:
        admin = User(
            full_name="Phase2 Admin",
            phone_number="+919890099999",
            password_hash=hash_password("AdminPass123!"),
            role=UserRole.ADMIN,
            is_active=True,
            consent_accepted=True,
        )
        db.add(admin)
        db.commit()

    admin_login = client.post(
        "/api/v1/auth/login",
        json={"identifier": "+919890099999", "password": "AdminPass123!"},
    )
    assert admin_login.status_code == 200
    a_headers = {"Authorization": f"Bearer {admin_login.json()['access_token']}"}

    review = client.post(
        f"/api/v1/admin/listings/{listing_id}/review",
        headers=a_headers,
        json={"decision": "verified", "feedback": "Verified for test."},
    )
    assert review.status_code == 200, review.text
    return headers, listing_id


def test_customer_enquiry_withdrawal_flow_and_privacy_safe_audit(
    client: TestClient, test_db_session: Session
) -> None:
    p_headers, listing_id = _create_provider_and_verified_listing(
        client,
        test_db_session,
        phone="+919890010001",
        title="Village Millets Flour",
    )

    enq_res = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Lakshmi Devi",
            "seeker_contact": "+919890020001",
            "message": "Looking to enquire about 10 kg flour.",
            "consent_accepted": True,
        },
    )
    assert enq_res.status_code == 201, enq_res.text
    enq_data = enq_res.json()
    enquiry_id = enq_data["id"]
    withdrawal_token = enq_data["withdrawal_token"]
    assert len(withdrawal_token) >= 24

    # Provider sees active enquiry, but never receives the customer's withdrawal token
    active_list = client.get("/api/v1/provider/enquiries", headers=p_headers)
    assert active_list.status_code == 200
    assert len(active_list.json()) == 1
    assert active_list.json()[0]["id"] == enquiry_id
    assert "withdrawal_token" not in active_list.json()[0]
    assert "withdrawal_token_hash" not in active_list.json()[0]

    dash_before = client.get("/api/v1/provider/dashboard", headers=p_headers)
    assert dash_before.status_code == 200
    assert dash_before.json()["counts"]["new_enquiries"] == 1

    # Customer withdraws their own enquiry using the private withdrawal token
    withdraw_res = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries/{enquiry_id}/withdraw",
        json={"withdrawal_token": withdrawal_token},
    )
    assert withdraw_res.status_code == 200, withdraw_res.text
    w_data = withdraw_res.json()
    assert w_data["id"] == enquiry_id
    assert w_data["status"] == "withdrawn"
    assert w_data["consent_withdrawn"] is True
    assert w_data["consent_withdrawn_at"] is not None
    assert "not cancel a purchase, booking, or payment" in w_data["notice"].lower()

    # Database row is NOT silently deleted; status and timestamps are preserved
    test_db_session.expire_all()
    db_enquiry = test_db_session.get(ListingEnquiry, uuid.UUID(enquiry_id))
    assert db_enquiry is not None
    assert db_enquiry.status == EnquiryStatus.WITHDRAWN
    assert db_enquiry.consent_withdrawn is True
    assert db_enquiry.consent_withdrawn_at is not None

    # Provider no longer sees the withdrawn enquiry as active
    after_list = client.get("/api/v1/provider/enquiries", headers=p_headers)
    assert after_list.status_code == 200
    assert after_list.json() == []

    dash_after = client.get("/api/v1/provider/dashboard", headers=p_headers)
    assert dash_after.status_code == 200
    assert dash_after.json()["counts"]["new_enquiries"] == 0

    # Privacy-safe audit trail exists without customer PII or tokens
    audit = test_db_session.execute(
        select(AuditLog).where(
            AuditLog.action == "enquiry.withdrawn",
            AuditLog.resource_id == enquiry_id,
        )
    ).scalar_one_or_none()
    assert audit is not None
    assert audit.actor_role == "customer"
    serialized_details = str(audit.details)
    assert "Lakshmi" not in serialized_details
    assert "+919890020001" not in serialized_details
    assert "10 kg flour" not in serialized_details
    assert withdrawal_token not in serialized_details


def test_unauthorized_and_repeated_enquiry_withdrawal_are_rejected(
    client: TestClient, test_db_session: Session
) -> None:
    p_headers, listing_id = _create_provider_and_verified_listing(
        client,
        test_db_session,
        phone="+919890010002",
        title="Cold Pressed Groundnut Oil",
    )

    enq1 = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Customer One",
            "seeker_contact": "+919890020002",
            "message": "Need 5 litres cold pressed oil.",
            "consent_accepted": True,
        },
    ).json()

    enq2 = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries",
        json={
            "seeker_name": "Customer Two",
            "seeker_contact": "+919890020003",
            "message": "Need 2 litres cold pressed oil.",
            "consent_accepted": True,
        },
    ).json()

    # Wrong token or another customer's token cannot withdraw enq1
    wrong_token_res = client.post(
        f"/api/v1/enquiries/{enq1['id']}/withdraw",
        json={"withdrawal_token": "invalid-wrong-token-value-123456"},
    )
    assert wrong_token_res.status_code == 403

    other_customer_token_res = client.post(
        f"/api/v1/opportunities/{listing_id}/enquiries/{enq1['id']}/withdraw",
        json={"withdrawal_token": enq2["withdrawal_token"]},
    )
    assert other_customer_token_res.status_code == 403

    # Verify enq1 is still active for provider
    active = client.get("/api/v1/provider/enquiries", headers=p_headers).json()
    assert len(active) == 2

    # First withdrawal succeeds via standalone /enquiries/{id}/withdraw endpoint
    ok_withdraw = client.post(
        f"/api/v1/enquiries/{enq1['id']}/withdraw",
        json={"withdrawal_token": enq1["withdrawal_token"]},
    )
    assert ok_withdraw.status_code == 200
    first_withdrawn_at = ok_withdraw.json()["consent_withdrawn_at"]

    # Repeated withdrawal returns 409 and preserves original timestamp
    repeat_res = client.post(
        f"/api/v1/enquiries/{enq1['id']}/withdraw",
        json={"withdrawal_token": enq1["withdrawal_token"]},
    )
    assert repeat_res.status_code == 409
    assert repeat_res.json()["error"]["code"] == "enquiry_already_withdrawn"

    test_db_session.expire_all()
    db_enq1 = test_db_session.get(ListingEnquiry, uuid.UUID(enq1["id"]))
    assert db_enq1 is not None and db_enq1.consent_withdrawn_at is not None
    assert first_withdrawn_at[:19] == db_enq1.consent_withdrawn_at.isoformat()[:19]

    # Wrong token on already-withdrawn enquiry still returns 403 (no status leak)
    wrong_after_res = client.post(
        f"/api/v1/enquiries/{enq1['id']}/withdraw",
        json={"withdrawal_token": enq2["withdrawal_token"]},
    )
    assert wrong_after_res.status_code == 403


def test_provider_cannot_modify_consent_or_access_other_provider_enquiries(
    client: TestClient, test_db_session: Session
) -> None:
    p1_headers, listing1_id = _create_provider_and_verified_listing(
        client,
        test_db_session,
        phone="+919890010003",
        title="Terracotta Water Pots",
    )
    p2_headers, _ = _create_provider_and_verified_listing(
        client,
        test_db_session,
        phone="+919890010004",
        title="Palm Jaggery Blocks",
    )

    enq = client.post(
        f"/api/v1/opportunities/{listing1_id}/enquiries",
        json={
            "seeker_name": "Sita Ram",
            "seeker_contact": "+919890020004",
            "message": "Interested in terracotta pots.",
            "consent_accepted": True,
        },
    ).json()

    # Provider 1 cannot retract customer consent via PATCH status="withdrawn"
    forbidden_withdraw = client.patch(
        f"/api/v1/provider/enquiries/{enq['id']}",
        headers=p1_headers,
        json={"status": "withdrawn"},
    )
    assert forbidden_withdraw.status_code == 403
    assert forbidden_withdraw.json()["error"]["code"] == "consent_modification_forbidden"

    # Existing read / responded workflow still works for owning provider on active enquiry
    mark_read = client.patch(
        f"/api/v1/provider/enquiries/{enq['id']}",
        headers=p1_headers,
        json={"status": "read"},
    )
    assert mark_read.status_code == 200
    assert mark_read.json()["status"] == "read"

    mark_responded = client.patch(
        f"/api/v1/provider/enquiries/{enq['id']}",
        headers=p1_headers,
        json={"status": "responded"},
    )
    assert mark_responded.status_code == 200
    assert mark_responded.json()["status"] == "responded"

    # Provider 2 cannot see or update Provider 1's enquiry
    p2_list = client.get("/api/v1/provider/enquiries", headers=p2_headers)
    assert p2_list.status_code == 200
    assert p2_list.json() == []

    p2_patch = client.patch(
        f"/api/v1/provider/enquiries/{enq['id']}",
        headers=p2_headers,
        json={"status": "read"},
    )
    assert p2_patch.status_code == 403

    # Once customer withdraws, provider cannot reactivate/update it
    w_res = client.post(
        f"/api/v1/enquiries/{enq['id']}/withdraw",
        json={"withdrawal_token": enq["withdrawal_token"]},
    )
    assert w_res.status_code == 200

    p1_after_withdraw = client.patch(
        f"/api/v1/provider/enquiries/{enq['id']}",
        headers=p1_headers,
        json={"status": "closed"},
    )
    assert p1_after_withdraw.status_code == 409
    assert p1_after_withdraw.json()["error"]["code"] == "enquiry_withdrawn"


def test_alembic_schema_parity_and_auth_login_me(
    tmp_path: Path, monkeypatch
) -> None:
    """Verify Alembic migrations match ORM models (users and listing_enquiries) and auth endpoints work."""
    backend_dir = Path(__file__).resolve().parents[1]
    migrated_db = tmp_path / "alembic_parity.db"
    db_url = f"sqlite:///{migrated_db.as_posix()}"

    monkeypatch.setenv("DATABASE_URL", db_url)
    get_settings.cache_clear()
    try:
        alembic_cfg = AlembicConfig(str(backend_dir / "alembic.ini"))
        alembic_cfg.set_main_option("script_location", str(backend_dir / "alembic"))
        alembic_command.upgrade(alembic_cfg, "head")
    finally:
        monkeypatch.delenv("DATABASE_URL", raising=False)
        get_settings.cache_clear()

    engine = create_engine(db_url, connect_args={"check_same_thread": False})
    try:
        inspector = inspect(engine)
        for table_name, table in Base.metadata.tables.items():
            db_cols = {col["name"] for col in inspector.get_columns(table_name)}
            model_cols = {col.name for col in table.columns}
            assert model_cols == db_cols, (
                f"Schema drift on {table_name}: model={model_cols - db_cols}, db={db_cols - model_cols}"
            )

        user_cols = {col["name"] for col in inspector.get_columns("users")}
        assert "consent_withdrawn" not in user_cols
        assert "consent_withdrawn_at" not in user_cols
        assert "withdrawal_token_hash" not in user_cols

        TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
        session = TestingSessionLocal()
        try:
            app = create_app(
                Settings(
                    app_env="test",
                    debug=False,
                    database_url=db_url,
                    cors_origins=["http://localhost:5173"],
                )
            )

            def _override_db():
                yield session

            app.dependency_overrides[get_db] = _override_db
            with TestClient(app) as migrated_client:
                reg = migrated_client.post(
                    "/api/v1/auth/register",
                    json={
                        "full_name": "Migrated DB Provider",
                        "phone_number": "+919890088888",
                        "password": "StrongPass123!",
                        "consent_accepted": True,
                    },
                )
                assert reg.status_code == 201, reg.text

                login = migrated_client.post(
                    "/api/v1/auth/login",
                    json={"identifier": "+919890088888", "password": "StrongPass123!"},
                )
                assert login.status_code == 200, login.text
                token = login.json()["access_token"]

                me = migrated_client.get(
                    "/api/v1/auth/me",
                    headers={"Authorization": f"Bearer {token}"},
                )
                assert me.status_code == 200, me.text
                assert me.json()["user"]["phone_number"] == "+919890088888"
        finally:
            session.close()
    finally:
        engine.dispose()
