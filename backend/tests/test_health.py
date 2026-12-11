"""Tests for root metadata and health check endpoints."""

from fastapi.testclient import TestClient
import pytest
from sqlalchemy.exc import SQLAlchemyError

from app.db.session import get_db


def test_root_endpoint(client: TestClient) -> None:
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["name"] == "JANAPADA (जनपद)"
    assert payload["tagline"] == "Discover Opportunities. Empower Rural India."
    assert payload["health_url"] == "/api/v1/health"


def test_health_check_success(client: TestClient) -> None:
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "healthy"
    assert payload["service"] == "JANAPADA API"
    assert payload["environment"] == "test"
    assert payload["database"]["status"] == "connected"
    assert payload["database"]["dialect"] == "sqlite"


def test_health_check_cors_headers(client: TestClient) -> None:
    response = client.get(
        "/api/v1/health",
        headers={"Origin": "http://localhost:5173"},
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_health_check_database_failure(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    def _failing_check(_db):
        raise SQLAlchemyError("Simulated connection failure")

    monkeypatch.setattr("app.api.routes.health.check_database_connection", _failing_check)

    response = client.get("/api/v1/health")
    assert response.status_code == 503
    payload = response.json()
    assert payload["status"] == "degraded"
    assert payload["database"]["status"] == "error"
