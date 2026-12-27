"""Cross-platform OS update status provider (Linux / Windows / macOS)."""

from __future__ import annotations

import platform
import time
from typing import Any

from ..plugin_spi import (
    CATEGORY_SYSTEM_PLAY,
    ManagedUpdateItem,
    UpdateActionResult,
    UpdateCategoryMeta,
    UpdateProviderCapabilities,
)


class OsUpdateProvider:
    """Reports host OS platform & release metadata as a modular update item."""

    provider_id = "update-source-os"
    display_name = "Operating System"
    origin = "server"

    def __init__(self) -> None:
        self.categories = [UpdateCategoryMeta(id=CATEGORY_SYSTEM_PLAY, label="System & Play", sort_order=10)]

    def capabilities(self) -> UpdateProviderCapabilities:
        return UpdateProviderCapabilities(can_install=False)

    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]:
        sys_name = platform.system() or "Linux"
        release = platform.release() or "unknown"
        machine = platform.machine() or ""
        kind = "windows_os" if sys_name.lower() == "windows" else "linux_os"
        ver_label = f"{sys_name} {release} ({machine})" if machine else f"{sys_name} {release}"
        return [
            ManagedUpdateItem(
                id="system_os",
                provider_id=self.provider_id,
                device_id=str(context.get("device_id") or "hub_server"),
                device_name=str(context.get("device_name") or "SmartHome Hub"),
                device_platform=sys_name.lower(),
                title=f"System OS ({sys_name})",
                subtitle="Host OS version & patch status",
                kind=kind,
                category=CATEGORY_SYSTEM_PLAY,
                category_label="System & Play",
                source_label=f"{sys_name} OS",
                installed_version=ver_label,
                latest_version=ver_label,
                has_update=False,
                supports_remote_trigger=False,
                origin=self.origin,
                updated_at_ms=int(time.time() * 1000),
            )
        ]

    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="OS updates must be applied via the host OS updater")

    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None:
        res = await self.check_updates({"device_id": item.device_id, "device_name": item.device_name})
        return res[0] if res else None

    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None:
        return None
