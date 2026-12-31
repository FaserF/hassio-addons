"""Targeted regression tests for CodeQL path, logging, storage, and error-exposure fixes."""

from __future__ import annotations

import json
import os
import stat
import sys
from pathlib import Path
from unittest.mock import patch

import pytest

ROOT = Path(__file__).resolve().parents[2]
API_DIR = ROOT / "antigravity-headless" / "rootfs" / "opt" / "antigravity-api"
MOBILE_DIR = ROOT / "antigravity-headless" / "rootfs" / "opt" / "antigravity-mobile"
for _p in (str(API_DIR), str(MOBILE_DIR)):
    if _p not in sys.path:
        sys.path.insert(0, _p)

import agy_auth_key_backup  # noqa: E402
import artifacts  # noqa: E402
import fleet_github_sync  # noqa: E402
import quota_cli_probe  # noqa: E402
from routers.runtime_paths import resolve_brain_artifact_path, safe_workspace_cwd  # noqa: E402
from token_inspector import mask_email  # noqa: E402


def test_safe_workspace_cwd_rejects_traversal_and_null(tmp_path: Path) -> None:
    ws = tmp_path / "ws"
    ws.mkdir()
    assert safe_workspace_cwd(str(ws), str(ws)) == ws.resolve()
    with pytest.raises(ValueError):
        safe_workspace_cwd(f"{ws}\x00bad", str(ws))
    with pytest.raises(ValueError):
        safe_workspace_cwd("/etc/passwd", str(ws))


def test_resolve_brain_artifact_path_blocks_escape_and_symlink(tmp_path: Path) -> None:
    brain = tmp_path / "brain"
    sess = brain / "sess1"
    sess.mkdir(parents=True)
    ok_file = sess / "note.md"
    ok_file.write_text("hi", encoding="utf-8")
    outside = tmp_path / "secret.txt"
    outside.write_text("nope", encoding="utf-8")
    sym = sess / "link.md"
    sym.symlink_to(outside)

    resolved, code, _ = resolve_brain_artifact_path(str(ok_file), brain_root=brain)
    assert code == 200 and resolved == ok_file.resolve()

    for bad, expected in (
        ("../secret.txt", 403),
        (str(outside), 403),
        (str(sym), 403),
        (f"{ok_file}\x00x", 404),
    ):
        res, st_code, _ = resolve_brain_artifact_path(bad, brain_root=brain)
        assert res is None and st_code == expected


def test_artifacts_rejects_trailing_newline_and_null(tmp_path: Path) -> None:
    env = {"HOME": str(tmp_path)}
    with pytest.raises(ValueError):
        artifacts.brain_dir_for_session("valid_id\n", env=env)
    with pytest.raises(ValueError):
        artifacts.brain_dir_for_session("valid_id\x00x", env=env)
    with pytest.raises(ValueError):
        artifacts.safe_artifact_path("valid_id", "plan.md\n", env=env)


def test_mask_email_and_infisical_log_redaction(caplog: pytest.LogCaptureFixture) -> None:
    assert mask_email("alice@example.com") == "a***@example.com"
    assert mask_email("bob") == "***"
    assert mask_email("") == "<empty>"

    with (
        caplog.at_level("DEBUG", logger="antigravity.agy_auth_key_backup"),
        patch.object(agy_auth_key_backup.urllib.request, "urlopen", side_effect=OSError("secret-leak-token")),
    ):
        code, data = agy_auth_key_backup._infisical_request(
            "GET",
            "https://vault.example.test/api/v3/secrets/raw/MY_KEY?workspaceId=secret-ws",
            "super-secret-bearer",
        )
    assert code == 0 and data is None
    assert "secret-ws" not in caplog.text
    assert "secret-leak-token" not in caplog.text
    assert "super-secret-bearer" not in caplog.text


def test_private_file_writes_use_0600(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    oauth_path = tmp_path / "oauth.json"
    quota_cli_probe._write_private_json(oauth_path, {"token": {"access_token": "abc"}})
    if os.name != "nt":
        assert stat.S_IMODE(oauth_path.stat().st_mode) == 0o600
    assert json.loads(oauth_path.read_text(encoding="utf-8"))["token"]["access_token"] == "abc"

    state_file = tmp_path / "sync-state.json"
    monkeypatch.setattr(fleet_github_sync, "STATE_FILE", state_file)
    fleet_github_sync._save_state({"ok": True, "secret_keys_loaded": 2})
    if os.name != "nt":
        assert stat.S_IMODE(state_file.stat().st_mode) == 0o600


def test_mission_control_resolve_cwd_blocks_outside_root(monkeypatch: pytest.MonkeyPatch, tmp_path: Path) -> None:
    from routers import mission_control, runtime_paths

    ws = tmp_path / "ws"
    ws.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    escape_link = ws / "escape"
    escape_link.symlink_to(outside)
    monkeypatch.setenv("AGY_WORK_DIR", str(ws))
    monkeypatch.setattr(runtime_paths, "_allowed_workspace_roots", lambda _default: [ws.resolve()])
    assert runtime_paths.safe_workspace_dir(str(ws), str(ws)) == str(ws.resolve())
    assert runtime_paths.safe_workspace_dir("../../etc", str(ws)) is None
    assert runtime_paths.safe_workspace_dir(str(escape_link), str(ws)) is None
    assert mission_control._resolve_cwd(str(ws)) == str(ws.resolve())
    assert mission_control._resolve_cwd("/etc") == os.getcwd()
    assert mission_control._resolve_cwd(f"{ws}\x00bad") == os.getcwd()


def test_github_api_url_host_validation() -> None:
    scripts_dir = str(ROOT / ".scripts")
    if scripts_dir not in sys.path:
        sys.path.insert(0, scripts_dir)
    import check_compliance
    import fix_configs

    for mod in (check_compliance, fix_configs):
        assert mod._uses_github_api_url('curl "https://api.github.com/repos/a/b"') is True
        assert mod._uses_github_api_url('curl "https://evil.example/?next=api.github.com"') is False
        assert mod._uses_github_api_url('curl "https://api.github.com.evil.example/repos"') is False
        assert mod._uses_github_api_url('echo "api.github.com"') is False


def test_stream_transcoder_sanitize_and_shell_false() -> None:
    transcoder_dir = str(ROOT / "nginx" / "rootfs" / "usr" / "local" / "bin")
    if transcoder_dir not in sys.path:
        sys.path.insert(0, transcoder_dir)
    import stream_transcoder

    assert stream_transcoder.sanitize_rel_path("movies/test.mkv") == "movies/test.mkv"
    for bad in (
        "../etc/passwd",
        "movies/../../etc/passwd",
        "-vf",
        "movies/a\nb.mkv",
        "movies/a\\b.mkv",
        "movies/a\x00.mkv",
        "other/file.mkv",
    ):
        assert stream_transcoder.sanitize_rel_path(bad) is None
    assert "shell=False" in Path(stream_transcoder.__file__).read_text(encoding="utf-8")


def test_ha_dev_safe_paths_reject_traversal_newline_and_symlink(tmp_path: Path) -> None:
    ha_dev_dir = str(ROOT / "homeassistant-test-instance" / "rootfs" / "usr" / "local" / "lib" / "ha-dev")
    if ha_dev_dir not in sys.path:
        sys.path.insert(0, ha_dev_dir)
    import dev_verify

    cfg = tmp_path / "config"
    cc = cfg / "custom_components"
    cc.mkdir(parents=True)
    outside = tmp_path / "outside"
    outside.mkdir()
    (cc / "bad_sym").symlink_to(outside)

    assert dev_verify._safe_component_dir(cfg, "my_comp") == (cc / "my_comp").resolve()
    for bad in ("../outside", "my_comp\n", "my_comp\x00", "bad_sym", "MyComp"):
        with pytest.raises(ValueError):
            dev_verify._safe_component_dir(cfg, bad)
    backup_root = tmp_path / "backups"
    backup_root.mkdir()
    (backup_root / "sym_b").symlink_to(outside)
    assert dev_verify._safe_backup_dir(backup_root, "my_comp") == (backup_root / "my_comp").resolve()
    for bad in ("../outside", "my_comp\n", "sym_b"):
        with pytest.raises(ValueError):
            dev_verify._safe_backup_dir(backup_root, bad)
