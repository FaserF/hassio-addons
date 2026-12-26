"""Pure helpers, formatting, cache I/O, and binary upgrade primitives for os_updater."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import platform
import re
import shutil
import subprocess
import tarfile
import tempfile
import urllib.request
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.os_updater")

UP_TO_DATE_LABEL = "Up to date"
_MAX_CHANGELOG_ROWS = 80
_SOURCE_ORDER: tuple[tuple[str, str], ...] = (
    ("apt", "APT System Packages"),
    ("pip", "Python Dev Venv"),
    ("npm", "Global npm Packages"),
    ("tool", "Standalone CLI Tools"),
)
_SEMVER_RE = re.compile(r"v?(\d+\.\d+(?:\.\d+)?(?:[-+][0-9A-Za-z.-]+)?)")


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


def _github_headers(etag: str | None = None) -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "antigravity-os-updater"}
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""
    if token.strip():
        headers["Authorization"] = f"Bearer {token.strip()}"
    if etag:
        headers["If-None-Match"] = etag
    return headers


def _download_atomic_binary(url: str, target: Path, is_tarball: bool = False) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "antigravity-os-updater"})
    with tempfile.TemporaryDirectory(prefix="agy_tool_upd_") as tmpdir:
        tmp_path = Path(tmpdir) / "download"
        with urllib.request.urlopen(req, timeout=90) as resp:
            tmp_path.write_bytes(resp.read())
        src = tmp_path
        if is_tarball:
            ext = Path(tmpdir) / "ext"
            ext.mkdir(parents=True, exist_ok=True)
            with tarfile.open(tmp_path, "r:gz") as tf:
                tf.extractall(ext, filter="data")
            match = next((p for p in ext.rglob(target.name) if p.is_file()), None)
            if match is None:
                raise RuntimeError(f"Binary {target.name} not found in archive")
            src = match
        staged = target.with_name(f"{target.name}.tmp")
        shutil.copy2(src, staged)
        os.chmod(staged, 0o755)
        os.replace(staged, target)


def _upgrade_cli_tool(name: str, latest: str) -> None:
    arch_deb = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    arch_gnu = "aarch64" if arch_deb == "arm64" else "x86_64"
    ver = latest.lstrip("v")
    tag = f"v{ver}"
    if name == "tokrim":
        helper = Path("/usr/local/bin/install-tokrim.sh")
        if helper.is_file():
            subprocess.run([str(helper), "--update"], check=True, capture_output=True, text=True, timeout=120)
            return
    spec_map = {
        "tokrim": (
            f"https://github.com/devxdh/tokrim/releases/download/{tag}/tkr-{arch_gnu}-unknown-linux-gnu.tar.gz",
            "tkr",
            True,
        ),
        "ttyd": (f"https://github.com/tsl0922/ttyd/releases/download/{ver}/ttyd.{arch_gnu}", "ttyd", False),
        "yq": (f"https://github.com/mikefarah/yq/releases/download/{tag}/yq_linux_{arch_deb}", "yq", False),
        "shfmt": (f"https://github.com/mvdan/sh/releases/download/{tag}/shfmt_{tag}_linux_{arch_deb}", "shfmt", False),
        "ha": (f"https://github.com/home-assistant/cli/releases/download/{ver}/ha_{arch_deb}", "ha", False),
        "uv": (
            f"https://github.com/astral-sh/uv/releases/download/{ver}/uv-{arch_gnu}-unknown-linux-gnu.tar.gz",
            "uv",
            True,
        ),
    }
    if name in spec_map:
        url, bin_name, is_tar = spec_map[name]
        _download_atomic_binary(url, Path(shutil.which(bin_name) or f"/usr/local/bin/{bin_name}"), is_tarball=is_tar)


def _restart_services_if_needed(upgraded: list[str]) -> list[str]:
    restarted: list[str] = []
    if not (shutil.which("systemctl") and Path("/run/systemd/system").is_dir()):
        return restarted
    joined = " ".join(u.lower() for u in upgraded)
    if any(tok in joined for tok in ("ttyd", "openssl", "ca-certificates")):
        proc = subprocess.run(
            ["systemctl", "try-restart", "agy-ttyd.service"], capture_output=True, timeout=30, check=False
        )
        if proc.returncode == 0:
            restarted.append("agy-ttyd.service")
    return restarted
