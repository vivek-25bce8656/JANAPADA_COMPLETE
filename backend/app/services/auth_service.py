"""Authentication, registration, login, and session revocation services."""

from datetime import datetime, timezone

from fastapi import status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.exceptions import AppError
from app.core.security import create_access_token, hash_password, verify_password
from app.db.models import AuthSession, ProviderProfile, SeekerProfile, User, UserRole
from app.schemas.auth import (
    LoginRequest,
    ProviderRegisterRequest,
    SeekerRegisterRequest,
    TokenResponse,
    UserRead,
)
from app.services.audit import record_audit_log


def _normalize_optional(value: str | None) -> str | None:
    if value is None:
        return None
    cleaned = value.strip()
    return cleaned if cleaned else None


def register_provider(
    db: Session,
    payload: ProviderRegisterRequest,
    settings: Settings,
) -> TokenResponse:
    """Register a new rural provider account and issue an initial session token."""
    if not payload.consent_accepted:
        raise AppError(
            "Explicit consent is required before creating a provider account.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="consent_required",
        )

    phone = _normalize_optional(payload.phone_number)
    email = _normalize_optional(payload.email.lower() if payload.email else None)

    conditions = []
    if phone:
        conditions.append(User.phone_number == phone)
    if email:
        conditions.append(User.email == email)

    existing = db.execute(select(User).where(or_(*conditions))).scalar_one_or_none()
    if existing is not None:
        raise AppError(
            "An account with this phone number or email already exists.",
            status_code=status.HTTP_409_CONFLICT,
            code="account_already_exists",
        )

    consent_timestamp = datetime.now(timezone.utc)
    user = User(
        full_name=payload.full_name.strip(),
        phone_number=phone,
        email=email,
        password_hash=hash_password(payload.password),
        preferred_language=payload.preferred_language.strip(),
        role=UserRole.PROVIDER,
        is_active=True,
        consent_accepted=True,
        consent_accepted_at=consent_timestamp,
        consent_policy_version=payload.consent_policy_version.strip(),
    )
    db.add(user)
    db.flush()

    has_profile = False
    if payload.organization_name and payload.provider_type:
        profile = ProviderProfile(
            user_id=user.id,
            organization_name=payload.organization_name.strip(),
            provider_type=payload.provider_type,
            contact_phone=phone,
            contact_email=email,
        )
        db.add(profile)
        has_profile = True

    token, jti, expires_at = create_access_token(
        subject=str(user.id),
        role=user.role.value,
        secret_key=settings.secret_key,
        expires_minutes=settings.access_token_expire_minutes,
    )
    db.add(AuthSession(user_id=user.id, token_jti=jti, expires_at=expires_at))

    record_audit_log(
        db,
        action="provider.registered",
        resource_type="user",
        resource_id=user.id,
        actor=user,
        details={
            "role": user.role.value,
            "has_initial_profile": has_profile,
            "consent_accepted": True,
            "consent_policy_version": user.consent_policy_version,
        },
    )
    db.commit()
    db.refresh(user)

    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        user=UserRead.model_validate(user),
        has_provider_profile=has_profile,
        has_seeker_profile=False,
    )


def register_seeker(
    db: Session,
    payload: SeekerRegisterRequest,
    settings: Settings,
) -> TokenResponse:
    """Register a new rural livelihood seeker account and initialize a seeker profile."""
    if not payload.consent_accepted:
        raise AppError(
            "Explicit consent is required before creating a seeker account.",
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            code="consent_required",
        )

    phone = _normalize_optional(payload.phone_number)
    email = _normalize_optional(payload.email.lower() if payload.email else None)

    conditions = []
    if phone:
        conditions.append(User.phone_number == phone)
    if email:
        conditions.append(User.email == email)

    existing = db.execute(select(User).where(or_(*conditions))).scalar_one_or_none()
    if existing is not None:
        raise AppError(
            "An account with this phone number or email already exists.",
            status_code=status.HTTP_409_CONFLICT,
            code="account_already_exists",
        )

    consent_timestamp = datetime.now(timezone.utc)
    user = User(
        full_name=payload.full_name.strip(),
        phone_number=phone,
        email=email,
        password_hash=hash_password(payload.password),
        preferred_language=payload.preferred_language.strip(),
        role=UserRole.SEEKER,
        is_active=True,
        consent_accepted=True,
        consent_accepted_at=consent_timestamp,
        consent_policy_version=payload.consent_policy_version.strip(),
    )
    db.add(user)
    db.flush()

    seeker_profile = SeekerProfile(user_id=user.id, skills=[], constraints={})
    db.add(seeker_profile)

    token, jti, expires_at = create_access_token(
        subject=str(user.id),
        role=user.role.value,
        secret_key=settings.secret_key,
        expires_minutes=settings.access_token_expire_minutes,
    )
    db.add(AuthSession(user_id=user.id, token_jti=jti, expires_at=expires_at))

    record_audit_log(
        db,
        action="seeker.registered",
        resource_type="user",
        resource_id=user.id,
        actor=user,
        details={
            "role": user.role.value,
            "consent_accepted": True,
            "consent_policy_version": user.consent_policy_version,
        },
    )
    db.commit()
    db.refresh(user)

    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        user=UserRead.model_validate(user),
        has_provider_profile=False,
        has_seeker_profile=True,
    )


def authenticate_user(
    db: Session,
    payload: LoginRequest,
    settings: Settings,
) -> TokenResponse:
    """Authenticate an existing user by phone number or email and issue a session token."""
    identifier = payload.identifier.strip()
    lowered = identifier.lower()

    user = db.execute(
        select(User).where(
            or_(User.phone_number == identifier, User.email == lowered)
        )
    ).scalar_one_or_none()

    if user is None or not verify_password(payload.password, user.password_hash):
        raise AppError(
            "Invalid credentials. Check your phone/email and password.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="invalid_credentials",
        )

    if not user.is_active:
        raise AppError(
            "This account has been deactivated.",
            status_code=status.HTTP_403_FORBIDDEN,
            code="account_inactive",
        )

    token, jti, expires_at = create_access_token(
        subject=str(user.id),
        role=user.role.value,
        secret_key=settings.secret_key,
        expires_minutes=settings.access_token_expire_minutes,
    )
    db.add(AuthSession(user_id=user.id, token_jti=jti, expires_at=expires_at))

    record_audit_log(
        db,
        action="auth.login",
        resource_type="user",
        resource_id=user.id,
        actor=user,
    )
    db.commit()

    has_profile = user.provider_profile is not None
    has_seeker = user.seeker_profile is not None
    return TokenResponse(
        access_token=token,
        expires_at=expires_at,
        user=UserRead.model_validate(user),
        has_provider_profile=has_profile,
        has_seeker_profile=has_seeker,
    )


def revoke_session(db: Session, *, token_jti: str, user: User) -> None:
    """Revoke the active auth session on logout."""
    session = db.execute(
        select(AuthSession).where(AuthSession.token_jti == token_jti)
    ).scalar_one_or_none()
    if session is not None and session.revoked_at is None:
        session.revoked_at = datetime.now(timezone.utc)
    record_audit_log(
        db,
        action="auth.logout",
        resource_type="auth_session",
        resource_id=token_jti,
        actor=user,
    )
    db.commit()
