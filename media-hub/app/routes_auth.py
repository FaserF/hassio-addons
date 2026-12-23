"""Authentication, real CDP browser login, OIDC SSO, and account allowlist routes."""

from __future__ import annotations

import asyncio
import logging
import os
import uuid
from typing import TYPE_CHECKING, Any

import aiohttp
from fastapi import APIRouter, HTTPException, Request, Response, WebSocket
from fastapi.responses import HTMLResponse, RedirectResponse

from .auth import SESSION_COOKIE_NAME, AuthPrincipal, is_account_allowed
from .cdp_stream import handle_provider_login_stream
from .oidc import build_authorize_url, exchange_callback_code_with_redirect, oidc_config_summary
from .routes_auth_helpers import (
    NO_CACHE_HEADERS,
    LoginRequest,
    ProviderCookieLoginRequest,
    ProviderLoginStartRequest,
    TvPairApproveRequest,
    build_native_intent_link,
    detect_cdp_profile,
    extract_native_handoff_next,
    import_provider_cookie,
    normalize_provider,
    render_native_handoff_html,
    request_base_url,
    sanitize_redirect_after,
)
from .routes_tv_pair import build_tv_pair_router
from .tv_pairing import NativeAuthHandoffStore, TvPairingStore

if TYPE_CHECKING:
    from .main import MediaHubState

_LOGGER = logging.getLogger("media_hub.routes_auth")

_sanitize_redirect_after = sanitize_redirect_after
_request_base_url = request_base_url
_normalize_provider = normalize_provider


async def _detect_cdp_profile(state: MediaHubState, norm_prov: str) -> dict[str, Any] | None:
    return await detect_cdp_profile(state, norm_prov)


def build_auth_router(state: MediaHubState) -> APIRouter:
    router = APIRouter()
    tv_pairing = TvPairingStore()
    native_handoff = NativeAuthHandoffStore()
    router.include_router(build_tv_pair_router(state, tv_pairing))

    def _guest_enabled() -> bool:
        fn = getattr(state, "effective_guest_mode_enabled", None)
        if callable(fn):
            return bool(fn())
        return bool(getattr(state, "allow_guest_mode", False))

    @router.get("/api/v1/auth/me")
    async def auth_me(request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        oidc_info = oidc_config_summary(state.options)
        guest_enabled = _guest_enabled()
        if not principal:
            return {
                "authenticated": False,
                "allow_guest_mode": guest_enabled,
                "providers": ["spotify", "youtube_music"],
                "oidc": oidc_info,
            }
        return {
            "authenticated": True,
            "user_id": principal.user_id,
            "role": principal.role,
            "provider": principal.provider,
            "account_handle": principal.account_handle,
            "display_name": principal.display_name,
            "avatar_url": principal.avatar_url,
            "is_admin": principal.is_admin,
            "allow_guest_mode": guest_enabled,
            "oidc": oidc_info,
        }

    @router.get("/api/v1/auth/oidc/config")
    async def oidc_config() -> dict[str, Any]:
        return oidc_config_summary(state.options)

    @router.get("/api/v1/auth/oidc/login")
    async def oidc_login(request: Request, response: Response, redirect_after: str = "/") -> dict[str, Any]:
        cfg = oidc_config_summary(state.options)
        if not cfg["enabled"]:
            raise HTTPException(status_code=404, detail="OIDC SSO is not configured")
        base = _request_base_url(state, request)
        safe_redir = _sanitize_redirect_after(redirect_after)
        try:
            url = await build_authorize_url(
                state.options, f"{base}/api/v1/auth/oidc/callback", redirect_after=safe_redir
            )
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            raise HTTPException(status_code=502, detail=f"OIDC discovery failed: {exc}") from exc
        response.headers.update(NO_CACHE_HEADERS)
        return {"url": url}

    @router.get("/api/v1/auth/oidc/callback")
    async def oidc_callback(code: str = "", state_param: str = "", request: Request = None) -> Response:
        state_tok = state_param or (request.query_params.get("state", "") if request else "")
        try:
            claims, redirect_after = await exchange_callback_code_with_redirect(state.options, code, state_tok)
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return RedirectResponse(url="/?oidc_error=oidc_network_error", status_code=302, headers=NO_CACHE_HEADERS)
        if not claims:
            return RedirectResponse(url="/?oidc_error=invalid_oidc_response", status_code=302, headers=NO_CACHE_HEADERS)
        sub = str(claims.get("sub") or claims.get("preferred_username") or "oidc_user")
        name = str(claims.get("name") or claims.get("preferred_username") or claims.get("email") or sub)
        user_id = f"oidc:{sub}"
        principal = AuthPrincipal(user_id=user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        await state.users.get_state(user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        cookie = state.auth.issue_session_cookie(principal)
        safe_redir = _sanitize_redirect_after(redirect_after)
        handoff_next = extract_native_handoff_next(safe_redir)
        resp: Response
        if handoff_next is not None:
            handoff_code = native_handoff.create(principal, handoff_next)
            deep_link = f"revera://auth-callback?code={handoff_code}"
            intent_link = build_native_intent_link(handoff_code)
            resp = HTMLResponse(
                content=render_native_handoff_html(deep_link, intent_link),
                headers=NO_CACHE_HEADERS,
            )
        else:
            resp = RedirectResponse(url=safe_redir, status_code=302, headers=NO_CACHE_HEADERS)
        resp.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return resp

    @router.get("/api/v1/auth/native-handoff")
    async def native_auth_handoff(request: Request, next: str = "/") -> Any:
        """Issue a single-use code to hand off an external-browser SSO session back to the APK."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            return RedirectResponse(url="/", status_code=302, headers=NO_CACHE_HEADERS)
        code = native_handoff.create(principal, _sanitize_redirect_after(next))
        deep_link = f"revera://auth-callback?code={code}"
        intent_link = build_native_intent_link(code)
        return HTMLResponse(
            content=render_native_handoff_html(deep_link, intent_link),
            headers=NO_CACHE_HEADERS,
        )

    @router.get("/api/v1/auth/native-claim")
    async def native_auth_claim(code: str = "") -> RedirectResponse:
        """Consume a single-use handoff code inside the APK WebView and set the session cookie."""
        claimed = native_handoff.consume(code)
        if not claimed:
            return RedirectResponse(url="/?oidc_error=handoff_expired", status_code=302, headers=NO_CACHE_HEADERS)
        principal, next_path = claimed
        cookie = state.auth.issue_session_cookie(principal)
        resp = RedirectResponse(url=_sanitize_redirect_after(next_path), status_code=302, headers=NO_CACHE_HEADERS)
        resp.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return resp

    @router.get("/api/v1/auth/providers")
    async def auth_providers(request: Request) -> dict[str, Any]:
        """Return merged live CDP + persisted SSO-bound connection status for Spotify & YouTube Music."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required")
        sp_info, yt_info = await asyncio.gather(
            _detect_cdp_profile(state, "spotify"),
            _detect_cdp_profile(state, "youtube_music"),
        )
        saved_map: dict[str, dict[str, Any]] = {}
        if hasattr(state, "users") and principal.role != "guest":
            user_st = await state.users.get_state(principal.user_id, role=principal.role)
            if hasattr(user_st, "public_linked_providers"):
                saved_map = user_st.public_linked_providers()

        def _merge(prov: str, live: dict[str, Any] | None) -> dict[str, Any]:
            if live:
                return {
                    "connected": True,
                    "live": True,
                    "id": str(live.get("id") or ""),
                    "display_name": str(live.get("display_name") or ""),
                    "avatar_url": str(live.get("avatar_url") or ""),
                }
            saved = saved_map.get(prov)
            if saved and saved.get("connected"):
                return {
                    "connected": True,
                    "live": False,
                    "id": str(saved.get("id") or ""),
                    "display_name": str(saved.get("display_name") or ""),
                    "avatar_url": str(saved.get("avatar_url") or ""),
                }
            return {"connected": False, "live": False, "id": "", "display_name": "", "avatar_url": ""}

        return {
            "spotify": _merge("spotify", sp_info),
            "youtube_music": _merge("youtube_music", yt_info),
        }

    @router.post("/api/v1/auth/providers/restore")
    async def restore_linked_providers(request: Request) -> dict[str, Any]:
        """Re-inject persisted SSO-bound Spotify/YouTube Music cookies into Chromium CDP."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal or principal.role == "guest":
            raise HTTPException(status_code=401, detail="Authenticated owner session required")
        if not await state.cdp.ensure_connected():
            raise HTTPException(status_code=503, detail="Chromium CDP is not connected")
        cookies = await state.users.get_linked_provider_cookies(principal.user_id)
        restored: list[str] = []
        for prov, cval in cookies.items():
            try:
                await import_provider_cookie(state.cdp, normalize_provider(prov), cval)
                restored.append(prov)
            except Exception as exc:  # noqa: BLE001
                _LOGGER.warning("Failed restoring %s cookie for %s: %s", prov, principal.user_id, exc)
        return {"ok": True, "restored": restored}

    @router.post("/api/v1/auth/tv-qr/create")
    async def tv_qr_create(request: Request) -> dict[str, Any]:
        """Public endpoint allowing unauthenticated TVs to display a scannable login QR code."""
        return tv_pairing.create(_request_base_url(state, request))

    @router.get("/api/v1/auth/tv-qr/poll")
    async def tv_qr_poll(token: str = "", response: Response = None) -> dict[str, Any]:
        """Public endpoint polled by the TV; sets the session cookie once approved on mobile."""
        status, principal = tv_pairing.poll(token)
        if status != "approved" or principal is None:
            return {"status": status}
        cookie = state.auth.issue_session_cookie(principal)
        device_token = state.auth.issue_device_token(principal, device_name="TV/Mobile")
        if response is not None:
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

    @router.post("/api/v1/auth/tv-qr/approve")
    async def tv_qr_approve(req: TvPairApproveRequest, request: Request) -> dict[str, Any]:
        """Approve a pending TV QR login session using an already-authenticated browser/phone session."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required to approve TV sign-in")
        if not principal.is_admin:
            raise HTTPException(status_code=403, detail="Only owner or admin accounts can approve TV sign-in")
        sess = tv_pairing.approve(principal, token=req.token, user_code=req.user_code)
        if not sess:
            raise HTTPException(status_code=404, detail="TV pairing code is invalid or expired")
        return {"ok": True, "approved_as": principal.display_name}

    @router.get("/api/v1/auth/devices")
    async def list_paired_devices(request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required")
        if not principal.is_admin:
            raise HTTPException(status_code=403, detail="Admin access required")
        return {"devices": state.auth.list_device_tokens()}

    @router.delete("/api/v1/auth/devices/{token_id}")
    async def revoke_paired_device(token_id: str, request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required")
        if not principal.is_admin:
            raise HTTPException(status_code=403, detail="Admin access required")
        ok = state.auth.revoke_device_token(token_id)
        if not ok:
            raise HTTPException(status_code=404, detail="Device token not found")
        return {"ok": True, "revoked_token_id": token_id}

    @router.post("/api/v1/auth/login")
    async def auth_login(req: LoginRequest, response: Response) -> dict[str, Any]:
        if not is_account_allowed(
            req.provider, req.account, state.allowed_spotify_accounts, state.allowed_youtube_accounts
        ):
            raise HTTPException(status_code=403, detail="Account is not in the configured allowlist")
        user_id = f"{req.provider.lower()}:{req.account.strip().lower()}"
        principal = AuthPrincipal(
            user_id=user_id,
            role="owner",
            provider=req.provider.lower(),
            account_handle=req.account.strip(),
            display_name=req.display_name or req.account.strip(),
            avatar_url=req.avatar_url,
        )
        await state.users.get_state(
            user_id,
            role="owner",
            provider=principal.provider,
            account_handle=principal.account_handle,
            display_name=principal.display_name,
            avatar_url=principal.avatar_url,
        )
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return {"ok": True, "user_id": user_id, "role": principal.role, "display_name": principal.display_name}

    @router.post("/api/v1/auth/guest")
    async def auth_guest(response: Response) -> dict[str, Any]:
        if not _guest_enabled():
            raise HTTPException(
                status_code=403,
                detail="Public guest mode is disabled (enable it in Settings or install a YouTube/SoundCloud plugin)",
            )
        guest_id = f"guest:{uuid.uuid4().hex[:10]}"
        principal = AuthPrincipal(user_id=guest_id, role="guest", provider="anonymous", display_name="Guest Listener")
        await state.users.get_state(guest_id, role="guest", provider="anonymous", display_name="Guest Listener")
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=86400)
        return {"ok": True, "user_id": guest_id, "role": "guest", "anonymous_only": True}

    @router.post("/api/v1/auth/logout")
    async def auth_logout(response: Response) -> dict[str, Any]:
        response.delete_cookie(SESSION_COOKIE_NAME)
        return {"ok": True}

    @router.post("/api/v1/auth/cdp-detect")
    async def auth_cdp_detect(response: Response) -> dict[str, Any]:
        info = await _detect_cdp_profile(state, "spotify") or await _detect_cdp_profile(state, "youtube_music")
        if not info:
            raise HTTPException(
                status_code=404, detail="No active CDP profile detected; sign in with Spotify or YouTube Music"
            )
        provider = str(info.get("provider") or "spotify")
        account = str(info.get("profile_url") or info.get("id") or "")
        if not is_account_allowed(provider, account, state.allowed_spotify_accounts, state.allowed_youtube_accounts):
            raise HTTPException(status_code=403, detail="Detected CDP account is not in the allowlist")
        user_id = f"{provider}:{str(info.get('id') or account).lower()}"
        principal = AuthPrincipal(
            user_id=user_id,
            role="owner",
            provider=provider,
            account_handle=account,
            display_name=str(info.get("display_name") or account),
            avatar_url=str(info.get("avatar_url") or ""),
        )
        await state.users.get_state(
            user_id,
            role="owner",
            provider=provider,
            account_handle=account,
            display_name=principal.display_name,
            avatar_url=principal.avatar_url,
        )
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return {"ok": True, "user_id": user_id, "display_name": principal.display_name}

    @router.post("/api/v1/auth/provider-login/start")
    async def provider_login_start(req: ProviderLoginStartRequest, response: Response) -> dict[str, Any]:
        norm_prov = _normalize_provider(req.provider)
        login_url = (
            "https://accounts.spotify.com/en/login?continue=https%3A%2F%2Fopen.spotify.com%2F"
            if norm_prov == "spotify"
            else "https://accounts.google.com/ServiceLogin?service=youtube&continue=https%3A%2F%2Fmusic.youtube.com%2F"
        )

        async def _nav() -> None:
            try:
                if await state.cdp.ensure_connected():
                    try:
                        await state.cdp.send("Page.bringToFront", {}, timeout_s=3.0)
                    except Exception as exc:  # noqa: BLE001
                        _LOGGER.debug("Page.bringToFront failed: %s", exc)
                    await state.cdp.send("Page.navigate", {"url": login_url}, timeout_s=8.0)
            except Exception as exc:  # noqa: BLE001
                _LOGGER.warning("Provider login background navigation failed for %s: %s", norm_prov, exc)

        asyncio.create_task(_nav())
        ticket = state.auth.sign_payload({"purpose": "provider_login", "provider": norm_prov}, ttl_seconds=600)
        response.set_cookie("revera_login_ticket", ticket, httponly=True, samesite="lax", path="/", max_age=600)
        return {
            "ok": True,
            "provider": norm_prov,
            "cdp_connected": state.cdp.connected,
            "stream_ws": "api/v1/auth/provider-login/stream",
            "novnc_enabled": state.novnc_enabled,
            "novnc_url": "novnc/vnc.html?autoconnect=1&resize=scale&path=websockify",
        }

    @router.post("/api/v1/auth/provider-login/cookies")
    async def provider_login_cookies(
        req: ProviderCookieLoginRequest, request: Request, response: Response
    ) -> dict[str, Any]:
        """Instant cookie import (e.g., sp_dc for Spotify) without VNC."""
        norm_prov = _normalize_provider(req.provider)
        val = req.cookie_value.strip()
        if not val:
            raise HTTPException(status_code=400, detail="Cookie value cannot be empty")
        if not await state.cdp.ensure_connected():
            raise HTTPException(status_code=503, detail="Chromium CDP is not connected")
        await import_provider_cookie(state.cdp, norm_prov, val)
        await asyncio.sleep(1.5)
        result = await provider_login_poll(request=request, response=response, provider=norm_prov)
        if result.get("authenticated") and hasattr(state, "users") and hasattr(state.users, "link_provider_account"):
            sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
            existing = state.auth.resolve_request(request, supervisor_token=sup_tok)
            target_uid = (
                existing.user_id if (existing and existing.role != "guest") else str(result.get("user_id") or "")
            )
            if target_uid:
                await state.users.link_provider_account(
                    target_uid,
                    norm_prov,
                    result,
                    cookie_value=val,
                    role="owner",
                )
        return result

    @router.websocket("/api/v1/auth/provider-login/stream")
    async def provider_login_stream(websocket: WebSocket) -> None:
        """Lightweight CDP Screencast + screenshot fallback WebSocket for interactive login."""
        await handle_provider_login_stream(state, websocket)

    @router.get("/api/v1/auth/provider-login/poll")
    async def provider_login_poll(request: Request, response: Response, provider: str = "spotify") -> dict[str, Any]:
        norm_prov = _normalize_provider(provider)
        info = await _detect_cdp_profile(state, norm_prov)
        if not info:
            return {"authenticated": False, "pending": True, "provider": norm_prov}
        account = str(info.get("profile_url") or info.get("id") or "")
        if not is_account_allowed(norm_prov, account, state.allowed_spotify_accounts, state.allowed_youtube_accounts):
            raise HTTPException(
                status_code=403,
                detail=f"Signed-in {norm_prov} account ({account}) is not in the configured allowlist",
            )
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        existing = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if existing and existing.is_authenticated and existing.role != "guest":
            # Keep the user's HA SSO / Ingress session intact when linking a server media account.
            if hasattr(state, "users") and hasattr(state.users, "link_provider_account"):
                await state.users.link_provider_account(existing.user_id, norm_prov, info, role=existing.role)
            response.delete_cookie("revera_login_ticket", path="/")
            return {
                "authenticated": True,
                "linked": True,
                "user_id": existing.user_id,
                "provider": norm_prov,
                "account_handle": account,
                "display_name": str(info.get("display_name") or account),
                "avatar_url": str(info.get("avatar_url") or ""),
            }
        user_id = f"{norm_prov}:{str(info.get('id') or account).lower()}"
        principal = AuthPrincipal(
            user_id=user_id,
            role="owner",
            provider=norm_prov,
            account_handle=account,
            display_name=str(info.get("display_name") or account),
            avatar_url=str(info.get("avatar_url") or ""),
        )
        await state.users.get_state(
            user_id,
            role="owner",
            provider=norm_prov,
            account_handle=account,
            display_name=principal.display_name,
            avatar_url=principal.avatar_url,
        )
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        response.delete_cookie("revera_login_ticket", path="/")
        return {
            "authenticated": True,
            "linked": False,
            "user_id": user_id,
            "provider": norm_prov,
            "display_name": principal.display_name,
            "avatar_url": principal.avatar_url,
        }

    return router
