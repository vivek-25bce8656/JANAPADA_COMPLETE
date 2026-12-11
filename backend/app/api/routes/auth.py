"""Authentication endpoints for rural providers and platform users."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_auth_context, get_current_user
from app.core.config import Settings, get_settings
from app.db.models import User
from app.db.session import get_db
from app.schemas.auth import (
    AuthMeResponse,
    LoginRequest,
    ProviderRegisterRequest,
    SeekerRegisterRequest,
    TokenResponse,
    UserRead,
)
from app.services import auth_service

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new rural provider account",
)
def register_provider(
    payload: ProviderRegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    return auth_service.register_provider(db, payload, settings)


@router.post(
    "/register-seeker",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Register a new rural livelihood seeker account",
)
def register_seeker(
    payload: SeekerRegisterRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    return auth_service.register_seeker(db, payload, settings)


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate using phone number or email and password",
)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> TokenResponse:
    return auth_service.authenticate_user(db, payload, settings)


@router.post(
    "/logout",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Log out and revoke the current access token",
)
def logout(
    auth_ctx: tuple[User, str] = Depends(get_auth_context),
    db: Session = Depends(get_db),
) -> None:
    user, token_jti = auth_ctx
    auth_service.revoke_session(db, token_jti=token_jti, user=user)


@router.get(
    "/me",
    response_model=AuthMeResponse,
    summary="Get the currently authenticated user and profile status",
)
def read_me(current_user: User = Depends(get_current_user)) -> AuthMeResponse:
    profile = current_user.provider_profile
    seeker = current_user.seeker_profile
    return AuthMeResponse(
        user=UserRead.model_validate(current_user),
        has_provider_profile=profile is not None,
        provider_profile_id=profile.id if profile else None,
        has_seeker_profile=seeker is not None,
        seeker_profile_id=seeker.id if seeker else None,
    )
