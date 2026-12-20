"""Auth matrix tests: HMAC sessions, allowlists, OIDC PKCE/claims, and Ingress peer trust."""

from __future__ import annotations

import sys
import time
from pathlib import Path

import pytest
from starlette.requests import Request

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.auth import (  # noqa: E402
    SESSION_COOKIE_NAME,
    AuthManager,
    AuthPrincipal,
    extract_account_handle,
    is_account_allowed,
    require_principal,
)
from app.ha_addon_base.addon_auth import AddonAuthConfig, AddonAuthManager  # noqa: E402


def _make_request(
    *,
    headers: dict[str, str] | None = None,
    cookies: dict[str, str] | None = None,
    client_host: str = "203.0.113.10",
) -> Request:
    raw_headers = [(k.lower().encode(), v.encode()) for k, v in (headers or {}).items()]
    if cookies:
        cookie_str = "; ".join(f"{k}={v}" for k, v in cookies.items())
        raw_headers.append((b"cookie", cookie_str.encode()))
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/v1/status",
        "headers": raw_headers,
        "client": (client_host, 12345),
    }
    return Request(scope)


def test_session_sign_verify_and_expiry(tmp_path: Path) -> None:
    mgr = AuthManager(tmp_path)
    tok = mgr.sign_payload({"sub": "u1", "role": "owner", "provider": "local"}, ttl_seconds=60)
    data = mgr.verify_token(tok)
    assert data is not None
    assert data["sub"] == "u1"
    assert mgr.verify_token(tok + "tampered") is None

    expired = mgr.sign_payload({"sub": "u1", "role": "owner"}, ttl_seconds=-5)
    assert mgr.verify_token(expired) is None


def test_ingress_peer_and_supervisor_bearer(tmp_path: Path) -> None:
    mgr = AuthManager(tmp_path)
    req_ingress = _make_request(headers={"X-Ingress-Path": "/api/hassio_ingress/abc"}, client_host="172.30.32.2")
    p_ing = mgr.resolve_request(req_ingress, supervisor_token="sup-123")
    assert p_ing is not None and p_ing.is_admin and p_ing.via_ingress

    # Untrusted public IP spoofing X-Ingress-Path must NOT get admin
    req_spoof = _make_request(headers={"X-Ingress-Path": "/api/hassio_ingress/abc"}, client_host="203.0.113.99")
    assert mgr.resolve_request(req_spoof, supervisor_token="sup-123") is None


def test_require_principal_guest_vs_admin() -> None:
    guest = AuthPrincipal(user_id="g1", role="guest")
    assert require_principal(guest).role == "guest"
    with pytest.raises(Exception) as exc_info:
        require_principal(guest, admin_only=True)
    assert getattr(exc_info.value, "status_code", 0) == 403


def test_session_cookie_owner_and_guest(tmp_path: Path) -> None:
    mgr = AuthManager(tmp_path)
    owner_tok = mgr.sign_payload({"sub": "admin", "role": "owner", "provider": "local"})
    req = _make_request(cookies={SESSION_COOKIE_NAME: owner_tok})
    p = mgr.resolve_request(req)
    assert p is not None and p.is_admin

    guest_tok = mgr.sign_payload({"sub": "anon", "role": "guest", "provider": "guest"})
    req_g = _make_request(cookies={SESSION_COOKIE_NAME: guest_tok})
    pg = mgr.resolve_request(req_g)
    assert pg is not None and pg.role == "guest" and not pg.is_admin


def test_account_handle_and_allowlists() -> None:
    assert extract_account_handle("https://open.spotify.com/user/FabianSeitz?si=1") == "fabianseitz"
    assert extract_account_handle("@FaserF") == "faserf"
    assert is_account_allowed("spotify", "fabian", [], []) is True
    assert is_account_allowed("spotify", "fabian", ["Fabian"], []) is True
    assert is_account_allowed("spotify", "intruder", ["fabian"], []) is False
    assert is_account_allowed("youtube_music", "@faserf", [], ["faserf"]) is True
    assert is_account_allowed("unknown", "faserf", [], []) is False


def test_oidc_pkce_state_and_allowlist_claims(tmp_path: Path) -> None:
    cfg = AddonAuthConfig(
        secret_file=str(tmp_path / ".secret"),
        oidc_enabled=True,
        oidc_issuer_url="https://auth.example.com",
        oidc_client_id="media-hub",
        oidc_redirect_uri="https://app.example.com/api/v1/auth/oidc/callback",
        oidc_allowed_emails=("admin@example.com",),
        oidc_allowed_groups=("media-users",),
        local_admin_password="super-secret-password",
    )
    mgr = AddonAuthManager(cfg)
    assert mgr.verify_local_password("super-secret-password") is True
    assert mgr.verify_local_password("wrong") is False

    state, nonce = mgr.create_oidc_state("/home")
    auth_url = mgr.build_authorize_url("https://auth.example.com/authorize", state, nonce)
    assert "code_challenge_method=S256" in auth_url
    assert f"state={state}" in auth_url

    popped = mgr.pop_oidc_pkce_state(state)
    assert popped is not None and popped[0] == nonce and popped[1] == "/home"
    assert mgr.pop_oidc_pkce_state(state) is None  # single-use

    assert mgr.is_claims_allowed(
        {"email": "admin@example.com", "groups": ["media-users"], "exp": int(time.time()) + 60}
    )
    assert not mgr.is_claims_allowed({"email": "other@example.com", "groups": ["media-users"]})
    assert not mgr.is_claims_allowed({"email": "admin@example.com", "groups": ["guests"]})
