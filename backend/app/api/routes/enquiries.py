"""Customer enquiry withdrawal endpoints."""

import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.schemas.provider import EnquiryWithdrawRequest, EnquiryWithdrawResponse
from app.services import listing_service

router = APIRouter(prefix="/enquiries", tags=["Public Enquiries"])


@router.post(
    "/{enquiry_id}/withdraw",
    response_model=EnquiryWithdrawResponse,
    summary="Withdraw a customer enquiry and retract consent using its withdrawal token",
)
def withdraw_enquiry(
    enquiry_id: uuid.UUID,
    payload: EnquiryWithdrawRequest,
    db: Session = Depends(get_db),
) -> EnquiryWithdrawResponse:
    return listing_service.withdraw_public_enquiry(
        db,
        enquiry_id=enquiry_id,
        withdrawal_token=payload.withdrawal_token,
    )
