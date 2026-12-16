"""Track upstream Revera/Orpheon public extension specification changes and format Renovate-style PR notes."""

from __future__ import annotations

import hashlib
import json
import os
import urllib.request
from datetime import UTC, datetime
from pathlib import Path

UPSTREAM_REPO = "caruno-git/Revera"
UPSTREAM_BRANCH = "main"
TRACKED_FILES = (
    "docs/extensions/API.md",
    "docs/extensions/UI-LOOKS.md",
    "docs/extensions/SOURCE-PIPELINES.md",
    "base/extensions/src/main/kotlin/app/myspoti/extensions/Actions.kt",
)

STATE_FILE = Path(__file__).resolve().parent.parent / "media-hub" / "upstream_spec_state.json"
DIGEST_FILE = Path(__file__).resolve().parent.parent / "media-hub" / "UPSTREAM_SPEC_DIGEST.md"


def _fetch_raw(path: str, token: str = "") -> bytes:
    url = f"https://raw.githubusercontent.com/{UPSTREAM_REPO}/{UPSTREAM_BRANCH}/{path}"
    headers = {"User-Agent": "hassio-addons-revera-spec-sync/1.0"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req, timeout=20) as resp:  # noqa: S310
        return resp.read()


def sync_revera_spec() -> bool:
    token = os.getenv("GITHUB_TOKEN", "").strip()
    prev: dict[str, str] = {}
    if STATE_FILE.is_file():
        try:
            prev = dict(json.loads(STATE_FILE.read_text(encoding="utf-8")).get("files") or {})
        except (OSError, ValueError):
            prev = {}

    next_files: dict[str, str] = {}
    rows: list[list[str]] = []
    for rel in TRACKED_FILES:
        sha = hashlib.sha256(_fetch_raw(rel, token)).hexdigest()[:16]
        old = prev.get(rel, "—")
        next_files[rel] = sha
        if sha != old:
            rows.append([f"`{rel}`", "updated" if old != "—" else "tracked", f"`{old}`", f"`{sha}`"])

    if not rows and STATE_FILE.is_file():
        return False

    STATE_FILE.write_text(
        json.dumps(
            {
                "repo": UPSTREAM_REPO,
                "branch": UPSTREAM_BRANCH,
                "checked_at": datetime.now(UTC).isoformat(),
                "files": next_files,
            },
            indent=2,
        )
        + "\n",
        encoding="utf-8",
    )

    lines = [
        "## Dynamic Upstream Revera Spec Sync",
        "",
        f"Synchronized public extension specification digests from [`{UPSTREAM_REPO}`](https://github.com/{UPSTREAM_REPO}).",
        "",
        "| Specification File | Action | Previous | Target |",
        "|---|---|---|---|",
    ]
    for r in rows:
        lines.append("| " + " | ".join(r) + " |")
    lines.extend(
        [
            "",
            "> *Generated autonomously by [faserf-hermes-agent[bot]](https://github.com/apps/faserf-hermes-agent) via `sync_revera_spec.py`.*",
        ]
    )
    DIGEST_FILE.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return True


if __name__ == "__main__":
    changed = sync_revera_spec()
    print(f"Revera spec changed: {changed}")
