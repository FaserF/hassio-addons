"""Standardized OIDC SSO, local break-glass password, and HA Ingress peer-trust auth.

Framework-agnostic core designed for FastAPI / Starlette / aiohttp Home Assistant
add-ons from ``FaserF/repo-template``.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import ipaddress
import json
import logging
import os
import secrets
import time
from collections.abc import Mapping
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import urlencode

import aiohttp

logger = logging.getLogger("antigravity.addon_auth")

_HASSIO_BRIDGE_NET = ".".join(("172", "30", "32", "0")) + "/23"
INGRESS_ALLOWED_NETWORKS: tuple[ipaddress.IPv4Network | ipaddress.IPv6Network, ...] = (
    ipaddress.ip_network(_HASSIO_BRIDGE_NET),
    ipaddress.ip_network("127.0.0.0/8"),
    ipaddress.ip_network("::1/128"),
)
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
            local_admin_password=str(_get("local_admin_password", "")),
        )


class AddonAuthManager:
    """Handles HMAC session cookies, Ingress peer checks, local password, and OIDC."""

    def __init__(self, config: AddonAuthConfig) -> None:
        self.config = config
        self._states: dict[str, tuple[float, str, str]] = {}
        self._disco_cache: dict[str, tuple[float, dict[str, Any]]] = {}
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
        """Return True if the TCP peer IP is HA Supervisor/Core/sibling bridge or loopback."""
        if not remote_ip:
            return False
        raw = remote_ip.strip()
        if raw in self.config.allowed_ingress_peers:
            return True
        try:
            addr = ipaddress.ip_address(raw)
        except ValueError:
            return False
        if isinstance(addr, ipaddress.IPv6Address) and addr.ipv4_mapped is not None:
            addr = addr.ipv4_mapped
        return any(addr in net for net in INGRESS_ALLOWED_NETWORKS)

    def is_auth_required(self, remote_ip: str | None, *, has_ingress_header: bool = False) -> bool:
        """Determine whether an incoming request requires user authentication."""
        if os.environ.get("AGY_DISABLE_AUTH", "").strip().lower() in ("1", "true", "yes", "on"):
            return False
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
        api_prefixes: tuple[str, ...] = (
            "/api/",
            "/cluster/",
            "/status",
            "/accounts/",
            "/switch",
            "/resume",
            "/config/",
            "/update",
            "/restart",
        ),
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
        async with session.get(url, timeout=aiohttp.ClientTimeout(total=10)) as resp:
            resp.raise_for_status()
            data = await resp.json()
        self._disco_cache[issuer] = (now, data)
        return dict(data)

    def create_oidc_state(self, redirect_after: str = "/") -> tuple[str, str]:
        """Generate (state, nonce) pair for OIDC authorization code flow."""
        now = time.time()
        expired = [k for k, (ts, _, _) in self._states.items() if now - ts > 600]
        for k in expired:
            del self._states[k]
        state = secrets.token_urlsafe(24)
        nonce = secrets.token_urlsafe(16)
        self._states[state] = (now, nonce, redirect_after)
        return state, nonce

    def pop_oidc_state(self, state: str) -> tuple[str, str] | None:
        """Validate and consume an OIDC state token, returning (nonce, redirect_after)."""
        entry = self._states.pop(state, None)
        if not entry or time.time() - entry[0] > 600:
            return None
        return entry[1], entry[2]

    def build_authorize_url(self, authorization_endpoint: str, state: str, nonce: str) -> str:
        """Build OIDC authorization redirect URL."""
        params = urlencode(
            {
                "response_type": "code",
                "client_id": self.config.oidc_client_id,
                "redirect_uri": self.config.oidc_redirect_uri,
                "scope": "openid profile email",
                "state": state,
                "nonce": nonce,
            }
        )
        sep = "&" if "?" in authorization_endpoint else "?"
        return f"{authorization_endpoint}{sep}{params}"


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
        return (self._token if self._token is not None else os.environ.get("SUPERVISOR_TOKEN", "")).strip()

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
                return any(isinstance(d, dict) and d.get("domain") == "oidc_provider" for d in services)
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
        if cached.get("oidc_client_id") and cached.get("oidc_client_secret") and cached.get("oidc_issuer_url"):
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

        service_resp = data.get("service_response", data) if isinstance(data, dict) else {}
        client_id = str(service_resp.get("client_id") or "").strip()
        client_secret = str(service_resp.get("client_secret") or "").strip()
        issuer_url = str(service_resp.get("issuer_url") or service_resp.get("issuer") or "").strip().rstrip("/")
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
        raw_payload = json.dumps(creds, indent=2)
        if os.name != "nt":
            fd = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                handle.write(raw_payload)
        else:
            path.write_text(raw_payload, encoding="utf-8")
        return creds

    @staticmethod
    def build_oauth2_proxy_env(
        creds: dict[str, str],
        *,
        upstream_url: str = "http://127.0.0.1:80",
        bypass_paths: str = "/api,/webhook,/mcp,/ws,/health",
    ) -> dict[str, str]:
        """Generate OAuth2-Proxy environment variables for nginx/apache2 add-ons."""
        return {
            "OAUTH2_PROXY_PROVIDER": "oidc",
            "OAUTH2_PROXY_OIDC_ISSUER_URL": creds.get("oidc_issuer_url", ""),
            "OAUTH2_PROXY_CLIENT_ID": creds.get("oidc_client_id", ""),
            "OAUTH2_PROXY_CLIENT_SECRET": creds.get("oidc_client_secret", ""),
            "OAUTH2_PROXY_REDIRECT_URL": creds.get("oidc_redirect_uri", ""),
            "OAUTH2_PROXY_UPSTREAMS": upstream_url,
            "OAUTH2_PROXY_SKIP_AUTH_ROUTES": bypass_paths,
        }
