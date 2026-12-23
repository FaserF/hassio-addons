"""Unit tests for token_inspector, quota_cache_store, cluster_sync, and auth guards."""

from __future__ import annotations

import base64
import json
import os
import sys
import time
from pathlib import Path

API_DIR = Path(__file__).resolve().parent
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(API_DIR), str(BIN_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import cluster_sync  # noqa: E402
import quota_cache_store  # noqa: E402
from addon_auth import AddonAuthConfig, AddonAuthManager  # noqa: E402
from token_inspector import (  # noqa: E402
    extract_account_email,
    inspect_token_health,
    is_incoming_token_newer,
)


def _make_jwt(email: str) -> str:
    hdr = base64.urlsafe_b64encode(b'{"alg":"RS256"}').decode().rstrip("=")
    body = base64.urlsafe_b64encode(json.dumps({"email": email}).encode()).decode().rstrip("=")
    return f"{hdr}.{body}.sig"


def test_extract_account_email_jwt_fallback() -> None:
    assert extract_account_email({"id_token_email": "a@example.com"}, "fallback") == "a@example.com"
    assert extract_account_email({"id_token": _make_jwt("jwt@example.com")}, "fallback") == "jwt@example.com"
    assert (
        extract_account_email({"token": {"id_token": _make_jwt("nested@example.com")}}, "fallback")
        == "nested@example.com"
    )
    assert extract_account_email({}, "stem@example.com") == "stem@example.com"


def test_inspect_token_health_and_freshness() -> None:
    now = 1_800_000_000.0
    valid = {"token": {"access_token": "acc", "refresh_token": "ref", "expiry": now + 3600}}
    expiring = {"token": {"access_token": "acc", "refresh_token": "ref", "expiry": now + 300}}
    exp_ref = {"token": {"access_token": "acc", "refresh_token": "ref", "expiry": now - 60}}
    exp_no_ref = {"token": {"access_token": "acc", "expiry": now - 60}}
    corrupt = {"foo": "bar"}

    assert inspect_token_health(valid, now=now)["token_status"] == "valid"
    assert inspect_token_health(expiring, now=now)["token_status"] == "expiring_soon"
    assert inspect_token_health(exp_ref, now=now)["token_status"] == "expired_refreshable"
    assert inspect_token_health(exp_no_ref, now=now)["token_status"] == "expired_no_refresh"
    assert inspect_token_health(corrupt, now=now)["token_status"] == "corrupt"

    assert is_incoming_token_newer(exp_ref, valid, now=now) is True
    assert is_incoming_token_newer(valid, exp_ref, now=now) is False
    assert is_incoming_token_newer(valid, corrupt, now=now) is False
    newer = {"token": {"access_token": "acc2", "refresh_token": "ref", "expiry": now + 7200}}
    assert is_incoming_token_newer(valid, newer, now=now) is True


def test_quota_cache_store_persistence_and_peer_merge(tmp_path: Path, monkeypatch) -> None:
    cache_file = tmp_path / "quota_cache.json"
    monkeypatch.setenv("AGY_QUOTA_CACHE_FILE", str(cache_file))
    now = time.time()

    quota_cache_store.save_quota_cache(
        {
            "survivor@example.com": {
                "email": "survivor@example.com",
                "gemini_rem": 0.5,
                "token_status": "valid",
                "last_checked": int(now - 200),
            }
        },
        last_probe="2026-12-23T00:00:00Z",
    )
    loaded = quota_cache_store.load_quota_cache()
    assert loaded["account_quotas"]["survivor@example.com"]["gemini_rem"] == 0.5

    merged = quota_cache_store.merge_peer_quotas(
        {
            "survivor@example.com": {
                "email": "survivor@example.com",
                "gemini_rem": 0.9,
                "token_status": "expired_no_refresh",  # must NOT overwrite local token health
                "last_checked": int(now - 10),
            }
        },
        now=now,
    )
    assert merged == 1
    after = quota_cache_store.load_quota_cache()["account_quotas"]["survivor@example.com"]
    assert after["gemini_rem"] == 0.9
    assert after["token_status"] == "valid"
    assert after["quota_source"] == "peer"


def test_cluster_sync_smart_spread_and_last_survivor() -> None:
    now = int(time.time())
    with cluster_sync._LOCK:
        cluster_sync._PEER_STATES.clear()
    cluster_sync.record_peer_snapshot(
        {
            "node_id": "peer-ha",
            "active_account": "a@example.com",
            "busy": True,
            "agents_running": 1,
            "account_quotas": {},
        }
    )
    quotas_two = {
        "a@example.com": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True, "last_checked": now},
        "b@example.com": {"gemini_rem": 0.7, "gemini_weekly_rem": 0.7, "tos_healthy": True, "last_checked": now},
    }
    spread = cluster_sync.select_best_account(
        ["a@example.com", "b@example.com"], quotas_two, current_account="b@example.com"
    )
    assert spread["recommended"] == "b@example.com"
    assert spread["decision_reason"] == "smart_spread"
    assert spread["shared_last_survivor"] is False

    quotas_one = {
        "a@example.com": {"gemini_rem": 0.9, "gemini_weekly_rem": 0.9, "tos_healthy": True, "last_checked": now},
        "b@example.com": {
            "gemini_rem": 0.0,
            "gemini_weekly_rem": 0.0,
            "quota_exhausted": True,
            "tos_healthy": True,
            "last_checked": now,
        },
    }
    survivor = cluster_sync.select_best_account(
        ["a@example.com", "b@example.com"], quotas_one, current_account="b@example.com"
    )
    assert survivor["recommended"] == "a@example.com"
    assert survivor["decision_reason"] == "shared_last_survivor"
    assert survivor["shared_last_survivor"] is True
    assert survivor["skipped_reasons"]["b@example.com"] in ("exhausted", "exhausted_pending_probe")
    with cluster_sync._LOCK:
        cluster_sync._PEER_STATES.clear()


def test_cluster_sync_import_updates_fresher_token_and_active(tmp_path: Path) -> None:
    now = time.time()
    acc_dir = tmp_path / "accounts"
    acc_dir.mkdir()
    active_file = tmp_path / "antigravity-oauth-token"
    old_tok = {
        "id_token_email": "u@example.com",
        "token": {"access_token": "old", "refresh_token": "r", "expiry": now - 100},
    }
    new_tok = {
        "id_token_email": "u@example.com",
        "token": {"access_token": "new", "refresh_token": "r", "expiry": now + 3600},
    }
    (acc_dir / "u@example.com.json").write_text(json.dumps(old_tok), encoding="utf-8")
    active_file.write_text(json.dumps(old_tok), encoding="utf-8")

    updated = cluster_sync.import_accounts_map(acc_dir, {"u@example.com": new_tok}, oauth_file=active_file)
    assert updated == ["u@example.com"]
    assert json.loads((acc_dir / "u@example.com.json").read_text(encoding="utf-8"))["token"]["access_token"] == "new"
    assert json.loads(active_file.read_text(encoding="utf-8"))["token"]["access_token"] == "new"


def test_addon_auth_no_oidc_redirect_for_api_and_bearer_check() -> None:
    mgr = AddonAuthManager(AddonAuthConfig(oidc_enabled=True))
    assert mgr.should_redirect_to_oidc("POST", "/switch") is False
    assert mgr.should_redirect_to_oidc("POST", "/api/accounts/switch") is False
    assert mgr.should_redirect_to_oidc("GET", "/api/status") is False
    assert mgr.should_redirect_to_oidc("GET", "/cluster/state") is False
    assert mgr.should_redirect_to_oidc("GET", "/") is True
    assert mgr.should_redirect_to_oidc("POST", "/") is False

    assert mgr.verify_bearer_token({"Authorization": "Bearer secret123"}, "secret123") is True
    assert mgr.verify_bearer_token({"X-Api-Key": "secret123"}, "secret123") is True
    assert mgr.verify_bearer_token({"Authorization": "Bearer wrong"}, "secret123") is False
    assert mgr.verify_bearer_token({"Authorization": "Bearer secret123"}, "") is False
    assert os.environ.get("NONEXISTENT_SENTINEL") is None
