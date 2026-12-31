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
from collections.abc import Mapping
from pathlib import Path
from typing import Any
from urllib.parse import urlencode, urlparse, urlunparse

import aiohttp

from .addon_auth_config import (
    INGRESS_ALLOWED_PEERS,
    AddonAuthConfig,
    _parse_str_tuple,
    load_addon_options,
)
from .addon_auth_supervisor import SupervisorOidcAutoConfigurator

__all__ = [
    "INGRESS_ALLOWED_PEERS",
    "AddonAuthConfig",
    "AddonAuthManager",
    "SupervisorOidcAutoConfigurator",
    "_parse_str_tuple",
    "load_addon_options",
]


class AddonAuthManager:
    """Handles HMAC session cookies, Ingress peer checks, local password, and OIDC."""

    def __init__(self, config: AddonAuthConfig) -> None:
        self.config = config
        self._states: dict[str, tuple[float, str, str, str, str]] = {}
        self._disco_cache: dict[str, tuple[float, dict[str, Any]]] = {}
        self._jwks_cache: dict[str, tuple[float, dict[str, Any]]] = {}
        self._secret_cache: bytes | None = None
        self._backchannel_base_cache: dict[str, str] = {}

    def _backchannel_urls(self, url: str) -> list[str]:
        """Return candidate URLs for server-to-server OIDC calls (HA hairpin NAT fallback)."""
        parsed = urlparse(url)
        issuer = self.config.oidc_issuer_url.strip().rstrip("/")
        issuer_parsed = urlparse(issuer) if issuer else None
        same_origin = bool(
            issuer_parsed
            and issuer_parsed.scheme
            and issuer_parsed.netloc
            and parsed.scheme == issuer_parsed.scheme
            and parsed.netloc == issuer_parsed.netloc
        )
        is_ha_oidc = same_origin or "/oidc" in parsed.path
        if not is_ha_oidc or parsed.netloc in ("homeassistant:8123", "127.0.0.1:8123"):
            return [url]
        candidates: list[str] = [url]
        for base in ("http://homeassistant:8123", "http://127.0.0.1:8123"):
            bp = urlparse(base)
            alt = urlunparse(parsed._replace(scheme=bp.scheme, netloc=bp.netloc))
            if alt not in candidates:
                candidates.append(alt)
        cached_base = self._backchannel_base_cache.get(issuer)
        if cached_base:
            bp = urlparse(cached_base)
            preferred = urlunparse(parsed._replace(scheme=bp.scheme, netloc=bp.netloc))
            if preferred in candidates:
                candidates.remove(preferred)
                candidates.insert(0, preferred)
        return candidates

    def _record_backchannel_base(self, original_url: str, working_url: str) -> None:
        issuer = self.config.oidc_issuer_url.strip().rstrip("/")
        if not issuer or working_url == original_url:
            return
        wp = urlparse(working_url)
        if wp.scheme and wp.netloc:
            self._backchannel_base_cache[issuer] = f"{wp.scheme}://{wp.netloc}"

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
            logging.getLogger(__name__).debug("Could not persist session secret to %s: %s", p, exc)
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
        padded = b64 + "=" * (-len(b64) % 4)
        try:
            payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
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

    def verify_bearer_token(self, headers: Mapping[str, str], expected_token: str) -> bool:
        """Constant-time check of Bearer, X-Api-Key, or X-Auth-Token header."""
        expected = expected_token.strip()
        if not expected:
            return False
        lower = {str(k).lower(): str(v).strip() for k, v in headers.items()}
        auth = lower.get("authorization", "")
        candidate = auth[7:].strip() if auth.lower().startswith("bearer ") else ""
        if not candidate:
            candidate = lower.get("x-api-key") or lower.get("x-auth-token") or ""
        return bool(candidate) and hmac.compare_digest(candidate.encode("utf-8"), expected.encode("utf-8"))

    @staticmethod
    def should_redirect_to_oidc(
        method: str,
        path: str,
        *,
        api_prefixes: tuple[str, ...] = ("/api/", "/cluster/", "/status", "/accounts/", "/switch", "/resume", "/config/", "/update", "/restart"),
    ) -> bool:
        """Return False for non-GET/HEAD requests or API/control paths (never 302 API calls)."""
        if method.upper() not in ("GET", "HEAD"):
            return False
        return not path.startswith(api_prefixes)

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
        candidates = self._backchannel_urls(url)
        timeout = aiohttp.ClientTimeout(total=4 if len(candidates) > 1 else 10)
        last_err: Exception | None = None
        for candidate in candidates:
            try:
                async with session.get(candidate, timeout=timeout) as resp:
                    resp.raise_for_status()
                    data = await resp.json()
                self._record_backchannel_base(url, candidate)
                self._disco_cache[issuer] = (now, data)
                return dict(data)
            except (aiohttp.ClientError, TimeoutError) as exc:
                last_err = exc
        if last_err is not None:
            raise last_err
        raise RuntimeError("No OIDC discovery URL candidates available")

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
        candidates = self._backchannel_urls(jwks_uri)
        timeout = aiohttp.ClientTimeout(total=4 if len(candidates) > 1 else 10)
        last_err: Exception | None = None
        for candidate in candidates:
            try:
                async with session.get(candidate, timeout=timeout) as resp:
                    resp.raise_for_status()
                    data = await resp.json()
                self._record_backchannel_base(jwks_uri, candidate)
                self._jwks_cache[jwks_uri] = (now, data)
                return dict(data)
            except (aiohttp.ClientError, TimeoutError) as exc:
                last_err = exc
        if last_err is not None:
            raise last_err
        raise RuntimeError("No OIDC JWKS URL candidates available")

    @staticmethod
    def _b64u_decode(segment: str) -> bytes:
        return base64.urlsafe_b64decode(segment + "=" * (-len(segment) % 4))

    def verify_rs256_id_token(
        self, token: str, jwks: dict[str, Any], *, nonce: str | None = None
    ) -> dict[str, Any] | None:
        """Verify an RS256 OIDC ID token using JWKS (iss, aud, exp, optional nonce)."""
        parts = token.split(".")
        if len(parts) != 3:
            return None
        try:
            hdr = json.loads(self._b64u_decode(parts[0]).decode("utf-8"))
            claims = json.loads(self._b64u_decode(parts[1]).decode("utf-8"))
            sig = self._b64u_decode(parts[2])
        except (ValueError, UnicodeDecodeError):
            return None
        if hdr.get("alg") != "RS256":
            return None
        kid = hdr.get("kid")
        key = next(
            (k for k in jwks.get("keys", []) if k.get("kty") == "RSA" and (not kid or k.get("kid") == kid)),
            None,
        )
        if not key:
            return None
        n = int.from_bytes(self._b64u_decode(key["n"]), "big")
        e = int.from_bytes(self._b64u_decode(key["e"]), "big")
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
        if str(claims.get("iss") or "").rstrip("/") != self.config.oidc_issuer_url.rstrip("/"):
            return None
        aud = claims.get("aud")
        client_id = self.config.oidc_client_id
        if not (aud == client_id or (isinstance(aud, list) and client_id in aud)):
            return None
        if nonce is not None and claims.get("nonce") != nonce:
            return None
        return claims

    def is_claims_allowed(self, claims: dict[str, Any]) -> bool:
        """Check verified ID token claims against optional email and group allowlists."""
        if self.config.oidc_allowed_emails:
            raw_emails: list[str] = []
            if claims.get("email"):
                raw_emails.append(str(claims["email"]).strip().lower())
            if isinstance(claims.get("emails"), list):
                raw_emails.extend(str(e).strip().lower() for e in claims["emails"] if e)
            if not any(e in self.config.oidc_allowed_emails for e in raw_emails):
                return False
        if self.config.oidc_allowed_groups:
            raw_groups = claims.get("groups") or []
            groups = {str(g).strip().lower() for g in raw_groups} if isinstance(raw_groups, list) else set()
            if not any(g in self.config.oidc_allowed_groups for g in groups):
                return False
        return True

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
        claims, _ = await self.exchange_code_with_redirect(session, code, state)
        return claims

    async def exchange_code_with_redirect(
        self, session: aiohttp.ClientSession, code: str, state: str
    ) -> tuple[dict[str, Any] | None, str]:
        """Exchange authorization code with PKCE verifier and return (claims, redirect_after)."""
        popped = self.pop_oidc_pkce_state(state)
        if not popped or not code:
            return None, "/"
        nonce, redirect_after, verifier, redir = popped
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
        token_url = disco["token_endpoint"]
        candidates = self._backchannel_urls(token_url)
        timeout = aiohttp.ClientTimeout(total=4 if len(candidates) > 1 else 10)
        tok_data: dict[str, Any] | None = None
        last_err: Exception | None = None
        for candidate in candidates:
            try:
                async with session.post(candidate, data=form, timeout=timeout) as resp:
                    if resp.status != 200:
                        return None, redirect_after
                    tok_data = await resp.json()
                self._record_backchannel_base(token_url, candidate)
                break
            except (aiohttp.ClientError, TimeoutError) as exc:
                last_err = exc
        if tok_data is None:
            if last_err is not None:
                raise last_err
            return None, redirect_after
        id_tok = tok_data.get("id_token", "")
        if not id_tok:
            return None, redirect_after
        jwks = await self.get_jwks(session, disco["jwks_uri"])
        claims = self.verify_rs256_id_token(id_tok, jwks, nonce=nonce)
        if not claims or not self.is_claims_allowed(claims):
            return None, redirect_after
        return claims, redirect_after
