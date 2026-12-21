"""Helpers for extension store state persistence, zip inspection/extraction, racing, and summaries."""

from __future__ import annotations

import hashlib
import io
import json
import logging
import shutil
import zipfile
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

from .extensions import (
    ExtensionRuntime,
    ManifestError,
    NormalizedManifest,
    detect_permission_escalation,
    parse_manifest,
)
from .store_models import InstalledExtension

_LOGGER = logging.getLogger("media_hub.store")


def load_store_state(state_file: Path) -> tuple[list[str], dict[str, list[str]], dict[str, dict[str, Any]]]:
    """Load persisted order, area priorities, and repos map from extensions_state.json."""
    if not state_file.is_file():
        return [], {}, {}
    try:
        state = json.loads(state_file.read_text(encoding="utf-8"))
        order = list(state.get("order") or [])
        area_priorities = {
            str(k): [str(x) for x in v]
            for k, v in (state.get("area_priorities") or {}).items()
            if isinstance(v, list)
        }
        repos = {
            str(url): {"url": str(url), "extensions": [], "error": None}
            for url in (state.get("repos") or [])
        }
        return order, area_priorities, repos
    except (OSError, ValueError) as exc:
        _LOGGER.warning("Could not read extension state: %s", exc)
        return [], {}, {}


def save_store_state(
    state_file: Path,
    order: list[str],
    area_priorities: dict[str, list[str]],
    repos: dict[str, dict[str, Any]],
    extensions: dict[str, InstalledExtension],
) -> None:
    """Persist public extension registry state to extensions_state.json."""
    payload = {
        "order": order,
        "area_priorities": area_priorities,
        "repos": list(repos.keys()),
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
            for eid, ext in extensions.items()
            if not ext.is_private
        },
    }
    state_file.write_text(json.dumps(payload, indent=2), encoding="utf-8")


def read_saved_ext_meta(state_file: Path, ext_id: str) -> dict[str, Any]:
    """Read previously persisted metadata for one extension ID."""
    if not state_file.is_file():
        return {}
    try:
        state = json.loads(state_file.read_text(encoding="utf-8"))
        return dict((state.get("extensions") or {}).get(ext_id) or {})
    except (OSError, ValueError):
        return {}


def run_extension_race(
    ext: InstalledExtension | None,
    hook: str,
    query: Any,
    lanes: list[str],
    build_runtime: Callable[[NormalizedManifest, Path, dict[str, Any]], ExtensionRuntime],
) -> Any:
    """Execute up to 4 concurrent source lanes in isolated QuickJS runtimes."""
    if not ext or not lanes:
        return None
    bounded = [str(lane) for lane in lanes[:4]]

    def _invoke_lane(lane: str) -> Any:
        lane_rt = build_runtime(ext.manifest, ext.directory, ext.settings)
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
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("Race lane failed for %s: %s", hook, exc)
                continue
    return None


def inspect_extension_zip(zip_bytes: bytes, extensions: dict[str, InstalledExtension]) -> dict[str, Any]:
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
    existing = extensions.get(manifest.id)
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


def extract_extension_zip(
    zip_bytes: bytes,
    ext_root: Path,
    extensions: dict[str, InstalledExtension],
    *,
    approve_escalations: bool = True,
    expected_sha256: str = "",
    on_pending_update: Callable[[], None] | None = None,
) -> tuple[Path, str, InstalledExtension | None]:
    """Validate and extract an in-memory extension .zip bundle into ext_root."""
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

        existing = extensions.get(manifest.id)
        if existing and not approve_escalations:
            reasons = detect_permission_escalation(existing.manifest.to_snapshot(), manifest)
            if reasons:
                existing.pending_update = {
                    "version": manifest.version,
                    "versionCode": manifest.version_code,
                    "reasons": reasons,
                }
                if on_pending_update is not None:
                    on_pending_update()
                raise PermissionError(f"Update requires approval: {'; '.join(reasons)}")

        target_dir = ext_root / manifest.id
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
    return target_dir, sha, existing


def build_private_capabilities_status(
    extensions: dict[str, InstalledExtension],
    private_plugins_loaded: list[str],
) -> dict[str, Any]:
    """Summarize availability of optional private Spotify CDP capabilities."""
    has_spotify_cdp = any(
        ext.enabled and ext.load_error is None and "spotify.cdp" in ext.manifest.actions
        for ext in extensions.values()
    )
    state = "available" if has_spotify_cdp else "unavailable"
    return {
        "spotify_cdp": state,
        "ad_mute": state,
        "connect_control": state,
        "private_plugins_loaded": list(private_plugins_loaded),
        "guide_available": not has_spotify_cdp,
    }


def summarize_extensions(order: list[str], extensions: dict[str, InstalledExtension]) -> list[dict[str, Any]]:
    """Serialize ordered extensions into API summary dictionaries."""
    out: list[dict[str, Any]] = []
    for eid in order:
        ext = extensions.get(eid)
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
