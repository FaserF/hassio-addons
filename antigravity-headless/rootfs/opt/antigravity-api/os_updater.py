"""Unified OS, APT, Python venv, global npm, and CLI tool updater."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from os_updater_format import (
    _APT_LINE_RE,
    _CLI_TOOLS,
    _MAX_CHANGELOG_ROWS,
    _SEMVER_RE,
    _SOURCE_ORDER,
    DEFAULT_CHECK_TTL_SECONDS,
    UP_TO_DATE_LABEL,
    _cache_path,
    _count_by_source,
    _default_state,
    _detect_os_name,
    _etag_path,
    _parse_semver,
    _read_json,
    _sudo_prefix,
    _version_differs_newer,
    _write_json_atomic,
    build_changelog_markdown,
    compute_fingerprint,
    format_version_label,
)
from os_updater_install import (
    _download_atomic_binary,
    _restart_services_if_needed,
    _upgrade_cli_tool,
    run_install_os_updates,
)

__all__ = [
    "DEFAULT_CHECK_TTL_SECONDS",
    "UP_TO_DATE_LABEL",
    "_APT_LINE_RE",
    "_CLI_TOOLS",
    "_MAX_CHANGELOG_ROWS",
    "_SEMVER_RE",
    "_SOURCE_ORDER",
    "_cache_path",
    "_check_apt",
    "_check_cli_tools",
    "_check_npm_global",
    "_check_pip_venv",
    "_count_by_source",
    "_default_state",
    "_detect_os_name",
    "_detect_tool_version",
    "_download_atomic_binary",
    "_etag_path",
    "_find_venv_pip",
    "_github_headers",
    "_parse_semver",
    "_read_json",
    "_restart_services_if_needed",
    "_sudo_prefix",
    "_upgrade_cli_tool",
    "_version_differs_newer",
    "_write_json_atomic",
    "build_changelog_markdown",
    "check_os_updates",
    "compute_fingerprint",
    "format_version_label",
    "get_cached_os_updates_summary",
    "install_os_updates",
    "is_cache_stale",
    "load_cached_os_updates",
]

logger = logging.getLogger("antigravity.os_updater")

_LOCK = threading.Lock()
_INSTALL_IN_PROGRESS = False


def load_cached_os_updates() -> dict[str, Any]:
    """Read persisted OS update cache without executing package commands."""
    raw = _read_json(_cache_path())
    state = _default_state()
    if raw:
        state.update(raw)
    updates = list(state.get("updates") or [])
    state["pending_count"] = len(updates)
    state["sources"] = _count_by_source(updates)
    fp = compute_fingerprint(updates)
    state["fingerprint"] = fp
    state["installed_version"] = UP_TO_DATE_LABEL
    state["latest_version"] = format_version_label(len(updates), fp)
    state["in_progress"] = _INSTALL_IN_PROGRESS
    return state


def is_cache_stale(ttl_seconds: float = DEFAULT_CHECK_TTL_SECONDS) -> bool:
    """Return True if no cache exists or last check is older than ttl_seconds."""
    checked_at = float(_read_json(_cache_path()).get("checked_at") or 0.0)
    return checked_at <= 0.0 or (time.time() - checked_at) >= ttl_seconds


def get_cached_os_updates_summary() -> dict[str, Any]:
    """Return non-blocking OS update summary for /health and /status payloads."""
    return load_cached_os_updates()


def _check_apt() -> tuple[list[dict[str, str]], list[str]]:
    if not shutil.which("apt-get") or not shutil.which("apt"):
        return [], []
    warnings: list[str] = []
    prefix = _sudo_prefix()
    env = {**os.environ, "DEBIAN_FRONTEND": "noninteractive", "LC_ALL": "C"}
    try:
        upd = subprocess.run(
            [*prefix, "apt-get", "update", "-qq"], capture_output=True, text=True, timeout=120, env=env, check=False
        )
        if upd.returncode != 0:
            err = (upd.stderr or upd.stdout or "").strip().splitlines()
            warnings.append(f"APT update warning: {err[-1] if err else f'exit {upd.returncode}'}")
    except (OSError, subprocess.SubprocessError) as exc:
        return [], [f"APT update failed: {exc}"]
    try:
        lst = subprocess.run(
            ["apt", "list", "--upgradable"], capture_output=True, text=True, timeout=30, env=env, check=False
        )
    except (OSError, subprocess.SubprocessError) as exc:
        return [], [*warnings, f"APT list failed: {exc}"]
    updates: list[dict[str, str]] = []
    for line in (lst.stdout or "").splitlines():
        m = _APT_LINE_RE.match(line.strip())
        if m:
            updates.append(
                {"source": "apt", "name": m.group(1), "current": m.group(3).strip(), "latest": m.group(2).strip()}
            )
    return updates, warnings


def _find_venv_pip() -> Path | None:
    venv_dir = Path(os.environ.get("HA_DEV_VENV", "/opt/ha-dev-venv"))
    pip_bin = venv_dir / "bin" / "pip"
    return pip_bin if pip_bin.is_file() else None


def _check_pip_venv() -> tuple[list[dict[str, str]], list[str]]:
    pip_bin = _find_venv_pip()
    if pip_bin is None:
        return [], []
    try:
        proc = subprocess.run(
            [str(pip_bin), "list", "--outdated", "--format=json", "--disable-pip-version-check"],
            capture_output=True,
            text=True,
            timeout=90,
            check=False,
        )
        if proc.returncode != 0:
            err_hint = (proc.stderr or proc.stdout or "").strip().splitlines()
            detail = f": {err_hint[-1][:120]}" if err_hint else ""
            return [], [f"pip outdated check exited {proc.returncode}{detail}"]
        raw = json.loads(proc.stdout or "[]")
        if not isinstance(raw, list):
            return [], []
        updates = [
            {
                "source": "pip",
                "name": str(item.get("name") or ""),
                "current": str(item.get("version") or ""),
                "latest": str(item.get("latest_version") or ""),
            }
            for item in raw
            if isinstance(item, dict) and item.get("name") and item.get("latest_version")
        ]
        return updates, []
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        return [], [f"pip check failed: {exc}"]


def _check_npm_global() -> tuple[list[dict[str, str]], list[str]]:
    if not shutil.which("npm"):
        return [], []
    try:
        proc = subprocess.run(
            ["npm", "outdated", "-g", "--json"], capture_output=True, text=True, timeout=90, check=False
        )
        out = (proc.stdout or "").strip()
        if not out:
            return [], []
        raw = json.loads(out)
        if not isinstance(raw, dict):
            return [], []
        updates: list[dict[str, str]] = []
        for name, info in raw.items():
            if not isinstance(info, dict):
                continue
            cur = str(info.get("current") or "").strip()
            lat = str(info.get("latest") or "").strip()
            if lat and lat != cur:
                updates.append({"source": "npm", "name": str(name), "current": cur or "missing", "latest": lat})
        return updates, []
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        return [], [f"npm check failed: {exc}"]


def _detect_tool_version(bin_name: str, args: list[str]) -> str | None:
    exe = shutil.which(bin_name)
    if not exe:
        return None
    try:
        proc = subprocess.run([exe, *args], capture_output=True, text=True, timeout=10, check=False)
        match = _SEMVER_RE.search((proc.stdout or "") + "\n" + (proc.stderr or ""))
        return match.group(1) if match else None
    except (OSError, subprocess.SubprocessError) as exc:
        logger.debug("Version probe failed for %s: %s", bin_name, exc)
        return None


def _github_headers(etag: str | None = None) -> dict[str, str]:
    headers = {"Accept": "application/vnd.github+json", "User-Agent": "antigravity-os-updater"}
    token = os.environ.get("GITHUB_TOKEN") or os.environ.get("GH_TOKEN") or ""
    if token.strip():
        headers["Authorization"] = f"Bearer {token.strip()}"
    if etag:
        headers["If-None-Match"] = etag
    return headers


def _check_cli_tools(etag_file: Path) -> tuple[list[dict[str, str]], list[str]]:
    etags = _read_json(etag_file)
    updates: list[dict[str, str]] = []
    warnings: list[str] = []
    etags_changed = False
    for tool in _CLI_TOOLS:
        if not shutil.which(tool["bin"]):
            continue
        cur = _detect_tool_version(tool["bin"], tool["args"])
        if not cur:
            continue
        repo = tool["repo"]
        cached = etags.get(repo) if isinstance(etags.get(repo), dict) else {}
        url = f"https://api.github.com/repos/{repo}/releases/latest"
        req = urllib.request.Request(url, headers=_github_headers(cached.get("etag")))
        latest_tag = str(cached.get("tag") or "")
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                new_etag = resp.headers.get("ETag")
                latest_tag = str(data.get("tag_name") or "").strip().lstrip("vV")
                etags[repo] = {"etag": new_etag or "", "tag": latest_tag}
                etags_changed = True
        except urllib.error.HTTPError as exc:
            if exc.code == 304:
                logger.debug("CLI tool %s release unchanged (304)", repo)
            elif exc.code in (403, 429):
                warnings.append(f"GitHub API rate-limited (HTTP {exc.code}); CLI tool checks paused")
                break
            else:
                warnings.append(f"CLI check failed for {tool['name']}: HTTP {exc.code}")
                continue
        except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
            warnings.append(f"CLI check failed for {tool['name']}: {exc}")
            continue
        if latest_tag and _version_differs_newer(cur, latest_tag):
            updates.append({"source": "tool", "name": tool["name"], "current": cur, "latest": latest_tag})
    if etags_changed:
        _write_json_atomic(etag_file, etags)
    return updates, warnings


def check_os_updates(*, force: bool = False, ttl_seconds: float = DEFAULT_CHECK_TTL_SECONDS) -> dict[str, Any]:
    """Check APT, pip venv, global npm, and standalone CLI tools; persist results atomically."""
    if not force and not is_cache_stale(ttl_seconds):
        return load_cached_os_updates()
    with _LOCK:
        if not force and not is_cache_stale(ttl_seconds):
            return load_cached_os_updates()
        prev = _read_json(_cache_path())
        updates: list[dict[str, str]] = []
        warnings: list[str] = []
        for fn in (_check_apt, _check_pip_venv, _check_npm_global):
            found, warn = fn()
            updates.extend(found)
            warnings.extend(warn)
        tool_found, tool_warn = _check_cli_tools(_etag_path())
        updates.extend(tool_found)
        warnings.extend(tool_warn)

        os_name = _detect_os_name()
        fp = compute_fingerprint(updates)
        state: dict[str, Any] = {
            "checked_at": round(time.time(), 1),
            "os_name": os_name,
            "pending_count": len(updates),
            "fingerprint": fp,
            "installed_version": UP_TO_DATE_LABEL,
            "latest_version": format_version_label(len(updates), fp),
            "updates": updates,
            "sources": _count_by_source(updates),
            "warnings": warnings,
            "changelog_md": build_changelog_markdown(updates, warnings, os_name),
            "last_install": prev.get("last_install") or _default_state()["last_install"],
        }
        _write_json_atomic(_cache_path(), state)
        state["in_progress"] = _INSTALL_IN_PROGRESS
        return state


def install_os_updates() -> dict[str, Any]:
    """Silently upgrade pending APT, pip venv, npm global, and CLI tool updates."""
    global _INSTALL_IN_PROGRESS
    with _LOCK:
        _INSTALL_IN_PROGRESS = True
    try:
        current = load_cached_os_updates()
        if not current.get("checked_at"):
            current = check_os_updates(force=True)
        return run_install_os_updates(
            current=current,
            which_fn=shutil.which,
            run_fn=subprocess.run,
            find_venv_pip_fn=_find_venv_pip,
            urlopen_fn=urllib.request.urlopen,
            refresh_fn=check_os_updates,
        )
    finally:
        with _LOCK:
            _INSTALL_IN_PROGRESS = False
