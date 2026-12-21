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


def test_oidc_backchannel_fallback_preserves_external_authorize(tmp_path: Path) -> None:
    import asyncio

    cfg = AddonAuthConfig(
        secret_file=str(tmp_path / ".secret"),
        oidc_enabled=True,
        oidc_issuer_url="https://ha.example.com/oidc",
        oidc_client_id="media-hub",
        oidc_redirect_uri="https://music.example.com/api/v1/auth/oidc/callback",
    )
    mgr = AddonAuthManager(cfg)
    urls = mgr._backchannel_urls("https://ha.example.com/oidc/.well-known/openid-configuration")
    assert urls[0] == "https://ha.example.com/oidc/.well-known/openid-configuration"
    assert "http://homeassistant:8123/oidc/.well-known/openid-configuration" in urls
    assert "http://127.0.0.1:8123/oidc/.well-known/openid-configuration" in urls

    called: list[str] = []

    class _FakeResp:
        def __init__(self, data: dict) -> None:
            self._data = data

        def raise_for_status(self) -> None:
            return None

        async def json(self) -> dict:
            return self._data

        async def __aenter__(self) -> _FakeResp:
            return self

        async def __aexit__(self, *args: object) -> None:
            return None

    class _FakeSession:
        def get(self, url: str, timeout: object = None) -> _FakeResp:
            called.append(url)
            if url.startswith("https://ha.example.com"):
                raise TimeoutError("hairpin timeout")
            return _FakeResp(
                {
                    "issuer": "https://ha.example.com/oidc",
                    "authorization_endpoint": "https://ha.example.com/oidc/authorize",
                    "token_endpoint": "https://ha.example.com/oidc/token",
                    "jwks_uri": "https://ha.example.com/oidc/jwks",
                }
            )

    disco = asyncio.run(mgr.discover_oidc(_FakeSession()))  # type: ignore[arg-type]
    assert disco["authorization_endpoint"] == "https://ha.example.com/oidc/authorize"
    assert called == [
        "https://ha.example.com/oidc/.well-known/openid-configuration",
        "http://homeassistant:8123/oidc/.well-known/openid-configuration",
    ]
    # Cached working internal base is now tried FIRST for subsequent JWKS/token calls
    next_urls = mgr._backchannel_urls("https://ha.example.com/oidc/token")
    assert next_urls[0] == "http://homeassistant:8123/oidc/token"


def test_tv_qr_pairing_lifecycle(tmp_path: Path) -> None:
    from types import SimpleNamespace

    from app.routes_auth import build_auth_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        options={},
        public_url="https://music.example.com",
        public_guest_mode_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    # 1. Unauthenticated TV creates QR code
    res_create = client.post("/api/v1/auth/tv-qr/create")
    assert res_create.status_code == 200
    data = res_create.json()
    tok = data["token"]
    assert data["approve_url"] == f"https://music.example.com/?tv_pair={tok}"
    assert len(data["qr_png_base64"]) > 50
    assert "-" in data["user_code"]

    # 2. Poll before approval -> pending
    assert client.get(f"/api/v1/auth/tv-qr/poll?token={tok}").json()["status"] == "pending"

    # 3. Unauthenticated external approve -> 401
    assert (
        client.post(
            "/api/v1/auth/tv-qr/approve",
            json={"token": tok},
            headers={"X-Forwarded-Host": "music.example.com"},
        ).status_code
        == 401
    )

    # 4. Guest approve -> 403
    guest_cookie = auth_mgr.issue_session_cookie(AuthPrincipal(user_id="g1", role="guest", provider="anonymous"))
    assert (
        client.post(
            "/api/v1/auth/tv-qr/approve",
            json={"token": tok},
            cookies={SESSION_COOKIE_NAME: guest_cookie},
        ).status_code
        == 403
    )

    # 5. Owner approve -> 200
    owner_cookie = auth_mgr.issue_session_cookie(
        AuthPrincipal(user_id="oidc:owner", role="owner", provider="oidc", display_name="Fabian")
    )
    res_app = client.post(
        "/api/v1/auth/tv-qr/approve",
        json={"token": tok},
        cookies={SESSION_COOKIE_NAME: owner_cookie},
    )
    assert res_app.status_code == 200
    assert res_app.json()["approved_as"] == "Fabian"

    # 6. TV poll receives approved + sets session cookie
    res_poll = client.get(f"/api/v1/auth/tv-qr/poll?token={tok}")
    assert res_poll.status_code == 200
    assert res_poll.json()["status"] == "approved"
    assert res_poll.json()["display_name"] == "Fabian"
    assert SESSION_COOKIE_NAME in res_poll.cookies

    # 7. One-time consumption -> second poll is expired
    assert client.get(f"/api/v1/auth/tv-qr/poll?token={tok}").json()["status"] == "expired"


def test_native_handoff_and_claim_lifecycle(tmp_path: Path) -> None:
    from types import SimpleNamespace

    from app.routes_auth import build_auth_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        options={},
        public_url="https://music.example.com",
        public_guest_mode_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    owner_cookie = auth_mgr.issue_session_cookie(
        AuthPrincipal(user_id="oidc:fabian", role="owner", provider="oidc", display_name="Fabian")
    )
    client.cookies.set(SESSION_COOKIE_NAME, owner_cookie)
    res_ho = client.get("/api/v1/auth/native-handoff?next=/")
    assert res_ho.status_code == 200
    assert "no-store" in res_ho.headers.get("cache-control", "")
    assert "revera://auth-callback?code=" in res_ho.text
    assert "intent://auth-callback?code=" in res_ho.text

    import re

    m = re.search(r"revera://auth-callback\?code=([A-Za-z0-9_\-]+)", res_ho.text)
    assert m is not None
    code = m.group(1)

    fresh = TestClient(app)
    res_claim = fresh.get(f"/api/v1/auth/native-claim?code={code}", follow_redirects=False)
    assert res_claim.status_code == 302
    assert "no-store" in res_claim.headers.get("cache-control", "")
    assert res_claim.headers["location"] == "/"
    assert SESSION_COOKIE_NAME in res_claim.cookies

    # Single-use replay fails
    res_replay = fresh.get(f"/api/v1/auth/native-claim?code={code}", follow_redirects=False)
    assert res_replay.status_code == 302
    assert "handoff_expired" in res_replay.headers["location"]


def test_oidc_callback_returns_native_handoff_directly(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from types import SimpleNamespace

    from app import routes_auth
    from app.routes_auth_helpers import extract_native_handoff_next
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    assert extract_native_handoff_next("/api/v1/auth/native-handoff") == "/"
    assert extract_native_handoff_next("/api/v1/auth/native-handoff?next=/?tv_pair=abc") == "/?tv_pair=abc"
    assert extract_native_handoff_next("/api/v1/auth/native-handoff?next=//evil.example") == "/"
    assert extract_native_handoff_next("/library") is None

    async def _fake_exchange(_opts: dict, _code: str, _state: str) -> tuple[dict[str, str], str]:
        return (
            {"sub": "fabian", "name": "Fabian"},
            "/api/v1/auth/native-handoff?next=/",
        )

    class _FakeUsers:
        async def get_state(self, *args: object, **kwargs: object) -> dict[str, object]:
            return {}

    monkeypatch.setattr(routes_auth, "exchange_callback_code_with_redirect", _fake_exchange)
    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        users=_FakeUsers(),
        options={},
        public_url="https://music.example.com",
        public_guest_mode_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(routes_auth.build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    res = client.get("/api/v1/auth/oidc/callback?code=abc&state=xyz", follow_redirects=False)
    assert res.status_code == 200
    assert "no-store" in res.headers.get("cache-control", "")
    assert SESSION_COOKIE_NAME in res.cookies
    assert "revera://auth-callback?code=" in res.text
    assert "intent://auth-callback?code=" in res.text


def test_provider_poll_preserves_existing_oidc_session(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from types import SimpleNamespace

    from app import routes_auth
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    async def _fake_detect(_state: object, prov: str) -> dict[str, str]:
        return {"provider": prov, "id": "sp123", "display_name": "Fabian Spotify", "avatar_url": ""}

    monkeypatch.setattr(routes_auth, "_detect_cdp_profile", _fake_detect)

    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        options={},
        public_url="https://music.example.com",
        public_guest_mode_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(routes_auth.build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)

    oidc_cookie = auth_mgr.issue_session_cookie(
        AuthPrincipal(user_id="oidc:fabian", role="owner", provider="oidc", display_name="Fabian")
    )
    client.cookies.set(SESSION_COOKIE_NAME, oidc_cookie)
    res = client.get("/api/v1/auth/provider-login/poll?provider=spotify")
    assert res.status_code == 200
    body = res.json()
    assert body["authenticated"] is True
    assert body["linked"] is True
    assert body["user_id"] == "oidc:fabian"
    assert "set-cookie" not in {k.lower() for k in res.headers} or SESSION_COOKIE_NAME not in res.cookies


def test_cdp_stream_sends_bring_to_front_and_initial_frame(tmp_path: Path) -> None:
    from types import SimpleNamespace

    from app.routes_auth import build_auth_router
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    calls: list[str] = []

    class _FakeCdp:
        connected = True

        async def ensure_connected(self) -> bool:
            return True

        async def send(self, method: str, params: dict | None = None, timeout_s: float = 5.0) -> dict:
            calls.append(method)
            if method == "Page.captureScreenshot":
                return {"data": "ZmFrZWpwZWc="}
            return {}

        def add_event_listener(self, method: str, cb: object) -> None:
            return None

        def remove_event_listener(self, method: str, cb: object) -> None:
            return None

    auth_mgr = AuthManager(tmp_path)
    fake_state = SimpleNamespace(
        auth=auth_mgr,
        cdp=_FakeCdp(),
        options={},
        public_url="https://music.example.com",
        public_guest_mode_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
    )
    app = FastAPI()
    app.include_router(build_auth_router(fake_state))  # type: ignore[arg-type]
    client = TestClient(app)
    owner_cookie = auth_mgr.issue_session_cookie(AuthPrincipal(user_id="oidc:fabian", role="owner", provider="oidc"))
    client.cookies.set(SESSION_COOKIE_NAME, owner_cookie)

    with client.websocket_connect("/api/v1/auth/provider-login/stream") as ws:
        msg = ws.receive_json()
        assert msg["type"] == "frame"
        assert msg["data"] == "ZmFrZWpwZWc="
        ws.send_json({"type": "text", "text": "hello"})

    assert "Page.bringToFront" in calls
    assert "Page.captureScreenshot" in calls
    assert "Page.startScreencast" in calls
