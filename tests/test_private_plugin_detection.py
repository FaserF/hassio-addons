"""Tests for clean boot without private_plugins/, unavailable capability reporting, and AI guide."""

from __future__ import annotations

import json
import os
import sys
import tempfile
from pathlib import Path

os.environ.setdefault("DATA_DIR", str(Path(tempfile.gettempdir()) / "revera_test_data"))

from fastapi.testclient import TestClient

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path = [x for x in sys.path if "googlehome" not in x]
for _mod in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
    sys.modules.pop(_mod, None)
for p in (str(REPO_ROOT / ".shared"), str(REPO_ROOT / "media-hub")):
    if p in sys.path:
        sys.path.remove(p)
    sys.path.insert(0, p)

from app.main import MediaHubState  # noqa: E402
from app.routes import build_router  # noqa: E402
from ha_addon_base import create_addon_app  # noqa: E402


def test_public_only_boot_marks_private_capabilities_unavailable(tmp_path: Path) -> None:
    empty_priv = tmp_path / "private_plugins"
    state = MediaHubState(
        options={
            "log_level": "info",
            "private_plugins_dir": str(empty_priv),
            "novnc_enabled": True,
        }
    )
    state.extensions.data_dir = tmp_path
    state.extensions.ext_root = tmp_path / "extensions"
    state.extensions.ext_root.mkdir(parents=True, exist_ok=True)
    state.extensions.private_dirs = [empty_priv]
    state.extensions.load_installed_and_private()

    app = create_addon_app(title="Test Media Hub", version="1.0.0", ws_bus=state.ws_bus)
    app.include_router(build_router(state))
    client = TestClient(app)

    status = client.get("/api/v1/status").json()
    assert status["capabilities"]["spotify_cdp"] == "unavailable"
    assert status["capabilities"]["ad_mute"] == "unavailable"
    assert status["capabilities"]["guide_available"] is True

    guide = client.get("/api/v1/guides/custom-extension").json()
    assert guide["status"] == "unavailable"
    assert "myspoti.provide" in guide["ai_prompt"]

    # Ingress X-Forwarded-Prefix routing works identically
    ingress_status = client.get(
        "/api/hassio_ingress/xyz/api/v1/status",
        headers={"X-Forwarded-Prefix": "/api/hassio_ingress/xyz"},
    )
    assert ingress_status.status_code == 200


def test_private_plugin_detected_marks_capabilities_available(tmp_path: Path) -> None:
    priv_dir = tmp_path / "private_plugins" / "spotify-cdp-bridge"
    priv_dir.mkdir(parents=True)
    (priv_dir / "manifest.json").write_text(
        json.dumps(
            {
                "id": "private.spotify.cdp",
                "name": "Spotify CDP Bridge",
                "version": "1.0.0",
                "versionCode": 1,
                "author": "Private",
                "actions": [
                    {"name": "spotify.cdp", "why": "Drives Spotify Web Player via CDP"},
                    {"name": "playback.control", "why": "Playback control"},
                ],
            }
        ),
        encoding="utf-8",
    )
    (priv_dir / "main.js").write_text(
        "myspoti.provide('playback-state', function(){ return { state: 'paused' }; });",
        encoding="utf-8",
    )

    state = MediaHubState(options={"private_plugins_dir": str(tmp_path / "private_plugins")})
    state.extensions.data_dir = tmp_path
    state.extensions.ext_root = tmp_path / "extensions"
    state.extensions.ext_root.mkdir(parents=True, exist_ok=True)
    state.extensions.private_dirs = [tmp_path / "private_plugins"]
    state.extensions.load_installed_and_private()

    caps = state.extensions.private_capabilities_status()
    assert caps["spotify_cdp"] == "available"
    assert caps["ad_mute"] == "available"
    assert "private.spotify.cdp" in caps["private_plugins_loaded"]
    for rt in state.extensions.extensions.values():
        if rt.runtime:
            rt.runtime.close()
