"""Jellyfin plugin & optional server update provider (multi-server, restart-aware)."""

from __future__ import annotations

import asyncio
import fnmatch
import logging
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from typing import Any
from urllib.parse import quote

import aiohttp

from ..plugin_spi import (
    CATEGORY_JELLYFIN,
    ManagedUpdateItem,
    UpdateActionResult,
    UpdateCategoryMeta,
    UpdateProviderCapabilities,
)
from ..version import compare_versions, normalize_version

log = logging.getLogger(__name__)
JELLYFIN_GITHUB_LATEST_URL = "https://api.github.com/repos/jellyfin/jellyfin/releases/latest"


def _norm_guid(raw: str | None) -> str:
    return str(raw or "").strip().lower().replace("-", "")


def _norm_url(raw: str | None) -> str:
    return str(raw or "").strip().rstrip("/")


def _auth_headers(api_key: str) -> dict[str, str]:
    tok = api_key.strip()
    return {"X-Emby-Token": tok, "Authorization": f'MediaBrowser Token="{tok}"', "Accept": "application/json"}


def _safe_compare(left: str, right: str) -> int:
    try:
        return compare_versions(left, right)
    except (TypeError, ValueError):
        return 0


def _pick_latest_version(pkg: dict[str, Any]) -> dict[str, Any] | None:
    versions = pkg.get("versions")
    if not isinstance(versions, list):
        return None
    best: dict[str, Any] | None = None
    best_ver = ""
    for entry in versions:
        if not isinstance(entry, dict):
            continue
        ver = str(entry.get("version") or entry.get("versionNumber") or "").strip()
        if ver and (best is None or _safe_compare(ver, best_ver) > 0):
            best, best_ver = entry, ver
    return best


@dataclass(slots=True)
class JellyfinServerConfig:
    server_id: str
    name: str
    url: str
    api_key: str


@dataclass(slots=True)
class JellyfinUpdateProviderConfig:
    servers: list[JellyfinServerConfig] = field(default_factory=list)
    check_server_update: bool = True
    auto_restart_after_update: bool = False
    include_up_to_date: bool = False
    plugin_exclude_globs: list[str] = field(default_factory=list)


class JellyfinUpdateProvider:
    """Native Python update provider for Jellyfin plugins and optional server releases."""

    provider_id = "update-source-jellyfin"
    display_name = "Jellyfin"
    origin = "jellyfin"

    def __init__(
        self,
        session_factory: Callable[[], aiohttp.ClientSession],
        config_provider: Callable[[], JellyfinUpdateProviderConfig],
        on_item_update: Callable[[ManagedUpdateItem], Awaitable[None] | None] | None = None,
        github_release_url: str = JELLYFIN_GITHUB_LATEST_URL,
    ) -> None:
        self._session_factory = session_factory
        self._config_provider = config_provider
        self._on_item_update = on_item_update
        self._github_release_url = github_release_url
        self._skipped_versions: dict[str, str] = {}
        self.categories = [
            UpdateCategoryMeta(id=CATEGORY_JELLYFIN, label="Jellyfin", icon_key="jellyfin", sort_order=85)
        ]

    def capabilities(self) -> UpdateProviderCapabilities:
        return UpdateProviderCapabilities(
            can_install=True,
            can_skip=True,
            can_cancel=False,
            can_refresh_item=True,
            supports_backup=False,
            supports_release_notes=True,
            supports_specific_version=True,
            supports_live_stream=False,
        )

    def _dedup_servers(self, cfg: JellyfinUpdateProviderConfig) -> list[JellyfinServerConfig]:
        seen: set[str] = set()
        out: list[JellyfinServerConfig] = []
        for srv in cfg.servers:
            url, api_key = _norm_url(srv.url), str(srv.api_key or "").strip()
            if not url or not api_key or url.lower() in seen:
                continue
            seen.add(url.lower())
            out.append(
                JellyfinServerConfig(
                    server_id=str(srv.server_id or "primary").strip() or "primary",
                    name=str(srv.name or "Jellyfin").strip() or "Jellyfin",
                    url=url,
                    api_key=api_key,
                )
            )
        return out

    def _find_server(
        self, cfg: JellyfinUpdateProviderConfig, *, server_id: str = "", server_url: str = ""
    ) -> JellyfinServerConfig | None:
        servers = self._dedup_servers(cfg)
        if server_id:
            if hit := next((s for s in servers if s.server_id == server_id), None):
                return hit
        norm = _norm_url(server_url).lower()
        return next((s for s in servers if norm and s.url.lower() == norm), None)

    @staticmethod
    def _is_excluded(name: str, plugin_id: str, globs: list[str]) -> bool:
        return any(
            (clean := pat.strip().lower())
            and (fnmatch.fnmatch(name.lower(), clean) or fnmatch.fnmatch(plugin_id.lower(), clean))
            for pat in globs
        )

    async def _fetch_json(self, session: aiohttp.ClientSession, url: str, headers: dict[str, str]) -> Any:
        async with session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=15)) as resp:
            if resp.status != 200:
                log.debug("Jellyfin GET %s returned HTTP %s", url, resp.status)
                return None
            return await resp.json(content_type=None)

    async def _fetch_latest_server_release(self, session: aiohttp.ClientSession) -> dict[str, str] | None:
        try:
            data = await self._fetch_json(session, self._github_release_url, {"Accept": "application/vnd.github+json"})
        except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
            log.debug("Jellyfin server release check failed: %s", exc)
            return None
        if not isinstance(data, dict) or not (tag := str(data.get("tag_name") or "").strip()):
            return None
        return {
            "version": normalize_version(tag),
            "release_url": str(data.get("html_url") or ""),
            "changelog": str(data.get("body") or ""),
        }

    def parse_plugins_and_packages(
        self,
        server: JellyfinServerConfig,
        plugins: list[dict[str, Any]],
        packages: list[dict[str, Any]],
        *,
        include_up_to_date: bool = False,
        exclude_globs: list[str] | None = None,
    ) -> list[ManagedUpdateItem]:
        by_guid: dict[str, dict[str, Any]] = {}
        by_name: dict[str, dict[str, Any]] = {}
        for pkg in packages:
            if not isinstance(pkg, dict):
                continue
            if guid := _norm_guid(pkg.get("guid") or pkg.get("Id")):
                by_guid[guid] = pkg
            if pname := str(pkg.get("name") or pkg.get("Name") or "").strip().lower():
                by_name[pname] = pkg

        now_ms = int(time.time() * 1000)
        globs = exclude_globs or []
        items: list[ManagedUpdateItem] = []
        for plugin in plugins:
            if not isinstance(plugin, dict):
                continue
            plugin_id = str(plugin.get("Id") or plugin.get("id") or "").strip()
            plugin_name = str(plugin.get("Name") or plugin.get("name") or "").strip()
            if not plugin_name:
                continue
            norm_id = _norm_guid(plugin_id) or plugin_name.lower().replace(" ", "_")
            if self._is_excluded(plugin_name, plugin_id or norm_id, globs):
                continue

            installed = str(plugin.get("Version") or plugin.get("version") or "").strip()
            status = str(plugin.get("Status") or plugin.get("status") or "").strip()
            pkg = by_guid.get(_norm_guid(plugin_id)) or by_name.get(plugin_name.lower())
            best = _pick_latest_version(pkg) if pkg else None
            latest = str((best or {}).get("version") or (best or {}).get("versionNumber") or installed).strip()
            changelog = str((best or {}).get("changelog") or "").strip()
            repo_url = str((best or {}).get("repositoryUrl") or (pkg or {}).get("repositoryUrl") or "").strip()
            repo_name = str((best or {}).get("repositoryName") or "").strip()
            overview = str((pkg or {}).get("overview") or "")
            release_url = overview if overview.startswith(("http://", "https://")) else repo_url

            item_id = f"jellyfin:{server.server_id}:plugin:{norm_id}"
            skipped = self._skipped_versions.get(item_id, "")
            has_update = bool(latest and installed and _safe_compare(latest, installed) > 0 and latest != skipped)
            restart_needed = status.lower() == "restart"
            if not include_up_to_date and not has_update and not restart_needed:
                continue

            items.append(
                ManagedUpdateItem(
                    id=item_id,
                    provider_id=self.provider_id,
                    device_id=f"jellyfin_{server.server_id}",
                    device_name=server.name,
                    device_platform="jellyfin",
                    title=plugin_name,
                    subtitle=f"{server.name} · Jellyfin Plugin",
                    package_name=plugin_name,
                    kind="jellyfin_plugin",
                    category=CATEGORY_JELLYFIN,
                    category_label="Jellyfin",
                    source_label=repo_name or "Jellyfin Catalog",
                    source_ref=repo_url,
                    detection_state="detected",
                    installed_version=installed,
                    latest_version=latest,
                    skipped_version=skipped,
                    has_update=has_update,
                    phase="RESTART_REQUIRED" if restart_needed else ("AVAILABLE" if has_update else "IDLE"),
                    changelog_markdown=changelog,
                    release_url=release_url,
                    supports_remote_trigger=True,
                    supports_skip=True,
                    supports_release_notes=bool(changelog),
                    supports_specific_version=True,
                    origin=self.origin,
                    fleet_group="Jellyfin Plugins",
                    updated_at_ms=now_ms,
                    metadata={
                        "server_id": server.server_id,
                        "server_url": server.url,
                        "plugin_name": plugin_name,
                        "repository_url": repo_url,
                        "plugin_status": status,
                    },
                )
            )
        return items

    async def _check_single_server(
        self,
        session: aiohttp.ClientSession,
        server: JellyfinServerConfig,
        cfg: JellyfinUpdateProviderConfig,
        latest_rel: dict[str, str] | None,
    ) -> list[ManagedUpdateItem]:
        headers = _auth_headers(server.api_key)
        plugins_raw, packages_raw = await asyncio.gather(
            self._fetch_json(session, f"{server.url}/Plugins", headers),
            self._fetch_json(session, f"{server.url}/Packages", headers),
            return_exceptions=True,
        )
        items = self.parse_plugins_and_packages(
            server,
            plugins_raw if isinstance(plugins_raw, list) else [],
            packages_raw if isinstance(packages_raw, list) else [],
            include_up_to_date=cfg.include_up_to_date,
            exclude_globs=cfg.plugin_exclude_globs,
        )
        if cfg.check_server_update and latest_rel:
            try:
                info = await self._fetch_json(session, f"{server.url}/System/Info", headers)
            except (aiohttp.ClientError, TimeoutError, ValueError):
                info = None
            if isinstance(info, dict):
                installed = normalize_version(str(info.get("Version") or ""))
                srv_name = str(info.get("ServerName") or server.name).strip() or server.name
                latest = latest_rel["version"]
                item_id = f"jellyfin:{server.server_id}:server"
                skipped = self._skipped_versions.get(item_id, "")
                has_update = bool(installed and latest and _safe_compare(latest, installed) > 0 and latest != skipped)
                if cfg.include_up_to_date or has_update:
                    changelog = latest_rel.get("changelog", "")
                    items.append(
                        ManagedUpdateItem(
                            id=item_id,
                            provider_id=self.provider_id,
                            device_id=f"jellyfin_{server.server_id}",
                            device_name=srv_name,
                            device_platform="jellyfin",
                            title=f"{srv_name} Server",
                            subtitle=f"{srv_name} · Jellyfin Server",
                            package_name="jellyfin-server",
                            kind="jellyfin_server",
                            category=CATEGORY_JELLYFIN,
                            category_label="Jellyfin",
                            source_label="GitHub",
                            source_ref="jellyfin/jellyfin",
                            detection_state="detected",
                            installed_version=installed,
                            latest_version=latest,
                            skipped_version=skipped,
                            has_update=has_update,
                            phase="AVAILABLE" if has_update else "IDLE",
                            changelog_markdown=changelog,
                            release_url=latest_rel.get("release_url", ""),
                            supports_remote_trigger=False,
                            supports_skip=True,
                            supports_release_notes=bool(changelog),
                            origin=self.origin,
                            fleet_group="Jellyfin Server",
                            updated_at_ms=int(time.time() * 1000),
                            metadata={"server_id": server.server_id, "server_url": server.url},
                        )
                    )
        return items

    async def check_updates(self, context: dict[str, Any]) -> list[ManagedUpdateItem]:
        del context
        cfg = self._config_provider()
        servers = self._dedup_servers(cfg)
        if not servers:
            return []
        session = self._session_factory()
        latest_rel = await self._fetch_latest_server_release(session) if cfg.check_server_update else None
        results = await asyncio.gather(
            *(self._check_single_server(session, srv, cfg, latest_rel) for srv in servers),
            return_exceptions=True,
        )
        out: list[ManagedUpdateItem] = []
        for res in results:
            if isinstance(res, list):
                out.extend(res)
            elif isinstance(res, Exception):
                log.warning("Jellyfin server update check failed: %s", res)
        return out

    async def _emit_update(self, item: ManagedUpdateItem) -> None:
        if self._on_item_update is None:
            return
        res = self._on_item_update(item)
        if asyncio.iscoroutine(res):
            await res

    async def _restart_server(self, session: aiohttp.ClientSession, server: JellyfinServerConfig) -> UpdateActionResult:
        try:
            async with session.post(
                f"{server.url}/System/Restart",
                headers=_auth_headers(server.api_key),
                timeout=aiohttp.ClientTimeout(total=15),
            ) as resp:
                if 200 <= resp.status < 300:
                    return UpdateActionResult(
                        ok=True, message=f"Restart requested for {server.name}", data={"restarted": True}
                    )
                return UpdateActionResult(ok=False, error=f"Jellyfin restart failed (HTTP {resp.status})")
        except (aiohttp.ClientError, TimeoutError) as exc:
            return UpdateActionResult(ok=False, error=str(exc))

    async def install_update(
        self, item: ManagedUpdateItem, *, backup: bool | None = None, version: str | None = None
    ) -> UpdateActionResult:
        del backup
        if item.kind == "jellyfin_server":
            return UpdateActionResult(ok=False, error="Jellyfin server updates must be applied on the host/container")
        cfg = self._config_provider()
        server = self._find_server(
            cfg, server_id=item.metadata.get("server_id", ""), server_url=item.metadata.get("server_url", "")
        )
        if server is None:
            return UpdateActionResult(ok=False, error="Jellyfin server configuration not found")
        plugin_name = item.metadata.get("plugin_name") or item.package_name or item.title
        target_ver = (version or item.latest_version).strip()
        repo_url = item.metadata.get("repository_url") or item.source_ref
        query = [
            p
            for p in (
                f"version={quote(target_ver, safe='')}" if target_ver else "",
                f"repositoryUrl={quote(repo_url, safe='')}" if repo_url else "",
            )
            if p
        ]
        qs = f"?{'&'.join(query)}" if query else ""
        session = self._session_factory()
        try:
            async with session.post(
                f"{server.url}/Packages/Installed/{quote(plugin_name, safe='')}{qs}",
                headers=_auth_headers(server.api_key),
                timeout=aiohttp.ClientTimeout(total=30),
            ) as resp:
                if not (200 <= resp.status < 300):
                    return UpdateActionResult(ok=False, error=f"Jellyfin install failed (HTTP {resp.status})")
        except (aiohttp.ClientError, TimeoutError) as exc:
            return UpdateActionResult(ok=False, error=str(exc))

        item.phase, item.has_update = "RESTART_REQUIRED", False
        item.installed_version = target_ver or item.installed_version
        item.updated_at_ms = int(time.time() * 1000)
        await self._emit_update(item)
        restarted = (await self._restart_server(session, server)).ok if cfg.auto_restart_after_update else False
        return UpdateActionResult(
            ok=True,
            message=f"Installed {plugin_name} {target_ver}. Restart required.",
            data={"restart_required": True, "restarted": restarted},
        )

    async def skip_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        if item.latest_version:
            self._skipped_versions[item.id] = item.latest_version
            item.skipped_version, item.has_update = item.latest_version, False
            if item.phase == "AVAILABLE":
                item.phase = "IDLE"
            await self._emit_update(item)
        return UpdateActionResult(ok=True, message=f"Skipped {item.title} {item.latest_version}")

    async def clear_skip(self, item: ManagedUpdateItem) -> UpdateActionResult:
        self._skipped_versions.pop(item.id, None)
        item.skipped_version = ""
        if (
            item.latest_version
            and item.installed_version
            and _safe_compare(item.latest_version, item.installed_version) > 0
        ):
            item.has_update = True
            if item.phase == "IDLE":
                item.phase = "AVAILABLE"
        await self._emit_update(item)
        return UpdateActionResult(ok=True, message=f"Cleared skip for {item.title}")

    async def cancel_update(self, item: ManagedUpdateItem) -> UpdateActionResult:
        del item
        return UpdateActionResult(ok=False, error="unsupported")

    async def refresh_item(self, item: ManagedUpdateItem) -> ManagedUpdateItem | None:
        cfg = self._config_provider()
        server = self._find_server(
            cfg, server_id=item.metadata.get("server_id", ""), server_url=item.metadata.get("server_url", "")
        )
        if server is None:
            return None
        session = self._session_factory()
        latest_rel = await self._fetch_latest_server_release(session) if cfg.check_server_update else None
        items = await self._check_single_server(session, server, cfg, latest_rel)
        return next((i for i in items if i.id == item.id), None)

    async def fetch_release_notes(self, item: ManagedUpdateItem) -> str | None:
        return item.changelog_markdown or None

    async def execute_provider_action(self, action_id: str, params: dict[str, Any] | None = None) -> UpdateActionResult:
        if action_id != "restart_server":
            return UpdateActionResult(ok=False, error=f"Unsupported action: {action_id}")
        p = params or {}
        server = self._find_server(
            self._config_provider(), server_id=str(p.get("server_id") or ""), server_url=str(p.get("server_url") or "")
        )
        if server is None:
            return UpdateActionResult(ok=False, error="Jellyfin server not found")
        return await self._restart_server(self._session_factory(), server)
