"""Supervisor discovery, version caching, and i18n loading helpers."""

from __future__ import annotations

import asyncio
import contextlib
import json
import logging
import os
import socket
import time
from typing import Any

import aiohttp

_LOGGER = logging.getLogger("traderepublic-addon")

_CACHED_ADDON_VERSION: str | None = None
_CACHED_ADDON_HOSTNAME: str | None = None
_INTEGRATION_VERSION_CACHE: tuple[float, str] = (0.0, "—")


async def fetch_supervisor_self_info() -> dict[str, Any]:
    """Fetch add-on metadata asynchronously from Supervisor without blocking the event loop."""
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
                return payload.get("data") or {}
    except Exception as exc:  # noqa: BLE001
        _LOGGER.debug("Could not fetch Supervisor self info: %s", exc)
    return {}


async def refresh_supervisor_cache() -> None:
    """Populate cached add-on version and hostname from Supervisor."""
    global _CACHED_ADDON_VERSION, _CACHED_ADDON_HOSTNAME
    info = await fetch_supervisor_self_info()
    ver = info.get("version")
    if ver and str(ver).strip() not in ("unknown", "0.1.0", ""):
        _CACHED_ADDON_VERSION = str(ver).strip()
    hostname = info.get("hostname")
    if hostname and str(hostname).strip():
        _CACHED_ADDON_HOSTNAME = str(hostname).strip()


async def register_supervisor_discovery() -> None:
    """Register service with Home Assistant Supervisor discovery endpoint if running as Add-on."""
    supervisor_token = os.getenv("SUPERVISOR_TOKEN")
    if not supervisor_token:
        _LOGGER.debug("No SUPERVISOR_TOKEN found, running outside Supervisor")
        return

    if not _CACHED_ADDON_HOSTNAME:
        await refresh_supervisor_cache()

    host_name = _CACHED_ADDON_HOSTNAME or socket.gethostname() or "edfe50eb-traderepublic"
    port = int(os.getenv("PORT", "8095"))
    headers = {
        "Authorization": f"Bearer {supervisor_token}",
        "Content-Type": "application/json",
    }
    services = ("finance_hub", "traderepublic")
    pending = list(services)
    for attempt in range(10):
        await asyncio.sleep(5)
        still_pending: list[str] = []
        for service in pending:
            payload = {
                "service": service,
                "config": {
                    "host": host_name,
                    "port": port,
                },
            }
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
                            "Registered Supervisor discovery service=%s (host=%s, port=%s)",
                            service,
                            host_name,
                            port,
                        )
                        continue
                    resp_txt = await resp.text()
                    _LOGGER.debug(
                        "Supervisor discovery %s response (attempt %s) [%s]: %s",
                        service,
                        attempt + 1,
                        resp.status,
                        resp_txt,
                    )
                    still_pending.append(service)
            except Exception as exc:
                _LOGGER.debug(
                    "Could not notify Supervisor discovery %s (attempt %s): %s",
                    service,
                    attempt + 1,
                    exc,
                )
                still_pending.append(service)
        pending = still_pending
        if not pending:
            break


def get_addon_version() -> str:
    """Retrieve the cached Trade Republic add-on version without blocking I/O."""
    if _CACHED_ADDON_VERSION:
        return _CACHED_ADDON_VERSION

    for env_key in ("ADDON_VERSION", "APP_VERSION"):
        env_val = os.getenv(env_key)
        if env_val and env_val.strip() not in ("unknown", "0.1.0", "1.0.0", ""):
            return env_val.strip()

    for path in [
        "/opt/traderepublic/config.yaml",
        "config.yaml",
        "/config.yaml",
        os.path.join(os.path.dirname(__file__), "..", "config.yaml"),
    ]:
        if os.path.exists(path):
            with contextlib.suppress(Exception):
                with open(path, encoding="utf-8") as f:
                    for line in f:
                        if line.startswith("version:"):
                            parsed = line.split(":", 1)[1].strip().strip('"').strip("'")
                            if parsed and parsed != "1.0.0":
                                return parsed

    fallback = os.getenv("APP_VERSION") or os.getenv("ADDON_VERSION")
    return fallback.strip() if fallback else "dev"


def get_integration_version() -> str:
    """Retrieve locally installed Trade Republic custom integration version (60s TTL cache)."""
    global _INTEGRATION_VERSION_CACHE
    now = time.monotonic()
    cached_ts, cached_ver = _INTEGRATION_VERSION_CACHE
    if cached_ts > 0 and (now - cached_ts) < 60.0:
        return cached_ver

    ha_cfg = os.getenv("HA_CONFIG_ROOT", "/config")
    candidates = [
        os.path.join(ha_cfg, "custom_components", "finance_hub", "manifest.json"),
        "/config/custom_components/finance_hub/manifest.json",
        "/homeassistant/custom_components/finance_hub/manifest.json",
        os.path.join(ha_cfg, "custom_components", "traderepublic", "manifest.json"),
        "/config/custom_components/traderepublic/manifest.json",
        "/homeassistant/custom_components/traderepublic/manifest.json",
        "custom_components/traderepublic/manifest.json",
        "../ha-traderepublic/custom_components/traderepublic/manifest.json",
        os.path.join(
            os.path.dirname(__file__),
            "..",
            "..",
            "ha-traderepublic",
            "custom_components",
            "traderepublic",
            "manifest.json",
        ),
    ]
    resolved = "—"
    for path in candidates:
        if os.path.exists(path):
            with contextlib.suppress(Exception):
                with open(path, encoding="utf-8") as f:
                    manifest = json.load(f)
                    ver = manifest.get("version")
                    if ver:
                        resolved = str(ver).strip()
                        break

    _INTEGRATION_VERSION_CACHE = (now, resolved)
    return resolved


def load_all_i18n(static_dir: str) -> dict[str, Any]:
    """Load all JSON translation dictionaries under static_dir/i18n."""
    all_i18n: dict[str, Any] = {}
    i18n_dir = os.path.join(static_dir, "i18n")
    if os.path.exists(i18n_dir):
        for lang_file in os.listdir(i18n_dir):
            if lang_file.endswith(".json"):
                lang_code = lang_file[:-5]
                with contextlib.suppress(Exception):
                    with open(os.path.join(i18n_dir, lang_file), encoding="utf-8") as f:
                        all_i18n[lang_code] = json.load(f)
    return all_i18n
