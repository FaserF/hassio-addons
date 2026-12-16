"""OIDC PKCE + RS256 JWKS authentication helper for Revera Media Hub."""

from __future__ import annotations

import base64
import hashlib
import json
import secrets
import time
from typing import Any
from urllib.parse import urlencode

import httpx

_DISCO_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_JWKS_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_STATES: dict[str, tuple[float, str, str]] = {}


def oidc_config_summary(options: dict[str, Any]) -> dict[str, Any]:
    issuer = str(options.get("oidc_issuer_url") or "").strip().rstrip("/")
    client_id = str(options.get("oidc_client_id") or "").strip()
    enabled = bool(options.get("oidc_enabled") and issuer and client_id)
    return {
        "enabled": enabled,
        "force_sso": bool(enabled and options.get("oidc_force_sso", False)),
        "seamless_sso": bool(enabled and options.get("oidc_seamless_sso", True)),
        "provider_name": str(options.get("oidc_provider_name") or "SSO via OIDC"),
        "issuer_url": issuer if enabled else "",
    }


async def _get_discovery(issuer: str) -> dict[str, Any]:
    now = time.monotonic()
    cached = _DISCO_CACHE.get(issuer)
    if cached and now < cached[0]:
        return cached[1]
    async with httpx.AsyncClient(timeout=8.0) as client:
        resp = await client.get(f"{issuer.rstrip('/')}/.well-known/openid-configuration")
        resp.raise_for_status()
        data = resp.json()
    _DISCO_CACHE[issuer] = (now + 300.0, data)
    return data


async def _get_jwks(jwks_uri: str) -> dict[str, Any]:
    now = time.monotonic()
    cached = _JWKS_CACHE.get(jwks_uri)
    if cached and now < cached[0]:
        return cached[1]
    async with httpx.AsyncClient(timeout=8.0) as client:
        resp = await client.get(jwks_uri)
        resp.raise_for_status()
        data = resp.json()
    _JWKS_CACHE[jwks_uri] = (now + 300.0, data)
    return data


def _b64u_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def verify_rs256_id_token(token: str, jwks: dict[str, Any], *, issuer: str, audience: str) -> dict[str, Any] | None:
    parts = token.split(".")
    if len(parts) != 3:
        return None
    try:
        hdr = json.loads(_b64u_decode(parts[0]).decode("utf-8"))
        claims = json.loads(_b64u_decode(parts[1]).decode("utf-8"))
        sig = _b64u_decode(parts[2])
    except (ValueError, UnicodeDecodeError):
        return None
    if hdr.get("alg") != "RS256":
        return None
    kid = hdr.get("kid")
    key = next((k for k in jwks.get("keys", []) if k.get("kty") == "RSA" and (not kid or k.get("kid") == kid)), None)
    if not key:
        return None
    n = int.from_bytes(_b64u_decode(key["n"]), "big")
    e = int.from_bytes(_b64u_decode(key["e"]), "big")
    k_len = (n.bit_length() + 7) // 8
    em = pow(int.from_bytes(sig, "big"), e, n).to_bytes(k_len, "big")
    digest_info = (
        bytes.fromhex("3031300d060960864801650304020105000420")
        + hashlib.sha256(f"{parts[0]}.{parts[1]}".encode("ascii")).digest()
    )
    ps_len = k_len - len(digest_info) - 3
    if ps_len < 8 or em != b"\x00\x01" + (b"\xff" * ps_len) + b"\x00" + digest_info:
        return None
    if int(claims.get("exp") or 0) + 30 < int(time.time()):
        return None
    if str(claims.get("iss") or "").rstrip("/") != issuer.rstrip("/"):
        return None
    aud = claims.get("aud")
    if not (aud == audience or (isinstance(aud, list) and audience in aud)):
        return None
    return claims


async def build_authorize_url(options: dict[str, Any], default_redirect: str) -> str:
    issuer = str(options.get("oidc_issuer_url") or "").strip().rstrip("/")
    client_id = str(options.get("oidc_client_id") or "").strip()
    disco = await _get_discovery(issuer)
    redir = str(options.get("oidc_redirect_uri") or "").strip() or default_redirect
    state_tok = secrets.token_urlsafe(24)
    verifier = secrets.token_urlsafe(32)
    challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
    _STATES[state_tok] = (time.monotonic() + 600, verifier, redir)
    qs = urlencode(
        {
            "response_type": "code",
            "client_id": client_id,
            "redirect_uri": redir,
            "scope": "openid profile email groups",
            "state": state_tok,
            "code_challenge": challenge,
            "code_challenge_method": "S256",
        }
    )
    return f"{disco['authorization_endpoint']}?{qs}"


async def exchange_callback_code(options: dict[str, Any], code: str, state_tok: str) -> dict[str, Any] | None:
    st = _STATES.pop(state_tok, None)
    if not st or time.monotonic() > st[0] or not code:
        return None
    _, verifier, redir = st
    issuer = str(options.get("oidc_issuer_url") or "").strip().rstrip("/")
    client_id = str(options.get("oidc_client_id") or "").strip()
    client_secret = str(options.get("oidc_client_secret") or "").strip()
    disco = await _get_discovery(issuer)
    form = {
        "grant_type": "authorization_code",
        "code": code,
        "redirect_uri": redir,
        "client_id": client_id,
        "code_verifier": verifier,
    }
    if client_secret:
        form["client_secret"] = client_secret
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(disco["token_endpoint"], data=form)
        if resp.status_code != 200:
            return None
        tok_data = resp.json()
    id_tok = tok_data.get("id_token", "")
    if not id_tok:
        return None
    jwks = await _get_jwks(disco["jwks_uri"])
    return verify_rs256_id_token(id_tok, jwks, issuer=issuer, audience=client_id)
