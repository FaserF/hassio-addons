"""Supervisor app (add-on) discovery, per-app allowlist gating, and auto-MCP wiring."""

from __future__ import annotations

import asyncio
import logging
import os
from pathlib import Path
from typing import Any

from app_integrations_helpers import (
    APP_SLUG_RE,
    ESPHOME_MCP_PROFILE,
    GENERIC_MCP_PATHS,
    HA_MCP_PROFILE,
    MAX_ALLOWED_APPS,
    MAX_GENERIC_PORTS,
    AppMcpProfile,
    HttpGet,
    McpProbe,
    _has_custom_mcp_fields,
    _is_internal_addon_url,
    _is_mcp_initialize_response,
    _is_valid_mcp_jsonrpc_obj,
    _mask_url,
    _read_json_dict,
    _validated_internal_hostname,
    _write_json_atomic,
    candidate_urls,
    collect_ports,
    default_mcp_probe,
    default_supervisor_http_get,
    extract_ha_mcp_paths,
    generic_mcp_name,
    is_managed_server,
    is_self_app_slug,
    match_mcp_profile,
    validate_allowed_apps,
    validate_app_slug,
)

logger = logging.getLogger("antigravity.apps")

__all__ = [
    "APP_SLUG_RE",
    "ESPHOME_MCP_PROFILE",
    "GENERIC_MCP_PATHS",
    "HA_MCP_PROFILE",
    "MAX_ALLOWED_APPS",
    "MAX_GENERIC_PORTS",
    "AppIntegrationManager",
    "AppMcpProfile",
    "HttpGet",
    "McpProbe",
    "_has_custom_mcp_fields",
    "_is_internal_addon_url",
    "_is_mcp_initialize_response",
    "_is_valid_mcp_jsonrpc_obj",
    "_mask_url",
    "_read_json_dict",
    "_validated_internal_hostname",
    "_write_json_atomic",
    "generic_mcp_name",
    "is_self_app_slug",
    "match_mcp_profile",
    "validate_allowed_apps",
    "validate_app_slug",
]


class AppIntegrationManager:
    """Discovers Home Assistant apps and wires opt-in MCP integrations."""

    def __init__(
        self,
        *,
        config_dir: Path,
        supervisor_url: str = "http://supervisor",
        supervisor_token: str = "",
        http_get: HttpGet | None = None,
        mcp_probe: McpProbe | None = None,
    ) -> None:
        self.config_dir = Path(config_dir)
        self.supervisor_url = supervisor_url.rstrip("/")
        self.supervisor_token = supervisor_token.strip()
        self._http_get = http_get or self._default_http_get
        self._mcp_probe = mcp_probe or default_mcp_probe

    @property
    def mcp_config_path(self) -> Path:
        return self.config_dir / "mcp_config.json"

    @property
    def managed_mcp_path(self) -> Path:
        return self.config_dir / "managed_app_mcp.json"

    async def _default_http_get(self, path: str) -> tuple[int, Any]:
        return await default_supervisor_http_get(self.supervisor_url, self.supervisor_token, path)

    def _read_mcp_servers(self) -> tuple[dict[str, Any], dict[str, Any]]:
        data = _read_json_dict(self.mcp_config_path)
        servers = data.get("mcpServers")
        if not isinstance(servers, dict):
            servers = {}
        return data, servers

    def _save_mcp_servers(self, data: dict[str, Any], servers: dict[str, Any]) -> None:
        data["mcpServers"] = servers
        _write_json_atomic(self.mcp_config_path, data)

    def _read_managed_mcp(self) -> tuple[bool, dict[str, str]]:
        if not self.managed_mcp_path.is_file():
            return False, {}
        raw = _read_json_dict(self.managed_mcp_path)
        managed = raw.get("managed") if isinstance(raw.get("managed"), dict) else raw
        if not isinstance(managed, dict):
            return True, {}
        return True, {
            str(k): str(v) for k, v in managed.items() if isinstance(k, str) and isinstance(v, str) and v.strip()
        }

    def _save_managed_mcp(self, managed: dict[str, str]) -> None:
        _write_json_atomic(self.managed_mcp_path, {"managed": managed})

    @staticmethod
    def _collect_ports(info: dict[str, Any], default_ports: tuple[int, ...] = ()) -> list[int]:
        return collect_ports(info, default_ports)

    @classmethod
    def _candidate_urls(cls, slug: str, info: dict[str, Any], profile: AppMcpProfile | None) -> list[str]:
        return candidate_urls(slug, info, profile)

    @staticmethod
    def _is_managed_server(
        entry: Any,
        slug: str,
        hostname: str,
        profile: AppMcpProfile | None,
        managed_map: dict[str, str] | None = None,
        mcp_name: str = "",
    ) -> bool:
        return is_managed_server(entry, slug, hostname, profile, managed_map=managed_map, mcp_name=mcp_name)

    async def get_app_info(self, slug: str) -> dict[str, Any]:
        if not self.supervisor_token:
            return {}
        status, body = await self._http_get(f"/addons/{slug}/info")
        if status != 200 or not isinstance(body, dict):
            return {}
        data = body.get("data")
        return data if isinstance(data, dict) else {}

    async def get_app_logs(self, slug: str) -> str:
        if not self.supervisor_token:
            return ""
        status, body = await self._http_get(f"/addons/{slug}/logs")
        if status != 200:
            return ""
        if isinstance(body, str):
            return body
        if isinstance(body, dict) and isinstance(body.get("data"), str):
            return body["data"]
        return ""

    @staticmethod
    def _extract_ha_mcp_paths(logs: str, info: dict[str, Any]) -> list[str]:
        return extract_ha_mcp_paths(logs, info)

    async def list_apps(self, allowed_apps: list[str]) -> list[dict[str, Any]]:
        """List installed Home Assistant apps enriched with allowlist & MCP status."""
        if not self.supervisor_token:
            return []
        status, body = await self._http_get("/addons")
        if status != 200 or not isinstance(body, dict):
            msg = body.get("message") if isinstance(body, dict) else None
            raise RuntimeError(f"Could not list Home Assistant apps ({msg or status})")

        raw_addons = (body.get("data") or {}).get("addons") if isinstance(body.get("data"), dict) else None
        if not isinstance(raw_addons, list):
            return []

        allowed_set = set(allowed_apps)
        _, mcp_servers = self._read_mcp_servers()

        apps: list[dict[str, Any]] = []
        for item in raw_addons:
            if not isinstance(item, dict):
                continue
            slug = str(item.get("slug") or "").strip().lower()
            if is_self_app_slug(slug):
                continue
            enabled = slug in allowed_set
            state = str(item.get("state") or "unknown").lower()
            profile = match_mcp_profile(slug)

            mcp_info: dict[str, Any] | None = None
            if profile is not None:
                entry = mcp_servers.get(profile.mcp_name)
                wired = isinstance(entry, dict) and not bool(entry.get("disabled", False))
                mcp_url = str(entry.get("serverUrl") or "") if isinstance(entry, dict) else ""
                mcp_info = {
                    "name": profile.mcp_name,
                    "label": profile.label,
                    "wired": wired and enabled,
                    "url": _mask_url(mcp_url) if mcp_url else "",
                }
            else:
                g_name = generic_mcp_name(slug)
                entry = mcp_servers.get(g_name)
                if isinstance(entry, dict) and _is_internal_addon_url(str(entry.get("serverUrl") or "")):
                    wired = not bool(entry.get("disabled", False))
                    mcp_url = str(entry.get("serverUrl") or "")
                    mcp_info = {
                        "name": g_name,
                        "label": str(item.get("name") or slug),
                        "wired": wired and enabled,
                        "url": _mask_url(mcp_url),
                        "generic": True,
                    }

            apps.append(
                {
                    "slug": slug,
                    "name": str(item.get("name") or slug),
                    "description": str(item.get("description") or "")[:200],
                    "version": str(item.get("version") or ""),
                    "state": state,
                    "enabled": enabled,
                    "mcp": mcp_info,
                }
            )

        apps.sort(key=lambda a: (a["name"].lower(), a["slug"]))
        return apps

    async def sync_app_mcp(self, slug: str, enabled: bool) -> dict[str, Any]:
        """Probe and wire/unwire the MCP server for one app (profiled or generic)."""
        profile = match_mcp_profile(slug)
        mcp_name = profile.mcp_name if profile is not None else generic_mcp_name(slug)
        label = profile.label if profile is not None else slug

        data, servers = self._read_mcp_servers()
        has_managed_file, managed_map = self._read_managed_mcp()
        info = await self.get_app_info(slug)
        hostname = _validated_internal_hostname(info, slug)

        if not enabled:
            existing = servers.get(mcp_name)
            if self._is_managed_server(
                existing,
                slug,
                hostname,
                profile,
                managed_map=managed_map if has_managed_file else None,
                mcp_name=mcp_name,
            ):
                servers.pop(mcp_name, None)
                self._save_mcp_servers(data, servers)
                if mcp_name in managed_map or has_managed_file:
                    managed_map.pop(mcp_name, None)
                    self._save_managed_mcp(managed_map)
                return {
                    "mcpSupported": True,
                    "status": "removed",
                    "changed": True,
                    "mcpName": mcp_name,
                    "detail": f"Removed {mcp_name} MCP server.",
                }
            return {"mcpSupported": profile is not None, "status": "off", "changed": False, "detail": ""}

        if info and str(info.get("state") or "").lower() != "started":
            if profile is not None:
                return {
                    "mcpSupported": True,
                    "status": "stopped",
                    "changed": False,
                    "detail": f"{label} is currently stopped; start it and check MCP to wire.",
                }
            return {"mcpSupported": False, "status": "stopped", "changed": False, "detail": ""}

        if not hostname:
            return {"mcpSupported": False, "status": "invalid_hostname", "changed": False, "detail": ""}

        if profile is not None and profile.log_secret_pattern:
            logs = await self.get_app_logs(slug)
            secret_paths = self._extract_ha_mcp_paths(logs, info)
            if not secret_paths:
                return {
                    "mcpSupported": True,
                    "status": "no_secret_in_logs",
                    "changed": False,
                    "detail": f"{label} is running, but no /private_... endpoint was found in its logs yet.",
                }
            ports = self._collect_ports(info, profile.default_ports)
            candidates = [f"http://{hostname}:{port}{p}" for p in secret_paths for port in ports]
        else:
            candidates = self._candidate_urls(slug, info, profile)

        if not candidates:
            return {"mcpSupported": False, "status": "none", "changed": False, "detail": ""}

        last_status = 0
        for url in candidates:
            code = await self._mcp_probe(url)
            if code == 200:
                existing_entry = servers.get(mcp_name)
                if isinstance(existing_entry, dict) and _has_custom_mcp_fields(existing_entry):
                    return {
                        "mcpSupported": True,
                        "status": "custom_preserved",
                        "changed": False,
                        "mcpName": mcp_name,
                        "url": _mask_url(str(existing_entry.get("serverUrl") or url)),
                        "detail": f"Preserved custom {mcp_name} MCP configuration.",
                    }
                new_entry = {"disabled": False, "serverUrl": url}
                changed = existing_entry != new_entry
                servers[mcp_name] = new_entry
                if changed:
                    self._save_mcp_servers(data, servers)
                if managed_map.get(mcp_name) != url or not has_managed_file:
                    managed_map[mcp_name] = url
                    self._save_managed_mcp(managed_map)
                masked = _mask_url(url)
                return {
                    "mcpSupported": True,
                    "status": "wired",
                    "changed": changed,
                    "mcpName": mcp_name,
                    "url": masked,
                    "detail": f"Wired {mcp_name} MCP ({masked}).",
                }
            if code in (401, 403):
                last_status = code
                if profile is not None:
                    break
            elif code != 0 and last_status not in (401, 403):
                last_status = code

        if last_status in (401, 403):
            hint = (
                profile.auth_hint
                if profile is not None
                else f"Found protected MCP endpoint on {slug} ({last_status}); configure credentials manually under MCP servers."
            )
            return {"mcpSupported": True, "status": "auth_required", "changed": False, "detail": hint}
        if profile is not None:
            if last_status == 404:
                return {
                    "mcpSupported": True,
                    "status": "no_mcp",
                    "changed": False,
                    "detail": f"{label} responded (404 on {profile.mcp_path}); upgrade to ESPHome 2026.10+ for built-in MCP.",
                }
            return {
                "mcpSupported": True,
                "status": "unreachable",
                "changed": False,
                "detail": f"Could not reach {label} MCP on {', '.join(_mask_url(u) for u in candidates)}.",
            }
        return {"mcpSupported": False, "status": "none", "changed": False, "detail": ""}

    async def sync_all_allowed(self, allowed_apps: list[str]) -> list[dict[str, Any]]:
        """Sync MCP servers for all currently enabled apps (and clean up disabled managed ones)."""
        results: list[dict[str, Any]] = []
        expected_mcp_names: set[str] = set()

        for slug in allowed_apps:
            profile = match_mcp_profile(slug)
            expected_mcp_names.add(profile.mcp_name if profile is not None else generic_mcp_name(slug))
            results.append({"slug": slug, **(await self.sync_app_mcp(slug, True))})

        data, servers = self._read_mcp_servers()
        has_managed_file, managed_map = self._read_managed_mcp()
        removed_any = False
        managed_changed = False
        for name, entry in list(servers.items()):
            if name == "home-assistant" or name in expected_mcp_names or not isinstance(entry, dict):
                continue
            if _has_custom_mcp_fields(entry):
                continue
            url = str(entry.get("serverUrl") or "").strip()
            if has_managed_file:
                if name in managed_map and managed_map[name] == url:
                    servers.pop(name, None)
                    managed_map.pop(name, None)
                    removed_any = True
                    managed_changed = True
                    results.append({"slug": name, "status": "removed", "changed": True})
            elif _is_internal_addon_url(url):
                servers.pop(name, None)
                removed_any = True
                results.append({"slug": name, "status": "removed", "changed": True})
        if removed_any:
            self._save_mcp_servers(data, servers)
        if not has_managed_file or managed_changed:
            self._save_managed_mcp(managed_map)

        return results


async def _cli_sync() -> int:
    options_path = Path(os.environ.get("HA_OPTIONS_PATH", "/data/options.json"))
    home = Path(os.environ.get("HOME") or "/root")
    config_dir = Path(os.environ.get("AGY_CONFIG_DIR") or (home / ".gemini" / "config"))
    token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    raw = _read_json_dict(options_path)
    raw_allowed = raw.get("allowed_apps")
    if not isinstance(raw_allowed, list):
        return 0
    try:
        allowed = validate_allowed_apps(raw_allowed)
    except ValueError as exc:
        logger.warning("Ignoring invalid allowed_apps in options.json: %s", exc)
        return 0

    mgr = AppIntegrationManager(config_dir=config_dir, supervisor_token=token)
    results = await mgr.sync_all_allowed(allowed)
    for res in results:
        if res.get("detail"):
            print(f"{res['slug']}: {res['detail']}")
    return 0


if __name__ == "__main__":
    import sys

    if "--sync" in sys.argv:
        raise SystemExit(asyncio.run(_cli_sync()))
