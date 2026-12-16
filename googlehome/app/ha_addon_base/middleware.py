"""Pure ASGI Ingress prefix middleware and internal/token auth dependency."""

from __future__ import annotations

import os
import re

from fastapi import HTTPException, Request, Security
from fastapi.security.api_key import APIKeyHeader
from starlette.types import ASGIApp, Receive, Scope, Send

_api_key_header = APIKeyHeader(name="Authorization", auto_error=False)
_x_auth_header = APIKeyHeader(name="X-Auth-Token", auto_error=False)


def extract_ingress_prefix(headers: list[tuple[bytes, bytes]] | tuple[tuple[bytes, bytes], ...]) -> str:
    """Extract Ingress prefix preferring HA 2026.12+ X-Forwarded-Prefix with X-Ingress-Path fallback."""
    forwarded = ""
    legacy = ""
    for raw_key, raw_val in headers:
        k = raw_key.lower()
        if k == b"x-forwarded-prefix":
            forwarded = raw_val.decode("latin-1").strip()
        elif k == b"x-ingress-path":
            legacy = raw_val.decode("latin-1").strip()
    raw_prefix = forwarded or legacy
    if not raw_prefix:
        return ""
    return re.sub(r"/+", "/", raw_prefix).rstrip("/")


class IngressPrefixMiddleware:
    """Pure ASGI middleware normalizing HA Ingress subpaths without BaseHTTPMiddleware stream bugs."""

    def __init__(self, asgi_app: ASGIApp) -> None:
        self.app = asgi_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] in ("http", "websocket"):
            headers = scope.get("headers") or ()
            clean_prefix = extract_ingress_prefix(headers)
            raw_path = re.sub(r"/+", "/", scope.get("path", "/") or "/")
            if clean_prefix:
                scope["root_path"] = clean_prefix
                if raw_path == clean_prefix or raw_path.startswith(f"{clean_prefix}/"):
                    stripped = raw_path[len(clean_prefix) :] or "/"
                    raw_path = re.sub(r"/+", "/", stripped)
            scope["path"] = raw_path or "/"
        await self.app(scope, receive, send)


def is_internal_ip(client_host: str) -> bool:
    """Return True for loopback, testclient, or HA Supervisor Docker subnets."""
    return (
        client_host in ("127.0.0.1", "::1", "localhost", "testclient")
        or client_host.startswith("172.30.")
        or client_host.startswith("172.17.")
    )


async def require_internal_or_token_auth(
    request: Request,
    authorization: str | None = Security(_api_key_header),
    x_auth_token: str | None = Security(_x_auth_header),
) -> None:
    """Allow HA Ingress, internal HA Docker subnet, Supervisor token, or configured API token."""
    client_ip = request.client.host if request.client else ""
    if is_internal_ip(client_ip):
        return

    if request.headers.get("X-Forwarded-Prefix") or request.headers.get("X-Ingress-Path"):
        return

    supervisor_token = os.getenv("SUPERVISOR_TOKEN", "").strip()
    api_token = os.getenv("ADDON_API_TOKEN", "").strip()

    if supervisor_token and authorization == f"Bearer {supervisor_token}":
        return

    if api_token:
        if x_auth_token == api_token or authorization == f"Bearer {api_token}":
            return
        if request.query_params.get("token") == api_token:
            return

    raise HTTPException(
        status_code=403,
        detail="Forbidden: internal Home Assistant network, Ingress, or valid token required",
    )
