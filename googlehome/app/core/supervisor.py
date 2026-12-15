"""Supervisor integration, auth guard, discovery, and auto-stop management."""

import asyncio
import json
import logging
import os
import socket
import time
from typing import Any

import aiohttp
from fastapi import HTTPException, Request, Security
from fastapi.security.api_key import APIKeyHeader

from .constants import DATA_DIR, DEFAULT_PORT

_LOGGER = logging.getLogger("googlehome-addon.supervisor")

_SUPERVISOR_TOKEN = os.getenv("SUPERVISOR_TOKEN", "")
_api_key_header = APIKeyHeader(name="Authorization", auto_error=False)

_CACHED_ADDON_VERSION: str | None = None
_CACHED_ADDON_HOSTNAME: str | None = None
_CACHED_ADDON_SLUG: str | None = None
_LAST_ACTIVITY_TIME: float = time.time()


def update_activity_timestamp() -> None:
    """Record user/API activity to reset the auto-stop inactivity timer."""
    global _LAST_ACTIVITY_TIME
    _LAST_ACTIVITY_TIME = time.time()


def get_addon_options() -> dict[str, Any]:
    """Read add-on configuration options from /data/options.json."""
    options_path = os.path.join(DATA_DIR, "options.json")
    if os.path.exists(options_path):
        try:
            with open(options_path, encoding="utf-8") as f:
                data = json.load(f)
                return data if isinstance(data, dict) else {}
        except Exception as err:
            _LOGGER.warning("Could not read options.json: %s", err)
    return {}


def get_auto_stop_timeout_minutes() -> int:
    """Retrieve auto-stop timeout in minutes (default 60, 0 to disable)."""
    env_val = os.getenv("AUTO_STOP_TIMEOUT")
    if env_val and env_val.isdigit():
        return int(env_val)
    options = get_addon_options()
    val = options.get("auto_stop_timeout")
    if val is not None:
        try:
            return int(val)
        except (ValueError, TypeError) as err:
            _LOGGER.debug("Invalid auto_stop_timeout value %r: %s", val, err)
    return 60


async def _fetch_supervisor_self_info() -> dict[str, Any]:
    """Fetch add-on metadata asynchronously from Supervisor."""
    supervisor_token = os.getenv("SUPERVISOR_TOKEN")
    if not supervisor_token:
        return {}
    try:
        async with (
            aiohttp.ClientSession(timeout=aiohttp.ClientTimeout(total=3)) as session,
            session.get(
                "http://supervisor/addons/self/info",
                headers={"Authorization": f"Bearer {supervisor_token}"},
            ) as resp,
        ):
            if resp.status == 200:
                payload = await resp.json()
                data = payload.get("data")
                return data if isinstance(data, dict) else {}
    except Exception as err:
        _LOGGER.debug("Could not fetch Supervisor self info: %s", err)
    return {}


async def refresh_supervisor_cache() -> None:
    """Populate cached add-on version, hostname, and slug from Supervisor."""
    global _CACHED_ADDON_VERSION, _CACHED_ADDON_HOSTNAME, _CACHED_ADDON_SLUG
    info = await _fetch_supervisor_self_info()
    ver = info.get("version")
    if ver and str(ver).strip() not in ("unknown", "0.1.0", ""):
        _CACHED_ADDON_VERSION = str(ver).strip()
    hostname = info.get("hostname")
    if hostname and str(hostname).strip():
        _CACHED_ADDON_HOSTNAME = str(hostname).strip()
    slug = info.get("slug")
    if slug and str(slug).strip():
        _CACHED_ADDON_SLUG = str(slug).strip()


def get_addon_version() -> str:
    """Return cached add-on version or fallback from environment / config.yaml."""
    if _CACHED_ADDON_VERSION:
        return _CACHED_ADDON_VERSION

    for env_key in ("ADDON_VERSION", "APP_VERSION"):
        env_val = os.getenv(env_key)
        if env_val and env_val.strip() not in ("unknown", "0.1.0", ""):
            return env_val.strip()

    for path in [
        "/opt/googlehome/config.yaml",
        "config.yaml",
        "/config.yaml",
        os.path.join(os.path.dirname(__file__), "..", "..", "config.yaml"),
    ]:
        if os.path.exists(path):
            try:
                with open(path, encoding="utf-8") as f:
                    for line in f:
                        if line.startswith("version:"):
                            parsed = line.split(":", 1)[1].strip().strip('"').strip("'")
                            if parsed and parsed != "0.1.0":
                                return parsed
            except Exception as err:
                _LOGGER.debug("Could not read version from %s: %s", path, err)

    return "1.0.0"


def get_addon_hostname() -> str:
    """Return the resolved Supervisor hostname for container-to-container HTTP calls."""
    if _CACHED_ADDON_HOSTNAME:
        return _CACHED_ADDON_HOSTNAME
    return socket.gethostname() or "605cee21-googlehome"


def get_addon_slug() -> str:
    """Return the resolved Supervisor add-on slug."""
    if _CACHED_ADDON_SLUG:
        return _CACHED_ADDON_SLUG
    return "605cee21_googlehome"


async def require_auth(
    request: Request,
    authorization: str | None = Security(_api_key_header),
) -> None:
    """Enforce internal HA Docker network, Supervisor token, or Ingress auth."""
    client_ip = request.client.host if request.client else ""
    if (
        client_ip in ("127.0.0.1", "::1", "localhost", "testclient")
        or client_ip.startswith("172.30.")
        or client_ip.startswith("172.17.")
    ):
        return

    token = os.getenv("SUPERVISOR_TOKEN") or _SUPERVISOR_TOKEN
    if token and authorization == f"Bearer {token}":
        return

    if (
        request.headers.get("X-Forwarded-Prefix")
        or request.headers.get("x-forwarded-prefix")
        or request.headers.get("X-Ingress-Path")
        or request.headers.get("x-ingress-path")
    ):
        return

    raise HTTPException(status_code=403, detail="Forbidden: Internal network or Ingress required")


async def register_supervisor_discovery() -> None:
    """Register the google_home discovery payload with Home Assistant Supervisor."""
    supervisor_token = os.getenv("SUPERVISOR_TOKEN")
    if not supervisor_token:
        _LOGGER.debug("No SUPERVISOR_TOKEN found, running standalone")
        return

    if not _CACHED_ADDON_HOSTNAME or not _CACHED_ADDON_SLUG:
        await refresh_supervisor_cache()

    host_name = get_addon_hostname()
    slug = get_addon_slug()
    port = int(os.getenv("PORT", str(DEFAULT_PORT)))
    headers = {
        "Authorization": f"Bearer {supervisor_token}",
        "Content-Type": "application/json",
    }
    payload = {
        "service": "google_home",
        "config": {
            "host": host_name,
            "port": port,
            "slug": slug,
        },
    }
    for attempt in range(10):
        await asyncio.sleep(3)
        try:
            async with (
                aiohttp.ClientSession() as session,
                session.post(
                    "http://supervisor/discovery",
                    json=payload,
                    headers=headers,
                    timeout=aiohttp.ClientTimeout(total=5),
                ) as resp,
            ):
                if resp.status in (200, 201):
                    _LOGGER.info(
                        "Successfully announced google_home discovery to Supervisor (host=%s, slug=%s)",
                        host_name,
                        slug,
                    )
                    return
                resp_txt = await resp.text()
                _LOGGER.debug(
                    "Supervisor discovery attempt %s returned HTTP %s: %s",
                    attempt + 1,
                    resp.status,
                    resp_txt,
                )
        except Exception as err:
            _LOGGER.debug("Discovery announce retry %s: %s", attempt + 1, err)


async def auto_stop_inactivity_worker() -> None:
    """Monitor inactivity and trigger add-on shutdown after timeout."""
    _LOGGER.info("Starting auto-stop inactivity monitor...")
    while True:
        await asyncio.sleep(30)
        timeout_min = get_auto_stop_timeout_minutes()
        if timeout_min <= 0:
            continue

        idle_duration = time.time() - _LAST_ACTIVITY_TIME
        if idle_duration >= timeout_min * 60:
            _LOGGER.warning(
                "Add-on inactive for %s minutes (threshold: %s min). Initiating graceful shutdown via Supervisor...",
                int(idle_duration // 60),
                timeout_min,
            )
            supervisor_token = os.getenv("SUPERVISOR_TOKEN")
            if supervisor_token:
                try:
                    async with (
                        aiohttp.ClientSession() as session,
                        session.post(
                            "http://supervisor/addons/self/stop",
                            headers={"Authorization": f"Bearer {supervisor_token}"},
                            timeout=aiohttp.ClientTimeout(total=5),
                        ) as resp,
                    ):
                        _LOGGER.info("Supervisor stop response: status %s", resp.status)
                except Exception as err:
                    _LOGGER.error("Failed to request Supervisor stop: %s", err)
            else:
                _LOGGER.info("Standalone mode: auto-stop threshold reached.")
            break
