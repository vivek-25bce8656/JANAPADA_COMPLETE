"""JANAPADA FastAPI application entrypoint."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.api.router import api_router
from app.core.config import Settings, get_settings
from app.core.exceptions import register_exception_handlers
from app.core.logging import configure_logging
from app.schemas.common import RootInfoResponse


def create_app(settings_override: Settings | None = None) -> FastAPI:
    """Build and configure the FastAPI application instance."""
    settings = settings_override or get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="JANAPADA — AI-Powered Rural Livelihood Access & Opportunity Network API",
        debug=settings.debug,
    )

    if settings_override is not None:
        app.dependency_overrides[get_settings] = lambda: settings_override

    app.add_middleware(GZipMiddleware, minimum_size=500)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    register_exception_handlers(app)
    app.include_router(api_router, prefix=settings.api_v1_prefix)

    @app.get("/", response_model=RootInfoResponse, tags=["Meta"])
    def read_root() -> RootInfoResponse:
        return RootInfoResponse(
            name="JANAPADA (जनपद)",
            tagline="Discover Opportunities. Empower Rural India.",
            version=settings.app_version,
            environment=settings.app_env,
            docs_url="/docs",
            health_url=f"{settings.api_v1_prefix}/health",
        )

    return app


app = create_app()
