"""Global runtime settings routes (instance-wide, persisted to disk overriding config.yaml)."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, Request

from .auth import AuthPrincipal, require_principal

_LOGGER = logging.getLogger("media_hub.routes_settings")

ALLOWED_RUNTIME_KEYS = {
    # Appearance & UX
    "amoled_mode",
    "accent_color",
    "glass_blur",
    "mesh_backdrop",
    "density",
    "animation_intensity",
    "default_tab",
    "language",
    # Playback & Audio
    "audio_format",
    "audio_bitrate",
    "crossfade_s",
    "dj_mix_enabled",
    "normalize_volume",
    "gapless_preload",
    "builtin_fallback",
    # Extensions & Cache
    "auto_update_plugins",
    "cache_max_mb",
    "cache_ttl_days",
    # Access & System
    "allow_guest_mode",
    "novnc_enabled",
    "default_deduplication_enabled",
    "allowed_spotify_accounts",
    "allowed_youtube_accounts",
    "local_cli_bridge_enabled",
    "allowed_cli_commands",
    # AI Music (non-secret settings only; API key lives in ProviderVault)
    "omniroute_url",
    "omniroute_model",
}


def load_runtime_settings(data_dir: Path, options: dict[str, Any]) -> dict[str, Any]:
    """Load global runtime settings merged on top of config.yaml defaults."""
    defaults: dict[str, Any] = {
        "amoled_mode": False,
        "accent_color": "#1ed760",
        "glass_blur": 28,
        "mesh_backdrop": True,
        "density": "comfortable",
        "default_tab": "home",
        "language": "en",
        "audio_format": str(options.get("audio_format") or "flac"),
        "audio_bitrate": str(options.get("audio_bitrate") or "320k"),
        "crossfade_s": 4,
        "dj_mix_enabled": False,
        "normalize_volume": True,
        "gapless_preload": True,
        "builtin_fallback": True,
        "auto_update_plugins": bool(options.get("auto_update_plugins", False)),
        "cache_max_mb": int(options.get("cache_max_mb") or 512),
        "cache_ttl_days": int(options.get("cache_ttl_days") or 30),
        "allow_guest_mode": bool(options.get("allow_guest_mode", False)),
        "novnc_enabled": bool(options.get("novnc_enabled", True)),
        "default_deduplication_enabled": bool(options.get("default_deduplication_enabled", True)),
        "allowed_spotify_accounts": list(options.get("allowed_spotify_accounts") or []),
        "allowed_youtube_accounts": list(options.get("allowed_youtube_accounts") or []),
        "local_cli_bridge_enabled": bool(options.get("local_cli_bridge_enabled", False)),
        "allowed_cli_commands": list(options.get("allowed_cli_commands") or []),
        "omniroute_url": str(options.get("omniroute_url") or "").strip().rstrip("/"),
        "omniroute_model": str(options.get("omniroute_model") or "auto/fast").strip() or "auto/fast",
    }
    for fname in ("runtime_settings.json", "ui_settings.json"):
        path = data_dir / fname
        if path.is_file():
            try:
                saved = json.loads(path.read_text(encoding="utf-8"))
                if isinstance(saved, dict):
                    for k, v in saved.items():
                        if k in ALLOWED_RUNTIME_KEYS:
                            defaults[k] = v
                break
            except (OSError, ValueError) as exc:
                _LOGGER.warning("Could not read %s: %s", path.name, exc)
    return defaults


def apply_runtime_settings(state: Any, updates: dict[str, Any], data_dir: Path) -> dict[str, Any]:
    """Apply and persist global runtime settings live on the running state."""
    for k, v in updates.items():
        if k in ALLOWED_RUNTIME_KEYS:
            state.ui_prefs[k] = v
    if "audio_format" in updates and hasattr(state, "audio"):
        state.audio.default_format = str(state.ui_prefs["audio_format"])
    if "audio_bitrate" in updates and hasattr(state, "audio"):
        state.audio.default_bitrate = str(state.ui_prefs["audio_bitrate"])
    if "cache_max_mb" in updates and hasattr(state, "cache"):
        state.cache.max_mb = max(64, int(state.ui_prefs["cache_max_mb"]))
    if "cache_ttl_days" in updates and hasattr(state, "cache"):
        state.cache.ttl_days = max(1, int(state.ui_prefs["cache_ttl_days"]))
    if "allow_guest_mode" in updates:
        state.allow_guest_mode = bool(state.ui_prefs["allow_guest_mode"])
    if "novnc_enabled" in updates:
        state.novnc_enabled = bool(state.ui_prefs["novnc_enabled"])
    if "allowed_spotify_accounts" in updates:
        state.allowed_spotify_accounts = list(state.ui_prefs["allowed_spotify_accounts"] or [])
    if "allowed_youtube_accounts" in updates:
        state.allowed_youtube_accounts = list(state.ui_prefs["allowed_youtube_accounts"] or [])
    if "default_deduplication_enabled" in updates and hasattr(state, "group_sessions"):
        state.group_sessions.default_dedup = bool(state.ui_prefs["default_deduplication_enabled"])
    if "auto_update_plugins" in updates:
        state.options["auto_update_plugins"] = bool(state.ui_prefs["auto_update_plugins"])
    if "local_cli_bridge_enabled" in updates and hasattr(state, "extensions"):
        state.extensions.local_cli_bridge_enabled = bool(state.ui_prefs["local_cli_bridge_enabled"])
    if "allowed_cli_commands" in updates and hasattr(state, "extensions"):
        state.extensions.allowed_cli_commands = list(state.ui_prefs["allowed_cli_commands"] or [])

    target = data_dir / "runtime_settings.json"
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(json.dumps(state.ui_prefs, indent=2), encoding="utf-8")
    except OSError as exc:
        _LOGGER.warning("Could not persist runtime_settings.json: %s", exc)
    return dict(state.ui_prefs)


def build_settings_router(state: Any, get_user: Any, get_admin: Any) -> APIRouter:
    router = APIRouter()
    user_auth = [Depends(get_user)]
    admin_auth = [Depends(get_admin)]

    def _payload() -> dict[str, Any]:
        return {
            "prefs": dict(state.ui_prefs),
            "allow_guest_mode": state.allow_guest_mode,
            "novnc_enabled": state.novnc_enabled,
            "public_url": state.public_url,
            "db_backend": state.db.backend,
            "cache_max_mb": state.cache.max_mb,
            "cache_ttl_days": state.cache.ttl_days,
            "allowed_spotify_accounts": list(state.allowed_spotify_accounts),
            "allowed_youtube_accounts": list(state.allowed_youtube_accounts),
        }

    @router.get("/api/v1/settings", dependencies=user_auth)
    async def get_settings() -> dict[str, Any]:
        return _payload()

    @router.post("/api/v1/settings", dependencies=admin_auth)
    @router.put("/api/v1/settings", dependencies=admin_auth)
    async def update_settings(
        payload: dict[str, Any], _req: Request, _p: AuthPrincipal = Depends(get_admin)
    ) -> dict[str, Any]:
        updated = state.save_ui_prefs(payload)
        return {"ok": True, "prefs": updated, **_payload()}

    return router


__all__ = [
    "ALLOWED_RUNTIME_KEYS",
    "apply_runtime_settings",
    "build_settings_router",
    "load_runtime_settings",
    "require_principal",
]
