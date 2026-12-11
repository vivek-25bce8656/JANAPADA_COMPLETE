"""AI-assisted provider listing extraction and clarification endpoint."""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import require_roles
from app.db.models import User, UserRole
from app.db.session import get_db
from app.schemas.listing import AIAssistListingRequest, AIAssistListingResponse
from app.services import ai_service

router = APIRouter(prefix="/provider/ai", tags=["Provider AI Assistant"])

_require_provider = require_roles(UserRole.PROVIDER, UserRole.ADMIN)


@router.post(
    "/assist-listing",
    response_model=AIAssistListingResponse,
    summary="Extract structured listing fields and identify missing details from simple text",
)
def assist_listing(
    payload: AIAssistListingRequest,
    current_user: User = Depends(_require_provider),
    db: Session = Depends(get_db),
) -> AIAssistListingResponse:
    return ai_service.assist_provider_listing(db, current_user, payload)
