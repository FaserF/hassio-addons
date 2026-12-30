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

from faserf_update.github_release_sync import fetch_latest_tag_sync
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
    compute_system_metadata,
    format_system_version_labels,
    format_version_label,
    shorten_os_name,
    split_actionable_and_advisory,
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


def _include_pip_actionable() -> bool:
    return os.environ.get("AGY_OS_UPDATE_INCLUDE_PIP", "").strip().lower() in ("1", "true", "yes")


def _hydrate_state(raw: dict[str, Any]) -> dict[str, Any]:
    state = _default_state()
    if raw:
        state.update(raw)
    os_name = str(state.get("os_name") or _detect_os_name())
    all_updates: list[dict[str, Any]] = []
    for item in (*list(state.get("updates") or []), *list(state.get("advisory_updates") or [])):
        if isinstance(item, dict):
            key = (str(item.get("source") or ""), str(item.get("name") or ""))
            if not any((str(x.get("source") or ""), str(x.get("name") or "")) == key for x in all_updates):
                all_updates.append(dict(item))
    include_pip = _include_pip_actionable()
    actionable, advisory = split_actionable_and_advisory(all_updates, include_advisory=include_pip)
    fp = compute_fingerprint(actionable)
    inst_lbl, lat_lbl = format_system_version_labels(os_name, actionable, fingerprint=fp, advisory_count=len(advisory))
    state["os_name"] = os_name
    state["os_short"] = shorten_os_name(os_name)
    state["updates"] = actionable
    state["advisory_updates"] = advisory
    state["pending_count"] = len(actionable)
    state["actionable_count"] = len(actionable)
    state["advisory_count"] = len(advisory)
    meta = compute_system_metadata(actionable, advisory)
    state["sources"] = _count_by_source(actionable)
    state["advisory_sources"] = _count_by_source(advisory)
    state["reboot_required"] = meta["reboot_required"]
    state["confirm_required"] = meta["confirm_required"]
    state["major_count"] = meta["major_count"]
    state["fingerprint"] = fp
    state["installed_version"] = inst_lbl
    state["latest_version"] = lat_lbl
    state["in_progress"] = _INSTALL_IN_PROGRESS
    return state


def load_cached_os_updates() -> dict[str, Any]:
    """Read persisted OS update cache without executing package commands."""
    return _hydrate_state(_read_json(_cache_path()))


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
                {
                    "source": "linux.pkg.apt",
                    "name": m.group(1),
                    "current": m.group(3).strip(),
                    "latest": m.group(2).strip(),
                }
            )
    return updates, warnings


def _find_venv_pip() -> Path | None:
    venv_dir = Path(os.environ.get("HA_DEV_VENV", "/opt/ha-dev-venv"))
    pip_bin = venv_dir / "bin" / "pip"
    return pip_bin if pip_bin.is_file() else None


def _check_pip_venv() -> tuple[list[dict[str, Any]], list[str]]:
    if os.environ.get("AGY_OS_UPDATE_CHECK_PIP", "1").strip().lower() in ("0", "false", "no"):
        return [], []
    pip_bin = _find_venv_pip()
    if pip_bin is None:
        return [], []
    venv_python = pip_bin.parent / "python"
    pip_cmd = [str(venv_python), "-m", "pip"] if venv_python.is_file() else [str(pip_bin)]
    env = {k: v for k, v in os.environ.items() if k not in ("PYTHONPATH", "PYTHONHOME")}
    env["PYTHONNOUSERSITE"] = "1"
    try:
        proc = subprocess.run(
            [*pip_cmd, "list", "--outdated", "--format=json", "--disable-pip-version-check"],
            capture_output=True,
            text=True,
            timeout=90,
            env=env,
            check=False,
        )
        if proc.returncode != 0:
            err_lines = [ln.strip() for ln in (proc.stderr or proc.stdout or "").splitlines() if ln.strip()]
            detail = err_lines[-1][:140] if err_lines else f"exit {proc.returncode}"
            logger.debug("pip outdated check skipped (%s): %s", pip_bin, detail)
            # Only surface actionable details; omit opaque generic exit-1 noise.
            return [], ([] if detail == "exit 1" else [f"pip dev-venv check skipped: {detail}"])
        raw = json.loads(proc.stdout or "[]")
        if not isinstance(raw, list):
            return [], []
        updates = [
            {
                "source": "linux.lang.pip",
                "name": str(item.get("name") or ""),
                "current": str(item.get("version") or ""),
                "latest": str(item.get("latest_version") or ""),
                "advisory": True,
            }
            for item in raw
            if isinstance(item, dict) and item.get("name") and item.get("latest_version")
        ]
        return updates, []
    except (OSError, subprocess.SubprocessError, ValueError) as exc:
        logger.debug("pip dev-venv check failed: %s", exc)
        return [], [f"pip dev-venv check failed: {exc}"]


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
                updates.append(
                    {"source": "linux.lang.npm", "name": str(name), "current": cur or "missing", "latest": lat}
                )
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
    raw_etags = _read_json(etag_file)
    etags: dict[str, Any] = raw_etags if isinstance(raw_etags, dict) else {}
    raw_meta = etags.get("_meta")
    meta: dict[str, Any] = raw_meta if isinstance(raw_meta, dict) else {}
    rate_limit_until = float(meta.get("rate_limit_until") or 0.0)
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
        raw_cached = etags.get(repo)
        cached: dict[str, Any] = raw_cached if isinstance(raw_cached, dict) else {}
        res = fetch_latest_tag_sync(
            repo,
            cached_etag=str(cached.get("etag") or ""),
            cached_tag=str(cached.get("tag") or ""),
            rate_limit_until=rate_limit_until,
            user_agent="antigravity-os-updater",
            urlopen_fn=urllib.request.urlopen,
            run_fn=subprocess.run,
            which_fn=shutil.which,
        )
        if res.rate_limit_until > rate_limit_until:
            rate_limit_until = res.rate_limit_until
            etags["_meta"] = {"rate_limit_until": rate_limit_until}
            etags_changed = True
        if res.source in ("rest", "gh", "atom") and res.tag:
            if res.tag != cached.get("tag") or (res.etag and res.etag != cached.get("etag")):
                etags[repo] = {"etag": res.etag or str(cached.get("etag") or ""), "tag": res.tag}
                etags_changed = True
        if res.warning:
            warnings.append(f"CLI check ({tool['name']}): {res.warning}")
        if res.tag and _version_differs_newer(cur, res.tag):
            updates.append({"source": "linux.tool.cli", "name": tool["name"], "current": cur, "latest": res.tag})
    if etags_changed:
        _write_json_atomic(etag_file, etags)
    return updates, warnings


def check_os_updates(*, force: bool = False, ttl_seconds: float = DEFAULT_CHECK_TTL_SECONDS) -> dict[str, Any]:
    """Check APT, pip venv (advisory), global npm, and standalone CLI tools; persist atomically."""
    if not force and not is_cache_stale(ttl_seconds):
        return load_cached_os_updates()
    with _LOCK:
        if not force and not is_cache_stale(ttl_seconds):
            return load_cached_os_updates()
        prev = _read_json(_cache_path())
        raw_updates: list[dict[str, Any]] = []
        warnings: list[str] = []
        for fn in (_check_apt, _check_pip_venv, _check_npm_global):
            found, warn = fn()
            raw_updates.extend(found)
            warnings.extend(warn)
        tool_found, tool_warn = _check_cli_tools(_etag_path())
        raw_updates.extend(tool_found)
        warnings.extend(tool_warn)

        include_pip = _include_pip_actionable()
        actionable, advisory = split_actionable_and_advisory(raw_updates, include_advisory=include_pip)
        os_name = _detect_os_name()
        fp = compute_fingerprint(actionable)
        inst_lbl, lat_lbl = format_system_version_labels(
            os_name, actionable, fingerprint=fp, advisory_count=len(advisory)
        )
        meta = compute_system_metadata(actionable, advisory)
        state: dict[str, Any] = {
            "checked_at": round(time.time(), 1),
            "os_name": os_name,
            "os_short": shorten_os_name(os_name),
            "pending_count": len(actionable),
            "actionable_count": len(actionable),
            "advisory_count": len(advisory),
            "major_count": meta["major_count"],
            "reboot_required": meta["reboot_required"],
            "confirm_required": meta["confirm_required"],
            "fingerprint": fp,
            "installed_version": inst_lbl,
            "latest_version": lat_lbl,
            "updates": actionable,
            "advisory_updates": advisory,
            "sources": _count_by_source(actionable),
            "advisory_sources": _count_by_source(advisory),
            "warnings": warnings,
            "changelog_md": build_changelog_markdown(raw_updates, warnings, os_name, include_advisory=include_pip),
            "last_install": prev.get("last_install") or _default_state()["last_install"],
        }
        _write_json_atomic(_cache_path(), state)
        state["in_progress"] = _INSTALL_IN_PROGRESS
        return state


def install_os_updates(*, include_advisory: bool = False) -> dict[str, Any]:
    """Silently upgrade pending actionable updates (plus advisory pip if opted in)."""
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
            include_advisory=include_advisory or _include_pip_actionable(),
        )
    finally:
        with _LOCK:
            _INSTALL_IN_PROGRESS = False
