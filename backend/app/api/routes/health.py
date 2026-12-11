"""Health check API endpoints."""

from datetime import datetime, timezone
import logging

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.db.session import check_database_connection, get_db
from app.schemas.health import DatabaseHealth, HealthCheckResponse

router = APIRouter(tags=["Health"])
logger = logging.getLogger("janapada.health")


@router.get(
    "/health",
    response_model=HealthCheckResponse,
    summary="Service and database health check",
)
def health_check(
    response: Response,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> HealthCheckResponse:
    """Verify API availability and database connectivity."""
    dialect = db.bind.dialect.name if db.bind is not None else "unknown"
    try:
        is_connected = check_database_connection(db)
        if not is_connected:
            raise SQLAlchemyError("Database probe returned unexpected result.")
        db_health = DatabaseHealth(status="connected", dialect=dialect)
        overall_status = "healthy"
    except SQLAlchemyError as exc:
        logger.warning("Database health check failed: %s", exc)
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
        db_health = DatabaseHealth(
            status="error",
            dialect=dialect,
            detail="Database connectivity check failed.",
        )
        overall_status = "degraded"

    return HealthCheckResponse(
        status=overall_status,
        service=settings.app_name,
        version=settings.app_version,
        environment=settings.app_env,
        timestamp=datetime.now(timezone.utc),
        database=db_health,
    )
