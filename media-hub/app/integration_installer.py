"""Auto-installer/updater for FaserF/ha-smarthome-launcher custom integration in Home Assistant."""

from __future__ import annotations

import io
import json
import logging
import shutil
import zipfile
from pathlib import Path

import httpx

_LOGGER = logging.getLogger("media_hub.integration_installer")

_REPO = "FaserF/ha-smarthome-launcher"
_DOMAIN = "smarthome_launcher"
_CANDIDATE_ROOTS = (Path("/config"), Path("/homeassistant"))


def _resolve_custom_components_dir() -> Path | None:
    for root in _CANDIDATE_ROOTS:
        if root.is_dir():
            target = root / "custom_components"
            try:
                target.mkdir(parents=True, exist_ok=True)
                return target
            except OSError:
                continue
    return None


def _read_local_version(dest_dir: Path) -> str:
    manifest = dest_dir / "manifest.json"
    if not manifest.is_file():
        return ""
    try:
        data = json.loads(manifest.read_text(encoding="utf-8"))
        return str(data.get("version") or "").strip()
    except (OSError, ValueError):
        return ""


async def ensure_ha_revera_integration(*, enabled: bool = True) -> dict[str, str]:
    """Install or update FaserF/ha-smarthome-launcher into /config/custom_components/smarthome_launcher."""
    if not enabled:
        return {"status": "disabled"}

    cc_dir = _resolve_custom_components_dir()
    if cc_dir is None:
        return {"status": "skipped", "reason": "No writable /config or /homeassistant directory"}

    dest_dir = cc_dir / _DOMAIN
    local_ver = _read_local_version(dest_dir)
    headers: dict[str, str] = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "faserf-update/8.4.0 (media-hub)",
    }

    try:
        from .ha_addon_base.github_api import async_httpx_addon_github_get

        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            rel_status, rel_body, _rel_hdrs, _src = await async_httpx_addon_github_get(
                client,
                f"/repos/{_REPO}/releases/latest",
                timeout=20.0,
                user_agent="faserf-update/8.4.0 (media-hub)",
            )
            if rel_status == 200 and rel_body:
                import json

                rel_json = json.loads(rel_body.decode("utf-8"))
                tag = str(rel_json.get("tag_name") or "").lstrip("v").strip()
                zip_url = str(rel_json.get("zipball_url") or "")
            else:
                tag = ""
                zip_url = f"https://github.com/{_REPO}/archive/refs/heads/main.zip"

            if local_ver and tag and local_ver == tag:
                return {"status": "up_to_date", "version": local_ver}

            if not zip_url:
                zip_url = f"https://github.com/{_REPO}/archive/refs/heads/main.zip"
            dl = await client.get(zip_url, headers=headers)
            dl.raise_for_status()

        prefix = f"/custom_components/{_DOMAIN}/"
        with zipfile.ZipFile(io.BytesIO(dl.content), "r") as zf:
            members = [n for n in zf.namelist() if prefix in n and not n.endswith("/")]
            if not members:
                return {"status": "skipped", "reason": f"Archive missing custom_components/{_DOMAIN}"}
            tmp_dir = cc_dir / f".{_DOMAIN}_tmp"
            if tmp_dir.exists():
                shutil.rmtree(tmp_dir)
            tmp_dir.mkdir(parents=True, exist_ok=True)
            for member in members:
                rel_path = member.split(prefix, 1)[1]
                out_path = tmp_dir / rel_path
                out_path.parent.mkdir(parents=True, exist_ok=True)
                out_path.write_bytes(zf.read(member))

            if dest_dir.exists():
                shutil.rmtree(dest_dir)
            tmp_dir.rename(dest_dir)

        new_ver = _read_local_version(dest_dir)
        _LOGGER.info("Installed/updated ha-smarthome-launcher integration (v%s) at %s", new_ver or "main", dest_dir)
        return {"status": "installed", "version": new_ver or tag or "main"}
    except Exception as exc:  # noqa: BLE001
        _LOGGER.debug("ha-smarthome-launcher auto-install skipped: %s", exc)
        return {"status": "error", "detail": str(exc)}
