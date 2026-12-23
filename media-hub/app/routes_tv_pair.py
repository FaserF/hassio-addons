"""Launcher-compatible TV QR pairing routes (/api/v1/auth/tv/pair/*)."""

from __future__ import annotations

import os
from typing import Any

from fastapi import APIRouter, HTTPException, Request, Response

from .auth import SESSION_COOKIE_NAME
from .routes_auth_helpers import TvPairApproveRequest, request_base_url
from .tv_pairing import TvPairingStore


def build_tv_pair_router(state: Any, tv_pairing: TvPairingStore) -> APIRouter:
    """Mount `/api/v1/auth/tv/pair/{start,poll,approve}` sharing the main TvPairingStore."""
    router = APIRouter()

    def _finish_poll(token: str, response: Response) -> dict[str, Any]:
        status, principal = tv_pairing.poll(token)
        if status != "approved" or principal is None:
            return {"status": status}
        cookie = state.auth.issue_session_cookie(principal)
        device_token = state.auth.issue_device_token(principal, device_name="TV/Launcher")
        response.set_cookie(
            SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400
        )
        return {
            "status": "approved",
            "user_id": principal.user_id,
            "display_name": principal.display_name,
            "role": principal.role,
            "access_token": device_token,
            "device_token": device_token,
        }

    @router.post("/api/v1/auth/tv/pair/start")
    async def tv_pair_start(request: Request) -> dict[str, Any]:
        """Start a fresh Tailnet/public-URL-safe TV QR pairing session."""
        base_url = request_base_url(state, request)
        return tv_pairing.create(base_url)

    @router.post("/api/v1/auth/tv/pair/poll")
    async def tv_pair_poll_post(request: Request, response: Response, token: str = "") -> dict[str, Any]:
        """Poll a pending TV pairing session (token via JSON body or query param)."""
        resolved = token.strip()
        if not resolved:
            raw_body = await request.body()
            if raw_body:
                try:
                    payload = await request.json()
                    if isinstance(payload, dict):
                        resolved = str(payload.get("token") or "").strip()
                except (ValueError, TypeError) as exc:
                    raise HTTPException(status_code=400, detail=f"Invalid pairing poll body: {exc}") from exc
        if not resolved:
            raise HTTPException(status_code=400, detail="Pairing token is required")
        return _finish_poll(resolved, response)

    @router.get("/api/v1/auth/tv/pair/poll")
    async def tv_pair_poll_get(token: str = "", response: Response = None) -> dict[str, Any]:
        if not token.strip():
            return {"status": "expired"}
        return _finish_poll(token, response)

    @router.post("/api/v1/auth/tv/pair/approve")
    async def tv_pair_approve(req: TvPairApproveRequest, request: Request) -> dict[str, Any]:
        """Approve a pending TV pairing session from an authenticated owner/admin session."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required to approve TV pairing")
        if not principal.is_admin:
            raise HTTPException(status_code=403, detail="Only owner or admin accounts can approve TV pairing")
        sess = tv_pairing.approve(principal, token=req.token, user_code=req.user_code)
        if not sess:
            raise HTTPException(status_code=404, detail="TV pairing code is invalid or expired")
        return {"ok": True, "approved_as": principal.display_name}

    return router
