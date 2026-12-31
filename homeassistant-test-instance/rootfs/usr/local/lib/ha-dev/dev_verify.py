"""Deploy mutex, backup/rollback, deep verification, and config check helpers for HA Dev."""

from __future__ import annotations

import asyncio
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any

from aiohttp import ClientSession, ClientTimeout

BACKUP_ROOT = Path("/tmp/ha-dev-backup")

DOMAIN_RE = re.compile(r"^[a-z0-9_]+$")


def _safe_component_dir(config_dir: Path, domain: str) -> Path:
    """Resolve the component directory for a domain, strictly inside config_dir."""
    if not domain or "\x00" in domain or not DOMAIN_RE.fullmatch(domain):
        raise ValueError("Invalid domain")
    base_str = os.path.realpath(str(config_dir))
    comp_root_str = os.path.realpath(os.path.join(base_str, "custom_components"))
    if not comp_root_str.startswith(base_str + os.sep):
        raise ValueError("Invalid components root")
    raw_comp_str = os.path.normpath(os.path.join(comp_root_str, domain))
    if not raw_comp_str.startswith(comp_root_str + os.sep):
        raise ValueError("Invalid domain path")
    if os.path.islink(raw_comp_str):
        raise ValueError("Invalid domain path")
    comp_str = os.path.realpath(raw_comp_str)
    if not comp_str.startswith(comp_root_str + os.sep) or os.path.dirname(comp_str) != comp_root_str:
        raise ValueError("Invalid domain path")
    return Path(comp_str)


def _safe_backup_dir(backup_root: Path, domain: str) -> Path:
    """Resolve the backup directory for a domain, strictly inside backup_root."""
    if not domain or "\x00" in domain or not DOMAIN_RE.fullmatch(domain):
        raise ValueError("Invalid domain")
    base_resolved = backup_root.resolve()
    raw_dst = base_resolved / domain
    if raw_dst.is_symlink():
        raise ValueError("Invalid backup path")
    dst_resolved = raw_dst.resolve()
    if not dst_resolved.is_relative_to(base_resolved) or dst_resolved.parent != base_resolved:
        raise ValueError("Invalid backup path")
    return dst_resolved


class DeployLock:
    """In-memory TTL mutex preventing concurrent CI deploys on the shared HA Dev instance."""

    def __init__(self, default_ttl: int = 600) -> None:
        self._guard = threading.Lock()
        self._owner: str = ""
        self._expires_at: float = 0.0
        self._default_ttl = default_ttl

    def _prune_unlocked(self, now: float) -> None:
        if self._owner and now >= self._expires_at:
            self._owner = ""
            self._expires_at = 0.0

    def status(self) -> dict[str, Any]:
        now = time.time()
        with self._guard:
            self._prune_unlocked(now)
            return {
                "lock_holder": self._owner,
                "lock_expires_at": (
                    dt.datetime.fromtimestamp(self._expires_at, dt.UTC).isoformat() if self._owner else ""
                ),
            }

    def acquire(self, owner: str, ttl_seconds: int | None = None) -> tuple[bool, dict[str, Any]]:
        now = time.time()
        ttl = max(30, min(3600, int(ttl_seconds or self._default_ttl)))
        with self._guard:
            self._prune_unlocked(now)
            if self._owner and self._owner != owner:
                retry_after = max(1, int(self._expires_at - now))
                return False, {"error": "locked", "owner": self._owner, "retry_after": retry_after}
            self._owner = owner
            self._expires_at = now + ttl
            return True, {
                "ok": True,
                "owner": self._owner,
                "expires_at": dt.datetime.fromtimestamp(self._expires_at, dt.UTC).isoformat(),
            }

    def release(self, owner: str, *, force: bool = False) -> tuple[bool, dict[str, Any]]:
        now = time.time()
        with self._guard:
            self._prune_unlocked(now)
            if not self._owner:
                return True, {"ok": True, "released": False}
            if not force and self._owner != owner:
                return False, {"error": "lock_owner_mismatch", "owner": self._owner}
            prev = self._owner
            self._owner = ""
            self._expires_at = 0.0
            return True, {"ok": True, "released": True, "previous_owner": prev}

    def check_owner(self, owner: str) -> tuple[bool, int, str]:
        """Return (allowed, retry_after, current_owner) for deploy operations."""
        now = time.time()
        with self._guard:
            self._prune_unlocked(now)
            if not self._owner or (owner and self._owner == owner):
                return True, 0, self._owner
            return False, max(1, int(self._expires_at - now)), self._owner


def backup_integration(config_dir: Path, domain: str, backup_root: Path = BACKUP_ROOT) -> bool:
    """Snapshot existing custom_components/<domain> before overwriting."""
    src = _safe_component_dir(config_dir, domain)
    dst = _safe_backup_dir(backup_root, domain)
    if dst.exists():
        shutil.rmtree(dst)
    if not src.is_dir():
        return False
    backup_root.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dst)
    return True


def rollback_integration(config_dir: Path, domain: str, backup_root: Path = BACKUP_ROOT) -> dict[str, Any]:
    """Restore previous custom_components/<domain> snapshot, or remove failed new install."""
    src = _safe_backup_dir(backup_root, domain)
    dst = _safe_component_dir(config_dir, domain)
    if src.is_dir():
        if dst.exists():
            shutil.rmtree(dst)
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copytree(src, dst)
        return {"restored": True, "removed": False}
    if dst.exists():
        shutil.rmtree(dst)
        return {"restored": False, "removed": True}
    return {"restored": False, "removed": False}


def _scan_domain_logs(config_dir: Path, domain: str) -> tuple[list[str], list[str]]:
    """Collect domain ERROR/CRITICAL/Traceback and WARNING lines since the latest HA start."""
    log_file = config_dir / "home-assistant.log"
    if not log_file.is_file():
        return [], []
    raw_lines = log_file.read_text(encoding="utf-8", errors="replace").splitlines()
    start_idx = 0
    for idx, line in enumerate(raw_lines):
        if "Starting Home Assistant" in line:
            start_idx = idx
    markers = (f"custom_components.{domain}", f"/{domain}/")
    errors: list[str] = []
    warnings: list[str] = []
    in_trace = False
    for line in raw_lines[start_idx:]:
        matched = any(m in line for m in markers)
        if matched and any(lvl in line for lvl in (" ERROR ", " CRITICAL ")):
            errors.append(line[:500])
            in_trace = True
        elif matched and " WARNING " in line:
            warnings.append(line[:500])
            in_trace = False
        elif in_trace and (line.startswith(("Traceback", " ", "\t")) or matched):
            errors.append(line[:500])
        else:
            in_trace = False
    return errors[-60:], warnings[-40:]


def _read_config_entries_for_domain(config_dir: Path, domain: str) -> list[dict[str, Any]]:
    storage_file = config_dir / ".storage" / "core.config_entries"
    if not storage_file.is_file():
        return []
    try:
        payload = json.loads(storage_file.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []
    entries = (payload.get("data") or {}).get("entries") or []
    return [
        {
            "entry_id": e.get("entry_id"),
            "title": e.get("title"),
            "disabled_by": e.get("disabled_by"),
        }
        for e in entries
        if isinstance(e, dict) and e.get("domain") == domain
    ]


def _check_panel_bundles(config_dir: Path, domain: str) -> list[dict[str, Any]]:
    comp_dir = _safe_component_dir(config_dir, domain)
    results: list[dict[str, Any]] = []
    for candidate in sorted(comp_dir.rglob("*.js")) if comp_dir.is_dir() else []:
        rel = candidate.relative_to(comp_dir).as_posix()
        size = candidate.stat().st_size
        results.append({"path": rel, "size": size, "ok": size > 0})
    return results[:20]


async def verify_integration(
    config_dir: Path,
    domain: str,
    ha_core_url: str,
    ha_token: str = "",
) -> dict[str, Any]:
    """Verify loaded manifest version, HA state, components, entities, entries, and errors."""
    comp_dir = _safe_component_dir(config_dir, domain)
    manifest_path = comp_dir / "manifest.json"
    manifest_version = ""
    if manifest_path.is_file():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            manifest_version = str(manifest.get("version", ""))
        except (OSError, json.JSONDecodeError):
            manifest_version = ""

    ha_state = "unknown"
    component_loaded: bool | None = None
    entities_count = 0
    unavailable_count = 0
    if ha_token and ha_core_url:
        headers = {"Authorization": f"Bearer {ha_token}"}
        base = ha_core_url.rstrip("/")
        try:
            async with ClientSession(timeout=ClientTimeout(total=15)) as session:
                async with session.get(f"{base}/api/config", headers=headers) as resp:
                    if resp.status == 200:
                        cfg = await resp.json()
                        ha_state = str(cfg.get("state", "unknown"))
                        comps = cfg.get("components") or []
                        component_loaded = domain in comps
                async with session.get(f"{base}/api/components", headers=headers) as resp:
                    if resp.status == 200 and component_loaded is not True:
                        comps = await resp.json()
                        component_loaded = domain in comps
                async with session.get(f"{base}/api/states", headers=headers) as resp:
                    if resp.status == 200:
                        states = await resp.json()
                        dom_prefix = f"{domain}."
                        for st in states:
                            eid = str(st.get("entity_id", ""))
                            if dom_prefix in eid or f"_{domain}_" in eid:
                                entities_count += 1
                                if str(st.get("state")) == "unavailable":
                                    unavailable_count += 1
        except Exception as exc:
            ha_state = f"unreachable:{type(exc).__name__}"

    errors, warnings = await asyncio.to_thread(_scan_domain_logs, config_dir, domain)
    config_entries = await asyncio.to_thread(_read_config_entries_for_domain, config_dir, domain)
    panel_bundles = await asyncio.to_thread(_check_panel_bundles, config_dir, domain)
    panels_ok = all(item["ok"] for item in panel_bundles) if panel_bundles else True
    ok = manifest_path.is_file() and not errors and panels_ok
    if ha_state not in ("unknown", "RUNNING"):
        ok = False
    return {
        "ok": ok,
        "domain": domain,
        "manifest_version": manifest_version,
        "ha_state": ha_state,
        "component_loaded": component_loaded,
        "entities_count": entities_count,
        "unavailable_count": unavailable_count,
        "config_entries": config_entries,
        "panel_bundles": panel_bundles,
        "domain_errors": errors,
        "domain_warnings": warnings,
    }


def run_check_config(config_dir: Path, timeout: int = 90) -> dict[str, Any]:
    """Run `hass --script check_config` against the dev config directory."""
    cmd = [sys.executable, "-m", "homeassistant", "--script", "check_config", "-c", str(config_dir)]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, check=False)
        output = ((res.stdout or "") + "\n" + (res.stderr or "")).strip()
        return {"ok": res.returncode == 0, "returncode": res.returncode, "output": output[-4000:]}
    except (OSError, subprocess.TimeoutExpired) as exc:
        return {"ok": False, "returncode": -1, "output": f"{type(exc).__name__}: {exc}"}
