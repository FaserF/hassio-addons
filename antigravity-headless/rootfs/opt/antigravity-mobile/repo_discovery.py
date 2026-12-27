"""Live repository/workspace discovery for the Scrum Dashboard."""

from __future__ import annotations

import asyncio
import logging
import subprocess
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.repos")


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


def _inspect_git_repo(repo_dir: Path) -> dict[str, Any]:
    """Read current branch, dirty state, origin repo_full_name, head SHA, and swarm backlog presence."""
    branch = "unknown"
    dirty = False
    repo_full_name = ""
    head_sha = ""
    try:
        res = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--abbrev-ref", "HEAD"],
            capture_output=True,
            text=True,
            timeout=2.0,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            branch = res.stdout.strip()
        sha_res = subprocess.run(
            ["git", "-C", str(repo_dir), "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            timeout=2.0,
            check=False,
        )
        if sha_res.returncode == 0 and sha_res.stdout.strip():
            head_sha = sha_res.stdout.strip()
        rem = subprocess.run(
            ["git", "-C", str(repo_dir), "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            timeout=2.0,
            check=False,
        )
        if rem.returncode == 0 and rem.stdout.strip():
            repo_full_name = _parse_github_repo_full_name(rem.stdout.strip())
        st = subprocess.run(
            ["git", "-C", str(repo_dir), "status", "--porcelain"],
            capture_output=True,
            text=True,
            timeout=2.0,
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


def discover_repos_sync(roots: list[str], custom_repos: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Synchronously scan configured workspace roots (depth <= 2) for git repositories."""
    found: dict[str, dict[str, Any]] = {}
    for raw_root in roots:
        root_str = str(raw_root or "").strip()
        if not root_str:
            continue
        root = Path(root_str)
        if not root.is_dir():
            continue
        if (root / ".git").exists():
            info = _inspect_git_repo(root)
            found[info["path"]] = info
        try:
            for child in sorted(root.iterdir()):
                if not child.is_dir() or child.name.startswith("."):
                    continue
                if (child / ".git").exists():
                    info = _inspect_git_repo(child)
                    found[info["path"]] = info
        except OSError as exc:
            logger.debug("Skipping unreadable root %s: %s", root, exc)

    for item in custom_repos or []:
        if not isinstance(item, dict):
            continue
        p = str(item.get("path") or "").strip()
        if not p or p in found:
            continue
        path_obj = Path(p)
        if (path_obj / ".git").exists():
            found[p] = _inspect_git_repo(path_obj)
        else:
            found[p] = {
                "name": str(item.get("name") or path_obj.name or p),
                "path": p,
                "branch": "-",
                "dirty": False,
                "is_git": False,
            }

    return sorted(found.values(), key=lambda r: r["name"].lower())


async def discover_repos(roots: list[str], custom_repos: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Async wrapper for repository discovery."""
    return await asyncio.to_thread(discover_repos_sync, roots, custom_repos)
