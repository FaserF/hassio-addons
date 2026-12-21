"""Authentication, real CDP browser login, OIDC SSO, and account allowlist routes."""

from __future__ import annotations

import asyncio
import json
import os
import uuid
from typing import TYPE_CHECKING, Any

import aiohttp
from fastapi import APIRouter, HTTPException, Request, Response, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel

from .auth import SESSION_COOKIE_NAME, AuthPrincipal, is_account_allowed
from .oidc import build_authorize_url, exchange_callback_code_with_redirect, oidc_config_summary
from .tv_pairing import NativeAuthHandoffStore, TvPairingStore

if TYPE_CHECKING:
    from .main import MediaHubState


class LoginRequest(BaseModel):
    provider: str = "spotify"
    account: str
    display_name: str = ""
    avatar_url: str = ""


class ProviderLoginStartRequest(BaseModel):
    provider: str = "spotify"


class ProviderCookieLoginRequest(BaseModel):
    provider: str = "spotify"
    cookie_value: str


class TvPairApproveRequest(BaseModel):
    token: str = ""
    user_code: str = ""


def _sanitize_redirect_after(raw: str) -> str:
    val = (raw or "/").strip()
    if not val.startswith("/") or val.startswith("//"):
        return "/"
    return val


def _request_base_url(state: MediaHubState, request: Request) -> str:
    proto = request.headers.get("X-Forwarded-Proto") or request.url.scheme or "https"
    host = request.headers.get("X-Forwarded-Host") or request.headers.get("Host") or request.url.netloc
    return (state.public_url or f"{proto}://{host}").rstrip("/")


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
    tv_pairing = TvPairingStore()
    native_handoff = NativeAuthHandoffStore()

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
    async def oidc_login(request: Request, redirect_after: str = "/") -> dict[str, Any]:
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
        return {"url": url}

    @router.get("/api/v1/auth/oidc/callback")
    async def oidc_callback(code: str = "", state_param: str = "", request: Request = None) -> RedirectResponse:
        state_tok = state_param or (request.query_params.get("state", "") if request else "")
        try:
            claims, redirect_after = await exchange_callback_code_with_redirect(state.options, code, state_tok)
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return RedirectResponse(url="/?oidc_error=oidc_network_error", status_code=302)
        if not claims:
            return RedirectResponse(url="/?oidc_error=invalid_oidc_response", status_code=302)
        sub = str(claims.get("sub") or claims.get("preferred_username") or "oidc_user")
        name = str(claims.get("name") or claims.get("preferred_username") or claims.get("email") or sub)
        user_id = f"oidc:{sub}"
        principal = AuthPrincipal(user_id=user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        await state.users.get_state(user_id, role="owner", provider="oidc", account_handle=sub, display_name=name)
        cookie = state.auth.issue_session_cookie(principal)
        resp = RedirectResponse(url=_sanitize_redirect_after(redirect_after), status_code=302)
        resp.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return resp

    @router.get("/api/v1/auth/native-handoff")
    async def native_auth_handoff(request: Request, next: str = "/") -> Any:
        """Issue a single-use code to hand off an external-browser SSO session back to the APK."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            return RedirectResponse(url="/", status_code=302)
        code = native_handoff.create(principal, _sanitize_redirect_after(next))
        deep_link = f"revera://auth-callback?code={code}"
        html = (
            "<!doctype html><html lang='en'><head><meta charset='utf-8'>"
            "<meta name='viewport' content='width=device-width,initial-scale=1'>"
            "<title>Returning to Revera</title>"
            "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07070b;"
            "color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;text-align:center;padding:24px}"
            ".card{max-width:360px;padding:28px;border-radius:24px;background:rgba(255,255,255,.07);"
            "border:1px solid rgba(255,255,255,.14)}"
            "a{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;"
            "background:#1ed760;color:#000;font-weight:700;text-decoration:none}</style></head>"
            "<body><div class='card'><h2>Sign-in complete</h2>"
            "<p style='opacity:.7;font-size:14px'>Reopening Revera Media Hub…</p>"
            f"<a href='{deep_link}'>Open Revera App</a></div>"
            f"<script>window.location.replace({json.dumps(deep_link)});</script></body></html>"
        )
        return HTMLResponse(content=html)

    @router.get("/api/v1/auth/native-claim")
    async def native_auth_claim(code: str = "") -> RedirectResponse:
        """Consume a single-use handoff code inside the APK WebView and set the session cookie."""
        claimed = native_handoff.consume(code)
        if not claimed:
            return RedirectResponse(url="/?oidc_error=handoff_expired", status_code=302)
        principal, next_path = claimed
        cookie = state.auth.issue_session_cookie(principal)
        resp = RedirectResponse(url=_sanitize_redirect_after(next_path), status_code=302)
        resp.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400)
        return resp

    @router.get("/api/v1/auth/providers")
    async def auth_providers(request: Request) -> dict[str, Any]:
        """Return live CDP connection status for Spotify and YouTube Music on the server."""
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            raise HTTPException(status_code=401, detail="Authentication required")
        sp_info, yt_info = await asyncio.gather(
            _detect_cdp_profile(state, "spotify"),
            _detect_cdp_profile(state, "youtube_music"),
        )
        return {
            "spotify": {
                "connected": bool(sp_info),
                "id": str(sp_info.get("id") or "") if sp_info else "",
                "display_name": str(sp_info.get("display_name") or "") if sp_info else "",
                "avatar_url": str(sp_info.get("avatar_url") or "") if sp_info else "",
            },
            "youtube_music": {
                "connected": bool(yt_info),
                "id": str(yt_info.get("id") or "") if yt_info else "",
                "display_name": str(yt_info.get("display_name") or "") if yt_info else "",
                "avatar_url": str(yt_info.get("avatar_url") or "") if yt_info else "",
            },
        }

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
        if response is not None:
            response.set_cookie(
                SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", path="/", max_age=30 * 86400
            )
        return {
            "status": "approved",
            "user_id": principal.user_id,
            "display_name": principal.display_name,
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
        if not state.public_guest_mode_enabled:
            raise HTTPException(status_code=403, detail="Public guest mode is disabled")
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
            if await state.cdp.ensure_connected():
                await state.cdp.send("Page.navigate", {"url": login_url}, timeout_s=5.0)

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
        if norm_prov == "spotify":
            clean_val = val.split("sp_dc=", 1)[1].split(";", 1)[0].strip() if "sp_dc=" in val else val
            await state.cdp.send(
                "Network.setCookie",
                {
                    "name": "sp_dc",
                    "value": clean_val,
                    "domain": ".spotify.com",
                    "path": "/",
                    "secure": True,
                    "httpOnly": True,
                },
            )
            await state.cdp.send("Page.navigate", {"url": "https://open.spotify.com"}, timeout_s=5.0)
        else:
            clean_val = val.split("SAPISID=", 1)[1].split(";", 1)[0].strip() if "SAPISID=" in val else val
            await state.cdp.send(
                "Network.setCookie",
                {
                    "name": "SAPISID",
                    "value": clean_val,
                    "domain": ".youtube.com",
                    "path": "/",
                    "secure": True,
                },
            )
            await state.cdp.send("Page.navigate", {"url": "https://music.youtube.com"}, timeout_s=5.0)
        await asyncio.sleep(1.5)
        return await provider_login_poll(request=request, response=response, provider=norm_prov)

    @router.websocket("/api/v1/auth/provider-login/stream")
    async def provider_login_stream(websocket: WebSocket) -> None:
        """Lightweight CDP Screencast + Input WebSocket replacing clunky full-desktop noVNC."""
        ticket = websocket.cookies.get("revera_login_ticket", "")
        ticket_data = state.auth.verify_token(ticket)
        allowed = bool(ticket_data and ticket_data.get("purpose") == "provider_login")
        if not allowed:
            sess = websocket.cookies.get("revera_session", "")
            allowed = bool(state.auth.verify_token(sess))
        if not allowed and websocket.headers.get("X-Ingress-Path"):
            allowed = True
        if not allowed:
            await websocket.close(code=1008)
            return

        if not await state.cdp.ensure_connected():
            await websocket.close(code=1013)
            return

        await websocket.accept()
        await state.cdp.send(
            "Emulation.setDeviceMetricsOverride",
            {"width": 980, "height": 720, "deviceScaleFactor": 1, "mobile": False},
        )

        async def _on_frame(params: dict[str, Any]) -> None:
            data = params.get("data")
            sid = params.get("sessionId")
            meta = params.get("metadata") or {}
            if data:
                try:
                    await websocket.send_json(
                        {
                            "type": "frame",
                            "data": data,
                            "width": meta.get("deviceWidth", 980),
                            "height": meta.get("deviceHeight", 720),
                        }
                    )
                except Exception:  # noqa: BLE001
                    return
            if sid is not None:
                try:
                    await state.cdp.send("Page.screencastFrameAck", {"sessionId": sid}, timeout_s=2.0)
                except Exception:  # noqa: BLE001
                    pass

        state.cdp.add_event_listener("Page.screencastFrame", _on_frame)
        try:
            await state.cdp.send(
                "Page.startScreencast",
                {"format": "jpeg", "quality": 78, "maxWidth": 980, "maxHeight": 720, "everyNthFrame": 1},
            )
            while True:
                raw = await websocket.receive_text()
                ev = json.loads(raw)
                kind = ev.get("type")
                if kind == "mouse":
                    await state.cdp.send(
                        "Input.dispatchMouseEvent",
                        {
                            "type": str(ev.get("action") or "mouseMoved"),
                            "x": float(ev.get("x") or 0),
                            "y": float(ev.get("y") or 0),
                            "button": str(ev.get("button") or "left"),
                            "clickCount": int(ev.get("clickCount") or 1),
                            "deltaX": float(ev.get("deltaX") or 0),
                            "deltaY": float(ev.get("deltaY") or 0),
                        },
                        timeout_s=2.0,
                    )
                elif kind == "text":
                    await state.cdp.send("Input.insertText", {"text": str(ev.get("text") or "")}, timeout_s=2.0)
                elif kind == "key":
                    await state.cdp.send(
                        "Input.dispatchKeyEvent",
                        {
                            "type": str(ev.get("action") or "keyDown"),
                            "key": str(ev.get("key") or ""),
                            "code": str(ev.get("code") or ""),
                            "windowsVirtualKeyCode": int(ev.get("keyCode") or 0),
                        },
                        timeout_s=2.0,
                    )
        except WebSocketDisconnect:
            pass
        except Exception:  # noqa: BLE001
            pass
        finally:
            state.cdp.remove_event_listener("Page.screencastFrame", _on_frame)
            try:
                await state.cdp.send("Page.stopScreencast", {}, timeout_s=2.0)
            except Exception:  # noqa: BLE001
                pass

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
