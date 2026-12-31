"""Unit tests for ToS appeal URL extraction, 6h->12h->24h backoff, unban cascade, and recheck API."""

from __future__ import annotations

import io
import json
import sys
import urllib.error
from email.message import Message
from pathlib import Path
from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

API_DIR = Path(__file__).resolve().parent
BIN_DIR = API_DIR.parents[1] / "usr" / "local" / "bin"
for p in (str(BIN_DIR), str(API_DIR)):
    if p not in sys.path:
        sys.path.insert(0, p)

import account_events as ae  # noqa: E402
import quota_service as qs  # noqa: E402
import tos_log_watcher as tlw  # noqa: E402
from _agy_quota_probe import cloudcode as cc_mod  # noqa: E402
from _agy_quota_probe import family as fam_mod  # noqa: E402
from _agy_quota_probe import tiers as tiers_mod  # noqa: E402
from routers.status_accounts import router as status_accounts_router  # noqa: E402


def test_extract_and_build_appeal_url() -> None:
    payload = {
        "ineligibleTiers": [
            {
                "reasonCode": "TOS_VIOLATION",
                "reasonMessage": "Account disabled for ToS",
                "validationUrl": "https://accounts.google.com/v3/signin/verify?id=123",
            }
        ]
    }
    err = tiers_mod.detect_cli_tos_error(1, json.dumps(payload), "")
    assert err["tos_healthy"] is False
    assert err["appeal_url"] == "https://accounts.google.com/v3/signin/verify?id=123"
    assert err["reason_detail"] == "Account disabled for ToS"
    assert tiers_mod.build_tos_appeal_url("a@x", None).startswith("https://support.google.com/")

    err_stderr = tiers_mod.detect_cli_tos_error(
        1, "", "HTTP 403 Forbidden: see https://support.google.com/accounts/answer/40695"
    )
    assert err_stderr["appeal_url"] == "https://support.google.com/accounts/answer/40695"


def test_cloudcode_reads_bounded_403_body(monkeypatch) -> None:
    monkeypatch.setenv("AGY_ALLOW_DIRECT_CLOUDCODE", "true")
    monkeypatch.setattr(cc_mod, "_refresh_local_token", lambda *_a, **_kw: "tok")
    body_403 = json.dumps(
        {
            "error": {
                "message": "Verify at https://accounts.google.com/appeal/xyz",
                "details": [{"validationUrl": "https://accounts.google.com/appeal/xyz"}],
            }
        }
    ).encode("utf-8")

    def _fake_urlopen(req, timeout=10):
        if "fetchAvailableModels" in req.full_url:
            raise urllib.error.URLError("skip")
        raise urllib.error.HTTPError(req.full_url, 403, "Forbidden", hdrs=Message(), fp=io.BytesIO(body_403))

    with patch("urllib.request.urlopen", side_effect=_fake_urlopen):
        out = cc_mod.probe_oauth_cloudcode({"token": {"access_token": "tok"}})
    assert out["tos_healthy"] is False
    assert out["tos_status"] == "verification_required"
    assert out["appeal_url"] == "https://accounts.google.com/appeal/xyz"
    assert "Verify at" in out["reason_detail"]


def test_tos_backoff_6h_12h_24h_and_unban_family_cascade(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    monkeypatch.setenv("AGY_FAMILY_GROUPS_FILE", str(tmp_path / "family.json"))
    fam_mod.save_family_config({"fam1": ["src@x", "sib@x"]}, [])

    rec = tlw.record_tos_ban(
        "src@x",
        reason="ToS violation",
        appeal_url="https://accounts.google.com/appeal/1",
        reason_detail="Terms violation",
    )
    t0 = rec["ts"]
    assert rec["recheck_count"] == 0
    assert abs((rec["next_recheck_ts"] - t0) - 6 * 3600) < 5
    assert tlw.should_recheck_ban(rec, now=t0 + 3600) is False
    assert tlw.should_recheck_ban(rec, now=t0 + 6 * 3600 + 1) is True
    assert tlw.find_due_tos_recheck(now=t0 + 6 * 3600 + 1) == "src@x"

    a1 = tlw.record_ban_recheck_attempt("src@x", now=t0 + 6 * 3600)
    assert a1["recheck_count"] == 1
    assert abs((a1["next_recheck_ts"] - (t0 + 6 * 3600)) - 12 * 3600) < 5

    a2 = tlw.record_ban_recheck_attempt("src@x", now=t0 + 18 * 3600)
    assert a2["recheck_count"] == 2
    assert abs((a2["next_recheck_ts"] - (t0 + 18 * 3600)) - 24 * 3600) < 5

    a3 = tlw.record_ban_recheck_attempt("src@x", now=t0 + 42 * 3600)
    assert a3["recheck_count"] == 3
    assert abs((a3["next_recheck_ts"] - (t0 + 42 * 3600)) - 24 * 3600) < 5

    tlw.record_tos_ban("sib@x", status="family_tos_ban", reason="inherited", source_account="src@x")
    assert tlw.clear_tos_ban("src@x") is True
    assert tlw.is_account_banned("src@x") is None
    assert tlw.is_account_banned("sib@x") is None

    events = ae.list_account_events(limit=10)
    statuses = [e.get("status") for e in events]
    assert "tos_violation" in statuses
    assert "unbanned" in statuses
    ban_ev = next(e for e in events if e.get("status") == "tos_violation")
    assert ban_ev["appeal_url"] == "https://accounts.google.com/appeal/1"


def test_family_confirmed_ban_cannot_be_masked_and_clears_when_unbanned(tmp_path: Path, monkeypatch) -> None:
    bans_file = tmp_path / "tos_bans.json"
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(bans_file))
    monkeypatch.setenv("AGY_FAMILY_GROUPS_FILE", str(tmp_path / "family.json"))
    fam_mod.save_family_config({"fam1": ["banned@x", "fresh_sib@x"]}, [])
    tlw.record_tos_ban("banned@x", reason="ToS", appeal_url="https://accounts.google.com/appeal/9")

    quotas = {
        "banned@x": {"email": "banned@x", "tos_healthy": False, "tos_status": "tos_violation", "last_checked": 100},
        "fresh_sib@x": {
            "email": "fresh_sib@x",
            "tos_healthy": True,
            "tos_status": "ok",
            "gemini_rem": 0.9,
            "last_checked": 9999,
        },
    }
    fam_mod.reconcile_family_accounts(quotas)
    assert quotas["fresh_sib@x"]["tos_healthy"] is False
    assert quotas["fresh_sib@x"]["tos_status"] == "family_tos_ban"
    assert quotas["fresh_sib@x"]["tos_appeal_url"] == "https://accounts.google.com/appeal/9"

    tlw.clear_tos_ban("banned@x")
    quotas["banned@x"]["tos_healthy"] = True
    quotas["banned@x"]["tos_status"] = "unbanned"
    quotas["banned@x"].pop("tos_confirmed_ban", None)
    fam_mod.reconcile_family_accounts(quotas)
    assert quotas["fresh_sib@x"]["tos_healthy"] is True
    assert quotas["fresh_sib@x"]["tos_status"] == "ok"


def test_recheck_account_tos_and_api_endpoint(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    monkeypatch.setenv("AGY_FAMILY_GROUPS_FILE", str(tmp_path / "family.json"))
    accts_dir = tmp_path / "accounts"
    accts_dir.mkdir()
    (accts_dir / "u@x.json").write_text(json.dumps({"id_token_email": "u@x"}), encoding="utf-8")
    monkeypatch.setattr(qs, "ACCOUNTS_DIR", accts_dir)
    monkeypatch.setattr(qs, "OAUTH_FILE", tmp_path / "oauth.json")
    qs._QUOTA_CACHE.clear()
    qs._TOS_CACHE.clear()

    tlw.record_tos_ban("u@x", reason="ToS", appeal_url="https://accounts.google.com/appeal/old")

    # Still banned -> bumps backoff and updates appeal_url
    with patch.object(
        qs,
        "_run_agy_usage_json",
        return_value=(
            None,
            {
                "tos_healthy": False,
                "tos_status": "tos_violation",
                "appeal_url": "https://accounts.google.com/appeal/new",
            },
        ),
    ):
        res1 = qs.recheck_account_tos("u@x", manual_unban=False)
    assert res1["ok"] is True and res1["recovered"] is False
    assert res1["tos_recheck_count"] == 1
    assert res1["tos_appeal_url"] == "https://accounts.google.com/appeal/new"

    # Healthy quota returned -> auto-unban + recovered timestamp
    healthy_usage = {"groups": [{"name": "Gemini", "buckets": [{"remainingFraction": 0.9, "window": "5h"}]}]}
    with patch.object(qs, "_run_agy_usage_json", return_value=(healthy_usage, {})):
        res2 = qs.recheck_account_tos("u@x", manual_unban=False)
    assert res2["ok"] is True and res2["recovered"] is True
    assert res2["tos_status"] == "unbanned"
    assert res2["tos_recovered_at"]
    assert tlw.is_account_banned("u@x") is None

    # FastAPI endpoint test
    app = FastAPI()
    app.state.broadcast = AsyncMock()
    app.include_router(status_accounts_router)
    client = TestClient(app)
    tlw.record_tos_ban("u@x", reason="ToS again")
    with patch.object(qs, "_run_agy_usage_json", return_value=(healthy_usage, {})):
        resp = client.post("/api/accounts/tos/recheck", json={"account": "u@x", "manual_unban": True})
    assert resp.status_code == 200
    body = resp.json()
    assert body["ok"] is True and body["recovered"] is True
    emitted_types = [c.args[0]["type"] for c in app.state.broadcast.await_args_list]
    assert "accounts_quota" in emitted_types
    assert "tos_recovered" in emitted_types


def test_lifespan_tos_fails_over_on_cluster_synced_ban_without_log_events(tmp_path: Path, monkeypatch) -> None:
    """A banned active account from cluster sync or probe triggers immediate forced failover even with no new log."""
    import asyncio
    from types import SimpleNamespace
    from unittest.mock import MagicMock

    import lifespan_tos as lt

    monkeypatch.setenv("AGY_TOS_BANS_FILE", str(tmp_path / "tos_bans.json"))
    monkeypatch.setenv("AGY_ACCOUNT_EVENTS_FILE", str(tmp_path / "events.json"))
    tlw.record_tos_ban("banned@example.com", source_node="peer-oracle", reason="tos_violation")

    watcher = MagicMock()
    watcher.poll.return_value = []  # zero new log events
    recovery = MagicMock()
    recovery.evaluate.return_value = {"decision": "skip"}
    audit = MagicMock()
    broadcast = AsyncMock()
    acp = SimpleNamespace(connected=False, restart=AsyncMock(), active_session_id=None)

    snap = {
        "active_account": "banned@example.com",
        "tos_healthy": True,  # stale cache; tos_bans.json already has cluster-synced ban
        "accounts": ["banned@example.com", "badcand@example.com", "healthy@example.com"],
        "account_quotas": {
            "banned@example.com": {"tos_healthy": False},
            "badcand@example.com": {"tos_healthy": True, "gemini_rem": 0.9},
            "healthy@example.com": {"tos_healthy": True, "gemini_rem": 0.8},
        },
    }

    def _select(accts, _quotas, _cur):
        if "badcand@example.com" in accts:
            return {"recommended": "badcand@example.com"}
        return {"recommended": "healthy@example.com"}

    def _probe(em: str, force: bool = False):
        assert force is True
        if em == "badcand@example.com":
            return {"tos_healthy": False, "quota_exhausted": True}
        return {"tos_healthy": True, "gemini_rem": 0.8, "gemini_weekly_rem": 0.9}

    exec_mock = AsyncMock(return_value=({"ok": True, "failed_session_ids": []}, {"ok": True}, ["sid-1"]))
    with (
        patch.object(lt, "get_cached_accounts_snapshot", return_value=snap),
        patch.object(lt, "select_best_account", side_effect=_select),
        patch.object(lt, "probe_single_account", side_effect=_probe),
        patch.object(lt, "execute_switch_with_resume", exec_mock),
        patch.object(lt, "is_auto_resume_enabled", return_value=True),
    ):
        asyncio.run(
            lt.run_tos_log_watch_tick(
                tos_watcher=watcher,
                recovery_engine=recovery,
                audit_log=audit,
                acp_client=acp,
                cli_data_dir=tmp_path,
                broadcast=broadcast,
            )
        )

    exec_mock.assert_awaited_once()
    kw = exec_mock.await_args.kwargs
    assert kw["from_email"] == "banned@example.com"
    assert kw["target_email"] == "healthy@example.com"
    assert kw["force"] is True
    assert kw["auto_resume"] is True
