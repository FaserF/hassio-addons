"""GitHub Releases UpdateSourceProvider wrapper around UpdateChecker."""

from __future__ import annotations

import time
from collections.abc import Callable
from typing import Any

from ..models import Channel
from ..plugin_spi import (
    CATEGORY_SYSTEM_PLAY,
    ManagedUpdateItem,
    UpdateActionResult,
    UpdateCategoryMeta,
    UpdateProviderCapabilities,
)
from ..source import UpdateChecker


class GitHubReleaseUpdateProvider:
    """Exposes a GitHub repository release check as a modular UpdateSourceProvider."""

    origin = "server"

    def __init__(
        self,
        checker: UpdateChecker,
        *,
        provider_id: str = "update-source-launcher-ota",
        display_name: str = "Launcher OTA",
        item_id: str = "launcher",
        title: str = "Smart Home Launcher",
        owner_repo_provider: Callable[[], str],
        installed_version_provider: Callable[[], str],
        category_id: str = CATEGORY_SYSTEM_PLAY,
        category_label: str = "System & Play",
    ) -> None:
        self._checker = checker
        self.provider_id = provider_id
        self.display_name = display_name
        self._item_id = item_id
        self._title = title
        self._owner_repo = owner_repo_provider
        self._installed_version = installed_version_provider
        self._category_id = category_id
        self._category_label = category_label
        self.categories = [UpdateCategoryMeta(id=category_id, label=category_label, sort_order=10)]

    def capabilities(self) -> UpdateProviderCapabilities:
        return UpdateProviderCapabilities(can_install=False, supports_release_notes=True)

    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]:
        repo = self._owner_repo().strip()
        installed = self._installed_version().strip()
        raw_ch = str(context.get("channel") or "beta").lower()
        channel: Channel = "stable" if raw_ch == "stable" else ("dev" if raw_ch == "dev" else "beta")
        result = await self._checker.check(repo, installed, channel=channel, force=bool(context.get("force", False)))
        target = result.target
        has_update = result.status == "available" and target is not None
        latest = target.tag_name.lstrip("vV") if target else installed
        return [
            ManagedUpdateItem(
                id=self._item_id,
                provider_id=self.provider_id,
                device_id=str(context.get("device_id") or "hub_server"),
                device_name=str(context.get("device_name") or "SmartHome Hub"),
                device_platform=str(context.get("device_platform") or "server"),
                title=self._title,
                subtitle=f"GitHub Releases · {repo}",
                kind="launcher",
                category=self._category_id,
                category_label=self._category_label,
                source_label="GitHub",
                source_ref=repo,
                installed_version=installed,
                latest_version=latest,
                has_update=has_update,
                changelog_markdown=target.body if target else "",
                release_url=target.html_url if target else f"https://github.com/{repo}/releases",
                download_url=result.asset.browser_download_url if result.asset else "",
                sha256=result.sha256 or "",
                asset_size_bytes=result.asset.size if result.asset else 0,
                supports_remote_trigger=False,
                supports_release_notes=True,
                origin=self.origin,
                error=str(
                    getattr(result, "error_reason", None)
                    or getattr(result, "error", None)
                    or ""
                ),
                updated_at_ms=int(time.time() * 1000),
            )
        ]

    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="Server OTA self-update is managed by container/deployment pipeline")

    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        return UpdateActionResult(ok=False, error="unsupported")

    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None:
        items = await self.check_updates({"force": True})
        return items[0] if items else None

    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None:
        return item.changelog_markdown or None
