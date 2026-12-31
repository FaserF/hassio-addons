"""Atomic Antigravity CLI (`agy`) self-updater from the official release manifest."""

from __future__ import annotations

import json
import logging
import os
import platform
import shutil
import subprocess
import tarfile
import tempfile
import time
import urllib.request
from pathlib import Path

from agy_quota_probe import parse_cli_version

logger = logging.getLogger("antigravity.cli_updater")

_CLI_VERSION_CACHE_TTL = 3600.0
_cli_version_cache: tuple[float, str | None] = (0.0, None)


def _native_agy_bin() -> str | None:
    """Resolve the underlying native agy binary (bypassing wrapper scripts)."""
    return shutil.which("agy-bin") or os.environ.get("AGY_BIN") or shutil.which("agy")


def invalidate_cli_version_cache() -> None:
    """Clear the cached CLI version so the next lookup re-executes `agy --version`."""
    global _cli_version_cache
    _cli_version_cache = (0.0, None)


def _clean_cli_ver(raw: str | None) -> str | None:
    """Strip backup timestamp suffixes (e.g. '1.6.3-2026-12-24T02-16-35-881Z' -> '1.6.3')."""
    if not raw:
        return None
    text = str(raw).strip()
    if not text:
        return None
    import re as _re

    m = _re.match(r"^(\d+\.\d+\.\d+)", text)
    return m.group(1) if m else text


def _fallback_cli_version(agy_bin: str | None) -> str | None:
    """Resolve CLI version from env or adjacent backup filenames when --version times out."""
    env_ver = os.environ.get("AGY_CLI_VERSION", "").strip()
    if env_ver:
        return _clean_cli_ver(parse_cli_version(env_ver) or env_ver)
    if agy_bin:
        try:
            parent = Path(agy_bin).parent
            backups = sorted(parent.glob("agy-bin.bak-*"), key=lambda p: p.stat().st_mtime, reverse=True)
            for bak in backups:
                ver = _clean_cli_ver(parse_cli_version(bak.name))
                if ver:
                    return ver
        except OSError as exc:
            logger.debug("Backup version fallback failed: %s", exc)
    return None


def get_cached_cli_version() -> str | None:
    """Return cached CLI version immediately without blocking on subprocess execution."""
    if _cli_version_cache[1]:
        return _cli_version_cache[1]
    return _fallback_cli_version(_native_agy_bin())


def get_cli_version(*, force: bool = False) -> str | None:
    """Run `agy --version` and parse the installed CLI version (TTL-cached)."""
    global _cli_version_cache
    now = time.monotonic()
    if not force and _cli_version_cache[0] > 0 and (now - _cli_version_cache[0]) < _CLI_VERSION_CACHE_TTL:
        return _cli_version_cache[1] or _fallback_cli_version(_native_agy_bin())
    agy_bin = _native_agy_bin()
    if not agy_bin:
        fallback = _fallback_cli_version(None)
        _cli_version_cache = (now, fallback)
        return fallback
    try:
        proc = subprocess.run([agy_bin, "--version"], capture_output=True, text=True, timeout=25, check=False)
        ver = parse_cli_version((proc.stdout or "") + "\n" + (proc.stderr or ""))
        resolved = ver or _cli_version_cache[1] or _fallback_cli_version(agy_bin)
        _cli_version_cache = (now, resolved)
        return resolved
    except OSError as exc:
        fallback = _cli_version_cache[1] or _fallback_cli_version(agy_bin)
        if fallback:
            logger.debug("agy CLI version probe using %s hit OS error (%s); using %s", agy_bin, exc, fallback)
        else:
            logger.warning("agy CLI binary %s is unreadable/unavailable (%s); skipping version check", agy_bin, exc)
        _cli_version_cache = (now, fallback)
        return fallback
    except Exception as exc:
        fallback = _cli_version_cache[1] or _fallback_cli_version(agy_bin)
        if fallback:
            logger.debug("agy CLI version probe using %s timed out/failed (%s); using %s", agy_bin, exc, fallback)
        else:
            logger.warning("Failed to detect agy CLI version using %s: %s", agy_bin, exc)
        _cli_version_cache = (now, fallback)
        return fallback


def install_latest_cli() -> dict[str, object]:
    """Download and atomically install the latest Antigravity CLI from the official manifest."""
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    manifest_url = f"https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_{arch}.json"
    try:
        req = urllib.request.Request(manifest_url, headers={"User-Agent": "antigravity-fastapi"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            manifest = json.loads(resp.read().decode("utf-8", errors="replace"))
        dl_url = str(manifest.get("url") or "").strip()
        if not dl_url:
            logger.error("CLI update failed: missing download URL in manifest %s", manifest_url)
            cur_ver = get_cli_version()
            return {
                "ok": False,
                "error": "Missing download URL in manifest",
                "version": cur_ver,
                "cli_version": cur_ver,
            }
        with tempfile.TemporaryDirectory(prefix="agy_upd_") as tmpdir:
            tgz_path = Path(tmpdir) / "agy.tar.gz"
            dl_req = urllib.request.Request(dl_url, headers={"User-Agent": "antigravity-fastapi"})
            with urllib.request.urlopen(dl_req, timeout=90) as dl_resp:
                tgz_path.write_bytes(dl_resp.read())
            ext_dir = Path(tmpdir) / "ext"
            ext_dir.mkdir(parents=True, exist_ok=True)
            with tarfile.open(tgz_path, "r:gz") as tf:
                tf.extractall(ext_dir, filter="data")
            candidates = sorted(
                (
                    p
                    for p in ext_dir.rglob("*")
                    if p.is_file() and (p.name == "agy" or p.name.startswith(("cli", "antigravity")))
                ),
                key=lambda p: (0 if p.name == "agy" else 1, p.name),
            )
            if not candidates:
                logger.error("CLI update failed: binary not found in archive from %s", dl_url)
                cur_ver = get_cli_version()
                return {
                    "ok": False,
                    "error": "CLI binary not found in archive",
                    "version": cur_ver,
                    "cli_version": cur_ver,
                }
            existing = shutil.which("agy-bin") or os.environ.get("AGY_BIN") or shutil.which("agy")
            target = Path(existing) if existing else Path("/usr/local/bin/agy-bin")
            target.parent.mkdir(parents=True, exist_ok=True)
            staged = target.with_name(f"{target.name}.tmp")
            shutil.copy2(candidates[0], staged)
            os.chmod(staged, 0o755)  # nosec B103  # executable binary, must be runnable
            os.replace(staged, target)
        invalidate_cli_version_cache()
        _reapply_free_antigravity_patch(target)
        new_ver = get_cli_version(force=True)
        logger.info("Updated Antigravity CLI at %s to %s", target, new_ver or "unknown")
        return {"ok": True, "version": new_ver, "cli_version": new_ver}
    except Exception as exc:
        logger.exception("CLI update failed for arch=%s", arch)
        cur_ver = get_cli_version()
        return {"ok": False, "error": str(exc), "version": cur_ver, "cli_version": cur_ver}


def _reapply_free_antigravity_patch(target: Path) -> None:
    """Re-apply free-antigravity-cli binary patch after CLI update when models.json is active."""
    helper = Path("/usr/local/bin/free-antigravity-proxy.mjs")
    if not helper.is_file() or not shutil.which("node"):
        return
    candidates = [
        Path(os.environ.get("FREE_ANTIGRAVITY_HOME", "")) if os.environ.get("FREE_ANTIGRAVITY_HOME") else None,
        Path("/tmp/.free-antigravity-runtime"),
        Path("/config/free-antigravity"),
        Path("/data/free-antigravity"),
        Path("/root/.free-antigravity"),
    ]
    if not any(c is not None and (c / "models.json").is_file() for c in candidates):
        return
    env = os.environ.copy()
    env["AGY_BIN"] = str(target)
    try:
        proc = subprocess.run(
            [str(helper), "--ensure-patch"], env=env, capture_output=True, text=True, timeout=90, check=False
        )
        if proc.returncode != 0:
            logger.warning(
                "free-antigravity patch re-apply exited %s: %s",
                proc.returncode,
                (proc.stderr or proc.stdout or "").strip()[-200:],
            )
    except (subprocess.TimeoutExpired, OSError) as exc:
        logger.warning("free-antigravity patch re-apply skipped after CLI update: %s", exc)
