"""Unit tests for agy-auth adapter, Infisical key backup, switcher, and login manager."""

from __future__ import annotations

import json
import subprocess
import sys
import threading
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import pytest

API_DIR = Path(__file__).resolve().parent
MOBILE_DIR = API_DIR.parent / "antigravity-mobile"
for _p in (str(API_DIR), str(MOBILE_DIR)):
    if _p not in sys.path:
        sys.path.insert(0, _p)

import account_switcher  # noqa: E402
import agy_auth_client  # noqa: E402
import agy_auth_key_backup  # noqa: E402
from login_manager import LoginManager  # noqa: E402


def _fake_proc(stdout: str = "", stderr: str = "", returncode: int = 0) -> subprocess.CompletedProcess[str]:
    return subprocess.CompletedProcess(args=["agy-auth"], returncode=returncode, stdout=stdout, stderr=stderr)


def test_agy_auth_client_switch_and_error(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("AGY_AUTH_HOME", str(tmp_path))
    with (
        patch.object(agy_auth_client, "resolve_agy_auth_bin", return_value="/usr/local/bin/agy-auth"),
        patch.object(
            subprocess,
            "run",
            return_value=_fake_proc(
                json.dumps(
                    {
                        "schema_version": 1,
                        "command": "switch",
                        "data": {"account": {"id": "acct_1", "email": "work@example.com", "alias": "work"}},
                    }
                )
            ),
        ) as mock_run,
    ):
        res = agy_auth_client.switch("work", target="cli")
        assert res["account"]["email"] == "work@example.com"
        assert "--target=cli" in mock_run.call_args[0][0]
        assert "--json" in mock_run.call_args[0][0]

    with (
        patch.object(agy_auth_client, "resolve_agy_auth_bin", return_value="/usr/local/bin/agy-auth"),
        patch.object(
            subprocess,
            "run",
            return_value=_fake_proc(
                json.dumps(
                    {
                        "schema_version": 1,
                        "command": "switch",
                        "error": {"code": "account_not_found", "message": "not found", "hint": "check list"},
                    }
                ),
                returncode=1,
            ),
        ),
    ):
        with pytest.raises(agy_auth_client.AgyAuthError) as exc_info:
            agy_auth_client.switch("missing")
        assert exc_info.value.code == "account_not_found"
        assert exc_info.value.hint == "check list"


def test_auto_migrate_legacy_accounts_writes_marker(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    auth_home = tmp_path / "agy-auth"
    accounts_dir = tmp_path / "accounts"
    accounts_dir.mkdir()
    (accounts_dir / "a@example.com.json").write_text('{"id_token_email":"a@example.com"}', encoding="utf-8")
    monkeypatch.setenv("AGY_AUTH_HOME", str(auth_home))

    with (
        patch.object(agy_auth_client, "is_available", return_value=True),
        patch.object(
            agy_auth_client,
            "import_path",
            return_value={"imported": [{"email": "a@example.com"}]},
        ) as mock_imp,
    ):
        first = agy_auth_client.auto_migrate_legacy_accounts(accounts_dir, auth_home=auth_home)
        assert first["ok"] is True
        assert first["imported"] == ["a@example.com"]
        assert (auth_home / ".migrated_to_agy_auth").is_file()
        second = agy_auth_client.auto_migrate_legacy_accounts(accounts_dir, auth_home=auth_home)
        assert second["skipped"] is True
        assert mock_imp.call_count == 1


def test_infisical_key_backup_restore_and_dedupe(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    home = tmp_path / "agy-auth"
    home.mkdir()
    monkeypatch.setenv("AGY_AUTH_HOME", str(home))
    monkeypatch.setenv("INFISICAL_URL", "https://secrets.example.test")
    monkeypatch.setenv("INFISICAL_TOKEN", "tok-test")
    monkeypatch.setenv("INFISICAL_PROJECT_ID", "proj-1")
    monkeypatch.setenv("INFISICAL_ENV", "prod")

    # Restore when local key missing
    with patch.object(
        agy_auth_key_backup,
        "_infisical_request",
        return_value=(200, {"secret": {"secretValue": "super-secret-key-material"}}),
    ):
        res = agy_auth_key_backup.restore_encryption_key_if_missing(home)
        assert res["action"] == "restored"
        assert (home / "encryption.key").read_text(encoding="utf-8") == "super-secret-key-material"

    # Already synced because restore recorded digest
    with patch.object(agy_auth_key_backup, "_infisical_request") as mock_req:
        res2 = agy_auth_key_backup.backup_encryption_key(home)
        assert res2["action"] == "already_synced"
        mock_req.assert_not_called()

    # Rotate local key -> triggers PATCH
    (home / "encryption.key").write_text("rotated-key", encoding="utf-8")
    with patch.object(agy_auth_key_backup, "_infisical_request", return_value=(200, {})) as mock_req2:
        res3 = agy_auth_key_backup.backup_encryption_key(home)
        assert res3["action"] == "backed_up"
        assert mock_req2.call_args[0][0] == "PATCH"

    st = agy_auth_key_backup.get_key_backup_status(home)
    assert st == {"configured": True, "key_present": True, "synced": True}


def test_account_switcher_delegates_to_agy_auth(tmp_path: Path) -> None:
    fake_auth = SimpleNamespace(
        AgyAuthError=agy_auth_client.AgyAuthError,
        switch=lambda q, target="cli": {"account": {"id": "acct_9", "email": "b@example.com", "alias": q}},
        rotate=lambda target="cli", force=False: {
            "account": {"id": "acct_2", "email": "c@example.com", "alias": "alt"}
        },
    )
    lock = threading.Lock()
    cache: dict[str, tuple[float, dict[str, object]]] = {"b@example.com": (1.0, {})}
    with (
        patch.object(account_switcher, "_try_agy_auth", return_value=fake_auth),
        patch("account_events.record_account_event"),
    ):
        sw = account_switcher.switch_active_account_impl(
            "work",
            accounts_dir=tmp_path,
            oauth_file=tmp_path / "oauth.json",
            read_json=lambda _p: None,
            sync_current=lambda: None,
            cache_lock=lock,
            quota_cache=cache,
            persist_cache=lambda: None,
        )
        assert sw["ok"] is True
        assert sw["backend"] == "agy-auth"
        assert sw["active_account"] == "b@example.com"
        assert sw["restart_required"] is True
        assert "b@example.com" not in cache

        rot = account_switcher.rotate_active_account_impl(
            force=True,
            target="cli",
            cache_lock=lock,
            quota_cache=cache,
            persist_cache=lambda: None,
        )
        assert rot["ok"] is True
        assert rot["active_account"] == "c@example.com"


def test_login_manager_builds_agy_auth_flags() -> None:
    cmd = LoginManager._build_command(
        ["agy-auth", "login", "--no-browser"],
        alias="work",
        gcp=True,
        project="my-gcp",
        region="eu",
    )
    assert cmd == [
        "agy-auth",
        "login",
        "--no-browser",
        "--alias",
        "work",
        "--gcp",
        "--project",
        "my-gcp",
        "--region",
        "eu",
    ]
    legacy = LoginManager._build_command(["agy", "acp", "--login"], alias="work")
    assert legacy == ["agy", "acp", "--login"]
