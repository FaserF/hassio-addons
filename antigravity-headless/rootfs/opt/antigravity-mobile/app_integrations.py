"""Supervisor app (add-on) discovery, per-app allowlist gating, and auto-MCP wiring."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Awaitable, Callable
from urllib.parse import urlsplit

logger = logging.getLogger("antigravity.apps")

APP_SLUG_RE = re.compile(r"^[a-z0-9][a-z0-9_-]{0,127}$")
_SAFE_HOSTNAME_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,62}$")
_ANSI_RE = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
_PRIVATE_PATH_RE = re.compile(r"(/private_[A-Za-z0-9_-]{12,})")
_PORT_KEY_RE = re.compile(r"^(\d+)/(?:tcp|udp)$")
MAX_ALLOWED_APPS = 100
GENERIC_MCP_PATHS = ("/api/mcp", "/mcp")
MAX_GENERIC_PORTS = 4
_MAX_HTTP_LOG_BYTES = 512 * 1024
_MAX_HTTP_JSON_BYTES = 2 * 1024 * 1024

HttpGet = Callable[[str], Awaitable[tuple[int, Any]]]
McpProbe = Callable[[str], Awaitable[int]]


@dataclass(frozen=True)
class AppMcpProfile:
    """Known built-in MCP server profile for a Home Assistant app (add-on)."""

    key: str
    mcp_name: str
    label: str
    default_ports: tuple[int, ...]
    mcp_path: str
    auth_hint: str
    log_secret_pattern: bool = False


ESPHOME_MCP_PROFILE = AppMcpProfile(
    key="esphome",
    mcp_name="esphome",
    label="ESPHome Device Builder",
    default_ports=(6052,),
    mcp_path="/api/mcp",
    auth_hint=(
        "ESPHome rejected direct MCP access (auth required). ESPHome 2026.10+ serves /api/mcp "
        "on port 6052, but Home Assistant Ingress-only auth blocks direct container calls unless "
        "external auth is disabled on ESPHome's internal port."
    ),
)

HA_MCP_PROFILE = AppMcpProfile(
    key="ha-mcp",
    mcp_name="ha-mcp",
    label="Home Assistant MCP Server (ha-mcp)",
    default_ports=(9583,),
    mcp_path="",
    auth_hint="ha-mcp rejected the discovered private MCP URL (401/403).",
    log_secret_pattern=True,
)


def match_mcp_profile(slug: str) -> AppMcpProfile | None:
    """Return a known MCP profile for an app slug, if supported."""
    norm = (slug or "").strip().lower()
    if norm == "esphome" or norm.endswith(("_esphome", "_esphome_beta", "_esphome_dev")):
        return ESPHOME_MCP_PROFILE
    if norm in ("ha_mcp", "ha-mcp") or norm.endswith(("_ha_mcp", "_ha-mcp", "_ha_mcp_beta", "_ha_mcp_dev")):
        return HA_MCP_PROFILE
    return None


def generic_mcp_name(slug: str) -> str:
    """Derive a valid agy MCP server name (<= 64 chars) from an app slug."""
    cleaned = re.sub(r"[^A-Za-z0-9_.-]+", "-", (slug or "").strip().lower()).strip(".-")
    return (cleaned or "app")[:64]


def _mask_url(url: str) -> str:
    try:
        parts = urlsplit(url)
    except ValueError:
        return url
    if not parts.scheme or not parts.netloc:
        return url
    segments = []
    for seg in parts.path.split("/"):
        if len(seg) >= 20 and re.fullmatch(r"[A-Za-z0-9_\-]+", seg):
            segments.append("…")
        else:
            segments.append(seg)
    return f"{parts.scheme}://{parts.netloc}{'/'.join(segments)}"


def is_self_app_slug(slug: str, self_slug: str = "") -> bool:
    norm = (slug or "").strip().lower()
    if not norm:
        return True
    if self_slug and norm == self_slug.strip().lower():
        return True
    return norm == "antigravity_mobile" or norm.endswith("_antigravity_mobile")


def validate_app_slug(slug: Any) -> str:
    if not isinstance(slug, str):
        raise ValueError("App slug must be text")
    clean = slug.strip().lower()
    if not APP_SLUG_RE.match(clean) or clean == "self" or is_self_app_slug(clean):
        raise ValueError(f"Invalid app slug: '{slug}'")
    return clean


def validate_allowed_apps(value: Any) -> list[str]:
    if not isinstance(value, list) or len(value) > MAX_ALLOWED_APPS:
        raise ValueError("allowed_apps must be a list of app slugs")
    out: list[str] = []
    for item in value:
        slug = validate_app_slug(item)
        if slug not in out:
            out.append(slug)
    return out


def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    payload = json.dumps(data, indent=2) + "\n"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(payload)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def _read_json_dict(path: Path) -> dict[str, Any]:
    try:
        loaded = json.loads(path.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, dict) else {}
    except (FileNotFoundError, OSError, json.JSONDecodeError):
        return {}


def _is_valid_mcp_jsonrpc_obj(obj: Any) -> bool:
    if not isinstance(obj, dict) or obj.get("jsonrpc") != "2.0" or "error" in obj:
        return False
    res = obj.get("result")
    if not isinstance(res, dict):
        return False
    return any(key in res for key in ("protocolVersion", "serverInfo", "capabilities"))


def _is_mcp_initialize_response(status: int, content_type: str, body: str) -> bool:
    if status != 200:
        return False
    ct = (content_type or "").lower()
    if "text/html" in ct:
        return False
    if ct and ("json" not in ct and "event-stream" not in ct):
        return False
    stripped = (body or "").strip()
    if not stripped or '"jsonrpc"' not in stripped:
        return False
    try:
        parsed = json.loads(stripped)
        return _is_valid_mcp_jsonrpc_obj(parsed)
    except json.JSONDecodeError:
        pass
    for line in stripped.splitlines():
        line = line.strip()
        if not line.startswith("data:"):
            continue
        payload = line[5:].strip()
        if not payload or payload == "[DONE]":
            continue
        try:
            if _is_valid_mcp_jsonrpc_obj(json.loads(payload)):
                return True
        except json.JSONDecodeError:
            continue
    return False


def _validated_internal_hostname(info: dict[str, Any], slug: str) -> str:
    raw = str(info.get("hostname") or "").strip().lower()
    if raw:
        cand = raw
    else:
        cand = slug.replace("_", "-").strip().lower()
    if not _SAFE_HOSTNAME_RE.match(cand) or cand in ("localhost", "supervisor"):
        return ""
    return cand


def _is_internal_addon_url(url: str) -> bool:
    try:
        parts = urlsplit(url)
    except ValueError:
        return False
    host = (parts.hostname or "").lower()
    if parts.scheme != "http" or not _SAFE_HOSTNAME_RE.match(host) or host in ("localhost", "supervisor"):
        return False
    return (
        parts.path in GENERIC_MCP_PATHS
        or bool(_PRIVATE_PATH_RE.fullmatch(parts.path))
    )


def _has_custom_mcp_fields(entry: dict[str, Any]) -> bool:
    if entry.get("headers") or entry.get("command") or entry.get("args") or entry.get("env"):
        return True
    return not set(entry.keys()).issubset({"disabled", "serverUrl"})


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
        self._mcp_probe = mcp_probe or self._default_mcp_probe

    @property
    def mcp_config_path(self) -> Path:
        return self.config_dir / "mcp_config.json"

    @property
    def managed_mcp_path(self) -> Path:
        return self.config_dir / "managed_app_mcp.json"

    async def _default_http_get(self, path: str) -> tuple[int, Any]:
        import aiohttp

        headers = {"Authorization": f"Bearer {self.supervisor_token}"}
        timeout = aiohttp.ClientTimeout(total=10, sock_connect=2)
        is_logs = path.rstrip("/").endswith("/logs")
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.get(f"{self.supervisor_url}{path}", headers=headers) as resp:
                if is_logs:
                    buf = bytearray()
                    async for chunk in resp.content.iter_chunked(65536):
                        buf.extend(chunk)
                        if len(buf) > _MAX_HTTP_LOG_BYTES:
                            del buf[: len(buf) - _MAX_HTTP_LOG_BYTES]
                    raw_text = bytes(buf).decode("utf-8", errors="replace")
                else:
                    raw_bytes = await resp.content.read(_MAX_HTTP_JSON_BYTES)
                    raw_text = raw_bytes.decode("utf-8", errors="replace")
                ct = (resp.headers.get("Content-Type") or "").lower()
                if "json" in ct:
                    try:
                        return resp.status, json.loads(raw_text)
                    except json.JSONDecodeError:
                        return resp.status, {"message": raw_text[:500]}
                if is_logs:
                    return resp.status, raw_text
                try:
                    return resp.status, json.loads(raw_text)
                except json.JSONDecodeError:
                    return resp.status, raw_text

    async def _default_mcp_probe(self, url: str) -> int:
        import aiohttp

        payload = {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "initialize",
            "params": {
                "protocolVersion": "2025-03-26",
                "capabilities": {},
                "clientInfo": {"name": "antigravity-mobile-probe", "version": "1.6.0"},
            },
        }
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
        }
        timeout = aiohttp.ClientTimeout(total=3, sock_connect=1.5)
        try:
            async with aiohttp.ClientSession(timeout=timeout) as session:
                async with session.post(url, json=payload, headers=headers) as resp:
                    if resp.status != 200:
                        return resp.status
                    body = (await resp.content.read(65536)).decode("utf-8", errors="replace")
                    ct = resp.headers.get("Content-Type") or ""
                    return 200 if _is_mcp_initialize_response(resp.status, ct, body) else 415
        except Exception:
            return 0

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
            str(k): str(v)
            for k, v in managed.items()
            if isinstance(k, str) and isinstance(v, str) and v.strip()
        }

    def _save_managed_mcp(self, managed: dict[str, str]) -> None:
        _write_json_atomic(self.managed_mcp_path, {"managed": managed})

    @staticmethod
    def _collect_ports(info: dict[str, Any], default_ports: tuple[int, ...] = ()) -> list[int]:
        ports: list[int] = list(default_ports)
        ingress_port = info.get("ingress_port")
        if isinstance(ingress_port, int) and 0 < ingress_port <= 65535 and ingress_port not in ports:
            ports.append(ingress_port)
        network = info.get("network")
        if isinstance(network, dict):
            for key in sorted(network.keys()):
                m = _PORT_KEY_RE.match(str(key).strip().lower())
                if m:
                    p = int(m.group(1))
                    if 0 < p <= 65535 and p not in ports:
                        ports.append(p)
        return ports[:MAX_GENERIC_PORTS]

    @classmethod
    def _candidate_urls(cls, slug: str, info: dict[str, Any], profile: AppMcpProfile | None) -> list[str]:
        hostname = _validated_internal_hostname(info, slug)
        if not hostname:
            return []
        if profile is not None:
            ports = cls._collect_ports(info, profile.default_ports)
            return [f"http://{hostname}:{port}{profile.mcp_path}" for port in ports]
        ports = cls._collect_ports(info)
        urls: list[str] = []
        for port in ports:
            for path in GENERIC_MCP_PATHS:
                urls.append(f"http://{hostname}:{port}{path}")
        return urls

    @staticmethod
    def _is_managed_server(
        entry: Any,
        slug: str,
        hostname: str,
        profile: AppMcpProfile | None,
        managed_map: dict[str, str] | None = None,
        mcp_name: str = "",
    ) -> bool:
        if not isinstance(entry, dict) or _has_custom_mcp_fields(entry):
            return False
        url = str(entry.get("serverUrl") or "").strip()
        if not url:
            return False
        if managed_map is not None and mcp_name in managed_map:
            return managed_map[mcp_name] == url
        slug_host = slug.replace("_", "-")
        valid_hosts = {h for h in (hostname, slug_host) if h and _SAFE_HOSTNAME_RE.match(h)}
        if not valid_hosts:
            return False
        try:
            parts = urlsplit(url)
        except ValueError:
            return False
        if parts.scheme != "http" or (parts.hostname or "").lower() not in valid_hosts:
            return False
        if profile is None:
            return _is_internal_addon_url(url)
        if profile.log_secret_pattern:
            return bool(_PRIVATE_PATH_RE.fullmatch(parts.path))
        return url.endswith(profile.mcp_path)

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
        paths: list[str] = []
        opts = info.get("options") if isinstance(info.get("options"), dict) else {}
        for key in ("secret_path", "mcp_secret_path"):
            val = opts.get(key)
            if isinstance(val, str):
                cleaned = "/" + val.strip().lstrip("/")
                if _PRIVATE_PATH_RE.fullmatch(cleaned) and cleaned not in paths:
                    paths.append(cleaned)
        clean_logs = _ANSI_RE.sub("", logs or "")
        matches = _PRIVATE_PATH_RE.findall(clean_logs)
        for match in reversed(matches):
            if match not in paths:
                paths.append(match)
        return paths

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
                    "detail": (
                        f"{label} is running, but no /private_... endpoint was found in its logs yet."
                    ),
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
            return {
                "mcpSupported": True,
                "status": "auth_required",
                "changed": False,
                "detail": hint,
            }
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

        # Clean up any previously managed internal add-on MCP server whose app is no longer allowed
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
