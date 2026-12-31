"""Regression tests for HeartbeatMutex context manager and Android release bundle."""

from __future__ import annotations

import base64
import hashlib
import importlib.util
import io
import sys
import tarfile
from pathlib import Path

ADDON_DIR = Path(__file__).resolve().parents[1]


def _extract_bundle_members(bundle_path: Path) -> set[str]:
    text = bundle_path.read_text(encoding="utf-8")
    marker = "# __AGY_PAYLOAD_BELOW__\n"
    idx = text.find(marker)
    assert idx != -1, "Missing payload marker"
    b64 = "".join(
        line.removeprefix("# ").strip()
        for line in text[idx + len(marker) :].splitlines()
        if line.startswith("# ")
    )
    raw = base64.b64decode(b64)
    with tarfile.open(fileobj=io.BytesIO(raw), mode="r:gz") as tf:
        return set(tf.getnames())


def test_heartbeat_mutex_context_manager(tmp_path: Path) -> None:
    for mod_path in (
        ADDON_DIR / "ha_addon_base" / "heartbeat_mutex.py",
        ADDON_DIR.parent / ".shared" / "ha_addon_base" / "heartbeat_mutex.py",
    ):
        spec = importlib.util.spec_from_file_location("hb_mod", mod_path)
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        sys.modules["hb_mod"] = mod
        spec.loader.exec_module(mod)
        lock_file = tmp_path / "test.lock"
        with mod.HeartbeatMutex(lock_file, owner="test", stale_seconds=60) as mtx:
            assert mtx is not None
            assert lock_file.exists()
        assert not lock_file.exists()


def test_android_bundle_sha256_and_transitive_modules() -> None:
    bundle = ADDON_DIR / "dist" / "agy-headless-android.sh"
    sha_file = ADDON_DIR / "dist" / "agy-headless-android.sh.sha256"
    expected_sha = sha_file.read_text(encoding="utf-8").split()[0]
    actual_sha = hashlib.sha256(bundle.read_bytes()).hexdigest()
    assert actual_sha == expected_sha

    members = _extract_bundle_members(bundle)
    required = {
        "ha_addon_base/node_naming.py",
        "bin/_agy_quota_probe/cloudcode.py",
        "bin/cluster_accounts_sync.py",
        "bin/cluster_claims.py",
        "bin/cluster_policy.py",
        "bin/cluster_sync_daemon.py",
        "bin/faserf_update/__init__.py",
    }
    missing = required - members
    assert not missing, f"Missing transitive modules in Android bundle: {sorted(missing)}"


def test_android_api_has_404_json_and_auth_check() -> None:
    src = (ADDON_DIR / "android" / "bin" / "agy_android_api.py").read_text(encoding="utf-8")
    assert 'path.startswith("/api/")' in src
    assert 'hmac.compare_digest' in src
    assert '{"ok": False, "error": "unauthorized"}, 401' in src
