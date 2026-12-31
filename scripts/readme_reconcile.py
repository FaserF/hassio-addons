"""Repository slug detection and config reconciliation for README rendering."""

from __future__ import annotations

import logging
import os
import re
import subprocess
from pathlib import Path
from typing import Any

__version__ = "12.7.3"


def _detect_repo_slug(
    repo_root: Path, repo_name: str, readme_cfg: dict[str, Any]
) -> str:
    if readme_cfg.get("repo_slug"):
        return str(readme_cfg["repo_slug"])
    try:
        res = subprocess.run(
            ["git", "-C", str(repo_root), "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            timeout=3,
            check=False,
        )
        m = re.search(
            r"github\.com[:/]([^/\s]+/[^/\s]+?)(?:\.git)?/?$",
            (res.stdout or "").strip(),
        )
        if m:
            return m.group(1)
    except (OSError, subprocess.SubprocessError) as err:
        logging.getLogger(__name__).debug("git remote lookup failed for %s: %s", repo_root, err)
    explicit_owner = str(readme_cfg.get("owner") or "").strip()
    explicit_repo = str(readme_cfg.get("repo_name") or "").strip()
    if explicit_owner:
        return f"{explicit_owner}/{explicit_repo or repo_name}"
    env_repo = os.environ.get("GITHUB_REPOSITORY", "").strip()
    if env_repo and "/" in env_repo:
        env_name = env_repo.split("/", 1)[1]
        if not (
            env_name == "repo-template" and repo_name not in ("repo-template", "repo")
        ):
            return env_repo
    owner = str(os.environ.get("GITHUB_REPOSITORY_OWNER") or "FaserF")
    safe_name = (
        explicit_repo
        or ("" if repo_name == "repo" else repo_name)
        or repo_root.resolve().name
    )
    return f"{owner}/{safe_name}"


def reconcile_readme_config(
    repo_root: Path,
    repo_full_name: str,
    repo_type: str,
    data: dict[str, Any],
    *,
    repo_meta: dict[str, Any] | None = None,
) -> list[str]:
    """Centralized README option policy: align repo-config.yml with live repo state.

    Returns a list of human-readable change notes (empty when already aligned).
    """
    try:
        from scripts.readme_sections import _is_private_repo, sanitize_docs_url
    except ImportError:
        from readme_sections import (  # type: ignore[import-not-found,no-redef]
            _is_private_repo,
            sanitize_docs_url,
        )

    del repo_root, repo_type
    notes: list[str] = []
    meta = repo_meta if isinstance(repo_meta, dict) else {}

    readme_cfg = data.get("readme")
    if not isinstance(readme_cfg, dict):
        readme_cfg = {}
        data["readme"] = readme_cfg

    owner, repo_name = (
        repo_full_name.split("/", 1)
        if "/" in repo_full_name
        else ("FaserF", repo_full_name)
    )
    if readme_cfg.get("owner") != owner:
        readme_cfg["owner"] = owner
        notes.append(f"set readme.owner={owner}")
    if readme_cfg.get("repo_name") != repo_name:
        readme_cfg["repo_name"] = repo_name
        notes.append(f"set readme.repo_name={repo_name}")

    # Reconcile visibility when live metadata is provided
    if "isPrivate" in meta and isinstance(meta["isPrivate"], bool):
        is_private = meta["isPrivate"]
        if is_private and data.get("private") is not True:
            data["private"] = True
            notes.append("marked repository private=true")
        elif not is_private and data.get("private") is True:
            data.pop("private", None)
            notes.append("cleared private flag (repo is now public)")
        if "private" in readme_cfg:
            readme_cfg.pop("private", None)
            notes.append("moved private flag to top-level config")
    else:
        is_private = _is_private_repo(data, readme_cfg)

    # Reconcile release existence when live metadata is provided
    if "latestRelease" in meta:
        has_releases = meta["latestRelease"] is not None
        if not has_releases and readme_cfg.get("has_releases") is not False:
            readme_cfg["has_releases"] = False
            notes.append("set readme.has_releases=false (no releases published)")
        elif has_releases and readme_cfg.get("has_releases") is False:
            readme_cfg["has_releases"] = True
            notes.append("set readme.has_releases=true (release detected)")

    # Retire bogus docs_url pointing to the Hermes GitHub App
    raw_docs_url = str(readme_cfg.get("docs_url") or "").strip()
    if raw_docs_url and not sanitize_docs_url(raw_docs_url):
        readme_cfg.pop("docs_url", None)
        notes.append("removed non-documentation readme.docs_url")

    # Retire capsule-render banner mode centrally
    banner_cfg = readme_cfg.get("banner")
    if (
        isinstance(banner_cfg, dict)
        and str(banner_cfg.get("mode") or "").lower() == "capsule"
    ):
        desired_mode = "none" if is_private else "github"
        banner_cfg["mode"] = desired_mode
        notes.append(f"upgraded readme.banner.mode capsule -> {desired_mode}")
    elif (
        is_private
        and isinstance(banner_cfg, dict)
        and str(banner_cfg.get("mode") or "").lower() == "github"
    ):
        banner_cfg["mode"] = "none"
        notes.append("set readme.banner.mode=none for private repo")
    elif not is_private and banner_cfg is None:
        readme_cfg["banner"] = {"mode": "github"}
        notes.append("set default readme.banner.mode=github")

    return notes
