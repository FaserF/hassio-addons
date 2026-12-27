"""Unit tests for Antigravity Headless HTTP permissions API, webhooks, and enriched health."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

ROOTFS_OPT = Path(__file__).resolve().parents[1] / "rootfs" / "opt"
for p in (ROOTFS_OPT / "antigravity-api", ROOTFS_OPT / "antigravity-mobile", ROOTFS_OPT / "antigravity-headless"):
    if p.exists() and str(p) not in sys.path:
        sys.path.insert(0, str(p))

import webhook_dispatcher as wd  # noqa: E402
from routers.runtime import (  # noqa: E402
    _collect_pending_permissions,
    _is_destructive_text,
    api_list_permissions,
    api_respond_permission,
)
from routers.status import _collect_supervisor_fields  # noqa: E402


def test_sign_and_verify_hmac_signature() -> None:
    body = b'{"event_type":"permission_request","event_id":"e1"}'
    sig = wd.sign_payload(body, "super-secret")
    assert sig.startswith("sha256=")
    assert wd.verify_signature(body, sig, "super-secret") is True
    assert wd.verify_signature(body, sig, "wrong-secret") is False
    assert wd.verify_signature(body, "", "super-secret") is False


def test_parse_webhook_urls_and_events() -> None:
    assert wd.parse_webhook_urls('["https://a.example/wh","http://b.example/wh"]') == [
        "https://a.example/wh",
        "http://b.example/wh",
    ]
    assert wd.parse_webhook_urls("https://a.example/wh, invalid, http://b.example/wh") == [
        "https://a.example/wh",
        "http://b.example/wh",
    ]
    assert wd.parse_allowed_events("") is None
    assert wd.parse_allowed_events("*") is None
    assert wd.parse_allowed_events("permission_request, quota_exhausted") == {"permission_request", "quota_exhausted"}


def test_dispatch_webhook_respects_disabled_and_dedup(monkeypatch: pytest.MonkeyPatch) -> None:
    wd.clear_dedup_cache()
    monkeypatch.setenv("AGY_WEBHOOK_ENABLED", "false")
    res = asyncio.run(wd.dispatch_webhook_event("permission_request", {"x": 1}, urls=["https://a.example/wh"]))
    assert res["skipped"] is True and res["reason"] == "disabled"

    monkeypatch.setenv("AGY_WEBHOOK_ENABLED", "true")
    monkeypatch.setenv("AGY_WEBHOOK_SECRET", "sec")
    monkeypatch.setenv("AGY_WEBHOOK_EVENTS", "permission_request")
    filtered = asyncio.run(wd.dispatch_webhook_event("task_completed", {"x": 1}, urls=["https://a.example/wh"]))
    assert filtered["skipped"] is True and filtered["reason"] == "filtered"

    with patch.object(wd, "_post_one", new=AsyncMock(return_value=True)) as mock_post:
        first = asyncio.run(
            wd.dispatch_webhook_event(
                "permission_request", {"ok": True}, event_id="ev-1", urls=["https://a.example/wh"]
            )
        )
        second = asyncio.run(
            wd.dispatch_webhook_event(
                "permission_request", {"ok": True}, event_id="ev-1", urls=["https://a.example/wh"]
            )
        )
        assert first["ok"] is True and first["delivered"] == 1
        assert second["skipped"] is True and second["reason"] == "duplicate"
        assert mock_post.await_count == 1


def test_collect_pending_permissions_and_destructive_flag() -> None:
    assert _is_destructive_text("rm -rf /tmp/foo") is True
    assert _is_destructive_text("read file README.md") is False

    acp = SimpleNamespace(
        list_pending_permissions=lambda: [
            {
                "request_id": "req-1",
                "session_id": "s1",
                "title": "Run rm -rf build",
                "options": [{"optionId": "allow"}],
            },
        ],
        _awaiting_input_sessions={"s1", "s2-long-id"},
    )
    items = _collect_pending_permissions(acp)
    assert len(items) == 2
    assert items[0]["request_id"] == "req-1" and items[0]["destructive"] is True
    assert (
        items[1]["request_id"] == "ask_s2-long-id"
        and items[1]["kind"] == "question"
        and items[1]["destructive"] is False
    )


def test_api_permissions_list_and_respond() -> None:
    acp = SimpleNamespace(
        list_pending_permissions=lambda: [{"request_id": "req-1", "session_id": "s1", "title": "Allow edit"}],
        _awaiting_input_sessions=set(),
        respond_permission=AsyncMock(return_value=True),
    )
    app_state = SimpleNamespace(acp_client=acp, recovery_engine=None)
    req_get = SimpleNamespace(app=SimpleNamespace(state=app_state))
    resp = asyncio.run(api_list_permissions(req_get))
    assert resp.status_code == 200
    assert b"req-1" in resp.body

    req_post = MagicMock()
    req_post.app.state = app_state
    req_post.json = AsyncMock(return_value={"option_id": "allow_once", "resolved_by": "telegram"})
    r_post = asyncio.run(api_respond_permission(req_post, "req-1"))
    assert r_post.status_code == 200
    acp.respond_permission.assert_awaited_once_with(
        "req-1", option_id="allow_once", cancelled=False, resolved_by="telegram"
    )

    with patch("account_events.list_account_events", return_value=[]):
        fields = _collect_supervisor_fields(req_get)
    assert fields["waiting_for_user"] is True
    assert fields["pending_permissions_count"] == 1
    assert fields["waiting_session_ids"] == ["s1"]
