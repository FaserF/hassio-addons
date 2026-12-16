"""Resolve Revera/Orpheon index.json feeds and bare GitHub/GitLab extension repositories."""

from __future__ import annotations

import re
from typing import Any

import httpx

_GH_REPO_RE = re.compile(r"^https?://github\.com/([^/]+)/([^/#?]+?)(?:\.git)?/?$")
_GL_REPO_RE = re.compile(r"^https?://gitlab\.com/([^/]+)/([^/#?]+?)(?:\.git)?/?$")


async def _fetch_json(client: httpx.AsyncClient, url: str, headers: dict[str, str]) -> dict[str, Any] | None:
    try:
        resp = await client.get(url, headers=headers)
        if resp.status_code >= 400:
            return None
        data = resp.json()
        return data if isinstance(data, dict) else None
    except Exception:  # noqa: BLE001
        return None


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
    client: httpx.AsyncClient, repo_url: str, owner: str, repo: str, headers: dict[str, str]
) -> dict[str, Any] | None:
    idx = await _fetch_json(client, f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/index.json", headers)
    if idx and isinstance(idx.get("extensions"), list):
        return {
            "url": repo_url,
            "name": str(idx.get("name") or repo_url),
            "extensions": list(idx["extensions"]),
            "error": None,
        }
    manifest = await _fetch_json(
        client, f"https://raw.githubusercontent.com/{owner}/{repo}/HEAD/manifest.json", headers
    )
    if not manifest or not manifest.get("id"):
        return None
    zip_url = f"https://github.com/{owner}/{repo}/archive/HEAD.zip"
    rel = await _fetch_json(client, f"https://api.github.com/repos/{owner}/{repo}/releases/latest", headers)
    if rel and isinstance(rel.get("assets"), list):
        zip_asset = next((a for a in rel["assets"] if str(a.get("name", "")).endswith(".zip")), None)
        if zip_asset and zip_asset.get("browser_download_url"):
            zip_url = str(zip_asset["browser_download_url"])
    return _synthesized_feed(repo_url, owner, manifest, zip_url)


async def _resolve_gitlab_repo(
    client: httpx.AsyncClient, repo_url: str, owner: str, repo: str, headers: dict[str, str]
) -> dict[str, Any] | None:
    idx = await _fetch_json(client, f"https://gitlab.com/{owner}/{repo}/-/raw/HEAD/index.json", headers)
    if idx and isinstance(idx.get("extensions"), list):
        return {
            "url": repo_url,
            "name": str(idx.get("name") or repo_url),
            "extensions": list(idx["extensions"]),
            "error": None,
        }
    manifest = await _fetch_json(client, f"https://gitlab.com/{owner}/{repo}/-/raw/HEAD/manifest.json", headers)
    if not manifest or not manifest.get("id"):
        return None
    zip_url = f"https://gitlab.com/{owner}/{repo}/-/archive/HEAD/{repo}-HEAD.zip"
    return _synthesized_feed(repo_url, owner, manifest, zip_url)


async def fetch_repo_feed(index_url: str, *, github_token: str = "") -> dict[str, Any]:
    """Fetch a Revera/Orpheon index.json or auto-resolve a bare GitHub/GitLab extension repo."""
    headers = {"User-Agent": "Revera-Media-Hub/1.0"}
    if github_token:
        headers["Authorization"] = f"Bearer {github_token}"
    try:
        async with httpx.AsyncClient(timeout=15.0, follow_redirects=True) as client:
            gh = _GH_REPO_RE.match(index_url.strip())
            if gh:
                resolved = await _resolve_github_repo(client, index_url, gh.group(1), gh.group(2), headers)
                if resolved is not None:
                    return resolved
            gl = _GL_REPO_RE.match(index_url.strip())
            if gl:
                resolved = await _resolve_gitlab_repo(client, index_url, gl.group(1), gl.group(2), headers)
                if resolved is not None:
                    return resolved

            resp = await client.get(index_url, headers=headers)
            resp.raise_for_status()
            data = resp.json()
            return {
                "url": index_url,
                "name": str(data.get("name") or index_url),
                "extensions": list(data.get("extensions") or []),
                "error": None,
            }
    except Exception as exc:  # noqa: BLE001
        return {"url": index_url, "name": index_url, "extensions": [], "error": str(exc)}
