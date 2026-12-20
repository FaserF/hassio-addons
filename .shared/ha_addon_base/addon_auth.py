"""Standardized OIDC SSO, local break-glass password, and HA Ingress peer-trust auth.

Framework-agnostic core designed for FastAPI / Starlette / aiohttp Home Assistant
add-ons from ``FaserF/repo-template``.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import urlencode, urlparse, urlunparse

import aiohttp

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


def load_addon_options(options_path: str = "/data/options.json") -> dict[str, Any]:
    """Load HA Supervisor /data/options.json safely."""
    p = Path(options_path)
    if not p.is_file():
        return {}
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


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
    allowed_ingress_peers: frozenset[str] = field(
        default_factory=lambda: INGRESS_ALLOWED_PEERS
    )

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

        return cls(
            cookie_name=cookie_name,
            secret_file=secret_file,
            options_file=options_file,
            oidc_enabled=bool(_get("oidc_enabled", False)),
            oidc_force_sso=bool(_get("oidc_force_sso", False)),
            oidc_seamless_sso=bool(_get("oidc_seamless_sso", True)),
            oidc_provider_name=str(_get("oidc_provider_name", "SSO via OIDC")),
            oidc_issuer_url=str(_get("oidc_issuer_url", "")).rstrip("/"),
            oidc_client_id=str(_get("oidc_client_id", "")),
            oidc_client_secret=str(_get("oidc_client_secret", "")),
            oidc_redirect_uri=str(_get("oidc_redirect_uri", "")),
            oidc_scopes=str(_get("oidc_scopes", "openid profile email groups")).strip()
            or "openid profile email groups",
            oidc_allowed_emails=tuple(
                e.lower() for e in _parse_str_tuple(_get("oidc_allowed_emails", ()))
            ),
            oidc_allowed_groups=tuple(
                g.lower() for g in _parse_str_tuple(_get("oidc_allowed_groups", ()))
            ),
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
        env_sec = (
            os.environ.get("ADDON_SESSION_SECRET", "").strip()
            or os.environ.get("AGY_SESSION_SECRET", "").strip()
        )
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
        except OSError:
            pass
        self._secret_cache = generated.encode("utf-8")
        return self._secret_cache

    def is_ingress_peer(self, remote_ip: str | None) -> bool:
        """Return True if the TCP peer IP is HA Supervisor Ingress or loopback."""
        if not remote_ip:
            return False
        return remote_ip.strip() in self.config.allowed_ingress_peers

    def is_auth_required(
        self, remote_ip: str | None, *, has_ingress_header: bool = False
    ) -> bool:
        """Determine whether an incoming request requires user authentication."""
        if self.is_ingress_peer(remote_ip) and (
            has_ingress_header or not self.config.oidc_force_sso
        ):
            return False
        return bool(self.config.oidc_enabled or self.config.local_admin_password)

    def sign_session(self, subject: str) -> str:
        """Create an HMAC-SHA256 signed session cookie token."""
        payload = json.dumps(
            {"sub": subject, "exp": int(time.time()) + self.config.session_ttl_seconds},
            separators=(",", ":"),
        ).encode("utf-8")
        b64 = base64.urlsafe_b64encode(payload).decode("ascii").rstrip("=")
        sig = hmac.new(
            self._session_secret(), b64.encode("ascii"), hashlib.sha256
        ).hexdigest()
        return f"{b64}.{sig}"

    def verify_session(self, token: str | None) -> dict[str, Any] | None:
        """Verify an HMAC-SHA256 signed session cookie token."""
        if not token or "." not in token:
            return None
        b64, sig = token.rsplit(".", 1)
        expected = hmac.new(
            self._session_secret(), b64.encode("ascii"), hashlib.sha256
        ).hexdigest()
        if not hmac.compare_digest(sig, expected):
            return None
        padded = b64 + "=" * (-len(b64) % 4)
        try:
            payload = json.loads(base64.urlsafe_b64decode(padded).decode("utf-8"))
        except (ValueError, UnicodeDecodeError):
            return None
        if not isinstance(payload, dict) or int(payload.get("exp", 0)) < int(
            time.time()
        ):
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
            (
                k
                for k in jwks.get("keys", [])
                if k.get("kty") == "RSA" and (not kid or k.get("kid") == kid)
            ),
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

    def create_oidc_state(
        self, redirect_after: str = "/", *, redirect_uri: str | None = None
    ) -> tuple[str, str]:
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

    def build_authorize_url(
        self, authorization_endpoint: str, state: str, nonce: str
    ) -> str:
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
                base64.urlsafe_b64encode(hashlib.sha256(verifier.encode("ascii")).digest())
                .rstrip(b"=")
                .decode("ascii")
            )
            query["code_challenge"] = challenge
            query["code_challenge_method"] = "S256"
        params = urlencode(query)
        sep = "&" if "?" in authorization_endpoint else "?"
        return f"{authorization_endpoint}{sep}{params}"

    async def exchange_code(
        self, session: aiohttp.ClientSession, code: str, state: str
    ) -> dict[str, Any] | None:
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


class SupervisorOidcAutoConfigurator:
    """Auto-detect hass-oidc-server via Supervisor Core API and register OIDC clients."""

    def __init__(
        self,
        supervisor_url: str = "http://supervisor",
        supervisor_token: str | None = None,
    ) -> None:
        self.supervisor_url = supervisor_url.rstrip("/")
        self._token = supervisor_token

    def _get_token(self) -> str:
        return (
            self._token
            if self._token is not None
            else os.environ.get("SUPERVISOR_TOKEN", "")
        ).strip()

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self._get_token()}",
            "Content-Type": "application/json",
        }

    async def detect_oidc_provider(self, session: aiohttp.ClientSession) -> bool:
        """Return True if oidc_provider domain is loaded in Home Assistant Core."""
        if not self._get_token():
            return False
        try:
            async with session.get(
                f"{self.supervisor_url}/core/api/services",
                headers=self._headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                if resp.status != 200:
                    return False
                services = await resp.json()
                return any(
                    isinstance(d, dict) and d.get("domain") == "oidc_provider"
                    for d in services
                )
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return False

    async def ensure_oidc_client(
        self,
        session: aiohttp.ClientSession,
        *,
        client_name: str,
        redirect_uris: list[str],
        cache_file: str = "/data/oidc_client.json",
        consent_required: bool = False,
    ) -> dict[str, str] | None:
        """Return cached or newly registered OIDC client credentials from oidc_provider."""
        cached = load_addon_options(cache_file)
        if (
            cached.get("oidc_client_id")
            and cached.get("oidc_client_secret")
            and cached.get("oidc_issuer_url")
        ):
            return {k: str(v) for k, v in cached.items()}

        if not await self.detect_oidc_provider(session):
            return None

        payload = {
            "client_name": client_name,
            "redirect_uris": ",".join(redirect_uris),
            "consent_required": consent_required,
        }
        try:
            async with session.post(
                f"{self.supervisor_url}/core/api/services/oidc_provider/register_client?return_response",
                headers=self._headers(),
                json=payload,
                timeout=aiohttp.ClientTimeout(total=10),
            ) as resp:
                if resp.status != 200:
                    return None
                data = await resp.json()
        except (aiohttp.ClientError, TimeoutError, ValueError):
            return None

        service_resp = (
            data.get("service_response", data) if isinstance(data, dict) else {}
        )
        client_id = str(service_resp.get("client_id") or "").strip()
        client_secret = str(service_resp.get("client_secret") or "").strip()
        issuer_url = (
            str(service_resp.get("issuer_url") or service_resp.get("issuer") or "")
            .strip()
            .rstrip("/")
        )
        if not client_id or not client_secret:
            return None

        creds = {
            "oidc_enabled": "true",
            "oidc_issuer_url": issuer_url,
            "oidc_client_id": client_id,
            "oidc_client_secret": client_secret,
            "oidc_redirect_uri": redirect_uris[0] if redirect_uris else "",
        }
        path = Path(cache_file)
        path.parent.mkdir(parents=True, exist_ok=True)
        payload = json.dumps(creds, indent=2)
        if os.name != "nt":
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                handle.write(payload)
        else:
            path.write_text(payload, encoding="utf-8")
        return creds

    @staticmethod
    def build_oauth2_proxy_env(
        creds: dict[str, str],
        *,
        upstream_url: str = "http://127.0.0.1:80",
        bypass_paths: str = "/api,/webhook,/mcp,/ws,/health",
        cookie_name: str = "_jarvis_sso",
        cookie_refresh: str = "0",
        scope: str = "openid profile email groups",
        oidc_groups_claim: str = "groups",
        redis_connection_url: str = "",
        allowed_groups: tuple[str, ...] | list[str] = (),
    ) -> dict[str, str]:
        """Generate OAuth2-Proxy environment variables for nginx/apache2 add-ons."""
        env = {
            "OAUTH2_PROXY_PROVIDER": "oidc",
            "OAUTH2_PROXY_OIDC_ISSUER_URL": creds.get("oidc_issuer_url", ""),
            "OAUTH2_PROXY_CLIENT_ID": creds.get("oidc_client_id", ""),
            "OAUTH2_PROXY_CLIENT_SECRET": creds.get("oidc_client_secret", ""),
            "OAUTH2_PROXY_REDIRECT_URL": creds.get("oidc_redirect_uri", ""),
            "OAUTH2_PROXY_UPSTREAMS": upstream_url,
            "OAUTH2_PROXY_SKIP_AUTH_ROUTES": bypass_paths,
            "OAUTH2_PROXY_COOKIE_NAME": cookie_name,
            "OAUTH2_PROXY_COOKIE_REFRESH": cookie_refresh,
            "OAUTH2_PROXY_SCOPE": scope,
            "OAUTH2_PROXY_OIDC_GROUPS_CLAIM": oidc_groups_claim,
            "OAUTH2_PROXY_CODE_CHALLENGE_METHOD": "S256",
        }
        if redis_connection_url:
            env["OAUTH2_PROXY_SESSION_STORE_TYPE"] = "redis"
            env["OAUTH2_PROXY_REDIS_CONNECTION_URL"] = redis_connection_url
        if allowed_groups:
            env["OAUTH2_PROXY_ALLOWED_GROUPS"] = ",".join(allowed_groups)
        return env
