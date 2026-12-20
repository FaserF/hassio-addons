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


def get_cli_version(*, force: bool = False) -> str | None:
    """Run `agy --version` and parse the installed CLI version (TTL-cached)."""
    global _cli_version_cache
    now = time.monotonic()
    if not force and _cli_version_cache[0] > 0 and (now - _cli_version_cache[0]) < _CLI_VERSION_CACHE_TTL:
        return _cli_version_cache[1]
    agy_bin = _native_agy_bin()
    if not agy_bin:
        _cli_version_cache = (now, None)
        return None
    try:
        proc = subprocess.run([agy_bin, "--version"], capture_output=True, text=True, timeout=10, check=False)
        ver = parse_cli_version((proc.stdout or "") + "\n" + (proc.stderr or ""))
        _cli_version_cache = (now, ver)
        return ver
    except Exception as exc:
        logger.warning("Failed to detect agy CLI version using %s: %s", agy_bin, exc)
        _cli_version_cache = (now, _cli_version_cache[1])
        return _cli_version_cache[1]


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
            return {"ok": False, "error": "Missing download URL in manifest", "version": get_cli_version()}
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
                return {"ok": False, "error": "CLI binary not found in archive", "version": get_cli_version()}
            existing = shutil.which("agy-bin") or os.environ.get("AGY_BIN") or shutil.which("agy")
            target = Path(existing) if existing else Path("/usr/local/bin/agy-bin")
            target.parent.mkdir(parents=True, exist_ok=True)
            staged = target.with_name(f"{target.name}.tmp")
            shutil.copy2(candidates[0], staged)
            os.chmod(staged, 0o755)
            os.replace(staged, target)
        _reapply_free_antigravity_patch(target)
        invalidate_cli_version_cache()
        new_ver = get_cli_version(force=True)
        logger.info("Updated Antigravity CLI at %s to %s", target, new_ver or "unknown")
        return {"ok": True, "version": new_ver}
    except Exception as exc:
        logger.exception("CLI update failed for arch=%s", arch)
        return {"ok": False, "error": str(exc), "version": get_cli_version()}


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
    subprocess.run([str(helper), "--ensure-patch"], env=env, capture_output=True, timeout=30, check=False)
