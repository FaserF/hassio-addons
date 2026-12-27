"""Launcher & ecosystem plugin catalog UpdateSourceProvider."""

from __future__ import annotations

import time
from collections.abc import Callable
from typing import Any

from ..plugin_spi import (
    CATEGORY_PLUGINS,
    ManagedUpdateItem,
    UpdateActionResult,
    UpdateCategoryMeta,
    UpdateProviderCapabilities,
)


class PluginsCatalogUpdateProvider:
    """Surfaces installed/cataloged launcher plugins inside UpdateEngine."""

    provider_id = "update-source-launcher-plugins"
    display_name = "Launcher Plugins"
    origin = "server"

    def __init__(self, manifests_loader: Callable[[], list[dict[str, Any]]]) -> None:
        self._load_manifests = manifests_loader
        self.categories = [UpdateCategoryMeta(id=CATEGORY_PLUGINS, label="Plugins", icon_key="apps", sort_order=30)]

    def capabilities(self) -> UpdateProviderCapabilities:
        return UpdateProviderCapabilities(can_install=False, supports_release_notes=False)

    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]:
        manifests = self._load_manifests()
        now_ms = int(time.time() * 1000)
        dev_id = str(context.get("device_id") or "hub_server")
        dev_name = str(context.get("device_name") or "SmartHome Hub")
        items: list[ManagedUpdateItem] = []
        for m in manifests:
            pid = str(m.get("id") or m.get("slug") or "").strip().lower()
            if not pid:
                continue
            ver = str(m.get("version") or "1.0.0").lstrip("vV")
            items.append(
                ManagedUpdateItem(
                    id=f"plugin:{pid}",
                    provider_id=self.provider_id,
                    device_id=dev_id,
                    device_name=dev_name,
                    device_platform=str(context.get("device_platform") or "server"),
                    title=str(m.get("name") or pid),
                    subtitle=str(m.get("description") or ""),
                    kind="launcher_plugins",
                    category=CATEGORY_PLUGINS,
                    category_label="Plugins",
                    source_label="Plugin Catalog",
                    source_ref=pid,
                    installed_version=ver,
                    latest_version=ver,
                    has_update=False,
                    release_url=str(m.get("url") or ""),
                    supports_remote_trigger=False,
                    origin=self.origin,
                    updated_at_ms=now_ms,
                )
            )
        return items

    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="Plugin updates are managed by the plugin catalog")

    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None:
        return None

    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None:
        return None
