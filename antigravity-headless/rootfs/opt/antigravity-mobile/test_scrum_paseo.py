"""Tests for Paseo MCP Streamable HTTP client, routing, stalls, and escalation."""

from __future__ import annotations

import asyncio
import json
import sys
import time
from pathlib import Path
from typing import Any

_MOBILE_DIR = Path(__file__).resolve().parent
if str(_MOBILE_DIR) not in sys.path:
    sys.path.insert(0, str(_MOBILE_DIR))

from scrum_orchestrator import ScrumOrchestrator  # noqa: E402
from scrum_paseo import (  # noqa: E402
    dispatch_to_paseo,
    next_escalation_target,
    parse_sse_or_json,
    poll_paseo_session,
    poll_running_paseo_tasks,
    respond_paseo_permission,
    select_paseo_provider,
)
from scrum_store import ScrumStore  # noqa: E402


class _FakeResp:
    def __init__(self, status: int, body: str) -> None:
        self.status = status
        self._body = body

    async def text(self) -> str:
        return self._body

    async def __aenter__(self) -> _FakeResp:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None


class _FakeHTTP:
    def __init__(self, responses: list[_FakeResp]) -> None:
        self._responses = list(responses)
        self.calls: list[tuple[str, str, dict[str, Any]]] = []

    def post(self, url: str, **kwargs: Any) -> _FakeResp:
        self.calls.append(("POST", url, kwargs.get("json") or {}))
        return self._responses.pop(0)


def _sse(result: dict[str, Any]) -> str:
    return "event: message\ndata: " + json.dumps({"jsonrpc": "2.0", "id": 1, "result": result}) + "\n\n"


def test_parse_sse_and_select_provider() -> None:
    parsed = parse_sse_or_json(_sse({"content": [{"type": "text", "text": '{"ok":true}'}]}))
    assert parsed["result"]["content"][0]["type"] == "text"
    assert select_paseo_provider({"title": "Fix ruff lint", "prompt": "format"}) == ("opencode", "build")
    assert select_paseo_provider({"title": "Debug crash error", "prompt": "trace"}) == ("kilo-acp", "debug")
    assert select_paseo_provider({"title": "Refactor module", "prompt": "multi-file"}) == ("kilo-acp", "code")
    assert select_paseo_provider({"title": "x", "paseo_provider": "kilo-acp", "paseo_mode": "plan"}) == (
        "kilo-acp",
        "plan",
    )
    assert next_escalation_target("opencode", 1) == "kilo-acp"
    assert next_escalation_target("opencode", 2) == "agy"
    assert next_escalation_target("kilo-acp", 1) == "agy"


def test_dispatch_fallback_path_and_permission() -> None:
    async def _run() -> None:
        http = _FakeHTTP(
            [
                _FakeResp(404, '{"error":"not_found"}'),
                _FakeResp(
                    200,
                    _sse(
                        {
                            "content": [
                                {
                                    "type": "text",
                                    "text": 'models_count=1\n\n{"models":[{"id":"omniroute/coding-cascade","isDefault":true}]}',
                                }
                            ]
                        }
                    ),
                ),
                _FakeResp(200, _sse({"content": [{"type": "text", "text": '{"agentId":"ag_123"}'}]})),
                _FakeResp(200, _sse({"content": [{"type": "text", "text": '{"status":"idle"}'}]})),
                _FakeResp(200, _sse({"content": [{"type": "text", "text": '{"ok":true}'}]})),
            ]
        )
        res = await dispatch_to_paseo(
            http,  # type: ignore[arg-type]
            "http://paseo:6767",
            "secret",
            {
                "task_id": "scr_1",
                "title": "Fix lint warning in CI",
                "prompt": "run ruff",
                "repo_full_name": "FaserF/demo",
            },
        )
        assert res == {
            "ok": True,
            "session_id": "ag_123",
            "provider": "opencode/omniroute/coding-cascade",
            "mode": "build",
        }
        assert http.calls[0][1].endswith("/_internal/mcp/agents")
        assert http.calls[1][1].endswith("/mcp/agents")
        assert http.calls[1][2]["params"]["name"] == "list_models"
        assert http.calls[2][2]["params"]["name"] == "create_agent"
        assert http.calls[2][2]["params"]["arguments"]["provider"] == "opencode/omniroute/coding-cascade"

        st = await poll_paseo_session(http, "http://paseo:6767", "secret", "ag_123")  # type: ignore[arg-type]
        assert st["ok"] is True and st["state"] == "idle"

        perm = await respond_paseo_permission(
            http,
            "http://paseo:6767",
            "secret",
            "ag_123",
            "req_1",
            allow=True,  # type: ignore[arg-type]
        )
        assert perm["ok"] is True
        assert http.calls[4][2]["params"]["arguments"]["response"] == {"behavior": "allow"}

    asyncio.run(_run())


def test_stall_detection_cancels_and_escalates_opencode_to_kilo(tmp_path: Path) -> None:
    async def _run() -> None:
        store = ScrumStore(sqlite_path=tmp_path / "stall.db", force_sqlite=True)
        store.update_settings({"paseo_url": "http://paseo:6767", "paseo_escalate_on_failure": True})
        task = store.upsert_task(
            {
                "title": "Fix CI typo",
                "prompt": "fix",
                "status": "running",
                "resolved_executor": "paseo",
                "paseo_session_id": "ag_stale",
                "paseo_provider": "opencode",
                "paseo_mode": "build",
                "paseo_attempts": 1,
                "last_heartbeat_at": time.time() - 3600,
            }
        )
        http = _FakeHTTP(
            [
                _FakeResp(200, _sse({"content": [{"type": "text", "text": '{"status":"running"}'}]})),
                _FakeResp(200, _sse({"content": [{"type": "text", "text": '{"ok":true}'}]})),
            ]
        )

        class _NoopACP:
            connected = False
            is_running = False
            active_session_id = ""
            cwd = "/tmp"

            def add_turn_callback(self, _cb: Any) -> None:
                return None

        async def _noop_bc(_p: dict[str, Any]) -> None:
            return None

        orch = ScrumOrchestrator(store, _NoopACP(), http, _noop_bc)  # type: ignore[arg-type]
        changed = await poll_running_paseo_tasks(orch, store.get_settings(), lambda *_a: None)
        assert changed is True
        assert http.calls[1][2]["params"]["name"] == "cancel_agent"
        upd = store.get_task(task["task_id"])
        assert upd is not None
        assert upd["status"] == "planned"
        assert upd["paseo_provider"] == "kilo-acp"
        assert upd["escalated_from_paseo"] == 0

    asyncio.run(_run())
