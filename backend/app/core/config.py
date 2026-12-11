"""Environment-based application configuration."""

from functools import lru_cache
from typing import Literal

from pydantic import Field, field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

PRIVACY_CONSENT_POLICY_VERSION = "2026-12-v1"
_INSECURE_DEFAULT_SECRETS = frozenset(
    {
        "",
        "janapada-local-dev-secret-change-in-production",
        "CHANGE_ME_LOCAL_DEV_SECRET_KEY",
        "change-me",
        "secret",
    }
)


class Settings(BaseSettings):
    """Application settings loaded from environment variables or .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    app_name: str = "JANAPADA API"
    app_version: str = "0.1.0"
    app_env: Literal["development", "staging", "production", "test"] = "development"
    debug: bool = True
    api_v1_prefix: str = "/api/v1"

    database_url: str = Field(
        default="sqlite:///./janapada_dev.db",
        description="SQLAlchemy connection URL (SQLite for local dev, PostgreSQL for production).",
    )
    db_echo: bool = False

    cors_origins: list[str] | str = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )
    log_level: str = "INFO"

    # Authentication & Uploads
    secret_key: str = Field(
        default="janapada-local-dev-secret-change-in-production",
        description="HMAC secret key for signing auth tokens. Override via SECRET_KEY in production.",
    )
    access_token_expire_minutes: int = 720
    upload_dir: str = "./uploads"
    max_photo_size_bytes: int = 2 * 1024 * 1024

    @field_validator("database_url", mode="before")
    @classmethod
    def normalize_postgres_url(cls, value: object) -> str:
        if not isinstance(value, str):
            return str(value)
        cleaned = value.strip()
        if cleaned.startswith("postgres://"):
            return "postgresql+psycopg://" + cleaned[len("postgres://") :]
        if cleaned.startswith("postgresql://"):
            return "postgresql+psycopg://" + cleaned[len("postgresql://") :]
        return cleaned

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: object) -> list[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if not stripped:
                return []
            if stripped.startswith("["):
                import json

                parsed = json.loads(stripped)
                return [str(item).strip().rstrip("/") for item in parsed if str(item).strip()]
            return [
                origin.strip().rstrip("/")
                for origin in stripped.split(",")
                if origin.strip()
            ]
        if isinstance(value, list):
            return [str(item).strip().rstrip("/") for item in value if str(item).strip()]
        return []

    @model_validator(mode="after")
    def validate_production_secret(self) -> "Settings":
        if self.app_env == "production":
            cleaned = self.secret_key.strip()
            if cleaned in _INSECURE_DEFAULT_SECRETS or len(cleaned) < 32:
                raise ValueError(
                    "In production mode, SECRET_KEY must be set to a strong non-default value (at least 32 characters)."
                )
        return self

    @property
    def is_sqlite(self) -> bool:
        return self.database_url.startswith("sqlite")


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
