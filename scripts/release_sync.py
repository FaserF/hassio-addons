#!/usr/bin/env python3
"""Opt-in Paired Add-on <-> Integration Release Synchronizer for @FaserF Fleet."""

from __future__ import annotations

import argparse
import base64
import json
import os
import re
import subprocess
from pathlib import Path
from typing import Any

try:
    from version_manager import is_hotfix_version
except ImportError:

    def is_hotfix_version(version: str | None) -> bool:
        """Fallback check for 4th-digit hotfix versions when local version_manager is stale."""
        if not version:
            return False
        m = re.match(r"^v?\d+\.\d+\.\d+\.(\d+)", version.strip())
        return bool(m and int(m.group(1)) > 0)


__version__ = "8.10.0"


def _parse_ver_tuple(ver: str) -> tuple[int, int, int, int]:
    clean = ver.strip().lstrip("vV").split("-", 1)[0]
    parts = [
        int(m.group(1)) if (m := re.match(r"^(\d+)", p)) else 0
        for p in clean.split(".")
    ]
    while len(parts) < 4:
        parts.append(0)
    return (parts[0], parts[1], parts[2], parts[3])


def load_sync_config(app_name: str = "") -> dict[str, Any]:
    """Read release_sync or app_release_sync.<app_name> from .github/hermes-repo.yml."""
    cfg_path = Path(".github/hermes-repo.yml")
    if not cfg_path.is_file():
        return {}
    try:
        import yaml  # type: ignore[import-untyped]

        data = yaml.safe_load(cfg_path.read_text(encoding="utf-8")) or {}
    except (OSError, ValueError, ImportError):
        return {}

    releases = data.get("releases") if isinstance(data, dict) else None
    if not isinstance(releases, dict):
        return {}

    if app_name:
        app_map = releases.get("app_release_sync")
        if isinstance(app_map, dict):
            entry = app_map.get(app_name)
            return dict(entry) if isinstance(entry, dict) else {}
        return {}

    sync_cfg = releases.get("release_sync")
    return dict(sync_cfg) if isinstance(sync_cfg, dict) else {}


def fetch_counterpart_version(
    counterpart_repo: str,
    counterpart_type: str,
    counterpart_app: str = "",
) -> str | None:
    """Query counterpart repository's current released version via gh CLI."""
    if counterpart_type == "ha-addon" and counterpart_app:
        cmd = [
            "gh",
            "api",
            f"repos/{counterpart_repo}/contents/{counterpart_app}/config.yaml",
            "--jq",
            ".content",
        ]
        res = subprocess.run(cmd, capture_output=True, text=True, check=False)
        if res.returncode == 0 and res.stdout.strip():
            raw = base64.b64decode(res.stdout.strip()).decode("utf-8", errors="ignore")
            m = re.search(r"""^version:\s*["']?([^"'\s]+)["']?""", raw, re.MULTILINE)
            if m:
                return m.group(1).lstrip("vV")

    tag_cmd = [
        "gh",
        "release",
        "view",
        "-R",
        counterpart_repo,
        "--json",
        "tagName",
        "--jq",
        ".tagName",
    ]
    res = subprocess.run(tag_cmd, capture_output=True, text=True, check=False)
    if res.returncode == 0 and res.stdout.strip():
        return res.stdout.strip().lstrip("vV")

    if counterpart_type == "ha-integration":
        list_cmd = [
            "gh",
            "api",
            f"repos/{counterpart_repo}/contents/custom_components",
            "--jq",
            ".[0].name",
        ]
        dir_res = subprocess.run(list_cmd, capture_output=True, text=True, check=False)
        if dir_res.returncode == 0 and dir_res.stdout.strip():
            comp = dir_res.stdout.strip()
            mf_res = subprocess.run(
                [
                    "gh",
                    "api",
                    f"repos/{counterpart_repo}/contents/custom_components/{comp}/manifest.json",
                    "--jq",
                    ".content",
                ],
                capture_output=True,
                text=True,
                check=False,
            )
            if mf_res.returncode == 0 and mf_res.stdout.strip():
                mf = json.loads(base64.b64decode(mf_res.stdout.strip()).decode("utf-8"))
                return str(mf.get("version", "")).lstrip("vV") or None
    return None


def dispatch_counterpart_sync(
    *,
    version: str,
    app_name: str = "",
    sync_enabled: bool = True,
    is_prerelease: bool = False,
    is_draft: bool = False,
    dry_run: bool = False,
) -> tuple[bool, str]:
    """Evaluate sync policy and dispatch paired release workflow if appropriate."""
    clean_ver = version.strip().lstrip("vV")
    if not sync_enabled:
        return False, "sync disabled by workflow input (loop guard)"
    if is_draft or is_prerelease:
        return False, "skipping counterpart sync for draft/pre-release"
    if is_hotfix_version(clean_ver):
        return False, f"skipping counterpart sync for one-sided hotfix {clean_ver}"

    cfg = load_sync_config(app_name=app_name)
    if not cfg or not cfg.get("enabled"):
        return False, "release_sync not enabled in .github/hermes-repo.yml"

    counterpart_repo = str(cfg.get("counterpart_repo", "")).strip()
    counterpart_type = str(cfg.get("counterpart_type", "ha-integration")).strip()
    counterpart_app = str(cfg.get("counterpart_app", "")).strip()
    sync_mode = str(cfg.get("sync_mode", "exact")).strip().lower() or "exact"
    bump_level = str(cfg.get("bump_level", "patch")).strip().lower() or "patch"
    if not counterpart_repo:
        return False, "counterpart_repo missing in release_sync config"

    if sync_mode == "bump" and counterpart_type == "ha-addon":
        if not counterpart_app:
            return False, "counterpart_app missing for ha-addon sync"
        cmd = [
            "gh",
            "workflow",
            "run",
            "orchestrator-release.yaml",
            "--repo",
            counterpart_repo,
            "-f",
            f"App={counterpart_app}",
            "-f",
            f"version={bump_level}",
            "-f",
            "sync_counterpart=false",
            "-f",
            f"changelog_message=Rebuild add-on with upstream {os.environ.get('GITHUB_REPOSITORY', 'counterpart')} v{clean_ver}",
        ]
    else:
        remote_ver = fetch_counterpart_version(
            counterpart_repo, counterpart_type, counterpart_app
        )
        local_t = _parse_ver_tuple(clean_ver)
        remote_t = _parse_ver_tuple(remote_ver) if remote_ver else None
        cross_scheme = bool(
            remote_t and ((local_t[0] >= 2020) != (remote_t[0] >= 2020))
        )
        if not cross_scheme and remote_t and remote_t >= local_t:
            return (
                False,
                f"counterpart {counterpart_repo} already at {remote_ver} (>= {clean_ver})",
            )

        if counterpart_type == "ha-addon":
            if not counterpart_app:
                return False, "counterpart_app missing for ha-addon sync"
            ver_flag = (
                f"version={bump_level}"
                if cross_scheme
                else f"custom_version={clean_ver}"
            )
            cmd = [
                "gh",
                "workflow",
                "run",
                "orchestrator-release.yaml",
                "--repo",
                counterpart_repo,
                "-f",
                f"App={counterpart_app}",
                "-f",
                ver_flag,
                "-f",
                "sync_counterpart=false",
                "-f",
                f"changelog_message=Synchronized release with {os.environ.get('GITHUB_REPOSITORY', 'counterpart')} v{clean_ver}",
            ]
        else:
            ver_args = [] if cross_scheme else ["-f", f"version_override={clean_ver}"]
            cmd = [
                "gh",
                "workflow",
                "run",
                "release.yml",
                "--repo",
                counterpart_repo,
                *ver_args,
                "-f",
                "channel=stable",
                "-f",
                "sync_counterpart=false",
                "-f",
                f"custom_message=Synchronized release with {os.environ.get('GITHUB_REPOSITORY', 'counterpart')} v{clean_ver}",
            ]

    if dry_run:
        return True, f"[dry-run] would execute: {' '.join(cmd)}"

    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        err = res.stderr.strip() or res.stdout.strip()
        raise RuntimeError(f"Failed to dispatch counterpart sync: {err}")
    return True, f"dispatched paired release v{clean_ver} -> {counterpart_repo}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Paired Release Sync Dispatcher")
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    parser.add_argument("--release-version", required=True, help="Released version")
    parser.add_argument("--app", default="", help="Monorepo app slug (if applicable)")
    parser.add_argument("--sync", default="true", help="Enable sync (true/false/auto)")
    parser.add_argument("--prerelease", default="false")
    parser.add_argument("--draft", default="false")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    triggered, msg = dispatch_counterpart_sync(
        version=args.release_version,
        app_name=args.app,
        sync_enabled=args.sync.lower() != "false",
        is_prerelease=args.prerelease.lower() == "true",
        is_draft=args.draft.lower() == "true",
        dry_run=args.dry_run or bool(os.environ.get("DRY_RUN")),
    )
    print(f"{'✅' if triggered else 'ℹ️'} {msg}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
