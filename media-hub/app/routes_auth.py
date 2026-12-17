"""Authentication, real CDP browser login, OIDC SSO, and account allowlist routes."""

from __future__ import annotations

import asyncio
import os
import uuid
from typing import TYPE_CHECKING, Any

from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import RedirectResponse
from pydantic import BaseModel

from .auth import SESSION_COOKIE_NAME, AuthPrincipal, is_account_allowed
from .oidc import build_authorize_url, exchange_callback_code, oidc_config_summary

if TYPE_CHECKING:
    from .main import MediaHubState


class LoginRequest(BaseModel):
    provider: str = "spotify"
    account: str
    display_name: str = ""
    avatar_url: str = ""


class ProviderLoginStartRequest(BaseModel):
    provider: str = "spotify"


def _normalize_provider(raw: str) -> str:
    val = raw.lower().strip()
    return "youtube_music" if val in ("youtube", "youtube_music", "ytm") else "spotify"


async def _detect_cdp_profile(state: MediaHubState, norm_prov: str) -> dict[str, Any] | None:
    if not await state.cdp.ensure_connected():
        return None
    target_url = "https://open.spotify.com" if norm_prov == "spotify" else "https://music.youtube.com"
    try:
        cookies_res = await state.cdp.send("Network.getCookies", {"urls": [target_url]}, timeout_s=3.0)
    except Exception:  # noqa: BLE001
        return None
    cookies = {c.get("name"): c.get("value") for c in cookies_res.get("cookies") or [] if isinstance(c, dict)}

    if norm_prov == "spotify" and cookies.get("sp_dc"):
        try:
            eval_res = await state.cdp.send(
                "Runtime.evaluate",
                {
                    "expression": (
                        "(async () => {"
                        "  try {"
                        "    const tokR = await fetch('/get_access_token?reason=transport&productType=web_player');"
                        "    const tok = await tokR.json();"
                        "    if (!tok || !tok.accessToken) return null;"
                        "    const meR = await fetch('https://api.spotify.com/v1/me', {headers: {Authorization: 'Bearer ' + tok.accessToken}});"
                        "    if (!meR.ok) return null;"
                        "    const me = await meR.json();"
                        "    return {provider:'spotify', id:me.id, display_name:me.display_name || me.id, avatar_url:(me.images&&me.images[0]&&me.images[0].url)||'', profile_url:'https://open.spotify.com/user/' + me.id};"
                        "  } catch (e) { return null; }"
                        "})()"
                    ),
                    "awaitPromise": True,
                    "returnByValue": True,
                },
                timeout_s=4.0,
            )
            val = (eval_res.get("result") or {}).get("value")
            if isinstance(val, dict) and val.get("id"):
                return val
        except Exception:  # noqa: BLE001
            return None

    if norm_prov == "youtube_music" and (cookies.get("SAPISID") or cookies.get("__Secure-3PAPISID")):
        try:
            eval_res = await state.cdp.send(
                "Runtime.evaluate",
                {
                    "expression": (
                        "(() => {"
                        "  try {"
                        "    const img = document.querySelector('ytmusic-settings-button img, #avatar-btn img');"
                        "    const btn = document.querySelector('ytmusic-settings-button, #avatar-btn');"
                        "    const name = (btn && (btn.getAttribute('aria-label') || btn.title)) || '';"
                        "    const handleMatch = document.body.innerHTML.match(/@[A-Za-z0-9_.-]{3,30}/);"
                        "    const handle = handleMatch ? handleMatch[0] : (name || 'ytm_user');"
                        "    return {provider:'youtube_music', id:handle, display_name:name || handle, avatar_url:(img && img.src) || '', profile_url:'https://music.youtube.com/' + handle};"
                        "  } catch (e) { return null; }"
                        "})()"
                    ),
                    "returnByValue": True,
                },
                timeout_s=3.0,
            )
            val = (eval_res.get("result") or {}).get("value")
            if isinstance(val, dict) and val.get("id"):
                return val
        except Exception:  # noqa: BLE001
            return None

    prof = state.extensions.call_ordered("user-profile", {"provider": norm_prov})
    if prof and isinstance(prof.get("result"), dict):
        res_info = prof["result"]
        if res_info.get("id") or res_info.get("profile_url"):
            return res_info
    return None


def build_auth_router(state: MediaHubState) -> APIRouter:
    router = APIRouter()

    @router.get("/api/v1/auth/me")
    async def auth_me(request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        oidc_info = oidc_config_summary(state.options)
        if not principal:
            return {
                "authenticated": False,
                "public_guest_mode_enabled": state.public_guest_mode_enabled,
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
            "public_guest_mode_enabled": state.public_guest_mode_enabled,
            "oidc": oidc_info,
        }

    @router.get("/api/v1/auth/oidc/config")
    async def oidc_config() -> dict[str, Any]:
        return oidc_config_summary(state.options)

    @router.get("/api/v1/auth/oidc/login")
    async def oidc_login(request: Request) -> dict[str, Any]:
        cfg = oidc_config_summary(state.options)
        if not cfg["enabled"]:
            raise HTTPException(status_code=404, detail="OIDC SSO is not configured")
        proto = request.headers.get("X-Forwarded-Proto") or request.url.scheme or "https"
        host = request.headers.get("X-Forwarded-Host") or request.headers.get("Host") or request.url.netloc
        base = (state.public_url or f"{proto}://{host}").rstrip("/")
        url = await build_authorize_url(state.options, f"{base}/api/v1/auth/oidc/callback")
        return {"url": url}

    @router.get("/api/v1/auth/oidc/callback")
    async def oidc_callback(code: str = "", state_param: str = "", request: Request = None) -> RedirectResponse:
        state_tok = state_param or (request.query_params.get("state", "") if request else "")
        claims = await exchange_callback_code(state.options, code, state_tok)
        if not claims:
            return RedirectResponse(url="/?oidc_error=invalid_oidc_response", status_code=302)
        sub = str(claims.get("sub") or claims.get("preferred_username") or "oidc_user")
        name = str(claims.get("name") or claims.get("preferred_username") or claims.get("email") or sub)
        user_id = f"oidc:{sub}"
        principal = AuthPrincipal(user_id=user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        await state.users.get_state(user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        cookie = state.auth.issue_session_cookie(principal)
        resp = RedirectResponse(url="/", status_code=302)
        resp.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
        return resp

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
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
        return {"ok": True, "user_id": user_id, "role": principal.role, "display_name": principal.display_name}

    @router.post("/api/v1/auth/guest")
    async def auth_guest(response: Response) -> dict[str, Any]:
        if not state.public_guest_mode_enabled:
            raise HTTPException(status_code=403, detail="Public guest mode is disabled")
        guest_id = f"guest:{uuid.uuid4().hex[:10]}"
        principal = AuthPrincipal(user_id=guest_id, role="guest", provider="anonymous", display_name="Guest Listener")
        await state.users.get_state(guest_id, role="guest", provider="anonymous", display_name="Guest Listener")
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=86400)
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
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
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
            if await state.cdp.ensure_connected():
                await state.cdp.send("Page.navigate", {"url": login_url}, timeout_s=5.0)

        asyncio.create_task(_nav())
        ticket = state.auth.sign_payload({"purpose": "provider_login", "provider": norm_prov}, ttl_seconds=600)
        response.set_cookie("revera_login_ticket", ticket, httponly=True, samesite="lax", path="/", max_age=600)
        return {
            "ok": True,
            "provider": norm_prov,
            "cdp_connected": state.cdp.connected,
            "novnc_enabled": state.novnc_enabled,
            "novnc_url": "novnc/vnc.html?autoconnect=1&resize=scale&path=websockify",
        }

    @router.get("/api/v1/auth/provider-login/poll")
    async def provider_login_poll(response: Response, provider: str = "spotify") -> dict[str, Any]:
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
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
        response.delete_cookie("revera_login_ticket")
        return {
            "authenticated": True,
            "user_id": user_id,
            "provider": norm_prov,
            "display_name": principal.display_name,
            "avatar_url": principal.avatar_url,
        }

    return router
