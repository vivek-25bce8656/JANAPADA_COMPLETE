"""Adapter connecting the backend provider API to the decoupled ai/ package."""

from pathlib import Path
import sys

from sqlalchemy.orm import Session

from app.db.models import OpportunityCategory, User
from app.schemas.listing import AIAssistListingRequest, AIAssistListingResponse
from app.services.audit import record_audit_log

# Ensure repository root is importable when uvicorn is started from backend/
_REPO_ROOT = str(Path(__file__).resolve().parents[3])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from ai.contracts import RawListingInput  # noqa: E402
from ai.listing_assistant import DeterministicListingAssistant  # noqa: E402


def assist_provider_listing(
    db: Session,
    user: User,
    payload: AIAssistListingRequest,
) -> AIAssistListingResponse:
    """Run deterministic extraction and clarification generation on raw provider text."""
    assistant = DeterministicListingAssistant()
    raw_input = RawListingInput(
        raw_text=payload.raw_text,
        source_language=payload.source_language,
        district=payload.district,
        block=payload.block,
        village=payload.village,
        provider_type=(
            user.provider_profile.provider_type.value
            if user.provider_profile
            else None
        ),
        clarifications=payload.clarifications,
    )
    result = assistant.assist_with_extraction(raw_input)
    draft = result.draft

    try:
        category = OpportunityCategory(draft.category)
    except ValueError:
        category = OpportunityCategory.LOCAL_SERVICES

    record_audit_log(
        db,
        action="ai.listing_assisted",
        resource_type="ai_extraction",
        actor=user,
        details={
            "extractor_version": result.extractor_version,
            "missing_fields": list(result.missing_fields),
        },
    )
    db.commit()

    lang_code = (payload.source_language or "").strip().lower()
    if lang_code in {"te", "telugu"}:
        localized_notice = (
            "నిర్ధారిత నియమ-ఆధారిత విశ్లేషణతో వేరు చేయబడింది (బాహ్య LLM కనెక్ట్ చేయబడలేదు). "
            "దయచేసి అన్ని వివరాలను సమీక్షించి, సమర్పించే ముందు స్పష్టంగా ఆమోదించండి."
        )
    elif lang_code in {"hi", "hindi"}:
        localized_notice = (
            "नियम-आधारित विश्लेषण से विवरण निकाले गए हैं (कोई बाहरी LLM जुड़ा नहीं है)। "
            "कृपया सभी फ़ील्ड जांचें, छूटी जानकारी भरें और सबमिट से पहले स्पष्ट स्वीकृति दें।"
        )
    else:
        localized_notice = (
            "Extracted using deterministic rule-based parsing (no external LLM connected). "
            "Review all fields, fill missing details, and explicitly approve before submission."
        )

    return AIAssistListingResponse(
        engine_mode=draft.engine_mode,
        extractor_version=result.extractor_version,
        external_llm_connected=False,
        notice=localized_notice,
        original_text=draft.original_text or payload.raw_text,
        title=draft.title,
        category=category,
        generated_description=draft.description,
        offerings=list(draft.offerings),
        compensation_min=draft.compensation_min,
        compensation_max=draft.compensation_max,
        compensation_unit=draft.compensation_unit,
        location_service_area=draft.location_service_area,
        capacity_or_quantity=draft.capacity_or_quantity,
        seasonal_availability=draft.seasonal_availability,
        required_skills=list(draft.required_skills),
        required_tools_assets=list(draft.required_tools_assets),
        minimum_qualifications=draft.minimum_qualifications,
        language_requirements=list(draft.language_requirements),
        contact_preferences=draft.contact_preferences,
        missing_fields=list(result.missing_fields),
        clarifying_questions=list(draft.clarifying_questions),
        field_confidence=result.field_confidence,
    )
