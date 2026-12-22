"""Resolve Revera/Orpheon index.json feeds and bare GitHub/GitLab extension repositories."""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

import httpx

from .ha_addon_base.heartbeat_mutex import HeartbeatMutex
from .ha_addon_base.release_cache import ETagReleaseCache

_GH_REPO_RE = re.compile(r"^https?://github\.com/([^/]+)/([^/#?]+?)(?:\.git)?/?$")
_GL_REPO_RE = re.compile(r"^https?://gitlab\.com/([^/]+)/([^/#?]+?)(?:\.git)?/?$")
_SINGLE_EXT_REPOS: set[str] = set()

_DATA_DIR = Path(os.getenv("DATA_DIR", "/data"))
_DEFAULT_CACHE = ETagReleaseCache(
    cache_path=_DATA_DIR / "repo_etag_cache.json",
    ttl_seconds=1800.0,
    force_cooldown_seconds=60.0,
    timeout_seconds=15.0,
    user_agent="Revera-Media-Hub/1.0",
)
_SYNC_MUTEX = HeartbeatMutex(
    lock_path=_DATA_DIR / ".repo_sync.lock",
    stale_seconds=300.0,
    owner="media-hub-repo-sync",
)


def get_repo_sync_mutex(data_dir: Path | None = None) -> HeartbeatMutex:
    """Return the heartbeat mutex guarding concurrent plugin repo sync/update runs."""
    if data_dir is None:
        return _SYNC_MUTEX
    return HeartbeatMutex(
        lock_path=data_dir / ".repo_sync.lock",
        stale_seconds=300.0,
        owner="media-hub-repo-sync",
    )


async def _fetch_json(
    client: httpx.AsyncClient,
    url: str,
    headers: dict[str, str],
    *,
    cache: ETagReleaseCache | None = None,
    force: bool = False,
) -> dict[str, Any] | None:
    active_cache = cache or _DEFAULT_CACHE
    return await active_cache.fetch_json_dict(
        client,
        url,
        headers=headers,
        force=force,
    )


def _synthesized_feed(repo_url: str, owner: str, manifest: dict[str, Any], zip_url: str) -> dict[str, Any]:
    ext_id = str(manifest.get("id") or "").strip()
    if not ext_id:
        raise ValueError("manifest.json missing id")
    return {
        "url": repo_url,
        "name": str(manifest.get("name") or repo_url),
        "extensions": [
            {
                "id": ext_id,
                "name": str(manifest.get("name") or ext_id),
                "version": str(manifest.get("version") or "1.0.0"),
                "versionCode": int(manifest.get("versionCode") or 1),
                "author": str(manifest.get("author") or owner),
                "description": str(manifest.get("description") or ""),
                "url": zip_url,
            }
        ],
        "error": None,
    }


async def _resolve_github_repo(
    client: httpx.AsyncClient,
    repo_url: str,
    owner: str,
    repo: str,
    headers: dict[str, str],
    *,
    cache: ETagReleaseCache | None = None,
    force: bool = False,
) -> dict[str, Any] | None:
    if repo_url not in _SINGLE_EXT_REPOS:
        idx = await _fetch_json(
            client,
            f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/index.json",
            headers,
            cache=cache,
            force=force,
        )
        if idx and isinstance(idx.get("extensions"), list):
            return {
                "url": repo_url,
                "name": str(idx.get("name") or repo_url),
                "extensions": list(idx["extensions"]),
                "error": None,
            }
    manifest = await _fetch_json(
        client,
        f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/manifest.json",
        headers,
        cache=cache,
        force=force,
    )
    if not manifest or not manifest.get("id"):
        return None
    _SINGLE_EXT_REPOS.add(repo_url)
    zip_url = f"https://github.com/{owner}/{repo}/archive/HEAD.zip"
    rel = await _fetch_json(
        client,
        f"https://api.github.com/repos/{owner}/{repo}/releases/latest",
        headers,
        cache=cache,
        force=force,
    )
    if rel and isinstance(rel.get("assets"), list):
        zip_asset = next((a for a in rel["assets"] if str(a.get("name", "")).endswith(".zip")), None)
        if zip_asset and zip_asset.get("browser_download_url"):
            zip_url = str(zip_asset["browser_download_url"])
    return _synthesized_feed(repo_url, owner, manifest, zip_url)


async def _resolve_gitlab_repo(
    client: httpx.AsyncClient,
    repo_url: str,
    owner: str,
    repo: str,
    headers: dict[str, str],
    *,
    cache: ETagReleaseCache | None = None,
    force: bool = False,
) -> dict[str, Any] | None:
    for branch in ("HEAD", "main", "master"):
        if repo_url not in _SINGLE_EXT_REPOS:
            idx = await _fetch_json(
                client,
                f"https://gitlab.com/{owner}/{repo}/-/raw/{branch}/index.json",
                headers,
                cache=cache,
                force=force,
            )
            if idx and isinstance(idx.get("extensions"), list):
                return {
                    "url": repo_url,
                    "name": str(idx.get("name") or repo_url),
                    "extensions": list(idx["extensions"]),
                    "error": None,
                }
        manifest = await _fetch_json(
            client,
            f"https://gitlab.com/{owner}/{repo}/-/raw/{branch}/manifest.json",
            headers,
            cache=cache,
            force=force,
        )
        if manifest and manifest.get("id"):
            _SINGLE_EXT_REPOS.add(repo_url)
            zip_url = f"https://gitlab.com/{owner}/{repo}/-/archive/{branch}/{repo}-{branch}.zip"
            return _synthesized_feed(repo_url, owner, manifest, zip_url)
    return None


async def fetch_repo_feed(
    index_url: str,
    *,
    github_token: str = "",
    force: bool = False,
    cache: ETagReleaseCache | None = None,
) -> dict[str, Any]:
    """Fetch a Revera/Orpheon index.json or auto-resolve a bare GitHub/GitLab extension repo."""
    headers = {"User-Agent": "Revera-Media-Hub/1.0"}
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"
    active_cache = cache or _DEFAULT_CACHE
    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
            gh = _GH_REPO_RE.match(index_url.strip())
            if gh:
                resolved = await _resolve_github_repo(
                    client,
                    index_url,
                    gh.group(1),
                    gh.group(2),
                    headers,
                    cache=active_cache,
                    force=force,
                )
                if resolved is not None:
                    return resolved
            gl = _GL_REPO_RE.match(index_url.strip())
            if gl:
                resolved = await _resolve_gitlab_repo(
                    client,
                    index_url,
                    gl.group(1),
                    gl.group(2),
                    headers,
                    cache=active_cache,
                    force=force,
                )
                if resolved is not None:
                    return resolved

            data = await active_cache.fetch_json_dict(
                client,
                index_url,
                headers=headers,
                force=force,
            )
            if data is None:
                return {"url": index_url, "name": index_url, "extensions": [], "error": "Failed to fetch feed"}
            return {
                "url": index_url,
                "name": str(data.get("name") or index_url),
                "extensions": list(data.get("extensions") or []),
                "error": None,
            }
    except Exception as exc:  # noqa: BLE001
        return {"url": index_url, "name": index_url, "extensions": [], "error": str(exc)}
