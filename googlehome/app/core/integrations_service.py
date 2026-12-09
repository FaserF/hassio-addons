"""Integration management, version lookup, and 1-click installer service."""

import io
import json
import logging
import os
import time
import zipfile
from typing import Any

import aiohttp

from .constants import DATA_DIR, INSTALL_STATE_FILE, INTEGRATION_SPECS
from .supervisor import get_addon_options

_LOGGER = logging.getLogger("googlehome-addon.integrations")
_GITHUB_CACHE: dict[str, dict[str, Any]] = {}


def get_pending_restart_state() -> dict[str, Any]:
    """Check if an integration install/update occurred and HA core hasn't restarted yet."""
    if not os.path.exists(INSTALL_STATE_FILE):
        return {"restart_required": False, "pending_integrations": []}
    try:
        with open(INSTALL_STATE_FILE, encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, dict) else {"restart_required": False, "pending_integrations": []}
    except Exception as err:
        _LOGGER.debug("Could not read install state file: %s", err)
        return {"restart_required": False, "pending_integrations": []}


def set_pending_restart_state(integration_slug: str) -> None:
    """Mark an integration as installed/updated pending Home Assistant restart."""
    os.makedirs(DATA_DIR, exist_ok=True)
    state_data = get_pending_restart_state()
    state_data["restart_required"] = True
    pending = set(state_data.get("pending_integrations", []))
    pending.add(integration_slug)
    state_data["pending_integrations"] = list(pending)
    state_data["updated_at"] = time.time()
    try:
        with open(INSTALL_STATE_FILE, "w", encoding="utf-8") as f:
            json.dump(state_data, f, indent=2)
    except Exception as err:
        _LOGGER.warning("Could not save install state: %s", err)


def clear_pending_restart_state() -> None:
    """Clear restart required flag."""
    if os.path.exists(INSTALL_STATE_FILE):
        try:
            os.remove(INSTALL_STATE_FILE)
        except Exception as err:
            _LOGGER.debug("Could not remove install state file: %s", err)


def get_installed_integration_manifest(slug: str) -> dict[str, Any] | None:
    """Retrieve parsed manifest.json for an installed integration if present."""
    ha_cfg = os.getenv("HA_CONFIG_ROOT", "/config")
    folder = INTEGRATION_SPECS.get(slug, {}).get("folder", slug)
    candidates = [
        os.path.join(ha_cfg, "custom_components", folder, "manifest.json"),
        f"/config/custom_components/{folder}/manifest.json",
        f"/homeassistant/custom_components/{folder}/manifest.json",
        f"custom_components/{folder}/manifest.json",
    ]
    for path in candidates:
        if os.path.exists(path):
            try:
                with open(path, encoding="utf-8") as f:
                    data = json.load(f)
                    return data if isinstance(data, dict) else None
            except Exception as err:
                _LOGGER.debug("Error reading %s: %s", path, err)
    return None


def get_integration_version(slug: str = "google_home") -> str | None:
    """Retrieve locally installed integration version."""
    manifest = get_installed_integration_manifest(slug)
    if manifest and manifest.get("version"):
        return str(manifest["version"]).strip()
    return None


async def fetch_latest_github_release(repo: str) -> str | None:
    """Fetch latest release tag from GitHub API with 15-minute cache."""
    now = time.time()
    cached = _GITHUB_CACHE.get(repo)
    if cached and (now - float(cached.get("timestamp", 0)) < 900):
        val = cached.get("version")
        return str(val) if val else None

    headers = {
        "User-Agent": "HomeAssistant-GoogleHome-Addon",
        "Accept": "application/vnd.github.v3+json",
    }
    gh_token = os.getenv("GITHUB_TOKEN") or get_addon_options().get("github_token")
    if gh_token:
        headers["Authorization"] = f"Bearer {gh_token}"

    url = f"https://api.github.com/repos/{repo}/releases/latest"
    try:
        async with (
            aiohttp.ClientSession() as session,
            session.get(url, headers=headers, timeout=aiohttp.ClientTimeout(total=4)) as resp,
        ):
            if resp.status == 200:
                data = await resp.json()
                tag = data.get("tag_name") or data.get("name")
                if tag:
                    tag_clean = str(tag).strip().lstrip("v")
                    _GITHUB_CACHE[repo] = {"version": tag_clean, "timestamp": now}
                    return tag_clean
            elif resp.status == 404:
                tags_url = f"https://api.github.com/repos/{repo}/tags"
                async with session.get(tags_url, headers=headers, timeout=aiohttp.ClientTimeout(total=4)) as tag_resp:
                    if tag_resp.status == 200:
                        tags_data = await tag_resp.json()
                        if tags_data and isinstance(tags_data, list):
                            tag_clean = str(tags_data[0].get("name", "")).strip().lstrip("v")
                            if tag_clean:
                                _GITHUB_CACHE[repo] = {"version": tag_clean, "timestamp": now}
                                return tag_clean
    except Exception as err:
        _LOGGER.debug("GitHub release check for %s failed: %s", repo, err)

    return str(cached.get("version")) if cached and cached.get("version") else None


def compare_is_update_available(installed_ver: str | None, latest_ver: str | None) -> bool:
    """Compare semver strings to determine if an update is available."""
    if not installed_ver or not latest_ver:
        return False
    try:
        inst_parts = [int(p) for p in installed_ver.lstrip("v").split("-")[0].split(".") if p.isdigit()]
        lat_parts = [int(p) for p in latest_ver.lstrip("v").split("-")[0].split(".") if p.isdigit()]
        return lat_parts > inst_parts
    except Exception as err:
        _LOGGER.debug("Semver compare fallback (%s vs %s): %s", installed_ver, latest_ver, err)
        return installed_ver.lstrip("v") != latest_ver.lstrip("v")


async def install_integration_archive(slug: str) -> dict[str, Any]:
    """Download and install/update an integration into /config/custom_components/."""
    spec = INTEGRATION_SPECS[slug]
    ha_cfg = os.getenv("HA_CONFIG_ROOT", "/config")
    target_dir = os.path.join(ha_cfg, "custom_components", spec["folder"])
    repo = spec["repo"]

    latest_ver = await fetch_latest_github_release(repo)
    candidates = []
    if latest_ver:
        candidates.append(f"https://github.com/{repo}/archive/refs/tags/v{latest_ver}.zip")
    candidates.extend(
        [
            f"https://github.com/{repo}/archive/refs/heads/main.zip",
            f"https://github.com/{repo}/archive/refs/heads/master.zip",
        ]
    )

    headers = {"User-Agent": "HomeAssistant-GoogleHome-Addon", "Accept": "*/*"}
    gh_token = os.getenv("GITHUB_TOKEN") or get_addon_options().get("github_token")
    if gh_token:
        headers["Authorization"] = f"Bearer {gh_token}"

    zip_bytes: bytes | None = None
    async with aiohttp.ClientSession() as session:
        for candidate_url in candidates:
            try:
                async with session.get(candidate_url, headers=headers, timeout=aiohttp.ClientTimeout(total=20)) as resp:
                    if resp.status == 200:
                        zip_bytes = await resp.read()
                        break
            except Exception as dl_err:
                _LOGGER.debug("Download retry from %s: %s", candidate_url, dl_err)

    if not zip_bytes:
        raise RuntimeError(f"Failed to download repository archive for {spec['name']}.")

    zf = zipfile.ZipFile(io.BytesIO(zip_bytes))
    manifest_member = next(
        (m for m in zf.namelist() if m.endswith(f"{spec['folder']}/manifest.json") or m.endswith("/manifest.json")),
        None,
    )
    if not manifest_member:
        raise RuntimeError("Could not find manifest.json inside archive.")

    component_base_prefix = os.path.dirname(manifest_member)
    os.makedirs(target_dir, exist_ok=True)
    for member in zf.namelist():
        if member.startswith(component_base_prefix + "/") and not member.endswith("/"):
            rel_path = member[len(component_base_prefix) + 1 :]
            dest_path = os.path.join(target_dir, rel_path)
            os.makedirs(os.path.dirname(dest_path), exist_ok=True)
            with open(dest_path, "wb") as f_out:
                f_out.write(zf.read(member))

    set_pending_restart_state(slug)
    _GITHUB_CACHE.pop(repo, None)
    _LOGGER.info("Successfully installed %s into %s", spec["name"], target_dir)

    return {
        "success": True,
        "integration": slug,
        "name": spec["name"],
        "installed_path": target_dir,
        "restart_required": True,
        "message": f"Successfully installed {spec['name']}. Home Assistant restart required!",
    }
