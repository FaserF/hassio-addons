"""Declarative GitHub custom integration download and extraction helpers."""

from __future__ import annotations

import io
import json
import shutil
import tarfile
import tempfile
import urllib.request
import zipfile
from pathlib import Path
from typing import Any

from sync_common import DOMAIN_RE, GITHUB_REPO_RE


def _resolve_github_release(repo: str, ref: str) -> tuple[str, str | None]:
    """Resolve ref to (resolved_ref, optional_zip_asset_url) supporting HACS zip_release."""
    clean = (ref or "latest").strip()
    api_url = (
        f"https://api.github.com/repos/{repo}/releases/latest"
        if clean.lower() == "latest"
        else f"https://api.github.com/repos/{repo}/releases/tags/{clean}"
    )
    try:
        req = urllib.request.Request(api_url, headers={"User-Agent": "ha-dev-sync"})
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            tag = str(data.get("tag_name") or clean).strip() or "main"
            zip_url = next(
                (
                    str(a.get("browser_download_url"))
                    for a in data.get("assets", [])
                    if isinstance(a, dict)
                    and str(a.get("name", "")).lower().endswith(".zip")
                    and a.get("browser_download_url")
                ),
                None,
            )
            return tag, zip_url
    except Exception as exc:
        print(f"WARNING: Could not query release metadata for {repo}@{clean}: {exc}", flush=True)
    return ("main" if clean.lower() == "latest" else clean), None


def _extract_custom_component_zip(zip_bytes: bytes, domain: str, dest_dir: Path) -> bool:
    """Extract a HACS zip_release asset (either custom_components/<domain>/ or flat root)."""
    marker = f"custom_components/{domain}/"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        with zipfile.ZipFile(io.BytesIO(zip_bytes)) as zf:
            names = [n for n in zf.namelist() if ".." not in n and not n.startswith("/")]
            if not names:
                return False
            has_cc_prefix = any(marker in n for n in names)
            extracted_any = False
            for info in zf.infolist():
                name = info.filename
                if ".." in name or name.startswith("/"):
                    continue
                if has_cc_prefix:
                    if marker not in name:
                        continue
                    rel = name.split(marker, 1)[1]
                else:
                    rel = name
                if not rel:
                    continue
                target = (tmp_path / rel).resolve()
                if not str(target).startswith(str(tmp_path.resolve())):
                    continue
                if info.is_dir():
                    target.mkdir(parents=True, exist_ok=True)
                else:
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_bytes(zf.read(info))
                    extracted_any = True
            if not extracted_any:
                return False
        dest_dir.parent.mkdir(parents=True, exist_ok=True)
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(tmp_path, dest_dir)
    return True


def _extract_custom_component(tar_bytes: bytes, domain: str, dest_dir: Path) -> bool:
    marker = f"/custom_components/{domain}/"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode="r:gz") as tf:
            members = [m for m in tf.getmembers() if marker in m.name and ".." not in m.name]
            if not members:
                return False
            for member in members:
                rel = member.name.split(marker, 1)[1]
                if not rel:
                    continue
                target = (tmp_path / rel).resolve()
                if not str(target).startswith(str(tmp_path.resolve())):
                    continue
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                elif member.isfile():
                    target.parent.mkdir(parents=True, exist_ok=True)
                    src = tf.extractfile(member)
                    if src is not None:
                        target.write_bytes(src.read())
        dest_dir.parent.mkdir(parents=True, exist_ok=True)
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(tmp_path, dest_dir)
    return True


def install_custom_integrations(config_dir: Path, items: list[dict[str, Any]]) -> int:
    """Download and install configured GitHub custom integrations declaratively."""
    installed = 0
    for item in items:
        if not isinstance(item, dict):
            continue
        repo = str(item.get("repo", "")).strip()
        domain = str(item.get("domain", "")).strip()
        ref = str(item.get("ref") or "latest").strip()
        if not GITHUB_REPO_RE.match(repo) or not DOMAIN_RE.match(domain):
            print(f"WARNING: Skipping invalid custom_integration entry: {item}", flush=True)
            continue
        resolved_ref, zip_asset_url = _resolve_github_release(repo, ref)
        dest_dir = config_dir / "custom_components" / domain
        stamp = dest_dir / ".ha_dev_installed_ref"
        expected_stamp = f"{repo}@{resolved_ref}{':zip' if zip_asset_url else ''}"
        if dest_dir.is_dir() and stamp.is_file() and stamp.read_text(encoding="utf-8").strip() == expected_stamp:
            continue
        url = zip_asset_url or f"https://github.com/{repo}/archive/{resolved_ref}.tar.gz"
        print(f"INFO: Installing custom integration {repo}@{resolved_ref} -> custom_components/{domain}", flush=True)
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "ha-dev-sync"})
            with urllib.request.urlopen(req, timeout=60) as resp:
                archive_bytes = resp.read()
            ok = (
                _extract_custom_component_zip(archive_bytes, domain, dest_dir)
                if zip_asset_url
                else _extract_custom_component(archive_bytes, domain, dest_dir)
            )
            if ok:
                stamp.write_text(f"{expected_stamp}\n", encoding="utf-8")
                installed += 1
            else:
                print(f"WARNING: custom_components/{domain} not found in {repo}@{resolved_ref}", flush=True)
        except Exception as exc:
            print(f"WARNING: Failed to install {repo}@{resolved_ref}: {exc}", flush=True)
    return installed
