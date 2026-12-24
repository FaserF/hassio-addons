"""Unified OS, APT, Python venv, global npm, and CLI tool updater."""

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
import threading
import time
import urllib.error
import urllib.request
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
_LOCK = threading.Lock()
_INSTALL_IN_PROGRESS = False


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
            return [], [f"pip outdated check exited {proc.returncode}"]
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


def install_os_updates() -> dict[str, Any]:
    """Silently upgrade pending APT, pip venv, npm global, and CLI tool updates."""
    global _INSTALL_IN_PROGRESS
    with _LOCK:
        _INSTALL_IN_PROGRESS = True
    upgraded: list[str] = []
    errors: list[str] = []
    restarted: list[str] = []
    try:
        current = load_cached_os_updates()
        if not current.get("checked_at"):
            current = check_os_updates(force=True)
        pending = list(current.get("updates") or [])
        prefix = _sudo_prefix()
        env = {**os.environ, "DEBIAN_FRONTEND": "noninteractive", "LC_ALL": "C"}

        apt_items = [u for u in pending if u.get("source") == "apt"]
        if apt_items and shutil.which("apt-get"):
            cmd = [
                *prefix,
                "apt-get",
                "-o",
                "Dpkg::Options::=--force-confdef",
                "-o",
                "Dpkg::Options::=--force-confold",
                "upgrade",
                "-y",
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=600, env=env, check=False)
            if proc.returncode != 0:
                errors.append(f"APT upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
            else:
                upgraded.extend(f"apt:{u['name']}" for u in apt_items)
                subprocess.run(
                    [*prefix, "apt-get", "autoremove", "-y"], capture_output=True, timeout=180, env=env, check=False
                )
                subprocess.run([*prefix, "apt-get", "clean"], capture_output=True, timeout=60, env=env, check=False)

        pip_items = [u for u in pending if u.get("source") == "pip"]
        pip_bin = _find_venv_pip()
        if pip_items and pip_bin is not None:
            names = [str(u["name"]) for u in pip_items if u.get("name")]
            proc = subprocess.run(
                [str(pip_bin), "install", "--no-cache-dir", "--upgrade", *names],
                capture_output=True,
                text=True,
                timeout=300,
                check=False,
            )
            if proc.returncode != 0:
                errors.append(f"pip upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
            else:
                upgraded.extend(f"pip:{n}" for n in names)

        npm_items = [u for u in pending if u.get("source") == "npm"]
        if npm_items and shutil.which("npm"):
            specs = [f"{u['name']}@{u['latest']}" for u in npm_items if u.get("name") and u.get("latest")]
            proc = subprocess.run(
                ["npm", "install", "-g", *specs], capture_output=True, text=True, timeout=300, check=False
            )
            if proc.returncode != 0:
                errors.append(f"npm upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
            else:
                upgraded.extend(f"npm:{u['name']}" for u in npm_items)
                subprocess.run(["npm", "cache", "clean", "--force"], capture_output=True, timeout=60, check=False)

        for item in (u for u in pending if u.get("source") == "tool"):
            try:
                _upgrade_cli_tool(str(item["name"]), str(item["latest"]))
                upgraded.append(f"tool:{item['name']}")
            except Exception as exc:
                errors.append(f"tool:{item['name']} failed: {exc}")

        if upgraded:
            restarted = _restart_services_if_needed(upgraded)
        refreshed = check_os_updates(force=True)
        refreshed["last_install"] = {
            "at": round(time.time(), 1),
            "ok": not errors,
            "upgraded": upgraded,
            "services_restarted": restarted,
            "error": "; ".join(errors) if errors else None,
        }
        _write_json_atomic(_cache_path(), {k: v for k, v in refreshed.items() if k != "in_progress"})
        return {"ok": not errors, **refreshed}
    finally:
        with _LOCK:
            _INSTALL_IN_PROGRESS = False
