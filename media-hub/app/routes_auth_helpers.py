"""Shared schemas, CDP profile detection, cookie import, and HTML helpers for auth routes."""

from __future__ import annotations

import html
import json
import logging
from typing import TYPE_CHECKING, Any
from urllib.parse import parse_qs, quote, urlparse

from fastapi import Request
from pydantic import BaseModel

if TYPE_CHECKING:
    from .main import MediaHubState

_LOGGER = logging.getLogger("media_hub.routes_auth")

NO_CACHE_HEADERS: dict[str, str] = {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Pragma": "no-cache",
    "Expires": "0",
}


def extract_native_handoff_next(redirect_after: str) -> str | None:
    """Return the inner `next` path if `redirect_after` targets native-handoff."""
    safe = sanitize_redirect_after(redirect_after)
    parsed = urlparse(safe)
    if parsed.path != "/api/v1/auth/native-handoff":
        return None
    next_vals = parse_qs(parsed.query).get("next")
    return sanitize_redirect_after(next_vals[0] if next_vals else "/")


def build_native_intent_link(code: str) -> str:
    """Build an Android Chrome `intent://` URI with custom-scheme fallback."""
    encoded = quote(code, safe="")
    return f"intent://auth-callback?code={encoded}#Intent;scheme=revera;package=de.fabiseitz.mediahub;end"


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


def sanitize_redirect_after(raw: str) -> str:
    val = (raw or "/").strip()
    if not val.startswith("/") or val.startswith("//"):
        return "/"
    return val


def request_base_url(state: MediaHubState, request: Request) -> str:
    """Resolve external base URL safely across LAN, reverse proxy, and Tailnet Serve/Funnel."""
    pub = str(getattr(state, "public_url", "") or "").strip().rstrip("/")
    if pub:
        parsed_pub = urlparse(pub)
        if parsed_pub.scheme in ("http", "https") and parsed_pub.netloc:
            return pub
    raw_proto = (
        (request.headers.get("X-Forwarded-Proto") or request.url.scheme or "https").split(",")[0].strip().lower()
    )
    proto = raw_proto if raw_proto in ("http", "https") else "https"
    raw_host = (
        (request.headers.get("X-Forwarded-Host") or request.headers.get("Host") or request.url.netloc or "")
        .split(",")[0]
        .strip()
    )
    host = raw_host.replace("\r", "").replace("\n", "").strip("/")
    if not host:
        port = int(getattr(state, "port", 8198) or 8198)
        host = f"127.0.0.1:{port}"
    return f"{proto}://{host}".rstrip("/")


def normalize_provider(raw: str) -> str:
    val = raw.lower().strip()
    return "youtube_music" if val in ("youtube", "youtube_music", "ytm") else "spotify"


STREAMING_ACTIONS: frozenset[str] = frozenset(
    {"audio-source", "audio.source", "download-source", "download.source", "search"}
)
PUBLIC_STREAMING_KEYWORDS: tuple[str, ...] = (
    "youtube",
    "ytm",
    "soundcloud",
    "scadify",
    "lossless",
    "solidsource",
    "melzo",
)


def has_public_streaming_plugin(extensions: dict[str, Any]) -> bool:
    """Return True if an enabled non-account streaming plugin (e.g. YouTube/SoundCloud) is loaded."""
    for ext in extensions.values():
        if not ext.enabled or ext.is_private or ext.load_error is not None:
            continue
        eid = ext.manifest.id.lower()
        actions = {a.lower() for a in ext.manifest.actions.keys()}
        if (actions & STREAMING_ACTIONS) and any(tok in eid for tok in PUBLIC_STREAMING_KEYWORDS):
            return True
    return False


def render_native_handoff_html(deep_link: str, intent_link: str = "") -> str:
    safe_deep = html.escape(deep_link, quote=True)
    safe_primary = html.escape(intent_link or deep_link, quote=True)
    js_deep = json.dumps(deep_link)
    js_intent = json.dumps(intent_link or deep_link)
    return (
        "<!doctype html><html lang='en'><head><meta charset='utf-8'>"
        "<meta name='viewport' content='width=device-width,initial-scale=1'>"
        f"<meta http-equiv='refresh' content='1;url={safe_deep}'>"
        "<title>Returning to Revera</title>"
        "<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#07070b;"
        "color:#fff;font-family:-apple-system,BlinkMacSystemFont,sans-serif;text-align:center;padding:24px}"
        ".card{max-width:360px;padding:28px;border-radius:24px;background:rgba(255,255,255,.07);"
        "border:1px solid rgba(255,255,255,.14)}"
        "a{display:inline-block;margin-top:16px;padding:12px 24px;border-radius:999px;"
        "background:#1ed760;color:#000;font-weight:700;text-decoration:none}</style></head>"
        "<body><div class='card'><h2>Sign-in complete</h2>"
        "<p style='opacity:.7;font-size:14px'>Reopening Revera Media Hub…</p>"
        f"<a id='open-app' href='{safe_primary}'>Open Revera App</a></div>"
        "<script>(function(){"
        f"var deep={js_deep},intent={js_intent};"
        "var isAndroid=/Android/i.test(navigator.userAgent||'');"
        "var target=isAndroid?intent:deep;"
        "var link=document.getElementById('open-app');"
        "if(link)link.setAttribute('href',target);"
        "var launched=false;"
        "function launch(){if(launched)return;launched=true;window.location.href=target;}"
        "if(document.readyState==='complete'){setTimeout(launch,60);}"
        "else{window.addEventListener('DOMContentLoaded',function(){setTimeout(launch,60);},{once:true});}"
        "})();</script></body></html>"
    )


async def import_provider_cookie(cdp: Any, norm_prov: str, val: str) -> None:
    """Inject a Spotify or YouTube Music cookie into the CDP browser and navigate home."""
    if norm_prov == "spotify":
        clean_val = val.split("sp_dc=", 1)[1].split(";", 1)[0].strip() if "sp_dc=" in val else val
        await cdp.send(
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
        await cdp.send("Page.navigate", {"url": "https://open.spotify.com"}, timeout_s=5.0)
        return

    clean_val = val.split("SAPISID=", 1)[1].split(";", 1)[0].strip() if "SAPISID=" in val else val
    await cdp.send(
        "Network.setCookie",
        {
            "name": "SAPISID",
            "value": clean_val,
            "domain": ".youtube.com",
            "path": "/",
            "secure": True,
        },
    )
    await cdp.send("Page.navigate", {"url": "https://music.youtube.com"}, timeout_s=5.0)


async def detect_cdp_profile(state: MediaHubState, norm_prov: str) -> dict[str, Any] | None:
    """Inspect active Chromium CDP session cookies/DOM or extension profile hook."""
    if not await state.cdp.ensure_connected():
        return None
    target_url = "https://open.spotify.com" if norm_prov == "spotify" else "https://music.youtube.com"
    try:
        cookies_res = await state.cdp.send("Network.getCookies", {"urls": [target_url]}, timeout_s=3.0)
    except Exception as exc:  # noqa: BLE001
        _LOGGER.debug("CDP getCookies failed for %s: %s", norm_prov, exc)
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
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("Spotify CDP profile eval failed: %s", exc)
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
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("YouTube Music CDP profile eval failed: %s", exc)
            return None

    prof = state.extensions.call_ordered("user-profile", {"provider": norm_prov})
    if prof and isinstance(prof.get("result"), dict):
        res_info = prof["result"]
        if res_info.get("id") or res_info.get("profile_url"):
            return res_info
    return None
