#!/usr/bin/env python3
"""
Synchronize add-on versions on the edge branch.

Rules:
1. Every add-on on the edge branch must have a dev version: X.Y.Z-dev-<timestamp>-<sha>.
2. Base version for an add-on on edge is derived from master's stable version + 1 patch increment.
   e.g. Master version: 2.1.8 or 2.1.8.1 -> Edge version: 2.1.9-dev-<timestamp>-<sha>.
3. If the add-on already has a dev version on edge AND its base version is strictly greater
   than master's stable version (e.g. edge has 1.3.8-dev while master has 1.3.7), AND the add-on
   was not changed in the current push/trigger, that ahead dev version is preserved.
4. If a new stable release occurred on master (master >= edge base semver), or if edge had a stable
   version without -dev, or if the add-on was modified in this push, edge gets rebased to:
   (master_major).(master_minor).(master_patch + 1)-dev-<timestamp>-<sha>.
"""

from __future__ import annotations

import json
import os
import re
import subprocess
from datetime import datetime


def parse_semver(v: str) -> tuple[int, int, int]:
    """Parse semver string into a (major, minor, patch) integer tuple."""
    clean = v.split("-dev")[0].split("-")[0].strip().lstrip("vV")
    parts: list[int] = []
    for p in clean.split("."):
        digits = re.match(r"^(\d+)", p)
        parts.append(int(digits.group(1)) if digits else 0)
    while len(parts) < 3:
        parts.append(0)
    return (parts[0], parts[1], parts[2])


def parse_version_tuple(v: str) -> tuple[int, int, int, int]:
    """Parse semver/hotfix string into a (major, minor, patch, hotfix) integer tuple."""
    clean = v.split("-dev")[0].split("-")[0].strip().lstrip("vV")
    parts: list[int] = []
    for p in clean.split("."):
        digits = re.match(r"^(\d+)", p)
        parts.append(int(digits.group(1)) if digits else 0)
    while len(parts) < 4:
        parts.append(0)
    return (parts[0], parts[1], parts[2], parts[3])


def _load_edge_source_paths() -> dict[str, list[str]]:
    path = "/tmp/edge_source_paths.json"
    if os.path.isfile(path):
        try:
            data = json.loads(open(path, encoding="utf-8").read())
            if isinstance(data, dict):
                return {str(k): list(v) for k, v in data.items() if isinstance(v, list)}
        except (OSError, json.JSONDecodeError, TypeError):
            pass
    return {}


def get_commit_sha(addon_path: str, extra_paths: list[str] | None = None) -> str:
    """Get the latest short commit SHA across addon path and optional .dev/ origin path."""
    name = os.path.basename(addon_path.rstrip("/\\"))
    candidates = list(dict.fromkeys([addon_path, f".dev/{name}", *(extra_paths or [])]))
    try:
        res = subprocess.run(
            ["git", "log", "-1", "--format=%h", "--", *candidates],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        sha = res.stdout.strip()[:7]
        if sha:
            return sha
    except (OSError, subprocess.SubprocessError):
        pass

    try:
        res = subprocess.run(
            ["git", "rev-parse", "--short", "HEAD"],
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        return res.stdout.strip()[:7] or "dev"
    except (OSError, subprocess.SubprocessError):
        return "dev"


def get_version_from_config(config_path: str) -> str | None:
    """Extract version string from config.yaml."""
    if not os.path.isfile(config_path):
        return None
    try:
        with open(config_path, encoding="utf-8") as f:
            for line in f:
                if line.startswith("version:"):
                    return line.split(":", 1)[1].strip().strip('"').strip("'")
    except OSError as e:
        print(f"⚠️ Error reading {config_path}: {e}")
    return None


def set_version_in_config(config_path: str, new_version: str) -> bool:
    """Update version string in config.yaml."""
    if not os.path.isfile(config_path):
        return False
    try:
        with open(config_path, encoding="utf-8") as f:
            content = f.read()

        version_pattern = r"""^(version:\s*["']?)([^"'\s]+)(["']?)"""
        match = re.search(version_pattern, content, re.MULTILINE)
        if not match:
            print(f"⚠️ Could not find version line in {config_path}")
            return False

        new_content = (
            content[: match.start()] + f"{match.group(1)}{new_version}{match.group(3)}" + content[match.end() :]
        )
        with open(config_path, "w", encoding="utf-8") as f:
            f.write(new_content)
        return True
    except OSError as e:
        print(f"⚠️ Error writing {config_path}: {e}")
        return False


def load_previous_edge_versions(versions_file: str) -> dict[str, str]:
    """Load key-value pairs of addon=version from saved edge versions file."""
    versions: dict[str, str] = {}
    if not versions_file or not os.path.isfile(versions_file):
        return versions

    try:
        with open(versions_file, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or "=" not in line:
                    continue
                app, ver = line.split("=", 1)
                versions[app.strip()] = ver.strip()
    except OSError as e:
        print(f"⚠️ Error loading {versions_file}: {e}")
    return versions


def main() -> None:
    versions_file = os.environ.get("VERSIONS_FILE", "")
    changed_apps_env = os.environ.get("CHANGED_APPS", "")

    changed_apps = set()
    if changed_apps_env:
        for app in changed_apps_env.replace(",", "\n").splitlines():
            app = app.strip()
            if app:
                changed_apps.add(app)

    prev_edge_versions = load_previous_edge_versions(versions_file)
    source_paths_map = _load_edge_source_paths()
    timestamp = datetime.now().strftime("%Y%m%d-%H%M")

    addon_dirs = []
    for entry in sorted(os.listdir(".")):
        if os.path.isdir(entry) and not entry.startswith("."):
            cfg = os.path.join(entry, "config.yaml")
            if os.path.isfile(cfg):
                addon_dirs.append(entry)

    print(f"🔍 Synchronizing edge dev versions for {len(addon_dirs)} add-ons...")
    print(f"   Changed add-ons in this run: {sorted(changed_apps) if changed_apps else 'None'}")

    bumped_count = 0
    preserved_count = 0

    for app in addon_dirs:
        config_path = os.path.join(app, "config.yaml")
        current_master_version = get_version_from_config(config_path)
        if not current_master_version:
            continue

        prev_edge_ver = prev_edge_versions.get(app)
        is_changed = app in changed_apps
        master_tuple = parse_version_tuple(current_master_version)

        should_preserve = False
        if prev_edge_ver and "-dev" in prev_edge_ver and not is_changed:
            edge_tuple = parse_version_tuple(prev_edge_ver)
            if edge_tuple > master_tuple:
                should_preserve = True

        if should_preserve and prev_edge_ver:
            set_version_in_config(config_path, prev_edge_ver)
            print(f"  📌 {app}: preserved edge dev version {prev_edge_ver} (ahead of master {current_master_version})")
            preserved_count += 1
        else:
            sha = get_commit_sha(app, extra_paths=source_paths_map.get(app))
            new_patch = master_tuple[2] + 1
            new_dev_version = f"{master_tuple[0]}.{master_tuple[1]}.{new_patch}-dev-{timestamp}-{sha}"
            set_version_in_config(config_path, new_dev_version)
            reason = "changed in this push" if is_changed else f"rebased onto master {current_master_version}"
            print(f"  ⚡ {app}: {current_master_version} -> {new_dev_version} ({reason})")
            bumped_count += 1

    print("\n✅ Edge version synchronization complete!")
    print(f"   ⚡ Bumped / Rebased: {bumped_count}")
    print(f"   📌 Preserved ahead: {preserved_count}")


if __name__ == "__main__":
    main()
