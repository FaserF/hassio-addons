"""Centralized Home Assistant Supervisor discovery and companion wiring for FaserF add-ons."""

from __future__ import annotations

import asyncio
import logging
import os
import socket
from typing import Any

import aiohttp

_LOGGER = logging.getLogger("ha_addon_base.discovery")

TERMINAL_ADDON_SLUGS: dict[str, tuple[str, ...]] = {
    "paseo": ("paseo", "local_paseo"),
    "ssh": ("core_ssh", "a0d7b954_ssh"),
    "vscode": ("a0d7b954_vscode",),
}


class SupervisorDiscoveryClient:
    """Async client for Supervisor /discovery, /addons, and Core service detection."""

    def __init__(
        self,
        base_url: str = "http://supervisor",
        token: str | None = None,
    ) -> None:
        self.base_url = base_url.rstrip("/")
        self._token = token

    def _get_token(self) -> str:
        if self._token is not None:
            return self._token.strip()
        sup = os.environ.get("SUPERVISOR_TOKEN", "").strip()
        if sup:
            return sup
        return os.environ.get("AGY_HA_TOKEN", "").strip() or os.environ.get("AGY_CLUSTER_TOKEN", "").strip()

    def _is_remote_ha(self) -> bool:
        return (
            self._token is None
            and not os.environ.get("SUPERVISOR_TOKEN", "").strip()
            and bool(os.environ.get("AGY_HA_URL", "").strip())
        )

    def _core_api_base(self) -> str:
        if self._is_remote_ha():
            return f"{os.environ['AGY_HA_URL'].strip().rstrip('/')}/api"
        return f"{self.base_url}/core/api"

    def _headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self._get_token()}",
            "Content-Type": "application/json",
        }

    async def _get_json(self, session: aiohttp.ClientSession, path: str) -> dict[str, Any]:
        if not self._get_token():
            return {}
        try:
            async with session.get(
                f"{self.base_url}{path}",
                headers=self._headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                if resp.status == 200:
                    payload = await resp.json()
                    if isinstance(payload, dict):
                        return payload
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Supervisor GET %s failed: %s", path, exc)
        return {}

    async def publish_service(
        self,
        service: str,
        config: dict[str, Any],
        *,
        attempts: int = 5,
        delay_seconds: float = 2.0,
    ) -> bool:
        """Register an add-on discovery payload with Supervisor /discovery."""
        if not self._get_token():
            _LOGGER.debug("No SUPERVISOR_TOKEN; skipping discovery publish for %s", service)
            return False

        payload = {"service": service, "config": config}
        async with aiohttp.ClientSession() as session:
            for attempt in range(1, attempts + 1):
                try:
                    async with session.post(
                        f"{self.base_url}/discovery",
                        json=payload,
                        headers=self._headers(),
                        timeout=aiohttp.ClientTimeout(total=5),
                    ) as resp:
                        if resp.status in (200, 201):
                            _LOGGER.info("Published Supervisor discovery %s (attempt %d)", service, attempt)
                            return True
                except (aiohttp.ClientError, TimeoutError) as exc:
                    _LOGGER.debug("Discovery publish %s attempt %d failed: %s", service, attempt, exc)
                if attempt < attempts:
                    await asyncio.sleep(delay_seconds)
        return False

    async def list_addons(self, session: aiohttp.ClientSession | None = None) -> list[dict[str, Any]]:
        """Return installed Supervisor add-ons."""
        owns = session is None
        sess = session or aiohttp.ClientSession()
        try:
            data = await self._get_json(sess, "/addons")
            addons = data.get("data", {}).get("addons", [])
            return addons if isinstance(addons, list) else []
        finally:
            if owns:
                await sess.close()

    async def list_discovery_services(self, session: aiohttp.ClientSession | None = None) -> list[dict[str, Any]]:
        """Return Supervisor /discovery service registrations."""
        owns = session is None
        sess = session or aiohttp.ClientSession()
        try:
            data = await self._get_json(sess, "/discovery")
            services = data.get("data", {}).get("services", [])
            return services if isinstance(services, list) else []
        finally:
            if owns:
                await sess.close()

    async def list_core_services(self, session: aiohttp.ClientSession | None = None) -> list[dict[str, Any]]:
        """Return Home Assistant Core /api/services domains."""
        if not self._get_token():
            return []
        owns = session is None
        sess = session or aiohttp.ClientSession()
        try:
            async with sess.get(
                f"{self._core_api_base()}/services",
                headers=self._headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                if resp.status == 200:
                    payload = await resp.json()
                    return payload if isinstance(payload, list) else []
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Core /api/services lookup failed: %s", exc)
        finally:
            if owns:
                await sess.close()
        return []

    async def discover_remote_cluster(self, session: aiohttp.ClientSession) -> dict[str, dict[str, Any]]:
        """Query remote ha-agy-headless /api/agy_headless/discovery when SUPERVISOR_TOKEN is absent."""
        ha_url = os.environ.get("AGY_HA_URL", "").strip().rstrip("/")
        if not ha_url or not self._get_token():
            return {}
        try:
            async with session.get(
                f"{ha_url}/api/agy_headless/discovery",
                headers=self._headers(),
                timeout=aiohttp.ClientTimeout(total=5),
            ) as resp:
                if resp.status == 200:
                    payload = await resp.json()
                    if isinstance(payload, dict):
                        return {
                            str(k): dict(v)
                            for k, v in (payload.get("companions") or payload).items()
                            if isinstance(v, dict)
                        }
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            _LOGGER.debug("Remote cluster discovery failed: %s", exc)
        return {}

    async def discover_companions(self) -> dict[str, dict[str, Any]]:
        """Discover OIDC, MCPHub, Paseo, Agy, and Terminal add-ons in one pass."""
        companions: dict[str, dict[str, Any]] = {}
        async with aiohttp.ClientSession() as session:
            if self._is_remote_ha():
                remote_found, core_services = await asyncio.gather(
                    self.discover_remote_cluster(session),
                    self.list_core_services(session),
                )
                companions.update(remote_found)
                addons, discoveries = [], []
            else:
                addons, discoveries, core_services = await asyncio.gather(
                    self.list_addons(session),
                    self.list_discovery_services(session),
                    self.list_core_services(session),
                )

        for svc in discoveries:
            name = str(svc.get("service") or "").strip()
            cfg = svc.get("config")
            if name and isinstance(cfg, dict):
                companions[name] = dict(cfg)

        for addon in addons:
            slug = str(addon.get("slug") or "").strip()
            state = str(addon.get("state") or "").strip()
            if not slug or state != "started":
                continue
            hostname = slug.replace("_", "-")
            for kind, slugs in TERMINAL_ADDON_SLUGS.items():
                if any(slug == s or slug.endswith(f"_{s}") for s in slugs):
                    companions.setdefault(
                        f"terminal_{kind}",
                        {
                            "slug": slug,
                            "host": hostname,
                            "name": addon.get("name", kind),
                            "ingress": bool(addon.get("ingress")),
                        },
                    )
            if "mcphub" in slug:
                companions.setdefault("mcphub", {"slug": slug, "host": hostname, "port": 3000})

        for domain_entry in core_services:
            if isinstance(domain_entry, dict) and domain_entry.get("domain") == "oidc_provider":
                companions["oidc_provider"] = {
                    "domain": "oidc_provider",
                    "services": list((domain_entry.get("services") or {}).keys()),
                }
                break

        return companions


def build_mcp_config(
    companions: dict[str, dict[str, Any]],
    existing_config: dict[str, Any] | None = None,
    *,
    ha_mcp_url: str = "",
    ha_mcp_token: str = "",
) -> dict[str, Any]:
    """Merge auto-discovered MCPHub, Home Assistant, and Paseo MCP servers without clobbering user entries."""
    cfg = dict(existing_config or {})
    servers = dict(cfg.get("mcpServers") or {})

    mcphub = companions.get("mcphub")
    if mcphub and "mcphub" not in servers:
        host = str(mcphub.get("host") or "mcphub").strip()
        port = int(mcphub.get("port") or 3000)
        url = str(mcphub.get("url") or f"http://{host}:{port}/mcp").strip()
        entry: dict[str, Any] = {"type": "http", "url": url}
        if mcphub.get("api_key"):
            entry["headers"] = {"Authorization": f"Bearer {mcphub['api_key']}"}
        servers["mcphub"] = entry

    paseo = companions.get("paseo")
    if paseo and "paseo" not in servers:
        host = str(paseo.get("host") or "local-paseo").strip()
        port = int(paseo.get("port") or 6767)
        url = str(paseo.get("url") or f"http://{host}:{port}/mcp").strip()
        entry = {"type": "http", "url": url}
        if paseo.get("api_key"):
            entry["headers"] = {"Authorization": f"Bearer {paseo['api_key']}"}
        servers["paseo"] = entry

    if ha_mcp_url and "home-assistant" not in servers:
        ha_entry: dict[str, Any] = {"type": "http", "url": ha_mcp_url.rstrip("/")}
        if ha_mcp_token:
            ha_entry["headers"] = {"Authorization": f"Bearer {ha_mcp_token}"}
        servers["home-assistant"] = ha_entry

    cfg["mcpServers"] = servers
    return cfg


def default_addon_hostname(fallback: str = "localhost") -> str:
    """Return local container hostname for Supervisor discovery payloads."""
    return socket.gethostname() or fallback
