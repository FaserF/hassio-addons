"""Modular plugin-driven Update Engine v2 SPI for Python (Server/Web/Desktop)."""

from __future__ import annotations

import asyncio
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any, Literal, Protocol, runtime_checkable

log = logging.getLogger(__name__)

UpdateOrigin = Literal["local", "remote_mqtt", "homeassistant", "jellyfin", "server", "plugin_js"]

CATEGORY_SYSTEM_PLAY = "system_play"
CATEGORY_APPS = "apps"
CATEGORY_MORPHE = "morphe"
CATEGORY_CUSTOM = "custom"
CATEGORY_HOME_ASSISTANT = "home_assistant"
CATEGORY_JELLYFIN = "jellyfin"
CATEGORY_PLUGINS = "plugins"

_DEFAULT_CATEGORY_LABELS: dict[str, str] = {
    CATEGORY_SYSTEM_PLAY: "System & Play",
    CATEGORY_APPS: "Apps",
    CATEGORY_MORPHE: "Morphe",
    CATEGORY_CUSTOM: "Custom",
    CATEGORY_HOME_ASSISTANT: "Home Assistant",
    CATEGORY_JELLYFIN: "Jellyfin",
    CATEGORY_PLUGINS: "Plugins",
}


def default_category_label(category_id: str) -> str:
    clean = str(category_id or "").strip().lower()
    return _DEFAULT_CATEGORY_LABELS.get(clean, clean.replace("_", " ").replace("-", " ").title() or "Apps")


@dataclass(slots=True)
class UpdateCategoryMeta:
    """Dynamic category metadata registered by an update-source provider."""

    id: str
    label: str
    icon_key: str = "apps"
    sort_order: int = 50

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "label": self.label,
            "icon_key": self.icon_key,
            "sort_order": self.sort_order,
        }


@dataclass(slots=True)
class UpdateProviderCapabilities:
    """Capabilities advertised by an UpdateSourceProvider."""

    can_install: bool = True
    can_skip: bool = False
    can_cancel: bool = False
    can_refresh_item: bool = False
    supports_backup: bool = False
    supports_release_notes: bool = False
    supports_specific_version: bool = False
    supports_live_stream: bool = False
    supports_custom_sources: bool = False

    def to_dict(self) -> dict[str, bool]:
        return {
            "can_install": self.can_install,
            "can_skip": self.can_skip,
            "can_cancel": self.can_cancel,
            "can_refresh_item": self.can_refresh_item,
            "supports_backup": self.supports_backup,
            "supports_release_notes": self.supports_release_notes,
            "supports_specific_version": self.supports_specific_version,
            "supports_live_stream": self.supports_live_stream,
            "supports_custom_sources": self.supports_custom_sources,
        }


@dataclass(slots=True)
class UpdateActionResult:
    """Outcome of install/skip/clear_skip/cancel/custom provider actions."""

    ok: bool
    message: str = ""
    error: str = ""
    data: dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> dict[str, Any]:
        return {"ok": self.ok, "message": self.message, "error": self.error, "data": self.data}


@dataclass(slots=True)
class ManagedUpdateItem:
    """Canonical update item matching contracts/update-engine-v2.schema.json."""

    id: str
    device_id: str
    device_name: str
    title: str
    category: str = CATEGORY_APPS
    category_label: str = ""
    provider_id: str = ""
    device_platform: str = "linux"
    subtitle: str = ""
    package_name: str = ""
    kind: str = "github_app"
    source_label: str = ""
    source_ref: str = ""
    detection_state: str = "detected"
    installed_version: str = ""
    installed_version_code: int = 0
    latest_version: str = ""
    latest_version_code: int = 0
    skipped_version: str = ""
    has_update: bool = False
    phase: str = "IDLE"
    progress_pct: int | None = None
    changelog_markdown: str = ""
    release_url: str = ""
    download_url: str = ""
    icon_url: str = ""
    sha256: str = ""
    asset_size_bytes: int = 0
    is_split_bundle: bool = False
    challenge_required: bool = False
    manual_fallback_url: str = ""
    supports_remote_trigger: bool = True
    supports_backup: bool = False
    supports_skip: bool = False
    supports_release_notes: bool = False
    supports_specific_version: bool = False
    auto_update: bool = False
    can_install_when_missing: bool = False
    origin: str = "server"
    fleet_group: str = ""
    error: str = ""
    updated_at_ms: int = 0
    metadata: dict[str, str] = field(default_factory=dict)

    def is_home_assistant_origin(self) -> bool:
        return (
            self.origin.lower() == "homeassistant"
            or self.provider_id.lower() == "update-source-homeassistant"
            or self.category.lower() in (CATEGORY_HOME_ASSISTANT, "fleet_ha")
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "provider_id": self.provider_id,
            "device_id": self.device_id,
            "device_name": self.device_name,
            "device_platform": self.device_platform,
            "title": self.title,
            "subtitle": self.subtitle,
            "package_name": self.package_name,
            "kind": self.kind,
            "category": self.category,
            "category_label": self.category_label or default_category_label(self.category),
            "source_label": self.source_label,
            "source_ref": self.source_ref,
            "detection_state": self.detection_state,
            "installed_version": self.installed_version,
            "installed_version_code": self.installed_version_code,
            "latest_version": self.latest_version,
            "latest_version_code": self.latest_version_code,
            "skipped_version": self.skipped_version,
            "has_update": self.has_update,
            "phase": self.phase,
            "progress_pct": self.progress_pct,
            "changelog_markdown": self.changelog_markdown[:8000],
            "release_url": self.release_url,
            "download_url": self.download_url,
            "icon_url": self.icon_url,
            "sha256": self.sha256,
            "asset_size_bytes": self.asset_size_bytes,
            "is_split_bundle": self.is_split_bundle,
            "challenge_required": self.challenge_required,
            "manual_fallback_url": self.manual_fallback_url,
            "supports_remote_trigger": self.supports_remote_trigger,
            "supports_backup": self.supports_backup,
            "supports_skip": self.supports_skip,
            "supports_release_notes": self.supports_release_notes,
            "supports_specific_version": self.supports_specific_version,
            "auto_update": self.auto_update,
            "can_install_when_missing": self.can_install_when_missing,
            "origin": self.origin,
            "fleet_group": self.fleet_group,
            "error": self.error[:300],
            "updated_at_ms": self.updated_at_ms,
            "metadata": dict(self.metadata),
        }


@runtime_checkable
class UpdateSourceProvider(Protocol):
    """Protocol implemented by native Python update-source plugins."""

    provider_id: str
    display_name: str
    origin: str
    categories: list[UpdateCategoryMeta]

    def capabilities(self) -> UpdateProviderCapabilities: ...
    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]: ...
    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult: ...
    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult: ...
    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult: ...
    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult: ...
    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None: ...
    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None: ...


EventCallback = Callable[[dict[str, Any]], Awaitable[None] | None]


class UpdateEngine:
    """Async modular update orchestrator with provider isolation and HA loop guards."""

    def __init__(self) -> None:
        self._providers: dict[str, UpdateSourceProvider] = {}
        self._enabled: dict[str, bool] = {}
        self._items_by_provider: dict[str, dict[str, ManagedUpdateItem]] = {}
        self._errors: dict[str, str] = {}
        self._listeners: list[EventCallback] = []

    def register_provider(self, provider: UpdateSourceProvider, *, enabled: bool = True) -> None:
        pid = provider.provider_id.strip()
        if not pid:
            raise ValueError("provider_id must not be blank")
        self._providers[pid] = provider
        self._enabled[pid] = enabled

    def set_provider_enabled(self, provider_id: str, enabled: bool) -> None:
        self._enabled[provider_id] = enabled
        if not enabled:
            self._items_by_provider.pop(provider_id, None)

    def subscribe_events(self, cb: EventCallback) -> Callable[[], None]:
        self._listeners.append(cb)

        def _unsub() -> None:
            if cb in self._listeners:
                self._listeners.remove(cb)

        return _unsub

    async def _emit(self, payload: dict[str, Any]) -> None:
        for cb in list(self._listeners):
            try:
                res = cb(payload)
                if asyncio.iscoroutine(res):
                    await res
            except Exception as exc:
                log.debug("UpdateEngine listener error: %s", exc)

    def provider_descriptors(self) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        for pid, p in sorted(self._providers.items()):
            out.append(
                {
                    "provider_id": pid,
                    "display_name": p.display_name,
                    "origin": p.origin,
                    "enabled": self._enabled.get(pid, True),
                    "categories": [c.to_dict() for c in p.categories],
                    "capabilities": p.capabilities().to_dict(),
                }
            )
        return out

    def categories(self) -> list[UpdateCategoryMeta]:
        cats: dict[str, UpdateCategoryMeta] = {}
        for pid, p in self._providers.items():
            if not self._enabled.get(pid, True):
                continue
            for c in p.categories:
                cats.setdefault(c.id, c)
        for item in self.all_items():
            cats.setdefault(
                item.category,
                UpdateCategoryMeta(
                    id=item.category, label=item.category_label or default_category_label(item.category)
                ),
            )
        return sorted(cats.values(), key=lambda c: (c.sort_order, c.label.lower()))

    def all_items(self, *, exclude_ha: bool = False) -> list[ManagedUpdateItem]:
        items: list[ManagedUpdateItem] = []
        for bucket in self._items_by_provider.values():
            for item in bucket.values():
                if exclude_ha and item.is_home_assistant_origin():
                    continue
                items.append(item)
        return items

    def exportable_items(self) -> list[ManagedUpdateItem]:
        """Loop-safe snapshot excluding all Home Assistant-origin items."""
        return self.all_items(exclude_ha=True)

    def find_item(self, item_id: str) -> ManagedUpdateItem | None:
        for bucket in self._items_by_provider.values():
            if item_id in bucket:
                return bucket[item_id]
        return None

    def provider_errors(self) -> dict[str, str]:
        return dict(self._errors)

    async def upsert_item(self, item: ManagedUpdateItem) -> None:
        pid = item.provider_id or "default"
        bucket = self._items_by_provider.setdefault(pid, {})
        bucket[item.id] = item
        await self._emit({"type": "item_updated", "item": item.to_dict()})

    async def check_all(self, context: dict[str, Any] | None = None) -> list[ManagedUpdateItem]:
        ctx = dict(context or {})
        active = [p for pid, p in self._providers.items() if self._enabled.get(pid, True)]
        errors: dict[str, str] = {}

        async def _run(p: UpdateSourceProvider) -> None:
            try:
                results = await p.check_updates(ctx)
                bucket: dict[str, ManagedUpdateItem] = {}
                for it in results:
                    if not it.provider_id:
                        it.provider_id = p.provider_id
                    if not it.origin:
                        it.origin = p.origin
                    bucket[it.id] = it
                self._items_by_provider[p.provider_id] = bucket
            except asyncio.CancelledError:
                raise
            except Exception as exc:
                errors[p.provider_id] = str(exc) or exc.__class__.__name__
                log.warning("Update provider '%s' failed: %s", p.provider_id, exc)

        await asyncio.gather(*(_run(p) for p in active))
        self._errors = errors
        items = self.all_items()
        await self._emit({"type": "snapshot", "count": len(items), "errors": errors})
        return items

    async def install(
        self, item_id: str, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        item = self.find_item(item_id)
        if item is None:
            return UpdateActionResult(ok=False, error=f"Unknown item '{item_id}'")
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return UpdateActionResult(ok=False, error=f"Provider '{item.provider_id}' not registered")
        return await provider.install_update(item, backup=backup, version=version)

    async def skip(self, item_id: str) -> UpdateActionResult:
        item = self.find_item(item_id)
        if item is None:
            return UpdateActionResult(ok=False, error=f"Unknown item '{item_id}'")
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return UpdateActionResult(ok=False, error=f"Provider '{item.provider_id}' not registered")
        return await provider.skip_update(item)

    async def clear_skip(self, item_id: str) -> UpdateActionResult:
        item = self.find_item(item_id)
        if item is None:
            return UpdateActionResult(ok=False, error=f"Unknown item '{item_id}'")
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return UpdateActionResult(ok=False, error=f"Provider '{item.provider_id}' not registered")
        return await provider.clear_skip(item)

    async def cancel(self, item_id: str) -> UpdateActionResult:
        item = self.find_item(item_id)
        if item is None:
            return UpdateActionResult(ok=False, error=f"Unknown item '{item_id}'")
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return UpdateActionResult(ok=False, error=f"Provider '{item.provider_id}' not registered")
        return await provider.cancel_update(item)

    async def refresh_item(self, item_id: str) -> ManagedUpdateItem | None:
        item = self.find_item(item_id)
        if item is None:
            return None
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return None
        updated = await provider.refresh_item(item)
        if updated is not None:
            await self.upsert_item(updated)
        return updated

    async def fetch_release_notes(self, item_id: str) -> str | None:
        item = self.find_item(item_id)
        if item is None:
            return None
        provider = self._providers.get(item.provider_id)
        if provider is None:
            return None
        return await provider.fetch_release_notes(item)

    async def execute_provider_action(
        self, provider_id: str, action_id: str, params: dict[str, Any] | None = None
    ) -> UpdateActionResult:
        provider = self._providers.get(provider_id)
        if provider is None:
            return UpdateActionResult(ok=False, error=f"Provider '{provider_id}' not registered")
        fn = getattr(provider, "execute_provider_action", None)
        if fn is None:
            return UpdateActionResult(ok=False, error=f"Provider '{provider_id}' does not support actions")
        return await fn(action_id, params or {})
