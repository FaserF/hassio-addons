"""Formatting, cache, and version helpers for the unified OS & package updater."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import platform
import re
import shutil
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.os_updater")

DEFAULT_CHECK_TTL_SECONDS = 86400.0
UP_TO_DATE_LABEL = "Up to date"
_MAX_CHANGELOG_ROWS = 80
_SOURCE_ORDER: tuple[tuple[str, str], ...] = (
    ("apt", "APT System Packages"),
    ("pip", "Python Dev Venv"),
    ("npm", "Global npm Packages"),
    ("tool", "Standalone CLI Tools"),
)
_CLI_TOOLS: tuple[dict[str, Any], ...] = (
    {"name": "ttyd", "bin": "ttyd", "repo": "tsl0922/ttyd", "args": ["--version"]},
    {"name": "yq", "bin": "yq", "repo": "mikefarah/yq", "args": ["--version"]},
    {"name": "shfmt", "bin": "shfmt", "repo": "mvdan/sh", "args": ["--version"]},
    {"name": "ha", "bin": "ha", "repo": "home-assistant/cli", "args": ["version"]},
    {"name": "uv", "bin": "uv", "repo": "astral-sh/uv", "args": ["--version"]},
    {"name": "tokrim", "bin": "tkr", "repo": "devxdh/tokrim", "args": ["--version"]},
)
_SEMVER_RE = re.compile(r"v?(\d+\.\d+(?:\.\d+)?(?:[-+][0-9A-Za-z.-]+)?)")
_APT_LINE_RE = re.compile(r"^([^/\s]+)/\S+\s+(\S+)\s+\S+\s+\[upgradable from:\s+([^\]]+)\]")


def _cache_path() -> Path:
    explicit = os.environ.get("AGY_OS_UPDATE_CACHE_FILE", "").strip()
    if explicit:
        return Path(explicit)
    cli_dir = Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))
    try:
        cli_dir.mkdir(parents=True, exist_ok=True)
        return cli_dir / "os_updates_cache.json"
    except OSError as exc:
        logger.debug("CLI dir %s unavailable for OS update cache (%s); using /tmp", cli_dir, exc)
        return Path("/tmp/agy_os_updates_cache.json")


def _etag_path(cache_file: Path | None = None) -> Path:
    return (cache_file or _cache_path()).with_name("os_updates_etags.json")


def _read_json(path: Path) -> dict[str, Any]:
    if not path.is_file():
        return {}
    try:
        raw = json.loads(path.read_text(encoding="utf-8"))
        return raw if isinstance(raw, dict) else {}
    except (OSError, ValueError) as exc:
        logger.debug("Failed to read JSON from %s: %s", path, exc)
        return {}


def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        tmp = path.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        tmp.replace(path)
    except OSError as exc:
        logger.warning("Failed to persist JSON to %s: %s", path, exc)


def _detect_os_name() -> str:
    os_release = Path("/etc/os-release")
    if os_release.is_file():
        try:
            for line in os_release.read_text(encoding="utf-8", errors="replace").splitlines():
                if line.startswith("PRETTY_NAME="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
        except OSError as exc:
            logger.debug("Could not read /etc/os-release: %s", exc)
    return f"{platform.system()} {platform.release()}".strip()


def _sudo_prefix() -> list[str]:
    if hasattr(os, "geteuid") and os.geteuid() != 0 and shutil.which("sudo"):
        return ["sudo", "-n"]
    return []


def compute_fingerprint(updates: list[dict[str, str]]) -> str:
    """Return a stable 6-char SHA-256 fingerprint for the exact pending update set."""
    if not updates:
        return ""
    tokens = sorted(f"{u.get('source', '')}:{u.get('name', '')}:{u.get('latest', '')}" for u in updates)
    return hashlib.sha256("\n".join(tokens).encode("utf-8")).hexdigest()[:6]


def format_version_label(pending_count: int, fingerprint: str) -> str:
    """Format the single HA UpdateEntity version string."""
    if pending_count <= 0:
        return UP_TO_DATE_LABEL
    noun = "update" if pending_count == 1 else "updates"
    return f"{pending_count} {noun} ({fingerprint})" if fingerprint else f"{pending_count} {noun}"


def _count_by_source(updates: list[dict[str, str]]) -> dict[str, int]:
    counts = {key: 0 for key, _ in _SOURCE_ORDER}
    for item in updates:
        src = str(item.get("source") or "")
        if src in counts:
            counts[src] += 1
    return counts


def _parse_semver(text: str) -> tuple[int, ...] | None:
    match = _SEMVER_RE.search(text or "")
    if not match:
        return None
    core = match.group(1).split("-", 1)[0].split("+", 1)[0]
    parts = [int(p) for p in core.split(".") if p.isdigit()]
    while len(parts) < 3:
        parts.append(0)
    return tuple(parts[:3]) if parts else None


def _version_differs_newer(current: str, latest: str) -> bool:
    cur_t = _parse_semver(current)
    lat_t = _parse_semver(latest)
    if cur_t is not None and lat_t is not None:
        return lat_t > cur_t
    return bool(latest and latest.lstrip("v") != current.lstrip("v"))


def build_changelog_markdown(
    updates: list[dict[str, str]],
    warnings: list[str] | None = None,
    os_name: str = "",
) -> str:
    """Build grouped Markdown changelog tables for Home Assistant release_notes."""
    if not updates:
        header = (
            f"All system packages on **{os_name}** are up to date."
            if os_name
            else "All system packages are up to date."
        )
        if warnings:
            header += "\n\n> **Note:** " + " | ".join(warnings)
        return header
    sections: list[str] = []
    if os_name:
        sections.append(f"### System Updates ({os_name})")
    for src_key, src_title in _SOURCE_ORDER:
        items = [u for u in updates if u.get("source") == src_key]
        if not items:
            continue
        items_sorted = sorted(items, key=lambda x: str(x.get("name") or "").lower())
        lines = [f"#### {src_title} ({len(items_sorted)})", "", "| Package | Current | Latest |", "| --- | --- | --- |"]
        for item in items_sorted[:_MAX_CHANGELOG_ROWS]:
            lines.append(f"| `{item.get('name', '?')}` | `{item.get('current', '?')}` | `{item.get('latest', '?')}` |")
        if len(items_sorted) > _MAX_CHANGELOG_ROWS:
            lines.append(f"| _… and {len(items_sorted) - _MAX_CHANGELOG_ROWS} more_ | — | — |")
        sections.append("\n".join(lines))
    if warnings:
        sections.append("> **Note:** " + " | ".join(warnings))
    return "\n\n".join(sections)


def _default_state() -> dict[str, Any]:
    return {
        "checked_at": 0.0,
        "os_name": _detect_os_name(),
        "pending_count": 0,
        "fingerprint": "",
        "installed_version": UP_TO_DATE_LABEL,
        "latest_version": UP_TO_DATE_LABEL,
        "updates": [],
        "sources": {key: 0 for key, _ in _SOURCE_ORDER},
        "warnings": [],
        "changelog_md": "System update check has not run yet.",
        "last_install": {"at": None, "ok": None, "upgraded": [], "services_restarted": [], "error": None},
    }
