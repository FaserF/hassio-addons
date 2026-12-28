"""Live repository/workspace discovery for the Scrum Dashboard."""

from __future__ import annotations

import asyncio
import logging
import subprocess
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.repos")

_CACHE_TTL_S = 60.0
_CACHE_LOCK = threading.Lock()
_REPO_CACHE: dict[tuple[tuple[str, ...], tuple[tuple[str, str], ...], bool], tuple[float, list[dict[str, Any]]]] = {}


def clear_repo_cache() -> None:
    """Clear the in-memory repository discovery cache."""
    with _CACHE_LOCK:
        _REPO_CACHE.clear()


def _parse_github_repo_full_name(remote_url: str) -> str:
    """Extract 'owner/repo' from HTTPS or SSH GitHub remote URLs."""
    url = (remote_url or "").strip()
    if not url:
        return ""
    if url.endswith(".git"):
        url = url[:-4]
    for prefix in ("https://github.com/", "http://github.com/", "git@github.com:", "ssh://git@github.com/"):
        if url.startswith(prefix):
            parts = url[len(prefix) :].strip("/").split("/")
            if len(parts) >= 2 and parts[0] and parts[1]:
                return f"{parts[0]}/{parts[1]}"
    return ""


def _inspect_git_repo(repo_dir: Path, *, fast: bool = True) -> dict[str, Any]:
    """Read current branch, optional dirty state, origin repo_full_name, head SHA, and swarm backlog presence."""
    branch = "unknown"
    dirty = False
    repo_full_name = ""
    head_sha = ""
    try:
        res = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--abbrev-ref", "HEAD"],
            capture_output=True,
            text=True,
            timeout=0.8,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            branch = res.stdout.strip()
        sha_res = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            timeout=0.8,
            check=False,
        )
        if sha_res.returncode == 0 and sha_res.stdout.strip():
            head_sha = sha_res.stdout.strip()
        rem = subprocess.run(
            ["git", "-C", str(repo_dir), "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            timeout=0.8,
            check=False,
        )
        if rem.returncode == 0 and rem.stdout.strip():
            repo_full_name = _parse_github_repo_full_name(rem.stdout.strip())
        if not fast:
            st = subprocess.run(
                ["git", "-C", str(repo_dir), "status", "--porcelain", "--untracked-files=no"],
                capture_output=True,
                text=True,
                timeout=0.8,
                check=False,
            )
            dirty = bool(st.returncode == 0 and st.stdout.strip())
    except (OSError, subprocess.TimeoutExpired) as exc:
        logger.debug("git inspect failed for %s: %s", repo_dir, exc)
    return {
        "name": repo_dir.name,
        "path": str(repo_dir),
        "branch": branch,
        "dirty": dirty,
        "is_git": True,
        "repo_full_name": repo_full_name,
        "head_sha": head_sha,
        "has_backlog_json": (repo_dir / ".faserf-swarm" / "backlog.json").is_file(),
    }


def _cache_key(
    roots: list[str],
    custom_repos: list[dict[str, Any]] | None,
    fast: bool,
) -> tuple[tuple[str, ...], tuple[tuple[str, str], ...], bool]:
    norm_roots = tuple(str(r or "").strip() for r in roots if str(r or "").strip())
    norm_custom = tuple(
        (str(i.get("path") or "").strip(), str(i.get("name") or "").strip())
        for i in (custom_repos or [])
        if isinstance(i, dict) and str(i.get("path") or "").strip()
    )
    return (norm_roots, norm_custom, fast)


def discover_repos_sync(
    roots: list[str],
    custom_repos: list[dict[str, Any]] | None = None,
    *,
    fast: bool = True,
    force_refresh: bool = False,
) -> list[dict[str, Any]]:
    """Scan configured workspace roots (depth <= 2) for git repositories with TTL cache & parallelism."""
    key = _cache_key(roots, custom_repos, fast)
    now = time.monotonic()
    if not force_refresh:
        with _CACHE_LOCK:
            cached = _REPO_CACHE.get(key)
            if cached and (now - cached[0]) < _CACHE_TTL_S:
                return list(cached[1])

    git_candidates: dict[str, Path] = {}
    static_entries: dict[str, dict[str, Any]] = {}
    for raw_root in roots:
        root_str = str(raw_root or "").strip()
        if not root_str:
            continue
        root = Path(root_str)
        if not root.is_dir():
            continue
        if (root / ".git").exists():
            resolved = str(root.resolve())
            git_candidates.setdefault(resolved, root)
        try:
            for child in sorted(root.iterdir()):
                if not child.is_dir() or child.name.startswith("."):
                    continue
                if (child / ".git").exists():
                    resolved = str(child.resolve())
                    git_candidates.setdefault(resolved, child)
        except OSError as exc:
            logger.debug("Skipping unreadable root %s: %s", root, exc)

    for item in custom_repos or []:
        if not isinstance(item, dict):
            continue
        p = str(item.get("path") or "").strip()
        if not p:
            continue
        path_obj = Path(p)
        resolved = str(path_obj.resolve()) if path_obj.exists() else p
        if resolved in git_candidates or resolved in static_entries:
            continue
        if (path_obj / ".git").exists():
            git_candidates[resolved] = path_obj
        else:
            static_entries[resolved] = {
                "name": str(item.get("name") or path_obj.name or p),
                "path": p,
                "branch": "-",
                "dirty": False,
                "is_git": False,
            }

    found: dict[str, dict[str, Any]] = dict(static_entries)
    if git_candidates:
        workers = min(8, len(git_candidates))
        with ThreadPoolExecutor(max_workers=workers) as pool:
            futures = {
                resolved: pool.submit(_inspect_git_repo, path_obj, fast=fast)
                for resolved, path_obj in git_candidates.items()
            }
            for resolved, fut in futures.items():
                try:
                    found[resolved] = fut.result()
                except Exception as exc:  # noqa: BLE001
                    logger.debug("Repo inspect worker failed for %s: %s", resolved, exc)

    result = sorted(found.values(), key=lambda r: r["name"].lower())
    with _CACHE_LOCK:
        _REPO_CACHE[key] = (time.monotonic(), result)
    return list(result)


async def discover_repos(
    roots: list[str],
    custom_repos: list[dict[str, Any]] | None = None,
    *,
    fast: bool = True,
    force_refresh: bool = False,
) -> list[dict[str, Any]]:
    """Async wrapper for repository discovery."""
    return await asyncio.to_thread(
        discover_repos_sync, roots, custom_repos, fast=fast, force_refresh=force_refresh
    )
