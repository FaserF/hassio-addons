"""Validation, URL/JSON helpers, and MCP probing utilities for app_integrations."""

from __future__ import annotations

import json
import logging
import os
import re
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any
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
    """Return True if slug refers to this add-on itself or is empty."""
    norm = (slug or "").strip().lower()
    if not norm:
        return True
    if self_slug and norm == self_slug.strip().lower():
        return True
    return norm == "antigravity_mobile" or norm.endswith("_antigravity_mobile")


def validate_app_slug(slug: Any) -> str:
    """Validate and normalize a single Supervisor app slug."""
    if not isinstance(slug, str):
        raise ValueError("App slug must be text")
    clean = slug.strip().lower()
    if not APP_SLUG_RE.match(clean) or clean == "self" or is_self_app_slug(clean):
        raise ValueError(f"Invalid app slug: '{slug}'")
    return clean


def validate_allowed_apps(value: Any) -> list[str]:
    """Validate and deduplicate a list of allowed Supervisor app slugs."""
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
    except (FileNotFoundError, OSError, json.JSONDecodeError) as exc:
        logger.debug("Could not read JSON dict from %s: %s", path, exc)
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
        logger.debug("MCP response was not single JSON; scanning SSE lines")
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
    cand = raw if raw else slug.replace("_", "-").strip().lower()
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
    return parts.path in GENERIC_MCP_PATHS or bool(_PRIVATE_PATH_RE.fullmatch(parts.path))


def _has_custom_mcp_fields(entry: dict[str, Any]) -> bool:
    if entry.get("headers") or entry.get("command") or entry.get("args") or entry.get("env"):
        return True
    return not set(entry.keys()).issubset({"disabled", "serverUrl"})


def collect_ports(info: dict[str, Any], default_ports: tuple[int, ...] = ()) -> list[int]:
    """Collect candidate internal TCP/UDP ports for an app."""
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


def candidate_urls(slug: str, info: dict[str, Any], profile: AppMcpProfile | None) -> list[str]:
    """Build candidate internal HTTP MCP URLs for an app."""
    hostname = _validated_internal_hostname(info, slug)
    if not hostname:
        return []
    if profile is not None:
        ports = collect_ports(info, profile.default_ports)
        return [f"http://{hostname}:{port}{profile.mcp_path}" for port in ports]
    ports = collect_ports(info)
    return [f"http://{hostname}:{port}{path}" for port in ports for path in GENERIC_MCP_PATHS]


def is_managed_server(
    entry: Any,
    slug: str,
    hostname: str,
    profile: AppMcpProfile | None,
    managed_map: dict[str, str] | None = None,
    mcp_name: str = "",
) -> bool:
    """Return True if an mcpServers entry was auto-managed for this app."""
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


def extract_ha_mcp_paths(logs: str, info: dict[str, Any]) -> list[str]:
    """Extract private MCP endpoint paths from app options or recent logs."""
    paths: list[str] = []
    opts = info.get("options") if isinstance(info.get("options"), dict) else {}
    for key in ("secret_path", "mcp_secret_path"):
        val = opts.get(key)
        if isinstance(val, str):
            cleaned = "/" + val.strip().lstrip("/")
            if _PRIVATE_PATH_RE.fullmatch(cleaned) and cleaned not in paths:
                paths.append(cleaned)
    clean_logs = _ANSI_RE.sub("", logs or "")
    for match in reversed(_PRIVATE_PATH_RE.findall(clean_logs)):
        if match not in paths:
            paths.append(match)
    return paths


async def default_supervisor_http_get(supervisor_url: str, supervisor_token: str, path: str) -> tuple[int, Any]:
    """Perform a bounded GET against the Home Assistant Supervisor API."""
    import aiohttp

    headers = {"Authorization": f"Bearer {supervisor_token}"}
    timeout = aiohttp.ClientTimeout(total=10, sock_connect=2)
    is_logs = path.rstrip("/").endswith("/logs")
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.get(f"{supervisor_url}{path}", headers=headers) as resp:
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


async def default_mcp_probe(url: str) -> int:
    """Send an MCP initialize probe and return HTTP status (200 only if valid JSON-RPC)."""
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
    except Exception as exc:
        logger.debug("MCP probe failed for %s: %s", _mask_url(url), exc)
        return 0
