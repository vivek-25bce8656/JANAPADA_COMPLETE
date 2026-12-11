"""Common reusable API response schemas."""

from typing import Any

from pydantic import BaseModel, Field


class ErrorDetail(BaseModel):
    code: str
    message: str
    details: Any | None = None


class ErrorResponse(BaseModel):
    error: ErrorDetail


class RootInfoResponse(BaseModel):
    name: str
    tagline: str
    version: str
    environment: str
    docs_url: str = Field(default="/docs")
    health_url: str = Field(default="/api/v1/health")
