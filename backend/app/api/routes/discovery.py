"""Module 2 REST API routes for requirement extraction, matching, analytics, and evaluation."""

import uuid

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.discovery import (
    DiscoveryAnalyticsResponse,
    DiscoveryMatchRequest,
    DiscoveryMatchResponse,
    EvaluationBenchmarkResponse,
    ExtractRequirementsRequest,
    ExtractRequirementsResponse,
    RecordImpressionRequest,
)
from app.services import discovery_service

router = APIRouter(prefix="/discovery", tags=["Customer Discovery & Matching"])


@router.post(
    "/extract-requirements",
    response_model=ExtractRequirementsResponse,
    summary="Extract structured requirements from a natural-language customer query",
)
def extract_requirements(
    payload: ExtractRequirementsRequest,
) -> ExtractRequirementsResponse:
    return discovery_service.extract_customer_requirements(payload.query)


@router.post(
    "/match",
    response_model=DiscoveryMatchResponse,
    summary="Run Stage A-D hybrid matching and community-aware ranking",
)
def match_opportunities(
    payload: DiscoveryMatchRequest,
    db: Session = Depends(get_db),
) -> DiscoveryMatchResponse:
    return discovery_service.run_customer_matching(db, payload)


@router.get(
    "/searches/{search_id}",
    response_model=DiscoveryMatchResponse,
    summary="Retrieve persisted recommendation results for a discovery search",
)
def get_search_results(
    search_id: uuid.UUID,
    limit: int = Query(default=10, ge=1, le=50),
    offset: int = Query(default=0, ge=0),
    db: Session = Depends(get_db),
) -> DiscoveryMatchResponse:
    return discovery_service.get_saved_search_results(
        db, search_id, limit=limit, offset=offset
    )


@router.post(
    "/impressions",
    status_code=status.HTTP_201_CREATED,
    summary="Record a recommendation impression click or detail view event",
)
def record_impression(
    payload: RecordImpressionRequest,
    db: Session = Depends(get_db),
) -> dict[str, str]:
    discovery_service.record_discovery_event(
        db,
        opportunity_id=payload.opportunity_id,
        event_type=payload.event_type,
        search_id=payload.search_id,
    )
    return {"status": "recorded"}


@router.get(
    "/analytics",
    response_model=DiscoveryAnalyticsResponse,
    summary="Get provider exposure fairness and recommendation impression analytics",
)
def get_analytics(
    db: Session = Depends(get_db),
) -> DiscoveryAnalyticsResponse:
    return discovery_service.compute_discovery_analytics(db)


@router.get(
    "/evaluation",
    response_model=EvaluationBenchmarkResponse,
    summary="Run reproducible synthetic benchmark comparing Baseline vs Proposed matching",
)
def get_evaluation(
    k: int = Query(default=3, ge=1, le=10),
) -> EvaluationBenchmarkResponse:
    return discovery_service.run_evaluation_benchmark(k=k)
