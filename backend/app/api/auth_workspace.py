from __future__ import annotations

import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from functools import wraps
from typing import Any, Callable

from uuid import UUID

from urllib.parse import urlparse

from flask import Response, current_app, g, request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.entities import Workspace


WORKSPACE_COOKIE_NAME = "resumeiq_ws_session"
WORKSPACE_INDICATOR_COOKIE = "resumeiq_ws_active"


class ApiError(Exception):
    """Typed HTTP error rendered consistently into ErrorEnvelope JSON."""

    def __init__(
        self,
        status_code: int,
        code: str,
        message: str,
        details: dict[str, Any] | None = None,
    ) -> None:
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
        self.details = details or {}


def hash_workspace_token(raw_token: str) -> str:
    """Compute SHA-256 hex digest so raw bearer tokens are never stored in DB."""
    return hashlib.sha256(raw_token.encode("utf-8")).hexdigest()


def _is_https_request(cfg: Any) -> bool:
    if request.is_secure:
        return True
    if getattr(cfg, "TRUST_PROXY_HEADERS", False):
        proto = (request.headers.get("X-Forwarded-Proto") or "").split(",")[0].strip().lower()
        return proto == "https"
    return False


def _is_cross_origin_request() -> bool:
    origin = (request.headers.get("Origin") or "").strip()
    if not origin:
        return False
    parsed = urlparse(origin)
    origin_host = parsed.netloc.lower()
    req_host = (request.headers.get("X-Forwarded-Host") or request.host or "").split(",")[0].strip().lower()
    return bool(origin_host and req_host and origin_host != req_host)


def _resolve_cookie_policy(cfg: Any) -> tuple[bool, str]:
    is_https = _is_https_request(cfg)
    explicit_secure = getattr(cfg, "SESSION_COOKIE_SECURE", None)
    secure = is_https if explicit_secure is None else bool(explicit_secure)

    explicit_samesite = getattr(cfg, "SESSION_COOKIE_SAMESITE", None)
    if explicit_samesite in {"Lax", "Strict", "None"}:
        samesite = explicit_samesite
    else:
        samesite = "None" if (secure and _is_cross_origin_request()) else "Lax"

    if samesite == "None" and is_https:
        secure = True
    return secure, samesite


def set_workspace_cookie(response: Response, raw_token: str, cfg: Any) -> None:
    """Attach server-issued token in an HttpOnly cookie scoped to /api plus non-secret indicator."""
    secure, samesite = _resolve_cookie_policy(cfg)
    ttl_seconds = max(60, int(getattr(cfg, "WORKSPACE_TTL_DAYS", 30)) * 86400)
    response.set_cookie(
        WORKSPACE_COOKIE_NAME,
        value=raw_token,
        max_age=ttl_seconds,
        path="/api",
        httponly=True,
        secure=secure,
        samesite=samesite,
    )
    response.set_cookie(
        WORKSPACE_INDICATOR_COOKIE,
        value="1",
        max_age=ttl_seconds,
        path="/",
        httponly=False,
        secure=secure,
        samesite=samesite,
    )


def clear_workspace_cookie(response: Response, cfg: Any) -> None:
    """Expire the HttpOnly workspace session cookie and indicator immediately."""
    secure, samesite = _resolve_cookie_policy(cfg)
    response.delete_cookie(
        WORKSPACE_COOKIE_NAME,
        path="/api",
        httponly=True,
        secure=secure,
        samesite=samesite,
    )
    response.delete_cookie(
        WORKSPACE_INDICATOR_COOKIE,
        path="/",
        httponly=False,
        secure=secure,
        samesite=samesite,
    )


def extract_request_workspace_token() -> tuple[str | None, bool]:
    """Read X-Workspace-Token header first, falling back to HttpOnly session cookie."""
    header_token = request.headers.get("X-Workspace-Token")
    if header_token and header_token.strip():
        return header_token, False
    cookie_token = request.cookies.get(WORKSPACE_COOKIE_NAME)
    if cookie_token and cookie_token.strip():
        return cookie_token, True
    return None, False


def _enforce_cookie_csrf(cfg: Any) -> None:
    if request.method not in {"POST", "PUT", "PATCH", "DELETE"}:
        return
    requested_with = (request.headers.get("X-Requested-With") or "").strip()
    if requested_with:
        return
    origin = (request.headers.get("Origin") or "").strip().rstrip("/")
    if origin:
        allowed_origins = {o.rstrip("/") for o in getattr(cfg, "CORS_ORIGINS", [])}
        if origin in allowed_origins:
            return
        parsed = urlparse(origin)
        req_host = (
            (request.headers.get("X-Forwarded-Host") or request.host or "").split(",")[0].strip().lower()
            if getattr(cfg, "TRUST_PROXY_HEADERS", False)
            else (request.host or "").strip().lower()
        )
        if parsed.netloc.lower() == req_host and req_host:
            return
    raise ApiError(
        status_code=403,
        code="CSRF_VALIDATION_FAILED",
        message="State-changing cookie-authenticated requests require a trusted origin or X-Requested-With header.",
    )


def issue_workspace_session(session: Session, ttl_days: int) -> tuple[Workspace, str]:
    """Generate a CSPRNG workspace session token on the server and persist its hash."""
    raw_token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    workspace = Workspace(
        token_hash=hash_workspace_token(raw_token),
        created_at=now,
        last_seen_at=now,
        expires_at=now + timedelta(days=ttl_days),
    )
    session.add(workspace)
    session.flush()
    return workspace, raw_token


def resolve_valid_workspace(session: Session, raw_token: str | None) -> Workspace:
    """
    Verify that X-Workspace-Token or HttpOnly session cookie was issued by the server,
    exists in DB, and has not expired. Arbitrary client-supplied strings are rejected.
    """
    if not raw_token or len(raw_token.strip()) < 32 or len(raw_token.strip()) > 128:
        raise ApiError(
            status_code=401,
            code="WORKSPACE_TOKEN_REQUIRED",
            message="A valid server-issued workspace session is required.",
        )

    token_hash = hash_workspace_token(raw_token.strip())
    workspace = session.scalar(select(Workspace).where(Workspace.token_hash == token_hash))
    if workspace is None:
        raise ApiError(
            status_code=401,
            code="WORKSPACE_TOKEN_INVALID",
            message="Workspace session token is invalid or has been deleted.",
        )

    now = datetime.now(timezone.utc)
    expires_at = workspace.expires_at
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at <= now:
        raise ApiError(
            status_code=401,
            code="WORKSPACE_TOKEN_EXPIRED",
            message="Workspace session token has expired; request a new session.",
        )

    workspace.last_seen_at = now
    session.flush()
    return workspace


def purge_expired_workspaces(
    session: Session,
    now: datetime | None = None,
    limit: int | None = None,
) -> int:
    """
    Delete expired anonymous workspaces and cascade all child resumes, versions,
    sections, job descriptions, and analyses.
    """
    current_time = now or datetime.now(timezone.utc)
    stmt = select(Workspace).where(Workspace.expires_at <= current_time).order_by(Workspace.expires_at.asc())
    if limit is not None and limit > 0:
        stmt = stmt.limit(limit)

    expired_rows = session.scalars(stmt).all()
    for ws in expired_rows:
        session.delete(ws)
    if expired_rows:
        session.flush()
    return len(expired_rows)


def assert_workspace_ownership(
    resource_workspace_id: UUID | None,
    active_workspace: Workspace,
    resource_label: str = "Resource",
    *,
    allow_shared_sample: bool = False,
    is_sample: bool = False,
) -> None:
    """Enforce ownership isolation for private workspace resources."""
    if is_sample:
        if allow_shared_sample:
            return
        raise ApiError(
            status_code=403,
            code="SAMPLE_READ_ONLY",
            message=f"{resource_label} is a read-only synthetic sample and cannot be modified.",
        )

    if resource_workspace_id is None or resource_workspace_id != active_workspace.id:
        raise ApiError(
            status_code=404,
            code="RESOURCE_NOT_FOUND",
            message=f"{resource_label} was not found in the active workspace.",
        )


def require_workspace(fn: Callable[..., Any]) -> Callable[..., Any]:
    """Flask route decorator enforcing server-issued workspace authentication."""

    @wraps(fn)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        session: Session = g.db_session
        raw_token, used_cookie = extract_request_workspace_token()
        if used_cookie:
            cfg = current_app.config["APP_CONFIG"]
            _enforce_cookie_csrf(cfg)
        g.workspace = resolve_valid_workspace(session, raw_token)
        return fn(*args, **kwargs)

    return wrapper
