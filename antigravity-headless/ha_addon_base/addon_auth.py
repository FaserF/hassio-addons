"""Standardized OIDC SSO, local break-glass password, and HA Ingress peer-trust auth.

Framework-agnostic core designed for FastAPI / Starlette / aiohttp Home Assistant
add-ons from ``FaserF/repo-template``.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import logging
import os
import secrets
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import aiohttp

from .addon_auth_oidc import (
    SupervisorOidcAutoConfigurator,
    b64u_decode,
    is_claims_allowed,
    load_addon_options,
    verify_rs256_id_token,
)

logger = logging.getLogger(__name__)

__all__ = [
    "INGRESS_ALLOWED_PEERS",
    "AddonAuthConfig",
    "AddonAuthManager",
    "SupervisorOidcAutoConfigurator",
    "load_addon_options",
]

INGRESS_ALLOWED_PEERS: frozenset[str] = frozenset(
    {
        "172.30.32.2",
        "::ffff:172.30.32.2",
        "172.30.32.1",
        "::ffff:172.30.32.1",
        "127.0.0.1",
        "::1",
        "::ffff:127.0.0.1",
    }
)


def _parse_str_tuple(raw: Any) -> tuple[str, ...]:
    """Normalize a list, tuple, or comma-separated string into a stripped tuple."""
    if not raw:
        return ()
    if isinstance(raw, str):
        return tuple(p.strip() for p in raw.split(",") if p.strip())
    if isinstance(raw, (list, tuple, set)):
        return tuple(str(p).strip() for p in raw if str(p).strip())
    return ()


@dataclass(slots=True)
class AddonAuthConfig:
    """Configuration for add-on OIDC, Ingress, and local break-glass auth."""

    cookie_name: str = "addon_session"
    session_ttl_seconds: int = 86400
    secret_file: str = "/data/.addon_session_secret"
    options_file: str = "/data/options.json"
    oidc_enabled: bool = False
    oidc_force_sso: bool = False
    oidc_seamless_sso: bool = True
    oidc_provider_name: str = "SSO via OIDC"
    oidc_issuer_url: str = ""
    oidc_client_id: str = ""
    oidc_client_secret: str = ""
    oidc_redirect_uri: str = ""
    oidc_scopes: str = "openid profile email groups"
    oidc_allowed_emails: tuple[str, ...] = ()
    oidc_allowed_groups: tuple[str, ...] = ()
    local_admin_password: str = ""
    allowed_ingress_peers: frozenset[str] = field(default_factory=lambda: INGRESS_ALLOWED_PEERS)

    @classmethod
    def from_env_and_options(
        cls,
        *,
        cookie_name: str = "addon_session",
        secret_file: str = "/data/.addon_session_secret",
        options_file: str = "/data/options.json",
    ) -> AddonAuthConfig:
        """Build auth config from environment variables with /data/options.json fallback."""
        opts = load_addon_options(options_file)
        cached_oidc = load_addon_options("/data/oidc_client.json")

        def _get(key: str, default: Any = "") -> Any:
            env_val = os.environ.get(key.upper())
            if env_val is not None and env_val != "":
                if isinstance(default, bool):
                    return env_val.strip().lower() in ("1", "true", "yes", "on")
                return env_val.strip()
            val = opts.get(key.lower())
            if val not in (None, ""):
                return val
            cached_val = cached_oidc.get(key.lower())
            if cached_val not in (None, ""):
                if isinstance(default, bool):
                    return str(cached_val).strip().lower() in ("1", "true", "yes", "on")
                return cached_val
            return default

        raw_mode = str(_get("ui_auth_mode", "")).strip().lower()
        oidc_raw = _get("oidc_enabled", None)
        if oidc_raw is None:
            oidc_enabled = raw_mode in ("oidc", "both")
        elif isinstance(oidc_raw, bool):
            oidc_enabled = oidc_raw
        else:
            oidc_enabled = str(oidc_raw).strip().lower() in ("1", "true", "yes", "on")

        return cls(
            cookie_name=cookie_name,
            secret_file=secret_file,
            options_file=options_file,
            oidc_enabled=oidc_enabled,
            oidc_force_sso=bool(_get("oidc_force_sso", False)),
            oidc_seamless_sso=bool(_get("oidc_seamless_sso", True)),
            oidc_provider_name=str(_get("oidc_provider_name", "SSO via OIDC")),
            oidc_issuer_url=str(_get("oidc_issuer_url", "")).rstrip("/"),
            oidc_client_id=str(_get("oidc_client_id", "")),
            oidc_client_secret=str(_get("oidc_client_secret", "")),
            oidc_redirect_uri=str(_get("oidc_redirect_uri", "")),
            oidc_scopes=str(_get("oidc_scopes", "openid profile email groups")).strip()
            or "openid profile email groups",
            oidc_allowed_emails=tuple(e.lower() for e in _parse_str_tuple(_get("oidc_allowed_emails", ()))),
            oidc_allowed_groups=tuple(g.lower() for g in _parse_str_tuple(_get("oidc_allowed_groups", ()))),
            local_admin_password=str(_get("local_admin_password", "")),
        )


class AddonAuthManager:
    """Handles HMAC session cookies, Ingress peer checks, local password, and OIDC."""

    def __init__(self, config: AddonAuthConfig) -> None:
        self.config = config
        self._states: dict[str, tuple[float, str, str, str, str]] = {}
        self._disco_cache: dict[str, tuple[float, dict[str, Any]]] = {}
        self._jwks_cache: dict[str, tuple[float, dict[str, Any]]] = {}
        self._secret_cache: bytes | None = None

    def _session_secret(self) -> bytes:
        if self._secret_cache is not None:
            return self._secret_cache
        env_sec = os.environ.get("ADDON_SESSION_SECRET", "").strip() or os.environ.get("AGY_SESSION_SECRET", "").strip()
        if env_sec:
            self._secret_cache = env_sec.encode("utf-8")
            return self._secret_cache
        p = Path(self.config.secret_file)
        if p.is_file():
            self._secret_cache = p.read_text(encoding="utf-8").strip().encode("utf-8")
            return self._secret_cache
        generated = secrets.token_hex(32)
        try:
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text(generated, encoding="utf-8")
        except OSError as exc:
            logger.debug("Could not persist session secret to %s: %s", p, exc)
        self._secret_cache = generated.encode("utf-8")
        return self._secret_cache

    def is_ingress_peer(self, remote_ip: str | None) -> bool:
        """Return True if the TCP peer IP is HA Supervisor Ingress or loopback."""
        if not remote_ip:
            return False
        return remote_ip.strip() in self.config.allowed_ingress_peers

    def is_auth_required(self, remote_ip: str | None, *, has_ingress_header: bool = False) -> bool:
        """Determine whether an incoming request requires user authentication."""
        if self.is_ingress_peer(remote_ip) and (has_ingress_header or not self.config.oidc_force_sso):
            return False
        return bool(self.config.oidc_enabled or self.config.local_admin_password)

    def sign_session(self, subject: str) -> str:
        """Create an HMAC-SHA256 signed session cookie token."""
        payload = json.dumps(
            {"sub": subject, "exp": int(time.time()) + self.config.session_ttl_seconds},
            separators=(",", ":"),
        ).encode("utf-8")
        b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
        sig = hmac.new(self._session_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
        return f"{b64}.{sig}"

    def verify_session(self, token: str | None) -> dict[str, Any] | None:
        """Verify an HMAC-SHA256 signed session cookie token."""
        if not token or "." not in token:
            return None
        b64, sig = token.rsplit(".", 1)
        expected = hmac.new(self._session_secret(), b64.encode("ascii"), hashlib.sha256).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        try:
            payload = json.loads(b64u_decode(b64).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        if not isinstance(payload, dict) or int(payload.get("exp", 0)) < int(time.time()):
            return None
        return payload

    def verify_local_password(self, password: str) -> bool:
        """Constant-time verification of the local break-glass admin password."""
        expected = self.config.local_admin_password
        if not expected or not password:
            return False
        return hmac.compare_digest(password.encode("utf-8"), expected.encode("utf-8"))

    async def discover_oidc(self, session: aiohttp.ClientSession) -> dict[str, Any]:
        """Fetch and cache OIDC OpenID Connect discovery metadata."""
        issuer = self.config.oidc_issuer_url
        if not issuer:
            raise ValueError("oidc_issuer_url is not configured")
        now = time.time()
        cached = self._disco_cache.get(issuer)
        if cached and now - cached[0] < 3600:
            return cached[1]
        url = f"{issuer}/.well-known/openid-configuration"
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            resp.raise_for_status()
            data = await resp.json()
        self._disco_cache[issuer] = (now, data)
        return dict(data)

    def oidc_config_summary(self) -> dict[str, Any]:
        """Return public OIDC configuration summary for frontend login gates."""
        issuer = self.config.oidc_issuer_url.strip().rstrip("/")
        enabled = bool(self.config.oidc_enabled and issuer and self.config.oidc_client_id)
        return {
            "enabled": enabled,
            "force_sso": bool(enabled and self.config.oidc_force_sso),
            "seamless_sso": bool(enabled and self.config.oidc_seamless_sso),
            "provider_name": self.config.oidc_provider_name or "SSO via OIDC",
            "issuer_url": issuer if enabled else "",
        }

    async def get_jwks(self, session: aiohttp.ClientSession, jwks_uri: str) -> dict[str, Any]:
        """Fetch and cache OIDC JWKS metadata."""
        now = time.time()
        cached = self._jwks_cache.get(jwks_uri)
        if cached and now - cached[0] < 300:
            return cached[1]
        async with session.get(jwks_uri, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            resp.raise_for_status()
            data = await resp.json()
        self._jwks_cache[jwks_uri] = (now, data)
        return dict(data)

    @staticmethod
    def _b64u_decode(segment: str) -> bytes:
        return b64u_decode(segment)

    def verify_rs256_id_token(
        self, token: str, jwks: dict[str, Any], *, nonce: str | None = None
    ) -> dict[str, Any] | None:
        """Verify an RS256 OIDC ID token using JWKS (iss, aud, exp, optional nonce)."""
        return verify_rs256_id_token(
            token,
            jwks,
            issuer_url=self.config.oidc_issuer_url,
            client_id=self.config.oidc_client_id,
            nonce=nonce,
        )

    def is_claims_allowed(self, claims: dict[str, Any]) -> bool:
        """Check verified ID token claims against optional email and group allowlists."""
        return is_claims_allowed(
            claims,
            allowed_emails=self.config.oidc_allowed_emails,
            allowed_groups=self.config.oidc_allowed_groups,
        )

    def create_oidc_state(self, redirect_after: str = "/", *, redirect_uri: str | None = None) -> tuple[str, str]:
        """Generate (state, nonce) pair with PKCE S256 verifier for OIDC flow."""
        now = time.time()
        expired = [k for k, (ts, *_) in self._states.items() if now - ts > 600]
        for k in expired:
            del self._states[k]
        state = secrets.token_urlsafe(24)
        nonce = secrets.token_urlsafe(16)
        verifier = secrets.token_urlsafe(32)
        redir = (redirect_uri or self.config.oidc_redirect_uri or "").strip()
        self._states[state] = (now, nonce, redirect_after, verifier, redir)
        return state, nonce

    def pop_oidc_state(self, state: str) -> tuple[str, str] | None:
        """Validate and consume an OIDC state token, returning (nonce, redirect_after)."""
        entry = self._states.pop(state, None)
        if not entry or time.time() - entry[0] > 600:
            return None
        return entry[1], entry[2]

    def pop_oidc_pkce_state(self, state: str) -> tuple[str, str, str, str] | None:
        """Validate and consume an OIDC state token, returning (nonce, redirect_after, verifier, redirect_uri)."""
        entry = self._states.pop(state, None)
        if not entry or time.time() - entry[0] > 600:
            return None
        return entry[1], entry[2], entry[3], entry[4]

    def build_authorize_url(self, authorization_endpoint: str, state: str, nonce: str) -> str:
        """Build OIDC authorization redirect URL with PKCE S256."""
        entry = self._states.get(state)
        verifier = entry[3] if entry else ""
        redir = (entry[4] if entry and entry[4] else self.config.oidc_redirect_uri) or ""
        query: dict[str, str] = {
            "response_type": "code",
            "client_id": self.config.oidc_client_id,
            "redirect_uri": redir,
            "scope": self.config.oidc_scopes or "openid profile email groups",
            "state": state,
            "nonce": nonce,
        }
        if verifier:
            challenge = (
                base64.urlsafe_b64encode(hashlib.sha256(verifier.encode("ascii")).digest()).rstrip(b"=").decode("ascii")
            )
            query["code_challenge"] = challenge
            query["code_challenge_method"] = "S256"
        params = urlencode(query)
        sep = "&" if "?" in authorization_endpoint else "?"
        return f"{authorization_endpoint}{sep}{params}"

    async def exchange_code(self, session: aiohttp.ClientSession, code: str, state: str) -> dict[str, Any] | None:
        """Exchange authorization code with PKCE verifier and verify ID token."""
        popped = self.pop_oidc_pkce_state(state)
        if not popped or not code:
            return None
        nonce, _, verifier, redir = popped
        disco = await self.discover_oidc(session)
        form: dict[str, str] = {
            "grant_type": "authorization_code",
            "code": code,
            "redirect_uri": redir or self.config.oidc_redirect_uri,
            "client_id": self.config.oidc_client_id,
            "code_verifier": verifier,
        }
        if self.config.oidc_client_secret:
            form["client_secret"] = self.config.oidc_client_secret
        async with session.post(disco["token_endpoint"], data=form, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            if resp.status != 200:
                return None
            tok_data = await resp.json()
        id_tok = tok_data.get("id_token", "")
        if not id_tok:
            return None
        jwks = await self.get_jwks(session, disco["jwks_uri"])
        claims = self.verify_rs256_id_token(id_tok, jwks, nonce=nonce)
        if not claims or not self.is_claims_allowed(claims):
            return None
        return claims
