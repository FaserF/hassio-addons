"""FastAPI authentication middleware and OIDC/local-login router."""

from __future__ import annotations

import logging
from typing import Any

import aiohttp
from addon_auth import AddonAuthConfig, AddonAuthManager
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse, RedirectResponse
from pydantic import BaseModel

logger = logging.getLogger("antigravity.auth")

_PUBLIC_PATHS = frozenset(
    {
        "/health",
        "/api/health",
        "/api/mcp",
        "/.well-known/agent.json",
        "/.well-known/agent-card.json",
        "/auth/status",
        "/auth/login",
        "/auth/logout",
        "/auth/oidc/login",
        "/auth/oidc/callback",
    }
)
_INTERNAL_PEER_PATHS = frozenset(
    {
        "/status",
        "/api/status",
        "/a2a",
        "/api/a2a",
        "/api/sessions",
        "/api/projects",
        "/api/models",
        "/threads",
        "/api/threads",
        "/routines",
        "/api/routines",
        "/checkpoints",
        "/api/checkpoints",
        "/api/generate",
        "/api/cleanup-orphans",
        "/accounts/quotas",
        "/api/accounts/quotas",
        "/api/accounts/family-groups",
        "/api/accounts/tiers",
        "/api/accounts/tiers/sync-omniroute",
        "/api/accounts/tos/recheck",
        "/api/accounts/pin",
        "/switch",
        "/api/accounts/switch",
        "/api/accounts/rotate",
        "/api/accounts/alias",
        "/api/accounts/clean",
        "/api/accounts/export",
        "/accounts/logout",
        "/api/accounts/logout",
        "/accounts/login",
        "/api/accounts/login",
        "/accounts/login/code",
        "/api/accounts/login/code",
        "/resume",
        "/config/auto-resume",
        "/config/vector-sync",
        "/api/vector/backfill",
        "/api/capabilities",
        "/api/config/sync-template",
        "/api/permissions",
        "/permissions",
        "/api/providers/status",
        "/api/omniroute/sync-models",
        "/api/recovery/action",
        "/api/usage/accounts/overview",
        "/api/usage/summary",
        "/api/usage/cache-monitor",
        "/api/usage/insights",
        "/api/usage/insights/report",
        "/api/usage/sessions",
        "/api/settings",
        "/api/repos",
        "/update",
        "/update-cli",
        "/api/update-cli",
        "/os-updates",
        "/api/os-updates",
        "/restart",
        "/api/restart",
    }
)
_INTERNAL_PEER_PREFIXES = (
    "/api/sessions/",
    "/api/fleet-ops/",
    "/api/permissions/",
    "/api/mission-control",
    "/api/logs",
    "/api/sdk/",
    "/api/node/",
    "/api/update-headless",
    "/os-updates/",
    "/api/os-updates/",
    "/api/routines/",
    "/api/a2a",
    "/api/quotanap/",
    "/api/scrum/",
    "/api/cluster/",
    "/cluster/",
)


class LoginRequest(BaseModel):
    """Local break-glass login payload."""

    password: str


def create_auth_manager() -> AddonAuthManager:
    """Create AddonAuthManager from environment and /data/options.json."""
    cfg = AddonAuthConfig.from_env_and_options(
        cookie_name="agy_session",
        secret_file="/data/.agy_session_secret",
    )
    return AddonAuthManager(cfg)


def build_auth_router(auth_mgr: AddonAuthManager) -> APIRouter:
    """Create FastAPI router for /auth/* endpoints."""
    router = APIRouter(prefix="/auth", tags=["auth"])

    @router.get("/status")
    async def auth_status(request: Request) -> dict[str, Any]:
        peer = request.client.host if request.client else None
        has_ingress = bool(request.headers.get("X-Ingress-Path"))
        required = auth_mgr.is_auth_required(peer, has_ingress_header=has_ingress)
        cookie = request.cookies.get(auth_mgr.config.cookie_name)
        session = auth_mgr.verify_session(cookie)
        return {
            "authenticated": (not required) or (session is not None),
            "auth_required": required,
            "ingress": auth_mgr.is_ingress_peer(peer) and has_ingress,
            "oidc_enabled": auth_mgr.config.oidc_enabled,
            "oidc_provider_name": auth_mgr.config.oidc_provider_name,
            "local_enabled": bool(auth_mgr.config.local_admin_password),
            "user": session.get("sub") if session else ("ingress" if not required else None),
        }

    @router.post("/login")
    async def local_login(payload: LoginRequest) -> JSONResponse:
        if not auth_mgr.verify_local_password(payload.password):
            return JSONResponse({"ok": False, "error": "invalid_credentials"}, status_code=401)
        token = auth_mgr.sign_session("local-admin")
        resp = JSONResponse({"ok": True, "user": "local-admin"})
        resp.set_cookie(
            key=auth_mgr.config.cookie_name,
            value=token,
            httponly=True,
            samesite="lax",
            max_age=auth_mgr.config.session_ttl_seconds,
        )
        return resp

    @router.post("/logout")
    async def logout() -> JSONResponse:
        resp = JSONResponse({"ok": True})
        resp.delete_cookie(auth_mgr.config.cookie_name)
        return resp

    @router.get("/oidc/login")
    async def oidc_login(request: Request, next: str = "/") -> RedirectResponse:
        if not auth_mgr.config.oidc_enabled or not auth_mgr.config.oidc_issuer_url:
            return RedirectResponse(url="/", status_code=302)
        hc: aiohttp.ClientSession = request.app.state.http_client
        disco = await auth_mgr.discover_oidc(hc)
        state, nonce = auth_mgr.create_oidc_state(next)
        url = auth_mgr.build_authorize_url(disco["authorization_endpoint"], state, nonce)
        return RedirectResponse(url=url, status_code=302)

    @router.get("/oidc/callback")
    async def oidc_callback(request: Request, code: str = "", state: str = "") -> RedirectResponse:
        popped = auth_mgr.pop_oidc_state(state)
        if not popped or not code:
            return RedirectResponse(url="/?auth_error=invalid_state", status_code=302)
        _nonce, redirect_after = popped
        hc: aiohttp.ClientSession = request.app.state.http_client
        try:
            disco = await auth_mgr.discover_oidc(hc)
            async with hc.post(
                disco["token_endpoint"],
                data={
                    "grant_type": "authorization_code",
                    "code": code,
                    "redirect_uri": auth_mgr.config.oidc_redirect_uri,
                    "client_id": auth_mgr.config.oidc_client_id,
                    "client_secret": auth_mgr.config.oidc_client_secret,
                },
                timeout=aiohttp.ClientTimeout(total=15),
            ) as token_resp:
                token_resp.raise_for_status()
                tokens = await token_resp.json()
            sub = "oidc-user"
            if "userinfo_endpoint" in disco and tokens.get("access_token"):
                async with hc.get(
                    disco["userinfo_endpoint"],
                    headers={"Authorization": f"Bearer {tokens['access_token']}"},
                    timeout=aiohttp.ClientTimeout(total=10),
                ) as ui_resp:
                    if ui_resp.status == 200:
                        ui = await ui_resp.json()
                        sub = str(ui.get("email") or ui.get("preferred_username") or ui.get("sub") or sub)
            session_token = auth_mgr.sign_session(sub)
            resp = RedirectResponse(url=redirect_after or "/", status_code=302)
            resp.set_cookie(
                key=auth_mgr.config.cookie_name,
                value=session_token,
                httponly=True,
                samesite="lax",
                max_age=auth_mgr.config.session_ttl_seconds,
            )
            return resp
        except Exception as exc:
            logger.warning("OIDC callback failed: %s", exc)
            return RedirectResponse(url="/?auth_error=oidc_failed", status_code=302)

    return router


def is_bearer_authorized(request: Request, auth_mgr: AddonAuthManager) -> bool:
    """Return True when CLUSTER_API_KEY / AGY_API_TOKEN is configured and matches the request."""
    try:
        from cluster_sync import CLUSTER_API_KEY
    except ImportError:
        return False
    expected = str(CLUSTER_API_KEY or "").strip()
    if not expected:
        return False
    return auth_mgr.verify_bearer_token(dict(request.headers), expected)


def is_request_authorized(request: Request, auth_mgr: AddonAuthManager) -> bool:
    """Check whether a FastAPI request passes Bearer, Ingress, OIDC, or session auth."""
    path = request.url.path
    if path in _PUBLIC_PATHS or path.startswith("/static/"):
        return True
    if is_bearer_authorized(request, auth_mgr):
        return True
    peer = request.client.host if request.client else None
    is_internal_route = path in _INTERNAL_PEER_PATHS or path.startswith(_INTERNAL_PEER_PREFIXES)
    if is_internal_route and auth_mgr.is_ingress_peer(peer):
        return True
    has_ingress = bool(request.headers.get("X-Ingress-Path"))
    if not auth_mgr.is_auth_required(peer, has_ingress_header=has_ingress):
        return True
    cookie = request.cookies.get(auth_mgr.config.cookie_name)
    return auth_mgr.verify_session(cookie) is not None
