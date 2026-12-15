"""Optional OIDC SSO + local break-glass routes for Media Hub."""

from __future__ import annotations

import asyncio
import base64
import hashlib
import hmac
import json
import os
import secrets
import time
import urllib.parse
import urllib.request
from typing import Any

from app.auth import SESSION_COOKIE_NAME, AuthPrincipal
from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import JSONResponse, RedirectResponse

_OIDC_STATES: dict[str, tuple[float, str, str]] = {}


def _mh_cfg(key: str, default: Any = "") -> Any:
    val = os.getenv(key.upper(), "")
    if val != "":
        if isinstance(default, bool):
            return val.strip().lower() in ("1", "true", "yes", "on")
        return val.strip()
    opts_path = "/data/options.json"
    if os.path.exists(opts_path):
        try:
            opts = json.loads(open(opts_path, encoding="utf-8").read())
            if key.lower() in opts and opts[key.lower()] not in (None, ""):
                return opts[key.lower()]
        except Exception:
            pass
    return default


def _b64u(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _verify_rs256(token: str, jwks: dict[str, Any], issuer: str, audience: str) -> dict[str, Any] | None:
    parts = token.split(".")
    if len(parts) != 3:
        return None
    try:
        hdr = json.loads(_b64u(parts[0]).decode("utf-8"))
        claims = json.loads(_b64u(parts[1]).decode("utf-8"))
        sig = _b64u(parts[2])
    except Exception:
        return None
    if hdr.get("alg") != "RS256":
        return None
    kid = hdr.get("kid")
    key = next((k for k in jwks.get("keys", []) if k.get("kty") == "RSA" and (not kid or k.get("kid") == kid)), None)
    if not key:
        return None
    n = int.from_bytes(_b64u(key["n"]), "big")
    e = int.from_bytes(_b64u(key["e"]), "big")
    k_len = (n.bit_length() + 7) // 8
    em = pow(int.from_bytes(sig, "big"), e, n).to_bytes(k_len, "big")
    di = (
        bytes.fromhex("3031300d060960864801650304020105000420")
        + hashlib.sha256(f"{parts[0]}.{parts[1]}".encode("ascii")).digest()
    )
    ps_len = k_len - len(di) - 3
    if ps_len < 8 or em != b"\x00\x01" + (b"\xff" * ps_len) + b"\x00" + di:
        return None
    if int(claims.get("exp") or 0) + 30 < int(time.time()):
        return None
    if str(claims.get("iss") or "").rstrip("/") != issuer.rstrip("/"):
        return None
    aud = claims.get("aud")
    if not (aud == audience or (isinstance(aud, list) and audience in aud)):
        return None
    return claims


def register_oidc_routes(router: APIRouter, state: Any) -> None:
    """Attach optional OIDC SSO + local break-glass routes to Media Hub router."""

    @router.get("/api/auth/oidc/config")
    async def mh_oidc_config() -> dict[str, Any]:
        enabled = bool(
            _mh_cfg("oidc_enabled", False) and _mh_cfg("oidc_issuer_url", "") and _mh_cfg("oidc_client_id", "")
        )
        return {
            "enabled": enabled,
            "force_sso": bool(enabled and _mh_cfg("oidc_force_sso", False)),
            "seamless_sso": bool(enabled and _mh_cfg("oidc_seamless_sso", True)),
            "issuer_url": str(_mh_cfg("oidc_issuer_url", "")).rstrip("/") if enabled else "",
            "provider_name": str(_mh_cfg("oidc_provider_name", "SSO via OIDC")),
        }

    @router.get("/api/auth/oidc/login")
    async def mh_oidc_login(request: Request) -> dict[str, str]:
        issuer = str(_mh_cfg("oidc_issuer_url", "")).rstrip("/")
        client_id = str(_mh_cfg("oidc_client_id", ""))
        if not (_mh_cfg("oidc_enabled", False) and issuer and client_id):
            raise HTTPException(status_code=404, detail="OIDC disabled")

        def _fetch_disco() -> dict[str, Any]:
            with urllib.request.urlopen(f"{issuer}/.well-known/openid-configuration", timeout=10) as r:
                return json.loads(r.read().decode())

        disco = await asyncio.to_thread(_fetch_disco)
        redir = str(_mh_cfg("oidc_redirect_uri", "")) or f"{str(request.base_url).rstrip('/')}/api/auth/oidc/callback"
        st = secrets.token_urlsafe(24)
        ver = secrets.token_urlsafe(32)
        chal = base64.urlsafe_b64encode(hashlib.sha256(ver.encode()).digest()).rstrip(b"=").decode()
        _OIDC_STATES[st] = (time.monotonic() + 600, ver, redir)
        qs = urllib.parse.urlencode(
            {
                "response_type": "code",
                "client_id": client_id,
                "redirect_uri": redir,
                "scope": "openid profile email groups",
                "state": st,
                "code_challenge": chal,
                "code_challenge_method": "S256",
            }
        )
        return {"url": f"{disco['authorization_endpoint']}?{qs}"}

    @router.get("/api/auth/oidc/callback")
    async def mh_oidc_callback(code: str = "", state: str = "") -> Response:
        st = _OIDC_STATES.pop(state, None)
        if not st or time.monotonic() > st[0] or not code:
            return RedirectResponse("/?oidc_error=Invalid+OIDC+state")
        _, ver, redir = st
        issuer = str(_mh_cfg("oidc_issuer_url", "")).rstrip("/")
        client_id = str(_mh_cfg("oidc_client_id", ""))
        client_secret = str(_mh_cfg("oidc_client_secret", ""))

        def _exchange() -> tuple[dict[str, Any], dict[str, Any]]:
            with urllib.request.urlopen(f"{issuer}/.well-known/openid-configuration", timeout=10) as r:
                disco = json.loads(r.read().decode())
            form = {
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": redir,
                "client_id": client_id,
                "code_verifier": ver,
            }
            if client_secret:
                form["client_secret"] = client_secret
            req = urllib.request.Request(
                disco["token_endpoint"], data=urllib.parse.urlencode(form).encode(), method="POST"
            )
            with urllib.request.urlopen(req, timeout=15) as r:
                tok = json.loads(r.read().decode())
            with urllib.request.urlopen(disco["jwks_uri"], timeout=10) as r:
                jwks = json.loads(r.read().decode())
            return tok, jwks

        tok, jwks = await asyncio.to_thread(_exchange)
        claims = _verify_rs256(tok.get("id_token", ""), jwks, issuer, client_id)
        if not claims:
            return RedirectResponse("/?oidc_error=Invalid+ID+token")
        principal = AuthPrincipal(
            user_id=str(claims.get("sub") or "oidc"),
            role="owner",
            provider="oidc",
            account_handle=str(claims.get("email") or claims.get("preferred_username") or ""),
            display_name=str(claims.get("name") or "OIDC User"),
        )
        cookie_val = state.auth.issue_session_cookie(principal)
        resp = RedirectResponse("/")
        resp.set_cookie(SESSION_COOKIE_NAME, cookie_val, httponly=True, samesite="lax", path="/", max_age=86400 * 7)
        return resp

    @router.post("/api/auth/local")
    async def mh_local_login(payload: dict[str, str]) -> Response:
        expected = str(_mh_cfg("local_admin_password", "") or "")
        if not expected or not hmac.compare_digest(str(payload.get("password") or ""), expected):
            raise HTTPException(status_code=401, detail="Invalid local password")
        principal = AuthPrincipal(user_id="owner", role="owner", display_name="Local Admin")
        cookie_val = state.auth.issue_session_cookie(principal)
        resp = JSONResponse({"ok": True, "role": "owner"})
        resp.set_cookie(SESSION_COOKIE_NAME, cookie_val, httponly=True, samesite="lax", path="/", max_age=86400 * 7)
        return resp
