"""Audit logging helper for tracking key security and business events."""

import uuid

from sqlalchemy.orm import Session

from app.db.models import AuditLog, User


def record_audit_log(
    db: Session,
    *,
    action: str,
    resource_type: str,
    resource_id: str | uuid.UUID | None = None,
    actor: User | None = None,
    actor_role: str | None = None,
    details: dict | None = None,
) -> AuditLog:
    """Append an audit log entry inside the active transaction."""
    entry = AuditLog(
        actor_user_id=actor.id if actor else None,
        actor_role=actor.role.value if actor else actor_role,
        action=action,
        resource_type=resource_type,
        resource_id=str(resource_id) if resource_id is not None else None,
        details=details or {},
    )
    db.add(entry)
    return entry
