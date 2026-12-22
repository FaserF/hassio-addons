"""OIDC token verification, claim checks, and Supervisor auto-registration."""

from __future__ import annotations

import base64
import hashlib
import json
import logging
import os
import time
from pathlib import Path
from typing import Any

import aiohttp

logger = logging.getLogger(__name__)


def load_addon_options(options_path: str = "/data/options.json") -> dict[str, Any]:
    """Load HA Supervisor /data/options.json safely."""
    p = Path(options_path)
    if not p.is_file():
        return {}
    try:
        data = json.loads(p.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError) as exc:
        logger.debug("Failed loading options from %s: %s", p, exc)
        return {}


def b64u_decode(segment: str) -> bytes:
    """Decode an unpadded base64url segment."""
    return base64.urlsafe_b64decode(segment + "=" * (-len(segment) % 4))


def verify_rs256_id_token(
    token: str,
    jwks: dict[str, Any],
    *,
    issuer_url: str,
    client_id: str,
    nonce: str | None = None,
) -> dict[str, Any] | None:
    """Verify an RS256 OIDC ID token using JWKS (iss, aud, exp, optional nonce)."""
    parts = token.split(".")
    if len(parts) != 3:
        return None
    try:
        hdr = json.loads(b64u_decode(parts[0]).decode("utf-8"))
        claims = json.loads(b64u_decode(parts[1]).decode("utf-8"))
        sig = b64u_decode(parts[2])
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
    n = int.from_bytes(b64u_decode(key["n"]), "big")
    e = int.from_bytes(b64u_decode(key["e"]), "big")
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
    if str(claims.get("iss") or "").rstrip("/") != issuer_url.rstrip("/"):
        return None
    aud = claims.get("aud")
    if not (aud == client_id or (isinstance(aud, list) and client_id in aud)):
        return None
    if nonce is not None and claims.get("nonce") != nonce:
        return None
    return claims


def is_claims_allowed(
    claims: dict[str, Any],
    *,
    allowed_emails: tuple[str, ...],
    allowed_groups: tuple[str, ...],
) -> bool:
    """Check verified ID token claims against optional email and group allowlists."""
    if allowed_emails:
        raw_emails: list[str] = []
        if claims.get("email"):
            raw_emails.append(str(claims["email"]).strip().lower())
        if isinstance(claims.get("emails"), list):
            raw_emails.extend(str(e).strip().lower() for e in claims["emails"] if e)
        if not any(e in allowed_emails for e in raw_emails):
            return False
    if allowed_groups:
        raw_groups = claims.get("groups") or []
        groups = {str(g).strip().lower() for g in raw_groups} if isinstance(raw_groups, list) else set()
        if not any(g in allowed_groups for g in groups):
            return False
    return True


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
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            logger.debug("OIDC provider detection failed: %s", exc)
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
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            logger.debug("OIDC client registration failed: %s", exc)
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
