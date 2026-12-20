"""API tests for modular routers: settings persistence, search filters, SSRF stream proxy, extensions."""

from __future__ import annotations

import sys
from pathlib import Path

from app.routes_playback import _is_safe_public_url
from app.routes_settings import apply_runtime_settings, load_runtime_settings

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


class _DummyObj:
    def __init__(self, **kwargs: object) -> None:
        self.__dict__.update(kwargs)


def test_global_runtime_settings_override_and_persist(tmp_path: Path) -> None:
    defaults = load_runtime_settings(tmp_path, {"audio_format": "flac", "cache_max_mb": 256, "novnc_enabled": True})
    assert defaults["audio_format"] == "flac"
    assert defaults["cache_max_mb"] == 256
    assert defaults["amoled_mode"] is False

    state = _DummyObj(
        ui_prefs=dict(defaults),
        options={"auto_update_plugins": False},
        audio=_DummyObj(default_format="flac", default_bitrate="320k"),
        cache=_DummyObj(max_mb=256, ttl_days=30),
        public_guest_mode_enabled=False,
        novnc_enabled=True,
        allowed_spotify_accounts=[],
        allowed_youtube_accounts=[],
        group_sessions=_DummyObj(default_dedup=True),
        extensions=_DummyObj(local_cli_bridge_enabled=False, allowed_cli_commands=[]),
    )

    updated = apply_runtime_settings(
        state,
        {
            "audio_format": "mp3",
            "audio_bitrate": "256k",
            "amoled_mode": True,
            "glass_blur": 16,
            "density": "compact",
            "cache_max_mb": 1024,
            "public_guest_mode_enabled": True,
            "auto_update_plugins": True,
            "ignored_unknown_key": "should_not_persist",
        },
        tmp_path,
    )
    assert updated["audio_format"] == "mp3"
    assert updated["amoled_mode"] is True
    assert updated["glass_blur"] == 16
    assert updated["density"] == "compact"
    assert "ignored_unknown_key" not in updated
    assert state.audio.default_format == "mp3"
    assert state.cache.max_mb == 1024
    assert state.public_guest_mode_enabled is True
    assert state.options["auto_update_plugins"] is True

    reloaded = load_runtime_settings(tmp_path, {"audio_format": "flac", "cache_max_mb": 256})
    assert reloaded["audio_format"] == "mp3"
    assert reloaded["amoled_mode"] is True
    assert reloaded["cache_max_mb"] == 1024


def test_stream_proxy_ssrf_guard() -> None:
    assert _is_safe_public_url("https://cdn.example.com/audio.flac") is True
    assert _is_safe_public_url("http://127.0.0.1:8198/health") is False
    assert _is_safe_public_url("http://localhost/secret") is False
    assert _is_safe_public_url("http://169.254.169.254/latest/meta-data/") is False
    assert _is_safe_public_url("http://192.168.1.1/admin") is False
    assert _is_safe_public_url("http://10.0.0.5/internal") is False
    assert _is_safe_public_url("file:///etc/passwd") is False
    assert _is_safe_public_url("http://ha.local:8123/api") is False
