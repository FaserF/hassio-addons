"""Git remote, add-on path, metadata, and baseline helpers for bump_version.py."""

from __future__ import annotations

import json
import os
import subprocess
from pathlib import Path

GITHUB_REPO = "https://github.com/FaserF/hassio-addons"


def get_git_remote_url() -> str:
    """Resolve owner/repo and base GitHub URL from git remote origin."""
    try:
        res = subprocess.run(
            ["git", "remote", "get-url", "origin"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            url = res.stdout.strip()
            if url.startswith("git@github.com:"):
                url = url.replace("git@github.com:", "https://github.com/")
            if url.endswith(".git"):
                url = url[:-4]
            return url
    except (OSError, subprocess.SubprocessError):
        pass
    return GITHUB_REPO


def _repo_slug_from_url(url: str) -> str:
    from urllib.parse import urlparse

    parsed = urlparse(url)
    host = (parsed.hostname or "").lower()
    if (host == "github.com" or host.endswith(".github.com")) and parsed.path:
        slug = parsed.path.strip("/")
        if slug:
            return slug
    return "FaserF/hassio-addons"


def _candidate_addon_paths(addon_path: str) -> list[str]:
    clean = addon_path.rstrip("/\\")
    name = os.path.basename(clean)
    paths = [clean, f".dev/{name}", f".unsupported/{name}"]
    sp_file = Path("/tmp/edge_source_paths.json")
    if sp_file.is_file():
        try:
            sp_map = json.loads(sp_file.read_text(encoding="utf-8"))
            if isinstance(sp_map, dict) and isinstance(sp_map.get(name), list):
                paths.extend(str(p) for p in sp_map[name])
        except (OSError, json.JSONDecodeError):
            pass
    return list(dict.fromkeys(p for p in paths if p))


def _read_addon_slug(addon_path: str) -> str:
    name = os.path.basename(addon_path.rstrip("/\\"))
    cfg = Path(addon_path) / "config.yaml"
    if cfg.is_file():
        for line in cfg.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.startswith("slug:"):
                return line.split(":", 1)[1].strip().strip("\"'")
    return name


def _read_addon_deprecation_meta(addon_path: str) -> tuple[bool, str]:
    """Return (is_deprecated, replacement_url) from config.yaml or path."""
    is_deprecated = ".unsupported" in addon_path.replace("\\", "/")
    replacement_url = ""
    cfg = Path(addon_path) / "config.yaml"
    if cfg.is_file():
        for line in cfg.read_text(encoding="utf-8", errors="ignore").splitlines():
            stripped = line.strip()
            low = stripped.lower()
            if (
                (low.startswith("stage:") and "deprecated" in low)
                or (low.startswith("description:") and "[deprecated]" in low)
                or (low.startswith("name:") and "(deprecated)" in low)
            ):
                is_deprecated = True
            elif stripped.startswith("url:"):
                replacement_url = stripped.split(":", 1)[1].strip().strip("\"'")
    return is_deprecated, replacement_url


def find_baseline_ref(
    addon_path: str,
    *,
    is_dev: bool = False,
    changelog_only: bool = False,
    since_ref: str = "",
) -> str:
    """Locate the previous release ref for an add-on across root, .dev/, and .unsupported/."""
    if since_ref:
        return since_ref

    addon_name = os.path.basename(addon_path.rstrip("/\\"))
    addon_slug = _read_addon_slug(addon_path)
    candidate_paths = _candidate_addon_paths(addon_path)
    config_paths = [f"{p}/config.yaml" for p in candidate_paths]

    try:
        tags_out = subprocess.check_output(
            ["git", "tag", "--sort=-creatordate"],
            stderr=subprocess.DEVNULL,
            text=True,
        ).splitlines()
        addon_tags = [
            t.strip() for t in tags_out if t.strip().startswith((f"{addon_name}-", f"{addon_slug}-", f"v{addon_name}-"))
        ]
        if addon_tags:
            return addon_tags[0]
    except (OSError, subprocess.SubprocessError):
        pass

    if is_dev:
        # On edge, baseline is the latest stable version commit on master (HEAD)
        for pattern in [f"release({addon_name})", f"release({addon_slug})"]:
            res = subprocess.run(
                [
                    "git",
                    "log",
                    "-n",
                    "1",
                    "--fixed-strings",
                    f"--grep={pattern}",
                    "--pretty=format:%H",
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            if res.returncode == 0 and res.stdout.strip():
                return res.stdout.strip()
        res = subprocess.run(
            ["git", "log", "-n", "1", "--pretty=format:%H", "--", *config_paths],
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip()
        return ""

    skip_count = "1" if changelog_only else "0"
    for pattern in [f"release({addon_name})", f"release({addon_slug})"]:
        res = subprocess.run(
            [
                "git",
                "log",
                "-n",
                "1",
                f"--skip={skip_count}",
                "--fixed-strings",
                f"--grep={pattern}",
                "--pretty=format:%H",
            ],
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip()

    res = subprocess.run(
        [
            "git",
            "log",
            "-n",
            "1",
            f"--skip={skip_count}",
            "--pretty=format:%H",
            "--",
            *config_paths,
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    return res.stdout.strip() if res.returncode == 0 else ""
