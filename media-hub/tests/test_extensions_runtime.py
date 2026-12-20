"""Runtime tests for extension store lifecycle, uninstall, host_bindings SSRF, and 6 README plugins."""

from __future__ import annotations

import io
import json
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.extensions.host_bindings import SUPPORTED_FEATURES, _host_allowed, _is_private_ip_or_local_host  # noqa: E402
from app.store import ExtensionManager  # noqa: E402


def test_supported_features_enable_freshhome_shelves() -> None:
    """orpheon-fresh-home returns [] if raw.base64/artwork/download.transform is advertised."""
    for blocker in ("raw.base64", "artwork", "download.transform"):
        assert blocker not in SUPPORTED_FEATURES


def _make_zip(manifest: dict, js_code: str) -> bytes:
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w") as zf:
        zf.writestr("manifest.json", json.dumps(manifest))
        zf.writestr(manifest.get("main", "main.js"), js_code)
    return buf.getvalue()


def test_host_bindings_ssrf_and_allowlist() -> None:
    assert _is_private_ip_or_local_host("127.0.0.1") is True
    assert _is_private_ip_or_local_host("192.168.0.10") is True
    assert _is_private_ip_or_local_host("10.0.0.1") is True
    assert _is_private_ip_or_local_host("localhost") is True
    assert _is_private_ip_or_local_host("supervisor.local") is True
    assert _is_private_ip_or_local_host("api.soundcloud.com") is False

    assert _host_allowed("api.soundcloud.com", "https", ["*.soundcloud.com"]) is True
    assert _host_allowed("api.soundcloud.com", "http", ["*.soundcloud.com"]) is False
    assert _host_allowed("evil.com", "https", ["*.soundcloud.com"]) is False
    assert _host_allowed("127.0.0.1", "https", ["*"]) is False
    assert _host_allowed("api.example.com", "https", ["*"]) is True


def test_extension_install_priority_settings_and_uninstall(tmp_path: Path) -> None:
    mgr = ExtensionManager(tmp_path)
    zbytes = _make_zip(
        {
            "id": "io.test.player",
            "name": "Test Player",
            "version": "1.0.0",
            "versionCode": 1,
            "apiVersion": 1,
            "author": "Tester",
            "main": "main.js",
            "actions": [{"name": "audio.source", "why": "Resolve audio"}, {"name": "storage", "why": "Cache"}],
        },
        "myspoti.provide('audio-source', function(t){ return { url: 'https://cdn.example.com/a.mp3' }; });",
    )
    installed = mgr.install_zip_bytes(zbytes, approve_escalations=True)
    assert installed.manifest.id == "io.test.player"
    assert "io.test.player" in mgr.extensions

    mgr.update_settings("io.test.player", {"quality": "flac"})
    assert mgr.extensions["io.test.player"].settings["quality"] == "flac"

    ordered = mgr.set_area_priority("audio", ["io.test.player"])
    assert ordered[0] == "io.test.player"

    assert mgr.uninstall_extension("io.test.player") is True
    assert "io.test.player" not in mgr.extensions
    assert mgr.uninstall_extension("io.test.player") is False
