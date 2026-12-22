"""Supervisor Core API auto-configuration helper for hass-oidc-server."""

from __future__ import annotations

import json
import os
from pathlib import Path

import aiohttp

from .addon_auth_config import load_addon_options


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
        if self._token is not None:
            return self._token.strip()
        sup = os.environ.get("SUPERVISOR_TOKEN", "").strip()
        if sup:
            return sup
        return os.environ.get("AGY_HA_TOKEN", "").strip() or os.environ.get("AGY_CLUSTER_TOKEN", "").strip()

    def _core_api_base(self) -> str:
        if os.environ.get("SUPERVISOR_TOKEN", "").strip() or self._token is not None:
            return f"{self.supervisor_url}/core/api"
        ha_url = os.environ.get("AGY_HA_URL", "").strip().rstrip("/")
        return f"{ha_url}/api" if ha_url else f"{self.supervisor_url}/core/api"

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
                f"{self._core_api_base()}/services",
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
                f"{self._core_api_base()}/services/oidc_provider/register_client?return_response",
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
