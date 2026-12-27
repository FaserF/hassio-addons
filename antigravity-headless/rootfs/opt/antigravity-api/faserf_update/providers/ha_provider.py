"""Home Assistant update.* provider with REST discovery, WS streaming & release_notes."""

from __future__ import annotations

import asyncio
import fnmatch
import logging
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any

import aiohttp

from ..plugin_spi import (
    CATEGORY_HOME_ASSISTANT,
    ManagedUpdateItem,
    UpdateActionResult,
    UpdateCategoryMeta,
    UpdateProviderCapabilities,
)

log = logging.getLogger(__name__)

FEATURE_INSTALL = 1
FEATURE_SPECIFIC_VERSION = 2
FEATURE_PROGRESS = 4
FEATURE_BACKUP = 8
FEATURE_RELEASE_NOTES = 16


def classify_ha_group(entity_id: str, friendly_name: str) -> str:
    hay = f"{entity_id} {friendly_name}".lower()
    if any(k in hay for k in ("home_assistant", "supervisor", "operating_system", "core_")):
        return "HA Core & OS"
    if any(k in hay for k in ("komodo", "docker", "oracle", "dell", "runner")):
        return "Servers & Komodo"
    if any(k in hay for k in ("addon", "add-on", "mcphub", "hermes", "omniroute")):
        return "Add-ons & Fleet"
    if any(k in hay for k in ("firmware", "esp", "tasmota", "zigbee", "openwrt")):
        return "Smart Home Firmware"
    return "Integrations & Apps"


def _resolve_icon_url(raw: str, ha_base_url: str) -> str:
    trimmed = str(raw or "").strip()
    if not trimmed:
        return ""
    if trimmed.startswith(("http://", "https://")):
        return trimmed
    if trimmed.startswith("/") and ha_base_url:
        return f"{ha_base_url.rstrip('/')}{trimmed}"
    return trimmed


def _to_ws_url(base_http_url: str) -> str:
    clean = base_http_url.strip().rstrip("/")
    if clean.lower().startswith("https://"):
        return f"wss://{clean[8:]}/api/websocket"
    if clean.lower().startswith("http://"):
        return f"ws://{clean[7:]}/api/websocket"
    return f"wss://{clean}/api/websocket"


@dataclass(slots=True)
class HaUpdateProviderConfig:
    ha_url: str
    ha_token: str
    backup_before_update: bool = True
    use_websocket: bool = True
    fetch_full_release_notes: bool = True
    include_up_to_date: bool = False
    entity_exclude_globs: list[str] = field(default_factory=list)
    excluded_device_ids: set[str] = field(default_factory=set)


class HomeAssistantUpdateProvider:
    """Native Python update provider for Home Assistant update.* entities."""

    provider_id = "update-source-homeassistant"
    display_name = "Home Assistant"
    origin = "homeassistant"
    HA_DEVICE_ID = "home_assistant_fleet"

    def __init__(
        self,
        session_factory: Callable[[], aiohttp.ClientSession],
        config_provider: Callable[[], HaUpdateProviderConfig],
        on_item_update: Callable[[ManagedUpdateItem], Awaitable[None] | None] | None = None,
    ) -> None:
        self._session_factory = session_factory
        self._config_provider = config_provider
        self._on_item_update = on_item_update
        self.categories = [
            UpdateCategoryMeta(
                id=CATEGORY_HOME_ASSISTANT,
                label="Home Assistant",
                icon_key="home_assistant",
                sort_order=80,
            )
        ]

    def capabilities(self) -> UpdateProviderCapabilities:
        return UpdateProviderCapabilities(
            can_install=True,
            can_skip=True,
            can_cancel=False,
            can_refresh_item=True,
            supports_backup=True,
            supports_release_notes=True,
            supports_specific_version=True,
            supports_live_stream=True,
        )

    @classmethod
    def parse_single_entity(
        cls,
        obj: dict[str, Any],
        *,
        ha_base_url: str = "",
        excluded_device_ids: set[str] | None = None,
        exclude_globs: list[str] | None = None,
        include_up_to_date: bool = True,
    ) -> ManagedUpdateItem | None:
        entity_id = str(obj.get("entity_id") or "")
        if not entity_id.startswith("update."):
            return None
        norm_id = entity_id.lower().replace("-", "_")
        for dev in excluded_device_ids or set():
            clean_dev = dev.lower().replace("-", "_")
            if clean_dev and clean_dev in norm_id:
                return None
        for pat in exclude_globs or []:
            if pat.strip() and fnmatch.fnmatch(entity_id.lower(), pat.strip().lower()):
                return None

        state = str(obj.get("state") or "").lower()
        if state in ("unavailable", "unknown"):
            return None
        attrs = obj.get("attributes") if isinstance(obj.get("attributes"), dict) else {}
        # Strict loop prevention: never ingest entities managed by smarthome_launcher
        if str(attrs.get("managed_by") or "").lower() == "smarthome_launcher":
            return None

        has_update = state == "on"
        in_progress = bool(attrs.get("in_progress", False))
        if not include_up_to_date and not has_update and not in_progress:
            return None

        features = int(attrs.get("supported_features") or FEATURE_INSTALL)
        name = str(attrs.get("friendly_name") or entity_id.removeprefix("update."))
        raw_pct = attrs.get("update_percentage")
        pct = int(raw_pct) if isinstance(raw_pct, (int, float)) else None
        skipped = str(attrs.get("skipped_version") or "")
        return ManagedUpdateItem(
            id=entity_id,
            provider_id=cls.provider_id,
            device_id=cls.HA_DEVICE_ID,
            device_name="Home Assistant",
            device_platform="ha",
            title=name,
            subtitle=str(attrs.get("title") or ""),
            kind="ha_entity",
            category=CATEGORY_HOME_ASSISTANT,
            category_label="Home Assistant",
            source_label="HA",
            source_ref=entity_id,
            detection_state="detected",
            installed_version=str(attrs.get("installed_version") or ""),
            latest_version=str(attrs.get("latest_version") or ""),
            skipped_version=skipped,
            has_update=has_update,
            phase="INSTALLING" if in_progress else "IDLE",
            progress_pct=pct,
            changelog_markdown=str(attrs.get("release_summary") or ""),
            release_url=str(attrs.get("release_url") or ""),
            icon_url=_resolve_icon_url(str(attrs.get("entity_picture") or ""), ha_base_url),
            supports_remote_trigger=True,
            supports_backup=bool(features & FEATURE_BACKUP),
            supports_skip=True,
            supports_release_notes=bool(features & FEATURE_RELEASE_NOTES),
            supports_specific_version=bool(features & FEATURE_SPECIFIC_VERSION),
            auto_update=bool(attrs.get("auto_update", False)),
            origin=cls.origin,
            fleet_group=classify_ha_group(entity_id, name),
            updated_at_ms=int(time.time() * 1000),
        )

    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]:
        cfg = self._config_provider()
        if not cfg.ha_url or not cfg.ha_token:
            return []
        excluded = set(cfg.excluded_device_ids) | set(context.get("excluded_device_ids") or [])
        url = f"{cfg.ha_url.rstrip('/')}/api/states"
        headers = {"Authorization": f"Bearer {cfg.ha_token}", "Accept": "application/json"}
        session = self._session_factory()
        async with session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=15)) as resp:
            if resp.status != 200:
                return []
            data = await resp.json(content_type=None)
        if not isinstance(data, list):
            return []
        items: list[ManagedUpdateItem] = []
        for raw in data:
            if not isinstance(raw, dict):
                continue
            parsed = self.parse_single_entity(
                raw,
                ha_base_url=cfg.ha_url,
                excluded_device_ids=excluded,
                exclude_globs=cfg.entity_exclude_globs,
                include_up_to_date=cfg.include_up_to_date,
            )
            if parsed is not None:
                items.append(parsed)
        return items

    async def _call_service(self, domain: str, service: str, payload: dict[str, Any]) -> UpdateActionResult:
        cfg = self._config_provider()
        if not cfg.ha_url or not cfg.ha_token:
            return UpdateActionResult(ok=False, error="Home Assistant not configured")
        url = f"{cfg.ha_url.rstrip('/')}/api/services/{domain}/{service}"
        headers = {"Authorization": f"Bearer {cfg.ha_token}", "Content-Type": "application/json"}
        session = self._session_factory()
        async with session.post(url, json=payload, headers=headers, timeout=aiohttp.ClientTimeout(total=30)) as resp:
            if 200 <= resp.status < 300:
                return UpdateActionResult(ok=True, message=f"{domain}.{service} dispatched")
            return UpdateActionResult(ok=False, error=f"HA service {domain}.{service} HTTP {resp.status}")

    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        cfg = self._config_provider()
        payload: dict[str, Any] = {"entity_id": item.id}
        if item.supports_backup:
            payload["backup"] = cfg.backup_before_update if backup is None else bool(backup)
        if item.supports_specific_version and version:
            payload["version"] = version
        return await self._call_service("update", "install", payload)

    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return await self._call_service("update", "skip", {"entity_id": item.id})

    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return await self._call_service("update", "clear_skip", {"entity_id": item.id})

    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None:
        cfg = self._config_provider()
        await self._call_service("homeassistant", "update_entity", {"entity_id": item.id})
        if not cfg.ha_url or not cfg.ha_token:
            return None
        url = f"{cfg.ha_url.rstrip('/')}/api/states/{item.id}"
        headers = {"Authorization": f"Bearer {cfg.ha_token}", "Accept": "application/json"}
        session = self._session_factory()
        async with session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=15)) as resp:
            if resp.status != 200:
                return None
            obj = await resp.json(content_type=None)
        if not isinstance(obj, dict):
            return None
        return self.parse_single_entity(
            obj,
            ha_base_url=cfg.ha_url,
            excluded_device_ids=cfg.excluded_device_ids,
            exclude_globs=cfg.entity_exclude_globs,
            include_up_to_date=True,
        )

    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None:
        cfg = self._config_provider()
        if (
            cfg.fetch_full_release_notes
            and item.supports_release_notes
            and cfg.use_websocket
            and cfg.ha_url
            and cfg.ha_token
        ):
            ws_notes = await self._fetch_release_notes_ws(cfg, item.id)
            if ws_notes:
                return ws_notes
        return item.changelog_markdown or None

    async def _fetch_release_notes_ws(self, cfg: HaUpdateProviderConfig, entity_id: str) -> str | None:
        ws_url = _to_ws_url(cfg.ha_url)
        session = self._session_factory()
        try:
            async with session.ws_connect(ws_url, receive_timeout=10.0) as ws:
                first = await ws.receive_json(timeout=5)
                if first.get("type") != "auth_required":
                    return None
                await ws.send_json({"type": "auth", "access_token": cfg.ha_token})
                auth_resp = await ws.receive_json(timeout=5)
                if auth_resp.get("type") != "auth_ok":
                    return None
                await ws.send_json({"id": 1, "type": "update/release_notes", "entity_id": entity_id})
                res = await ws.receive_json(timeout=8)
                if res.get("success") and isinstance(res.get("result"), str):
                    return res["result"].strip() or None
        except Exception as exc:
            log.debug("HA WS release_notes fallback for %s: %s", entity_id, exc)
        return None

    async def stream_state_changes(self, stop_event: asyncio.Event | None = None) -> None:
        """Listen to HA WebSocket state_changed events for real-time update progress."""
        cfg = self._config_provider()
        if not cfg.use_websocket or not cfg.ha_url or not cfg.ha_token:
            return
        ws_url = _to_ws_url(cfg.ha_url)
        session = self._session_factory()
        async with session.ws_connect(ws_url, heartbeat=30) as ws:
            first = await ws.receive_json(timeout=5)
            if first.get("type") != "auth_required":
                return
            await ws.send_json({"type": "auth", "access_token": cfg.ha_token})
            if (await ws.receive_json(timeout=5)).get("type") != "auth_ok":
                return
            await ws.send_json({"id": 1, "type": "subscribe_events", "event_type": "state_changed"})
            async for msg in ws:
                if stop_event is not None and stop_event.is_set():
                    break
                if msg.type != aiohttp.WSMsgType.TEXT:
                    continue
                data = msg.json()
                if data.get("type") != "event":
                    continue
                ev_data = (data.get("event") or {}).get("data") or {}
                if not str(ev_data.get("entity_id") or "").startswith("update."):
                    continue
                new_state = ev_data.get("new_state")
                if not isinstance(new_state, dict):
                    continue
                parsed = self.parse_single_entity(
                    new_state,
                    ha_base_url=cfg.ha_url,
                    excluded_device_ids=cfg.excluded_device_ids,
                    exclude_globs=cfg.entity_exclude_globs,
                    include_up_to_date=cfg.include_up_to_date,
                )
                if parsed is not None and self._on_item_update is not None:
                    res = self._on_item_update(parsed)
                    if asyncio.iscoroutine(res):
                        await res
