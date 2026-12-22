"""Optional OIDC SSO + local break-glass authentication for Antigravity Mobile."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import aiohttp
from aiohttp import web

_COOKIE_NAME = "agy_session"
_STATES: dict[str, tuple[float, str, str]] = {}
_DISCO_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_JWKS_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}


def _load_addon_options() -> dict[str, Any]:
    opts_path = Path("/data/options.json")
    if opts_path.exists():
        try:
            return json.loads(opts_path.read_text(encoding="utf-8"))
        except Exception:
            return {}
    return {}


def _cfg(key: str, default: Any = "") -> Any:
    env_val = os.environ.get(key.upper())
    if env_val is not None and env_val != "":
        if isinstance(default, bool):
            return env_val.strip().lower() in ("1", "true", "yes", "on")
        return env_val.strip()
    opts = _load_addon_options()
    if key.lower() in opts and opts[key.lower()] not in (None, ""):
        return opts[key.lower()]
    return default


def _session_secret() -> bytes:
    sec = os.environ.get("AGY_SESSION_SECRET", "").strip()
    if sec:
        return sec.encode("utf-8")
    p = Path("/data/.agy_session_secret")
    if p.exists():
        return p.read_text(encoding="utf-8").strip().encode("utf-8")
    generated = secrets.token_hex(32)
    try:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(generated, encoding="utf-8")
    except OSError:
        pass
    return generated.encode("utf-8")


def _sign_session(sub: str) -> str:
    payload = json.dumps({"sub": sub, "exp": int(time.time()) + 86400}, separators=(",", ":")).encode("utf-8")
    b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
    sig = hmac.new(_session_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    return f"{b64}.{sig}"


def _verify_session(token: str) -> dict[str, Any] | None:
    if not token or "." not in token:
        return None
    b64, sig = token.rsplit(".", 1)
    expected = hmac.new(_session_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
    if not hmac.compare_digest(sig, expected):
        return None
    try:
        padded = b64 + "=" * (-len(b64) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
    except Exception:
        return None
    if int(data.get("exp") or 0) < int(time.time()):
        return None
    return data


def _is_ingress_or_local(request: web.Request) -> bool:
    peer = request.remote or ""
    if request.headers.get("X-Ingress-Path"):
        if peer in ("127.0.0.1", "::1", "172.30.32.2") or peer.startswith("172.30.32."):
            return True
    if peer in ("172.30.32.1", "::ffff:172.30.32.1") and (
        request.path.startswith("/api/scrum/") or request.path == "/api/repos"
    ):
        return True
    return False


def _is_oidc_enabled() -> bool:
    raw_mode = str(_cfg("ui_auth_mode", "") or "").strip().lower()
    explicit = _cfg("oidc_enabled", None)
    if explicit is not None and explicit != "":
        return bool(explicit)
    return raw_mode in ("oidc", "both")


def _is_auth_active() -> bool:
    oidc_on = bool(_is_oidc_enabled() and _cfg("oidc_issuer_url", "") and _cfg("oidc_client_id", ""))
    local_pwd = str(_cfg("local_admin_password", "") or "")
    return oidc_on or bool(local_pwd)


async def _get_discovery(http_client: aiohttp.ClientSession, issuer: str) -> dict[str, Any]:
    now = time.monotonic()
    cached = _DISCO_CACHE.get(issuer)
    if cached and now < cached[0]:
        return cached[1]
    async with http_client.get(f"{issuer.rstrip('/')}/.well-known/openid-configuration") as resp:
        resp.raise_for_status()
        data = await resp.json()
    _DISCO_CACHE[issuer] = (now + 300.0, data)
    return data


async def _get_jwks(http_client: aiohttp.ClientSession, jwks_uri: str) -> dict[str, Any]:
    now = time.monotonic()
    cached = _JWKS_CACHE.get(jwks_uri)
    if cached and now < cached[0]:
        return cached[1]
    async with http_client.get(jwks_uri) as resp:
        resp.raise_for_status()
        data = await resp.json()
    _JWKS_CACHE[jwks_uri] = (now + 300.0, data)
    return data


def _login_html(
    provider_name: str, oidc_enabled: bool, force_sso: bool, seamless_sso: bool, issuer_url: str, has_local: bool
) -> str:
    cfg_json = json.dumps(
        {
            "oidc_enabled": oidc_enabled,
            "force_sso": force_sso,
            "seamless_sso": seamless_sso,
            "issuer_url": issuer_url,
        }
    )
    return f"""<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Antigravity Login</title>
<style>body{{font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0}}
.card{{background:#1e293b;border:1px solid #334155;border-radius:12px;padding:24px;width:340px;box-shadow:0 12px 30px rgba(0,0,0,.4)}}
h1{{margin:0 0 16px;font-size:20px}} .btn{{width:100%;padding:10px;border:0;border-radius:8px;font-weight:600;cursor:pointer;margin-top:8px}}
.oidc{{background:#38bdf8;color:#0f172a}} .local{{background:#475569;color:#f8fafc}}
input{{width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #475569;background:#0f172a;color:#f8fafc;margin-top:10px}}</style></head>
<body><div class="card"><h1>Antigravity Headless</h1>
{f'<button class="btn oidc" onclick="startOidc()">{provider_name}</button>' if oidc_enabled else ""}
{'<form method="post" action="/api/auth/local"><input type="password" name="password" placeholder="Local break-glass password" required><button class="btn local" type="submit">Local Sign In</button></form>' if has_local else ""}
</div><script>
const CFG={cfg_json};
async function startOidc(){{const r=await fetch('/api/auth/oidc/login');const d=await r.json();if(d.url)location.href=d.url;}}
(async()=>{{
  const p=new URLSearchParams(location.search);
  if(!CFG.oidc_enabled||p.get('local')==='1'||p.get('breakglass')==='1'||p.get('oidc_error')||sessionStorage.getItem('agy_oidc_done'))return;
  if(!CFG.force_sso&&CFG.seamless_sso&&CFG.issuer_url){{try{{await fetch(CFG.issuer_url.replace(/\\/$/,'')+'/.well-known/openid-configuration',{{signal:AbortSignal.timeout(1500)}})}}catch{{return;}}}}
  sessionStorage.setItem('agy_oidc_done','1');startOidc();
}})();
</script></body></html>"""


def _b64u_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _verify_rs256_id_token(token: str, jwks: dict[str, Any], *, issuer: str, audience: str) -> dict[str, Any] | None:
    parts = token.split(".")
    if len(parts) != 3:
        return None
    try:
        hdr = json.loads(_b64u_decode(parts[0]).decode("utf-8"))
        claims = json.loads(_b64u_decode(parts[1]).decode("utf-8"))
        sig = _b64u_decode(parts[2])
    except Exception:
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


def install_oidc_auth(app: web.Application) -> None:
    """Register optional OIDC + local break-glass middleware and routes."""

    @web.middleware
    async def auth_middleware(request: web.Request, handler: Any) -> web.StreamResponse:
        path = request.path
        if not _is_auth_active() or _is_ingress_or_local(request):
            return await handler(request)
        if path in ("/api/health", "/login") or path.startswith("/api/auth/") or path.startswith("/static/"):
            return await handler(request)
        tok = request.cookies.get(_COOKIE_NAME, "")
        if _verify_session(tok):
            return await handler(request)
        if path.startswith("/api/") or path == "/ws":
            return web.json_response({"error": "Authentication required"}, status=401)
        raise web.HTTPFound("/login")

    app.middlewares.append(auth_middleware)

    async def handle_login_page(_request: web.Request) -> web.Response:
        oidc_on = bool(_is_oidc_enabled() and _cfg("oidc_issuer_url", "") and _cfg("oidc_client_id", ""))
        return web.Response(
            text=_login_html(
                str(_cfg("oidc_provider_name", "SSO via OIDC")),
                oidc_on,
                bool(_cfg("oidc_force_sso", False)),
                bool(_cfg("oidc_seamless_sso", True)),
                str(_cfg("oidc_issuer_url", "")).rstrip("/"),
                bool(_cfg("local_admin_password", "")),
            ),
            content_type="text/html",
        )

    async def handle_oidc_config(_request: web.Request) -> web.Response:
        oidc_on = bool(_is_oidc_enabled() and _cfg("oidc_issuer_url", "") and _cfg("oidc_client_id", ""))
        return web.json_response(
            {
                "enabled": oidc_on,
                "force_sso": bool(oidc_on and _cfg("oidc_force_sso", False)),
                "seamless_sso": bool(oidc_on and _cfg("oidc_seamless_sso", True)),
                "provider_name": str(_cfg("oidc_provider_name", "SSO via OIDC")),
            }
        )

    async def handle_oidc_login(request: web.Request) -> web.Response:
        issuer = str(_cfg("oidc_issuer_url", "")).rstrip("/")
        client_id = str(_cfg("oidc_client_id", ""))
        if not (_is_oidc_enabled() and issuer and client_id):
            return web.json_response({"error": "OIDC disabled"}, status=404)
        disco = await _get_discovery(app["http_client"], issuer)
        redir = str(_cfg("oidc_redirect_uri", "")) or f"{request.scheme}://{request.host}/api/auth/oidc/callback"
        state = secrets.token_urlsafe(24)
        verifier = secrets.token_urlsafe(32)
        challenge = base64.urlsafe_b64encode(hashlib.sha256(verifier.encode()).digest()).rstrip(b"=").decode()
        _STATES[state] = (time.monotonic() + 600, verifier, redir)
        qs = urlencode(
            {
                "response_type": "code",
                "client_id": client_id,
                "redirect_uri": redir,
                "scope": "openid profile email groups",
                "state": state,
                "code_challenge": challenge,
                "code_challenge_method": "S256",
            }
        )
        return web.json_response({"url": f"{disco['authorization_endpoint']}?{qs}"})

    async def handle_oidc_callback(request: web.Request) -> web.StreamResponse:
        code = request.query.get("code", "")
        state = request.query.get("state", "")
        st = _STATES.pop(state, None)
        if not st or time.monotonic() > st[0] or not code:
            raise web.HTTPFound("/login?oidc_error=Invalid+OIDC+state")
        _, verifier, redir = st
        issuer = str(_cfg("oidc_issuer_url", "")).rstrip("/")
        client_id = str(_cfg("oidc_client_id", ""))
        client_secret = str(_cfg("oidc_client_secret", ""))
        disco = await _get_discovery(app["http_client"], issuer)
        form = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redir,
            "client_id": client_id,
            "code_verifier": verifier,
        }
        if client_secret:
            form["client_secret"] = client_secret
        async with app["http_client"].post(disco["token_endpoint"], data=form) as resp:
            if resp.status != 200:
                raise web.HTTPFound("/login?oidc_error=OIDC+token+exchange+failed")
            tok_data = await resp.json()
        id_tok = tok_data.get("id_token", "")
        if not id_tok:
            raise web.HTTPFound("/login?oidc_error=Missing+id_token")
        jwks = await _get_jwks(app["http_client"], disco["jwks_uri"])
        claims = _verify_rs256_id_token(id_tok, jwks, issuer=issuer, audience=client_id)
        if not claims:
            raise web.HTTPFound("/login?oidc_error=Invalid+id_token")
        resp = web.HTTPFound("/")
        resp.set_cookie(
            _COOKIE_NAME,
            _sign_session(str(claims.get("sub", "oidc"))),
            httponly=True,
            samesite="Lax",
            path="/",
            max_age=86400,
        )
        return resp

    async def handle_local_login(request: web.Request) -> web.StreamResponse:
        data = await request.post()
        pwd = str(data.get("password") or "")
        expected = str(_cfg("local_admin_password", "") or "")
        if not expected or not hmac.compare_digest(pwd, expected):
            raise web.HTTPFound("/login?oidc_error=Invalid+password")
        resp = web.HTTPFound("/")
        resp.set_cookie(
            _COOKIE_NAME, _sign_session("local-admin"), httponly=True, samesite="Lax", path="/", max_age=86400
        )
        return resp

    app.router.add_get("/login", handle_login_page)
    app.router.add_get("/api/auth/oidc/config", handle_oidc_config)
    app.router.add_get("/api/auth/oidc/login", handle_oidc_login)
    app.router.add_get("/api/auth/oidc/callback", handle_oidc_callback)
    app.router.add_post("/api/auth/local", handle_local_login)
