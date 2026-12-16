"""Tests for synchronous QuickJS/JS extension sandbox, permissions, transforms, and UI-LOOKS."""

from __future__ import annotations

import sys
from pathlib import Path

from Crypto.Cipher import Blowfish

REPO_ROOT = Path(__file__).resolve().parent.parent
sys.path = [x for x in sys.path if "googlehome" not in x]
for _mod in [k for k in sys.modules if k == "app" or k.startswith("app.")]:
    sys.modules.pop(_mod, None)
for p in (str(REPO_ROOT / ".shared"), str(REPO_ROOT / "media-hub")):
    if p in sys.path:
        sys.path.remove(p)
    sys.path.insert(0, p)

from app.extensions import (  # noqa: E402
    ExtensionHostContext,
    ExtensionRuntime,
    compose_active_looks,
    decrypt_bytes,
    detect_permission_escalation,
    parse_manifest,
    parse_transform,
    parse_ui_look,
)


def _make_runtime(tmp_path: Path, manifest_raw: dict, code: str, **host_kwargs) -> ExtensionRuntime:
    manifest = parse_manifest(manifest_raw)
    ext_dir = tmp_path / manifest.id
    ext_dir.mkdir(parents=True, exist_ok=True)
    script = ext_dir / manifest.main
    script.write_text(code, encoding="utf-8")
    host = ExtensionHostContext(
        manifest,
        storage_path=tmp_path / f"{manifest.id}_storage.json",
        **host_kwargs,
    )
    return ExtensionRuntime(manifest, script, host)


def test_sync_hooks_storage_crypto_and_eval_blocked(tmp_path: Path) -> None:
    manifest = {
        "id": "org.test.sync.ext",
        "name": "Sync Test",
        "version": "1.0.0",
        "versionCode": 1,
        "author": "QA",
        "actions": [
            {"name": "lyrics.provide", "why": "Provides lyrics"},
            {"name": "storage", "why": "Caches lyrics"},
        ],
    }
    code = """
    myspoti.provide('lyrics', function(track) {
      myspoti.storage.set('last', track.title);
      var h = myspoti.util.sha256(track.title);
      var evalBlocked = false;
      try { eval('1+1'); } catch (e) { evalBlocked = String(e).indexOf('not allowed') >= 0; }
      return {
        plain: myspoti.storage.get('last'),
        hash: h,
        evalBlocked: evalBlocked,
        aliasOk: orpheon.apiVersion === 1
      };
    });
    """
    rt = _make_runtime(tmp_path, manifest, code)
    try:
        res = rt.call_hook("lyrics", {"title": "Bohemian Rhapsody"})
        assert res["outcome"] == "found"
        out = res["result"]
        assert out["plain"] == "Bohemian Rhapsody"
        assert len(out["hash"]) == 64
        assert out["evalBlocked"] is True
        assert out["aliasOk"] is True
    finally:
        rt.close()


def test_http_ssrf_and_permission_gate(tmp_path: Path) -> None:
    manifest = {
        "id": "org.test.net.gate",
        "name": "Net Gate",
        "version": "1.0.0",
        "versionCode": 1,
        "author": "QA",
        "actions": [
            {"name": "audio.source", "why": "Resolves audio"},
            {"name": "network", "hosts": ["api.example.com"], "why": "Queries API"},
        ],
    }
    code = """
    myspoti.provide('audio-source', function(t) {
      try {
        myspoti.http.get('http://127.0.0.1:8098/health');
        return { url: 'should-not-succeed' };
      } catch (e) {
        return { outcome: 'error', detail: String(e) };
      }
    });
    """
    rt = _make_runtime(tmp_path, manifest, code)
    try:
        res = rt.call_hook("audio-source", {"id": "1"})
        assert res["outcome"] == "error"
        assert "refused" in res["result"]["detail"].lower()
    finally:
        rt.close()


def test_cli_bridge_strictly_gated(tmp_path: Path) -> None:
    manifest = {
        "id": "org.test.cli.bridge",
        "name": "CLI Bridge",
        "version": "1.0.0",
        "versionCode": 1,
        "author": "QA",
        "actions": [
            {"name": "audio.source", "why": "Resolves audio via CLI"},
            {"name": "cli.bridge", "why": "Runs whitelisted CLI"},
        ],
    }
    code = """
    myspoti.provide('audio-source', function(t) {
      return myspoti.cliBridge.exec('youtube-music-cli', ['--version']);
    });
    """
    rt_disabled = _make_runtime(tmp_path, manifest, code, local_cli_bridge_enabled=False)
    try:
        res = rt_disabled.call_hook("audio-source", {})
        assert res["outcome"] == "bug"
        assert "disabled" in res["error"].lower()
    finally:
        rt_disabled.close()


def test_blowfish_cbc_pattern_decrypt() -> None:
    key = bytes.fromhex("000102030405060708090a0b0c0d0e0f")
    iv = bytes.fromhex("0001020304050607")
    t = parse_transform(
        {
            "algorithm": "blowfish-cbc-pattern",
            "keyHex": key.hex(),
            "ivHex": iv.hex(),
            "segmentBytes": 16,
            "every": 2,
            "offset": 0,
        }
    )
    assert t is not None
    seg0_plain = b"0123456789abcdef"
    seg1_plain = b"fedcba9876543210"
    seg0_enc = Blowfish.new(key, Blowfish.MODE_CBC, iv=iv).encrypt(seg0_plain)
    decrypted = decrypt_bytes(seg0_enc + seg1_plain + b"tail", t)
    assert decrypted == seg0_plain + seg1_plain + b"tail"


def test_ui_looks_luminance_and_escalation_diff() -> None:
    look = parse_ui_look(
        {
            "colors": {"accent": "#ff9e3d", "background": "#ffffff", "surface": "#121212"},
            "order": {"nav": ["library", "home", "search"]},
            "styles": {"text": {"scale": 1.1}},
        }
    )
    # White background (#ffffff) must be rejected for white-text readability
    assert "background" not in look["colors"]
    assert look["colors"]["accent"] == "#FF9E3D"
    assert look["colors"]["surface"] == "#121212"

    composed = compose_active_looks([look])
    assert composed["order"]["nav"] == ["library", "home", "search"]

    old_m = parse_manifest(
        {
            "id": "org.test.up",
            "name": "Up",
            "version": "1.0.0",
            "versionCode": 1,
            "author": "A",
            "actions": [{"name": "lyrics.provide", "why": "Lyrics"}],
        }
    )
    new_m = parse_manifest(
        {
            "id": "org.test.up",
            "name": "Up",
            "version": "1.1.0",
            "versionCode": 2,
            "author": "A",
            "actions": [
                {"name": "lyrics.provide", "why": "Lyrics"},
                {"name": "network", "hosts": ["*"], "why": "Any host"},
            ],
        }
    )
    reasons = detect_permission_escalation(old_m.to_snapshot(), new_m)
    assert any("network" in r for r in reasons)
