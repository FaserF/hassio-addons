"""Cached `agy` CLI capability discovery & HA environment detector (zero polling)."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import subprocess
import time
from pathlib import Path
from typing import Any

import aiohttp

logger = logging.getLogger("antigravity.capabilities")

CACHE_PATH = Path(os.environ.get("AGY_CAPABILITIES_CACHE", "/tmp/agy-capabilities.json"))
CHANGELOG_URL = "https://antigravity.google/docs/changelog/?tab=cli"

_EFFORT_RE = re.compile(r"--effort\s+[^\n]*\(([^)]+)\)")
_MODE_RE = re.compile(r"--mode\s+[^\n]*\(([^)]+)\)")
_FLAG_RE = re.compile(r"^\s{2}(--[a-zA-Z0-9_-]+)\s+(.*)$", re.MULTILINE)

_ADDON_CACHE: dict[str, Any] = {"ts": 0.0, "addons": {}}


def _parse_cli_help() -> dict[str, Any]:
    """Run `agy --version` and `agy --help` once and extract dynamic CLI capabilities."""
    version = ""
    try:
        v_res = subprocess.run(["agy", "--version"], capture_output=True, text=True, timeout=5, check=False)
        if v_res.returncode == 0:
            version = v_res.stdout.strip().splitlines()[0].strip()
    except (OSError, subprocess.SubprocessError):
        pass

    if CACHE_PATH.is_file():
        try:
            cached = json.loads(CACHE_PATH.read_text(encoding="utf-8"))
            if isinstance(cached, dict) and cached.get("version") == version and version:
                return cached
        except (OSError, json.JSONDecodeError):
            pass

    efforts = ["none", "low", "medium", "high", "xhigh", "max"]
    modes = ["accept-edits", "auto", "plan"]
    flags: list[dict[str, str]] = []
    subcommands: list[dict[str, str]] = []
    models: list[str] = []
    try:
        h_res = subprocess.run(["agy", "--help"], capture_output=True, text=True, timeout=8, check=False)
        help_txt = (h_res.stdout or "") + "\n" + (h_res.stderr or "")
        m_eff = _EFFORT_RE.search(help_txt)
        if m_eff:
            efforts = [x.strip() for x in m_eff.group(1).split("|") if x.strip()]
        m_mod = _MODE_RE.search(help_txt)
        if m_mod:
            modes = [x.strip() for x in re.split(r"[,|]", m_mod.group(1)) if x.strip()]
        for m_flag in _FLAG_RE.finditer(help_txt):
            flags.append({"flag": m_flag.group(1), "desc": m_flag.group(2).strip()})
        in_subs = False
        for line in help_txt.splitlines():
            if "Available subcommands:" in line:
                in_subs = True
                continue
            if in_subs:
                m_sub = re.match(r"^\s{2}([a-zA-Z0-9_-]+)\s{2,}(.+)$", line)
                if m_sub:
                    subcommands.append({"name": m_sub.group(1).strip(), "desc": m_sub.group(2).strip()})
                elif line.strip() and not line.startswith(" "):
                    in_subs = False
    except (OSError, subprocess.SubprocessError) as exc:
        logger.debug("agy --help probe failed: %s", exc)

    try:
        m_res = subprocess.run(["agy", "models"], capture_output=True, text=True, timeout=8, check=False)
        if m_res.returncode == 0 and m_res.stdout.strip():
            for ln in m_res.stdout.splitlines():
                tok = ln.strip().split()[0] if ln.strip() else ""
                if tok and not tok.startswith(("Available", "Model", "---")):
                    models.append(tok)
    except (OSError, subprocess.SubprocessError):
        pass

    manifest = {
        "version": version,
        "efforts": efforts,
        "modes": modes,
        "flags": flags,
        "subcommands": subcommands,
        "models": models,
        "changelog_url": CHANGELOG_URL,
        "cached_at": int(time.time()),
    }
    try:
        CACHE_PATH.write_text(json.dumps(manifest), encoding="utf-8")
    except OSError:
        pass
    return manifest


def invalidate_capabilities_cache() -> None:
    CACHE_PATH.unlink(missing_ok=True)
    _ADDON_CACHE["ts"] = 0.0


def detect_ha_access() -> dict[str, Any]:
    """Check whether Home Assistant API or any HA MCP server is configured and available."""
    sup_token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    gemini_dir = Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini"))
    mcp_cfg = gemini_dir / "config" / "mcp_config.json"
    ha_mcps: list[str] = []
    if mcp_cfg.is_file():
        try:
            data = json.loads(mcp_cfg.read_text(encoding="utf-8"))
            servers = data.get("mcpServers") if isinstance(data, dict) else {}
            if isinstance(servers, dict):
                for name, entry in servers.items():
                    if isinstance(entry, dict) and entry.get("disabled"):
                        continue
                    low = name.lower()
                    if any(tok in low for tok in ("home-assistant", "ha-mcp", "mcphub-ha", "hass")):
                        ha_mcps.append(name)
        except (OSError, json.JSONDecodeError):
            pass

    return {
        "ha_access": bool(sup_token or ha_mcps),
        "supervisor_available": bool(sup_token),
        "ha_mcp_servers": ha_mcps,
    }


async def detect_companion_addons(http_client: aiohttp.ClientSession | None = None) -> dict[str, Any]:
    """Auto-detect Studio Code Server (a0d7b954_vscode) and Paseo (605cee21_paseo) Ingress URLs."""
    sup_token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    if not sup_token:
        return {}
    now = time.time()
    if now - float(_ADDON_CACHE.get("ts") or 0.0) < 300.0 and isinstance(_ADDON_CACHE.get("addons"), dict):
        return _ADDON_CACHE["addons"]

    found: dict[str, Any] = {}
    own_session = http_client is None
    sess = http_client or aiohttp.ClientSession()
    try:
        for slug, key in (("a0d7b954_vscode", "vscode"), ("605cee21_paseo", "paseo")):
            try:
                async with sess.get(
                    f"http://supervisor/addons/{slug}/info",
                    headers={"Authorization": f"Bearer {sup_token}"},
                    timeout=aiohttp.ClientTimeout(total=4),
                ) as resp:
                    if resp.status != 200:
                        continue
                    payload = await resp.json()
                    info = payload.get("data") if isinstance(payload, dict) else {}
                    if isinstance(info, dict) and info.get("state") == "started":
                        found[key] = {
                            "slug": slug,
                            "name": info.get("name") or slug,
                            "ingress_url": info.get("ingress_url") or f"/hassio/ingress/{slug}",
                        }
            except Exception:
                continue
        _ADDON_CACHE["ts"] = now
        _ADDON_CACHE["addons"] = found
    finally:
        if own_session:
            await sess.close()
    return found


async def build_capabilities_snapshot(http_client: aiohttp.ClientSession | None = None) -> dict[str, Any]:
    """Combine cached CLI capabilities, HA access detection, and companion add-ons."""
    cli_caps = await asyncio.to_thread(_parse_cli_help)
    ha_info = detect_ha_access()
    companions = await detect_companion_addons(http_client=http_client)
    return {
        **cli_caps,
        **ha_info,
        "companions": companions,
    }
