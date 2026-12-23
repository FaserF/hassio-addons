"""Unit tests for centralized node_naming and Android updater/API helpers."""

from __future__ import annotations

import importlib.util
import sys
from pathlib import Path

ADDON_ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ADDON_ROOT / "android" / "bin"))

_spec = importlib.util.spec_from_file_location(
    "node_naming", ADDON_ROOT / "ha_addon_base" / "node_naming.py"
)
assert _spec and _spec.loader
_nn = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_nn)
persist_remote_name = _nn.persist_remote_name
resolve_remote_name = _nn.resolve_remote_name


def test_canonical_node_names() -> None:
    assert resolve_remote_name(node="dell", check_persisted=False) == "Dell Worker"
    assert resolve_remote_name(node="oracle", check_persisted=False) == "Oracle VM"
    assert resolve_remote_name(node="ha", check_persisted=False) == "Home Assistant"
    assert (
        resolve_remote_name(runtime_target="android17_debian", check_persisted=False)
        == "Pixel Android"
    )
    assert (
        resolve_remote_name(hostname="605cee21-antigravity-headless", check_persisted=False)
        == "Antigravity"
    )
    assert (
        resolve_remote_name(hostname="605cee21-dev-vm", check_persisted=False) == "Dev VM"
    )


def test_explicit_and_persisted_override(tmp_path: Path) -> None:
    target = tmp_path / "remote_name"
    persist_remote_name("  Fabian   Lab  ", target)
    assert target.read_text(encoding="utf-8").strip() == "Fabian Lab"
    assert (
        resolve_remote_name(remote_name="Custom Name", node="dell", check_persisted=False)
        == "Custom Name"
    )


def test_android_updater_dry_run(tmp_path: Path) -> None:
    from agy_android_updater import update_cli, update_headless

    r_cli = update_cli(dry_run=True)
    assert r_cli["ok"] is True and r_cli["dry_run"] is True
    r_ota = update_headless(tmp_path, dry_run=True)
    assert r_ota["ok"] is True and r_ota["dry_run"] is True
