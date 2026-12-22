"""Tests validating wiki.js addon version pinning, entrypoint, and Renovate rules."""

import json
import re
from pathlib import Path

import yaml

REPO_ROOT = Path(__file__).resolve().parent.parent
WIKIJS_DIR = REPO_ROOT / "wiki.js"
RENOVATE_PATH = REPO_ROOT / ".github" / "renovate.json"


def test_wikijs_dockerfile_pins_version() -> None:
    """Verify wiki.js Dockerfile pins a Wiki.js 3.x base tag."""
    dockerfile = (WIKIJS_DIR / "Dockerfile").read_text(encoding="utf-8")
    match = re.search(r"^ARG\s+WIKIJS_VERSION=([^\s]+)", dockerfile, re.MULTILINE)
    assert match is not None, "WIKIJS_VERSION ARG must be defined in wiki.js/Dockerfile"
    version = match.group(1).strip("\"'")
    assert version.startswith("3."), f"Expected Wiki.js v3.x tag, found {version!r}"


def test_wikijs_entrypoint_compatibility() -> None:
    """Verify wiki.js run.sh uses the v3 backend entrypoint and matches config version."""
    run_sh = (WIKIJS_DIR / "run.sh").read_text(encoding="utf-8")
    assert "cd /wiki" in run_sh
    assert "node --no-experimental-webstorage backend" in run_sh

    config = yaml.safe_load((WIKIJS_DIR / "config.yaml").read_text(encoding="utf-8"))
    dockerfile = (WIKIJS_DIR / "Dockerfile").read_text(encoding="utf-8")
    assert f'ENV APP_VERSION="{config["version"]}"' in dockerfile


def test_wikijs_renovate_tracks_image() -> None:
    """Verify Renovate tracks ghcr.io/requarks/wiki in customManagers."""
    renovate = json.loads(RENOVATE_PATH.read_text(encoding="utf-8"))
    managers = [
        mgr for mgr in renovate.get("customManagers", []) if mgr.get("depNameTemplate") == "ghcr.io/requarks/wiki"
    ]
    assert managers, "Renovate must track ghcr.io/requarks/wiki in customManagers"
