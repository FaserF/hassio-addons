"""Formatting, cache, and version helpers for the unified OS & package updater."""

from __future__ import annotations

import json
import logging
import os
import platform
import re
import shutil
from pathlib import Path
from typing import Any

from faserf_update.system_updates import (
    DEFAULT_MAX_CHANGELOG_ROWS,
    compute_system_fingerprint,
    compute_system_metadata,
    count_by_source,
    format_system_version_labels,
    is_version_newer,
    iter_sources,
    parse_semver_tuple,
    render_system_changelog_markdown,
    shorten_os_name,
    split_actionable_and_advisory,
)

logger = logging.getLogger("antigravity.os_updater")

DEFAULT_CHECK_TTL_SECONDS = 86400.0
UP_TO_DATE_LABEL = "Up to date"
_MAX_CHANGELOG_ROWS = DEFAULT_MAX_CHANGELOG_ROWS
_SOURCE_ORDER: tuple[tuple[str, str], ...] = tuple((s.key, s.title) for s in iter_sources())
_ADVISORY_SOURCES = frozenset(s.key for s in iter_sources() if s.advisory_default)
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


def compute_fingerprint(updates: list[dict[str, Any]]) -> str:
    """Return a stable 6-char SHA-256 fingerprint for the exact pending update set."""
    return compute_system_fingerprint(updates)


def format_version_label(
    pending_count: int,
    fingerprint: str,
    *,
    os_name: str = "",
    updates: list[dict[str, Any]] | None = None,
) -> str:
    """Format the single HA UpdateEntity version string via faserf-update-core."""
    if pending_count <= 0:
        return f"{shorten_os_name(os_name)} (current)" if os_name else UP_TO_DATE_LABEL
    if updates is not None:
        _, latest = format_system_version_labels(os_name, updates, fingerprint=fingerprint)
        return latest
    noun = "update" if pending_count == 1 else "updates"
    return f"{pending_count} {noun} · #{fingerprint}" if fingerprint else f"{pending_count} {noun}"


def _count_by_source(updates: list[dict[str, Any]]) -> dict[str, int]:
    return count_by_source(updates)


def _parse_semver(text: str) -> tuple[int, ...] | None:
    return parse_semver_tuple(text)


def _version_differs_newer(current: str, latest: str) -> bool:
    return is_version_newer(current, latest)


def build_changelog_markdown(
    updates: list[dict[str, Any]],
    warnings: list[str] | None = None,
    os_name: str = "",
    *,
    include_advisory: bool = False,
) -> str:
    """Build compact collapsible Markdown changelog via faserf-update-core."""
    return render_system_changelog_markdown(
        updates,
        warnings=warnings,
        os_name=os_name,
        max_rows_per_source=_MAX_CHANGELOG_ROWS,
        include_advisory=include_advisory,
    )


def _default_state() -> dict[str, Any]:
    os_name = _detect_os_name()
    cur_label, lat_label = format_system_version_labels(os_name, [])
    return {
        "checked_at": 0.0,
        "os_name": os_name,
        "os_short": shorten_os_name(os_name),
        "pending_count": 0,
        "actionable_count": 0,
        "advisory_count": 0,
        "fingerprint": "",
        "installed_version": cur_label,
        "latest_version": lat_label,
        "updates": [],
        "advisory_updates": [],
        "sources": {},
        "advisory_sources": {},
        "reboot_required": False,
        "confirm_required": False,
        "major_count": 0,
        "warnings": [],
        "changelog_md": "System update check has not run yet.",
        "last_install": {"at": None, "ok": None, "upgraded": [], "services_restarted": [], "error": None},
    }


__all__ = [
    "DEFAULT_CHECK_TTL_SECONDS",
    "UP_TO_DATE_LABEL",
    "_APT_LINE_RE",
    "_ADVISORY_SOURCES",
    "_CLI_TOOLS",
    "_MAX_CHANGELOG_ROWS",
    "_SEMVER_RE",
    "_SOURCE_ORDER",
    "_cache_path",
    "_count_by_source",
    "_default_state",
    "_detect_os_name",
    "_etag_path",
    "_parse_semver",
    "_read_json",
    "_sudo_prefix",
    "_version_differs_newer",
    "_write_json_atomic",
    "build_changelog_markdown",
    "compute_fingerprint",
    "compute_system_metadata",
    "format_system_version_labels",
    "format_version_label",
    "shorten_os_name",
    "split_actionable_and_advisory",
]
