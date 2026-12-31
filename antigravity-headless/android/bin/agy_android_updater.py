"""CLI and headless OTA bundle updaters for Android 17+ AVF Debian nodes."""

from __future__ import annotations

import hashlib
import json
import os
import platform
import re
import shutil
import subprocess
import tarfile
import tempfile
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

MANIFEST_BASE = "https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests"
DEFAULT_RELEASE_REPO = "FaserF/hassio-addons"
ASSET_NAME = "agy-headless-android.sh"
SHA_ASSET_NAME = "agy-headless-android.sh.sha256"


def _arch() -> str:
    return "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"


def _detect_cli_bin() -> Path | None:
    for cand in (
        shutil.which("agy"),
        shutil.which("agy-bin"),
        "/home/droid/.local/bin/agy",
        str(Path.home() / ".local" / "bin" / "agy"),
        "/usr/local/bin/agy-bin",
    ):
        if cand and Path(cand).is_file():
            return Path(cand)
    return None


def detect_cli_version() -> str | None:
    """Return installed `agy` CLI version string or None."""
    seen: set[str] = set()
    for cand in (
        shutil.which("agy"),
        shutil.which("agy-bin"),
        "/home/droid/.local/bin/agy",
        str(Path.home() / ".local" / "bin" / "agy"),
    ):
        if not cand or cand in seen or not Path(cand).is_file():
            continue
        seen.add(cand)
        try:
            res = subprocess.run(
                [cand, "--version"],
                capture_output=True,
                text=True,
                timeout=10,
                check=False,
            )
            if res.returncode == 0:
                ver = (res.stdout or res.stderr).strip().splitlines()[0].strip().lstrip("v")
                if ver:
                    return ver
        except (OSError, subprocess.SubprocessError):
            continue
    return None


def fetch_cli_manifest(timeout: float = 10.0) -> dict[str, Any]:
    """Fetch official Antigravity CLI manifest JSON for the current architecture."""
    url = f"{MANIFEST_BASE}/linux_{_arch()}.json"
    with urllib.request.urlopen(url, timeout=timeout) as resp:
        raw = json.loads(resp.read().decode("utf-8", errors="replace"))
    return raw if isinstance(raw, dict) else {}


def _verify_sha256(file_path: Path, expected_sha: str) -> bool:
    exp = expected_sha.strip().split()[0].lower()
    if not exp or len(exp) != 64:
        return False
    h = hashlib.sha256()
    with file_path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest().lower() == exp


def update_cli(
    *,
    auto_install: bool = True,
    dry_run: bool = False,
    target_bin: Path | None = None,
) -> dict[str, Any]:
    """Check and optionally install the latest `agy` CLI binary atomically."""
    installed = detect_cli_version()
    arch = _arch()
    result: dict[str, Any] = {
        "ok": True,
        "installed_cli_version": installed,
        "latest": None,
        "arch": arch,
        "update_available": False,
        "updated": False,
    }
    if dry_run:
        result["dry_run"] = True
        return result
    try:
        manifest = fetch_cli_manifest()
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        result["ok"] = False
        result["error"] = f"manifest_fetch_failed: {exc}"
        return result

    latest = str(manifest.get("version") or "").strip().lstrip("v")
    dl_url = str(manifest.get("url") or "").strip()
    sha = str(manifest.get("sha256") or manifest.get("checksum") or "").strip()
    result["latest"] = latest or None
    result["version"] = latest or installed
    result["update_available"] = bool(latest and installed and latest != installed)
    if not auto_install or not latest or (installed and latest == installed):
        return result
    if not dl_url:
        result["ok"] = False
        result["error"] = "manifest_missing_url"
        return result

    dst = target_bin or _detect_cli_bin() or (Path.home() / ".local" / "bin" / "agy")
    dst.parent.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(prefix="agy_cli_upd_") as tmpdir:
            tmp = Path(tmpdir)
            archive = tmp / "agy.tar.gz"
            urllib.request.urlretrieve(dl_url, archive)
            if sha and not _verify_sha256(archive, sha):
                result["ok"] = False
                result["error"] = "sha256_mismatch"
                return result
            extract_dir = tmp / "ext"
            extract_dir.mkdir()
            if tarfile.is_tarfile(archive):
                with tarfile.open(archive, "r:*") as tf:
                    tf.extractall(extract_dir, filter="data")
                cand = next(
                    (p for p in extract_dir.rglob("*") if p.is_file() and p.name in ("agy", "agy-bin", "antigravity")),
                    None,
                )
            else:
                cand = archive
            if cand is None or not cand.is_file():
                result["ok"] = False
                result["error"] = "binary_not_found_in_archive"
                return result
            staged = dst.with_suffix(".new")
            shutil.copy2(cand, staged)
            os.chmod(staged, 0o755)  # nosec B103  # executable binary, must be runnable
            staged.replace(dst)
        new_ver = detect_cli_version() or latest
        result["installed_cli_version"] = new_ver
        result["version"] = new_ver
        result["updated"] = True
        result["update_available"] = False
        return result
    except (OSError, tarfile.TarError, urllib.error.URLError) as exc:
        result["ok"] = False
        result["error"] = f"cli_install_failed: {exc}"
        return result


def update_headless(
    install_root: Path,
    *,
    release_repo: str = DEFAULT_RELEASE_REPO,
    apply: bool = False,
    dry_run: bool = False,
) -> dict[str, Any]:
    """Check or atomically apply an OTA update for the Android headless bundle."""
    cur_link = install_root / "current"
    ver_file = cur_link / "VERSION"
    cur_ver = ver_file.read_text(encoding="utf-8").strip() if ver_file.is_file() else "unknown"
    out: dict[str, Any] = {
        "ok": True,
        "installed_version": cur_ver,
        "latest": None,
        "update_available": False,
        "updated": False,
    }
    if dry_run:
        out["dry_run"] = True
        return out

    api_url = f"https://api.github.com/repos/{release_repo}/releases/latest"
    req = urllib.request.Request(
        api_url,
        headers={"Accept": "application/vnd.github+json", "User-Agent": "agy-android-ota"},
    )
    tag = ""
    asset_url = ""
    sha_url = ""
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            rel = json.loads(resp.read().decode("utf-8", errors="replace"))
        tag = str(rel.get("tag_name") or "").strip().lstrip("vV")
        assets = {
            str(a.get("name") or ""): str(a.get("browser_download_url") or "")
            for a in (rel.get("assets") or [])
            if isinstance(a, dict)
        }
        asset_url = assets.get(ASSET_NAME, "")
        sha_url = assets.get(SHA_ASSET_NAME, "")
    except urllib.error.HTTPError as exc:
        if exc.code != 404:
            out["ok"] = False
            out["error"] = f"release_fetch_failed: {exc}"
            return out
        # Fallback to repository config.yaml + compiled dist/ when no Release tag exists yet
        raw_base = f"https://raw.githubusercontent.com/{release_repo}/master/antigravity-headless"
        try:
            with urllib.request.urlopen(f"{raw_base}/config.yaml", timeout=15) as resp:
                cfg_text = resp.read().decode("utf-8", errors="replace")
            m = re.search(r'^version:\s*["\']?([^"\'\s]+)["\']?', cfg_text, re.MULTILINE)
            tag = m.group(1).strip() if m else ""
            asset_url = f"{raw_base}/dist/{ASSET_NAME}"
            sha_url = f"{raw_base}/dist/{SHA_ASSET_NAME}"
            out["source"] = "branch_dist"
        except (urllib.error.URLError, TimeoutError, OSError) as fb_exc:
            out["ok"] = False
            out["error"] = f"release_fetch_failed: {fb_exc}"
            return out
    except (urllib.error.URLError, TimeoutError, ValueError, OSError) as exc:
        out["ok"] = False
        out["error"] = f"release_fetch_failed: {exc}"
        return out

    out["latest"] = tag or None
    out["version"] = tag or cur_ver
    out["update_available"] = bool(tag and cur_ver and tag != cur_ver)
    if not asset_url:
        out["ok"] = False
        out["error"] = "asset_missing"
        return out
    out["asset_url"] = asset_url
    if not apply or (tag and tag == cur_ver):
        return out

    prev_target = os.readlink(cur_link) if cur_link.is_symlink() else None
    releases_dir = install_root / "releases"
    releases_dir.mkdir(parents=True, exist_ok=True)
    try:
        with tempfile.TemporaryDirectory(prefix="agy_ota_") as tmpdir:
            tmp = Path(tmpdir)
            installer = tmp / ASSET_NAME
            urllib.request.urlretrieve(asset_url, installer)
            if sha_url:
                sha_file = tmp / SHA_ASSET_NAME
                urllib.request.urlretrieve(sha_url, sha_file)
                expected = sha_file.read_text(encoding="utf-8").strip()
                if not _verify_sha256(installer, expected):
                    out["ok"] = False
                    out["error"] = "sha256_mismatch"
                    return out
            os.chmod(installer, 0o755)  # nosec B103  # executable binary, must be runnable
            proc = subprocess.run(
                ["bash", str(installer), "--json-logs"],
                capture_output=True,
                text=True,
                timeout=180,
                check=False,
            )
            if proc.returncode != 0:
                raise RuntimeError((proc.stderr or proc.stdout).strip()[-240:] or "installer_failed")
            # Validate post-update status
            ctl = cur_link / "bin" / "agy-ctl"
            if ctl.is_file():
                chk = subprocess.run(
                    [str(ctl), "status", "--json"],
                    capture_output=True,
                    text=True,
                    timeout=15,
                    check=False,
                )
                if chk.returncode != 0:
                    raise RuntimeError("post_update_status_check_failed")
        out["updated"] = True
        out["installed_version"] = tag or cur_ver
        out["update_available"] = False
        return out
    except (OSError, RuntimeError, subprocess.SubprocessError, urllib.error.URLError) as exc:
        if prev_target:
            try:
                cur_link.unlink(missing_ok=True)
                cur_link.symlink_to(prev_target)
            except OSError as rb_exc:
                out["rollback_error"] = str(rb_exc)
        out["ok"] = False
        out["error"] = f"ota_apply_failed: {exc}"
        out["rolled_back"] = bool(prev_target)
        return out
