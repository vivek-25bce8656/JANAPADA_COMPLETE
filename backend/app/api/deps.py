"""FastAPI authentication and role-based access control dependencies."""

from collections.abc import Callable
from datetime import datetime, timezone
import uuid

from fastapi import Depends, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import AppError
from app.core.security import decode_access_token
from app.db.models import AuthSession, User, UserRole
from app.db.session import get_db

_bearer_scheme = HTTPBearer(auto_error=False)


def _as_utc(dt: datetime) -> datetime:
    return dt.replace(tzinfo=timezone.utc) if dt.tzinfo is None else dt


def get_auth_context(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> tuple[User, str]:
    """Validate bearer token, verify active DB session, and return (user, token_jti)."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise AppError(
            "Authentication required.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="authentication_required",
        )

    try:
        claims = decode_access_token(credentials.credentials, settings.secret_key)
    except ValueError as exc:
        raise AppError(
            str(exc),
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="invalid_token",
        ) from exc

    token_jti = claims.get("jti")
    subject = claims.get("sub")
    if not token_jti or not subject:
        raise AppError(
            "Invalid token claims.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="invalid_token",
        )

    session = db.execute(
        select(AuthSession).where(AuthSession.token_jti == token_jti)
    ).scalar_one_or_none()
    if (
        session is None
        or session.revoked_at is not None
        or _as_utc(session.expires_at) < datetime.now(timezone.utc)
    ):
        raise AppError(
            "Session has expired or been logged out.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="session_revoked",
        )

    try:
        user_id = uuid.UUID(str(subject))
    except ValueError as exc:
        raise AppError(
            "Invalid user identifier in token.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="invalid_token",
        ) from exc

    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise AppError(
            "User account is unavailable.",
            status_code=status.HTTP_401_UNAUTHORIZED,
            code="user_unavailable",
        )

    return user, str(token_jti)


def get_current_user(
    auth_ctx: tuple[User, str] = Depends(get_auth_context),
) -> User:
    """Return the authenticated User."""
    return auth_ctx[0]


def require_roles(*allowed_roles: UserRole) -> Callable[[User], User]:
    """Dependency factory enforcing RBAC on FastAPI endpoints."""

    def _checker(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise AppError(
                "You do not have the required role to perform this action.",
                status_code=status.HTTP_403_FORBIDDEN,
                code="insufficient_role",
            )
        return current_user

    return _checker
