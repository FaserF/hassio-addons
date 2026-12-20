"""Extension registry, repository store manager, ordered/additive hook router, and private plugin loader."""

from __future__ import annotations

import hashlib
import io
import json
import logging
import shutil
import zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

import httpx

from .extensions import (
    ExtensionHostContext,
    ExtensionRuntime,
    ManifestError,
    NormalizedManifest,
    compose_active_looks,
    detect_permission_escalation,
    parse_manifest,
    parse_ui_look,
)
from .repo_resolver import fetch_repo_feed
from .store_models import InstalledExtension

_LOGGER = logging.getLogger("media_hub.store")


class ExtensionManager:
    """Manages public community extensions, repository stores, and optional private plugins."""

    def __init__(
        self,
        data_dir: Path,
        *,
        private_dirs: list[Path] | None = None,
        cdp_bridge: Any = None,
        audio_controller: Any = None,
        local_cli_bridge_enabled: bool = False,
        allowed_cli_commands: list[str] | None = None,
        on_change: Any = None,
    ) -> None:
        self.data_dir = data_dir
        self.ext_root = data_dir / "extensions"
        self.state_file = data_dir / "extensions_state.json"
        self.private_dirs = private_dirs or [
            Path("/homeassistant/revera/private_plugins"),
            Path("/config/revera/private_plugins"),
            data_dir / "private_plugins",
        ]
        self.cdp_bridge = cdp_bridge
        self.audio_controller = audio_controller
        self.local_cli_bridge_enabled = local_cli_bridge_enabled
        self.allowed_cli_commands = allowed_cli_commands or []
        self.on_change = on_change

        self.extensions: dict[str, InstalledExtension] = {}
        self.order: list[str] = []
        self.area_priorities: dict[str, list[str]] = {}
        self.repos: dict[str, dict[str, Any]] = {}
        self.private_plugins_loaded: list[str] = []

        self.ext_root.mkdir(parents=True, exist_ok=True)
        self._load_state()

    def _notify_change(self, reason: str) -> None:
        if callable(self.on_change):
            try:
                self.on_change(reason)
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("Extension change callback error: %s", exc)

    def _load_state(self) -> None:
        if not self.state_file.is_file():
            return
        try:
            state = json.loads(self.state_file.read_text(encoding="utf-8"))
            self.order = list(state.get("order") or [])
            self.area_priorities = {
                str(k): [str(x) for x in v]
                for k, v in (state.get("area_priorities") or {}).items()
                if isinstance(v, list)
            }
            for url in state.get("repos") or []:
                self.repos.setdefault(str(url), {"url": str(url), "extensions": [], "error": None})
        except (OSError, ValueError) as exc:
            _LOGGER.warning("Could not read extension state: %s", exc)

    def _save_state(self) -> None:
        payload = {
            "order": self.order,
            "area_priorities": self.area_priorities,
            "repos": list(self.repos.keys()),
            "extensions": {
                eid: {
                    "enabled": ext.enabled,
                    "repo_url": ext.repo_url,
                    "settings": ext.settings,
                    "snapshot": ext.manifest.to_snapshot(),
                    "pending_update": ext.pending_update,
                    "sha256": ext.sha256,
                    "error_count": ext.error_count,
                    "last_error": ext.last_error,
                }
                for eid, ext in self.extensions.items()
                if not ext.is_private
            },
        }
        self.state_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def _read_saved_ext_meta(self, ext_id: str) -> dict[str, Any]:
        if not self.state_file.is_file():
            return {}
        try:
            state = json.loads(self.state_file.read_text(encoding="utf-8"))
            return dict((state.get("extensions") or {}).get(ext_id) or {})
        except (OSError, ValueError):
            return {}

    def _build_runtime(self, manifest: NormalizedManifest, ext_dir: Path, settings: dict[str, Any]) -> ExtensionRuntime:
        host = ExtensionHostContext(
            manifest,
            storage_path=self.data_dir / "ext_storage" / f"{manifest.id}.json",
            settings_values=settings,
            cdp_bridge=self.cdp_bridge,
            audio_controller=self.audio_controller,
            race_executor=lambda hook, query, lanes: self._run_race(manifest.id, hook, query, lanes),
            local_cli_bridge_enabled=self.local_cli_bridge_enabled,
            allowed_cli_commands=self.allowed_cli_commands,
        )
        return ExtensionRuntime(manifest, ext_dir / manifest.main, host)

    def _run_race(self, ext_id: str, hook: str, query: Any, lanes: list[str]) -> Any:
        ext = self.extensions.get(ext_id)
        if not ext or not lanes:
            return None
        bounded = [str(lane) for lane in lanes[:4]]

        def _invoke_lane(lane: str) -> Any:
            lane_rt = self._build_runtime(ext.manifest, ext.directory, ext.settings)
            try:
                q = dict(query) if isinstance(query, dict) else {}
                q["source"] = lane
                res = lane_rt.call_hook(hook, q, timeout_s=15.0)
                val = res.get("result")
                if isinstance(val, dict) and val.get("url"):
                    return val
                if isinstance(val, list) and val:
                    return val
                return None
            finally:
                lane_rt.close()

        with ThreadPoolExecutor(max_workers=len(bounded)) as pool:
            futs = [pool.submit(_invoke_lane, lane) for lane in bounded]
            for fut in futs:
                try:
                    ans = fut.result(timeout=15.0)
                    if ans:
                        return ans
                except Exception:  # noqa: BLE001
                    continue
        return None

    def load_installed_and_private(self) -> None:
        """Load installed public extensions and detect optional private plugins cleanly."""
        for folder in sorted(self.ext_root.iterdir()):
            if folder.is_dir() and (folder / "manifest.json").is_file():
                self._load_directory(folder, is_private=False)

        self.private_plugins_loaded.clear()
        found_private = False
        for pdir in self.private_dirs:
            if not pdir.is_dir():
                continue
            for folder in sorted(pdir.iterdir()):
                if folder.is_dir() and (folder / "manifest.json").is_file():
                    found_private = True
                    loaded = self._load_directory(folder, is_private=True)
                    if loaded and loaded.load_error is None:
                        self.private_plugins_loaded.append(loaded.manifest.id)
        if not found_private:
            _LOGGER.info(
                "No private plugins detected in %s; critical private capabilities marked unavailable.",
                [str(p) for p in self.private_dirs],
            )

    def _load_directory(self, folder: Path, *, is_private: bool) -> InstalledExtension | None:
        try:
            raw = json.loads((folder / "manifest.json").read_text(encoding="utf-8"))
            manifest = parse_manifest(raw)
        except (OSError, ValueError, ManifestError) as exc:
            _LOGGER.warning("Skipping invalid extension at %s: %s", folder, exc)
            return None

        saved = self._read_saved_ext_meta(manifest.id) if not is_private else {}
        settings = dict(saved.get("settings") or {})
        enabled = bool(saved.get("enabled", True))
        rec = InstalledExtension(
            manifest=manifest,
            directory=folder,
            enabled=enabled,
            is_private=is_private,
            repo_url=saved.get("repo_url"),
            pending_update=saved.get("pending_update"),
            settings=settings,
            sha256=str(saved.get("sha256") or ""),
            error_count=int(saved.get("error_count") or 0),
            last_error=str(saved.get("last_error") or ""),
        )
        if enabled:
            try:
                rec.runtime = self._build_runtime(manifest, folder, settings)
            except Exception as exc:  # noqa: BLE001
                rec.load_error = str(exc)
                _LOGGER.warning("Failed initializing runtime for %s: %s", manifest.id, exc)
        self.extensions[manifest.id] = rec
        if manifest.id not in self.order:
            self.order.append(manifest.id)
        return rec

    def preview_zip_bytes(self, zip_bytes: bytes) -> dict[str, Any]:
        """Inspect a Revera/Orpheon .zip package before installing (permissions, ID collision, sha256)."""
        sha = hashlib.sha256(zip_bytes).hexdigest()
        with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
            members = [n for n in zf.namelist() if not n.endswith("/")]
            manifest_member = next(
                (m for m in members if m == "manifest.json" or m.endswith("/manifest.json")),
                None,
            )
            if manifest_member is None:
                raise ManifestError("Extension zip missing manifest.json")
            raw_manifest = json.loads(zf.read(manifest_member).decode("utf-8"))
            manifest = parse_manifest(raw_manifest)
        existing = self.extensions.get(manifest.id)
        return {
            "id": manifest.id,
            "name": manifest.name,
            "version": manifest.version,
            "versionCode": manifest.version_code,
            "author": manifest.author,
            "sha256": sha,
            "id_collision": existing is not None,
            "existing_version": existing.manifest.version if existing else None,
            "actions": [{"name": name, "why": act.why, "hosts": act.hosts} for name, act in manifest.actions.items()],
        }

    def install_zip_bytes(
        self,
        zip_bytes: bytes,
        *,
        repo_url: str | None = None,
        approve_escalations: bool = True,
        expected_sha256: str = "",
    ) -> InstalledExtension:
        """Install or update an extension from an in-memory .zip bundle."""
        sha = hashlib.sha256(zip_bytes).hexdigest()
        if expected_sha256 and sha.lower() != expected_sha256.strip().lower():
            raise ManifestError(f"SHA-256 mismatch: expected {expected_sha256}, got {sha}")
        with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
            members = [n for n in zf.namelist() if not n.endswith("/")]
            prefix = ""
            manifest_member = next((m for m in members if m == "manifest.json"), None)
            if manifest_member is None:
                manifest_member = next((m for m in members if m.endswith("/manifest.json")), None)
                if manifest_member is None:
                    raise ManifestError("Extension zip missing manifest.json")
                prefix = manifest_member.rsplit("/", 1)[0] + "/"
            raw_manifest = json.loads(zf.read(manifest_member).decode("utf-8"))
            manifest = parse_manifest(raw_manifest)
            script_member = prefix + manifest.main
            if script_member not in members:
                raise ManifestError(f"Extension zip missing script {manifest.main}")

            existing = self.extensions.get(manifest.id)
            if existing and not approve_escalations:
                reasons = detect_permission_escalation(existing.manifest.to_snapshot(), manifest)
                if reasons:
                    existing.pending_update = {
                        "version": manifest.version,
                        "versionCode": manifest.version_code,
                        "reasons": reasons,
                    }
                    self._save_state()
                    raise PermissionError(f"Update requires approval: {'; '.join(reasons)}")

            target_dir = self.ext_root / manifest.id
            if target_dir.exists():
                shutil.rmtree(target_dir)
            target_dir.mkdir(parents=True, exist_ok=True)
            for member in members:
                if prefix and not member.startswith(prefix):
                    continue
                rel = member[len(prefix) :]
                if not rel or ".." in rel or rel.startswith("/"):
                    continue
                dest = target_dir / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(zf.read(member))

        if existing and existing.runtime:
            existing.runtime.close()
        rec = self._load_directory(target_dir, is_private=False)
        assert rec is not None
        rec.repo_url = repo_url
        rec.sha256 = sha
        rec.pending_update = None
        rec.error_count = 0
        rec.last_error = ""
        self._save_state()
        self._notify_change("install")
        return rec

    def remove_repo(self, index_url: str) -> bool:
        removed = self.repos.pop(index_url, None) is not None
        if removed:
            self._save_state()
            self._notify_change("repo_removed")
        return removed

    def set_area_priority(self, area: str, ordered_ids: list[str]) -> list[str]:
        cleaned = [str(x) for x in ordered_ids if str(x) in self.extensions]
        for eid in self.order:
            if eid not in cleaned:
                cleaned.append(eid)
        self.area_priorities[area] = cleaned
        self._save_state()
        self._notify_change("priority_updated")
        return cleaned

    def set_enabled(self, ext_id: str, enabled: bool) -> InstalledExtension | None:
        ext = self.extensions.get(ext_id)
        if not ext:
            return None
        ext.enabled = enabled
        if enabled:
            ext.error_count = 0
            ext.last_error = ""
            if ext.runtime is None:
                try:
                    ext.runtime = self._build_runtime(ext.manifest, ext.directory, ext.settings)
                    ext.load_error = None
                except Exception as exc:  # noqa: BLE001
                    ext.load_error = str(exc)
        elif ext.runtime is not None:
            ext.runtime.close()
            ext.runtime = None
        self._save_state()
        self._notify_change("toggled")
        return ext

    def uninstall_extension(self, ext_id: str) -> bool:
        ext = self.extensions.get(ext_id)
        if not ext or ext.is_private:
            return False
        if ext.runtime is not None:
            ext.runtime.close()
        self.extensions.pop(ext_id, None)
        if ext_id in self.order:
            self.order.remove(ext_id)
        for area, ids in list(self.area_priorities.items()):
            if ext_id in ids:
                self.area_priorities[area] = [x for x in ids if x != ext_id]
        if ext.directory.is_dir():
            shutil.rmtree(ext.directory, ignore_errors=True)
        self._save_state()
        self._notify_change("uninstalled")
        return True

    def update_settings(self, ext_id: str, settings: dict[str, Any]) -> InstalledExtension | None:
        ext = self.extensions.get(ext_id)
        if not ext:
            return None
        ext.settings = dict(settings)
        if ext.enabled and ext.runtime is not None:
            ext.runtime.close()
            ext.runtime = self._build_runtime(ext.manifest, ext.directory, ext.settings)
        self._save_state()
        self._notify_change("settings_updated")
        return ext

    async def approve_pending_update(self, ext_id: str, *, github_token: str = "") -> InstalledExtension | None:
        ext = self.extensions.get(ext_id)
        if not ext or not ext.pending_update:
            return None
        return await self.install_from_repos(ext_id, github_token=github_token, approve_escalations=True)

    async def refresh_repo(self, index_url: str, *, github_token: str = "") -> dict[str, Any]:
        """Fetch a Revera/Orpheon repository index.json or GitHub/GitLab repo."""
        entry = await fetch_repo_feed(index_url, github_token=github_token)
        self.repos[index_url] = entry
        self._save_state()
        self._notify_change("repo_refreshed")
        return entry

    async def bootstrap_from_options(self, options: dict[str, Any]) -> None:
        """Register configured plugin_repos and execute auto_install_plugins / auto_update_plugins."""
        gh_tok = str(options.get("github_token") or "")
        for url in options.get("plugin_repos") or []:
            if str(url).strip():
                await self.refresh_repo(str(url).strip(), github_token=gh_tok)

        auto_ids = [str(x).strip() for x in (options.get("auto_install_plugins") or []) if str(x).strip()]
        if "*" in auto_ids:
            for repo in self.repos.values():
                for item in repo.get("extensions") or []:
                    eid = str(item.get("id") or "").strip()
                    if eid and eid not in self.extensions:
                        try:
                            await self.install_from_repos(eid, github_token=gh_tok)
                        except Exception as exc:  # noqa: BLE001
                            _LOGGER.warning("Auto-install %s failed: %s", eid, exc)
        else:
            for eid in auto_ids:
                if eid not in self.extensions:
                    try:
                        await self.install_from_repos(eid, github_token=gh_tok)
                    except Exception as exc:  # noqa: BLE001
                        _LOGGER.warning("Auto-install %s failed: %s", eid, exc)

        if options.get("auto_update_plugins"):
            await self.check_and_apply_updates(github_token=gh_tok)

    async def install_from_repos(
        self, ext_id: str, *, github_token: str = "", approve_escalations: bool = True
    ) -> InstalledExtension | None:
        for repo in self.repos.values():
            for item in repo.get("extensions") or []:
                if str(item.get("id")) == ext_id:
                    dl_url = str(item.get("url") or item.get("download_url") or "")
                    if not dl_url:
                        continue
                    headers = {"Authorization": f"Bearer {github_token}"} if github_token else {}
                    async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
                        resp = await client.get(dl_url, headers=headers)
                        resp.raise_for_status()
                        return self.install_zip_bytes(
                            resp.content,
                            repo_url=repo["url"],
                            approve_escalations=approve_escalations,
                            expected_sha256=str(item.get("sha256") or ""),
                        )
        return None

    async def check_and_apply_updates(self, *, github_token: str = "") -> list[dict[str, Any]]:
        results: list[dict[str, Any]] = []
        for eid, ext in list(self.extensions.items()):
            if ext.is_private:
                continue
            for repo in self.repos.values():
                match = next((x for x in (repo.get("extensions") or []) if str(x.get("id")) == eid), None)
                if not match:
                    continue
                new_vc = int(match.get("versionCode") or 0)
                if new_vc <= ext.manifest.version_code:
                    continue
                try:
                    await self.install_from_repos(eid, github_token=github_token, approve_escalations=False)
                    results.append({"id": eid, "status": "updated", "version": match.get("version")})
                except PermissionError as exc:
                    results.append({"id": eid, "status": "pending_approval", "detail": str(exc)})
        return results

    def _ids_for_hook(self, hook: str) -> list[str]:
        alias_map = {
            "menu": "menus",
            "player": "player_buttons",
            "trackinfo": "song_details",
        }
        area = alias_map.get(hook, hook)
        return self.area_priorities.get(area) or self.order

    def _record_hook_outcome(self, ext: InstalledExtension, res: dict[str, Any]) -> None:
        outcome = res.get("outcome")
        if outcome in ("found", "empty", "not-found"):
            if ext.error_count > 0 or ext.last_error:
                ext.error_count = 0
                ext.last_error = ""
                self._save_state()
            return
        if outcome in ("error", "bug"):
            err = str(res.get("error") or "Unknown runtime error")
            low = err.lower()
            if "timeout" in low or "timed out" in low or "network" in low or "connection" in low:
                _LOGGER.warning("Transient network/timeout in %s (crash counter unchanged): %s", ext.manifest.id, err)
                return
            ext.error_count += 1
            ext.last_error = err
            if ext.error_count >= 3:
                _LOGGER.error("Auto-disabling %s after 3 consecutive JS errors: %s", ext.manifest.id, err)
                ext.enabled = False
                if ext.runtime is not None:
                    ext.runtime.close()
                    ext.runtime = None
                self._notify_change("auto_disabled")
            self._save_state()

    def call_ordered(self, hook: str, arg: Any) -> dict[str, Any] | None:
        """Run ordered hooks (audio-source / download-source) in user priority order until one answers."""
        for eid in self._ids_for_hook(hook):
            ext = self.extensions.get(eid)
            if not ext or not ext.enabled or not ext.runtime or not ext.runtime.has_hook(hook):
                continue
            res = ext.runtime.call_hook(hook, arg)
            self._record_hook_outcome(ext, res)
            if res.get("outcome") == "found" and res.get("result"):
                return {"extension_id": eid, "extension_name": ext.manifest.name, "result": res["result"]}
        return None

    def call_additive(self, hook: str, arg: Any) -> list[dict[str, Any]]:
        """Run additive hooks (lyrics, home, search, romanization, menus, player_buttons, song_details, pages, settings)."""
        answers: list[dict[str, Any]] = []
        for eid in self._ids_for_hook(hook):
            ext = self.extensions.get(eid)
            if not ext or not ext.enabled or not ext.runtime or not ext.runtime.has_hook(hook):
                continue
            res = ext.runtime.call_hook(hook, arg)
            self._record_hook_outcome(ext, res)
            if res.get("outcome") == "found" and res.get("result") is not None:
                answers.append({"extension_id": eid, "extension_name": ext.manifest.name, "result": res["result"]})
        return answers

    def emit_event(self, event: str, payload: Any) -> None:
        for eid in self.order:
            ext = self.extensions.get(eid)
            if ext and ext.enabled and ext.runtime:
                ext.runtime.emit_event(event, payload)

    def active_ui_look(self) -> dict[str, Any]:
        looks: list[dict[str, Any]] = []
        for eid in self.order:
            ext = self.extensions.get(eid)
            if ext and ext.enabled and "ui.style" in ext.manifest.actions and ext.manifest.ui:
                parsed = parse_ui_look(ext.manifest.ui)
                if parsed:
                    looks.append(parsed)
        return compose_active_looks(looks)

    def private_capabilities_status(self) -> dict[str, Any]:
        has_spotify_cdp = any(
            ext.enabled and ext.load_error is None and "spotify.cdp" in ext.manifest.actions
            for ext in self.extensions.values()
        )
        state = "available" if has_spotify_cdp else "unavailable"
        return {
            "spotify_cdp": state,
            "ad_mute": state,
            "connect_control": state,
            "private_plugins_loaded": list(self.private_plugins_loaded),
            "guide_available": not has_spotify_cdp,
        }

    def list_extensions_summary(self) -> list[dict[str, Any]]:
        out: list[dict[str, Any]] = []
        for eid in self.order:
            ext = self.extensions.get(eid)
            if not ext:
                continue
            out.append(
                {
                    "id": ext.manifest.id,
                    "name": ext.manifest.name,
                    "version": ext.manifest.version,
                    "versionCode": ext.manifest.version_code,
                    "author": ext.manifest.author,
                    "category": ext.manifest.category,
                    "enabled": ext.enabled,
                    "private": ext.is_private,
                    "actions": list(ext.manifest.actions.keys()),
                    "pending_update": ext.pending_update,
                    "load_error": ext.load_error,
                    "error_count": ext.error_count,
                    "last_error": ext.last_error,
                    "settings": ext.settings,
                    "engine": ext.runtime.engine_name if ext.runtime else None,
                    "live": ext.runtime.live if ext.runtime else False,
                }
            )
        return out
