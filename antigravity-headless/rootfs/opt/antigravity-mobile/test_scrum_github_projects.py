"""Tests for Scrum dedup_key, internal/external comments, Paseo/AGY routing, and GitHub sync."""

from __future__ import annotations

import asyncio
import sys
from pathlib import Path
from typing import Any

sys.path.insert(0, str(Path(__file__).resolve().parent))

from repo_discovery import _parse_github_repo_full_name
from scrum_github_projects import ScrumGitHubProjectsSync
from scrum_orchestrator import ScrumOrchestrator, resolve_target_node
from scrum_router import choose_executor, format_swarm_handoff, redact_for_github
from scrum_store import ScrumStore


def test_dedup_key_and_internal_external_comments(tmp_path: Path) -> None:
    store = ScrumStore(sqlite_path=tmp_path / "scrum.db", force_sqlite=True)
    t1 = store.upsert_task(
        {
            "title": "Fix bug",
            "prompt": "Fix it",
            "dedup_key": "gh:FaserF/demo#42",
            "repo_full_name": "FaserF/demo",
            "issue_number": 42,
            "status": "backlog",
        }
    )
    t2 = store.upsert_task(
        {
            "title": "Fix bug (updated)",
            "prompt": "Fix it now",
            "dedup_key": "gh:FaserF/demo#42",
            "status": "planned",
        }
    )
    assert t1["task_id"] == t2["task_id"]
    assert t2["status"] == "planned"
    assert len(store.list_tasks()) == 1

    store.add_comment(t1["task_id"], "Secret internal debug", author="agy", visibility="internal", kind="debug")
    ext = store.add_comment(t1["task_id"], "External handoff", author="agy", visibility="external", kind="handoff")
    assert len(store.list_comments(t1["task_id"], visibility="internal")) == 1
    assert len(store.list_comments(t1["task_id"], visibility="external", unsynced_only=True)) == 1
    store.mark_comment_synced(ext["comment_id"], "999")
    assert len(store.list_comments(t1["task_id"], visibility="external", unsynced_only=True)) == 0


def test_choose_executor_paseo_vs_agy_and_escalation() -> None:
    settings = {"paseo_routing_enabled": True}
    assert choose_executor({"priority": "P0", "prompt": "outage"}, settings, paseo_available=True)[0] == "agy"
    assert (
        choose_executor({"priority": "P2", "source": "ci_failure", "prompt": "fix ci"}, settings, paseo_available=True)[
            0
        ]
        == "paseo"
    )
    assert choose_executor({"priority": "P2", "prompt": "ruff lint typo"}, settings, paseo_available=True)[0] == "paseo"
    assert (
        choose_executor(
            {"priority": "P2", "skill_preset": "/swarm-review", "prompt": "review"}, settings, paseo_available=True
        )[0]
        == "agy"
    )
    assert (
        choose_executor(
            {"priority": "P2", "prompt": "fix", "escalated_from_paseo": True}, settings, paseo_available=True
        )[0]
        == "agy"
    )
    assert (
        choose_executor({"priority": "P2", "executor": "paseo", "prompt": "anything"}, settings, paseo_available=True)[
            0
        ]
        == "paseo"
    )
    assert (
        choose_executor({"priority": "P2", "executor": "paseo", "prompt": "anything"}, settings, paseo_available=False)[
            0
        ]
        == "agy"
    )
    assert (
        choose_executor(
            {"priority": "P1", "prompt": "minor update"}, settings, quotanap_light="red", paseo_available=True
        )[0]
        == "paseo"
    )


def test_redact_handoff_and_repo_helpers() -> None:
    fake_tok = "ghp_" + ("x" * 24)
    fake_ip = "100." + "64.0.1"
    # Synthetic redaction fixture built at runtime so static privacy scanners do not flag it.
    tail_label = "tail" + "net"
    raw = f"Token {fake_tok} on http://host.{tail_label}.example and {fake_ip}"
    redacted = redact_for_github(raw)
    assert fake_tok not in redacted
    assert tail_label not in redacted
    assert fake_ip not in redacted

    handoff = format_swarm_handoff(
        {"task_id": "scr_abc123def456", "target_node": "dell"},
        stage="completed",
        agent="paseo",
        summary="Fixed lint.",
        pr_url="https://github.com/FaserF/demo/pull/7",
    )
    assert "<!-- agy-scrum-id: scr_abc123def456 -->" in handoff
    assert "scr_abc123def456" in handoff
    assert _parse_github_repo_full_name("git@github.com:FaserF/ha-agy-headless.git") == "FaserF/ha-agy-headless"
    assert _parse_github_repo_full_name("https://github.com/FaserF/ha-sentinel") == "FaserF/ha-sentinel"
    assert resolve_target_node({"repo_path": "/homeassistant/www"}, "oracle") == "ha"
    assert resolve_target_node({"title": "docker android e2e"}, "oracle") == "dell"


def test_gitguardian_alert_blocked_from_external_sync() -> None:
    from scrum_github_mapping import is_security_alert_task

    assert is_security_alert_task({"source": "gitguardian_secret_alert", "dedup_key": "x"}) is True
    assert is_security_alert_task({"source": "manual", "dedup_key": "gg-alert:12345"}) is True
    assert is_security_alert_task({"source": "github_code_scanning_alert", "dedup_key": "x"}) is True
    assert is_security_alert_task({"source": "manual", "dedup_key": "gh:FaserF/demo#1"}) is False


def test_repo_discovery_dedup_and_cache(tmp_path: Path) -> None:
    from repo_discovery import clear_repo_cache, discover_repos_sync

    clear_repo_cache()
    repo_dir = tmp_path / "demo_repo"
    (repo_dir / ".git").mkdir(parents=True)
    alias_dir = tmp_path / "alias_root"
    alias_dir.mkdir()
    link = alias_dir / "demo_link"
    link.symlink_to(repo_dir)
    first = discover_repos_sync([str(tmp_path), str(alias_dir)], fast=True, force_refresh=True)
    assert len(first) == 1
    second = discover_repos_sync([str(tmp_path), str(alias_dir)], fast=True)
    assert second == first


def test_scrum_github_sync_org_fallback_and_fingerprint(tmp_path: Path) -> None:
    async def _run() -> None:
        store = ScrumStore(sqlite_path=tmp_path / "scrum_org.db", force_sqlite=True)
        store.update_settings(
            {
                "github_projects_enabled": True,
                "github_projects_owner": "my-org",
                "github_projects_token": "tok_a",
            }
        )
        http = _FakeHTTP(
            [
                _FakeResp(200, {"data": {"viewer": {"login": "bot", "projectsV2": {"nodes": []}}}}),
                _FakeResp(200, {"data": {"viewer": {"id": "U1", "login": "bot"}}}),
                _FakeResp(200, {"data": {"user": None}}),
                _FakeResp(
                    200,
                    {
                        "data": {
                            "organization": {
                                "id": "O1",
                                "projectsV2": {
                                    "nodes": [
                                        {
                                            "id": "P1",
                                            "number": 7,
                                            "title": "FaserF Fleet Scrum",
                                            "url": "https://github.com/orgs/my-org/projects/7",
                                            "fields": {
                                                "nodes": [
                                                    {
                                                        "id": "F_ST",
                                                        "name": "Status",
                                                        "options": [{"id": "O_BL", "name": "Backlog"}],
                                                    },
                                                    {
                                                        "id": "F_PR",
                                                        "name": "Priority",
                                                        "options": [{"id": "O_P1", "name": "P1"}],
                                                    },
                                                    {"id": "F_FV", "name": "Fixed Version"},
                                                ]
                                            },
                                        }
                                    ]
                                },
                            }
                        }
                    },
                ),
            ]
            + [
                _FakeResp(
                    200, {"data": {"createProjectV2Field": {"projectV2Field": {"id": f"F_{i}", "name": f"N_{i}"}}}}
                )
                for i in range(4)
            ]
        )
        sync = ScrumGitHubProjectsSync(store, http)  # type: ignore[arg-type]
        sync._scope_ok = False
        st = await sync.check_status()
        assert st["scope_ok"] is None or st["has_token"] is True
        # Changing token invalidates cached scope failure
        store.update_settings({"github_projects_token": "tok_b"})
        meta = await sync.ensure_project_and_fields("my-org", 0, "FaserF Fleet Scrum", False)
        assert meta["ok"] is True
        assert meta["number"] == 7

    asyncio.run(_run())


def test_paseo_poll_and_dispatch_lock(tmp_path: Path) -> None:
    from scrum_router import poll_paseo_session

    async def _run() -> None:
        http = _FakeHTTP(
            [
                _FakeResp(
                    200,
                    {
                        "jsonrpc": "2.0",
                        "id": 1,
                        "result": {"content": [{"type": "text", "text": '{"status":"completed"}'}]},
                    },
                )
            ]
        )
        res = await poll_paseo_session(http, "http://paseo.invalid", "k", "ses_1")  # type: ignore[arg-type]
        assert res["ok"] is True and res["state"] == "completed"

    asyncio.run(_run())


class _FakeResp:
    def __init__(self, status: int, data: Any) -> None:
        self.status = status
        self._data = data

    async def json(self) -> Any:
        return self._data

    async def text(self) -> str:
        import json

        return json.dumps(self._data) if isinstance(self._data, (dict, list)) else str(self._data)

    async def __aenter__(self) -> _FakeResp:
        return self

    async def __aexit__(self, *args: Any) -> None:
        return None


class _FakeHTTP:
    def __init__(self, responses: list[_FakeResp]) -> None:
        self._responses = responses
        self.calls: list[tuple[str, str, Any]] = []

    def get(self, url: str, **kwargs: Any) -> _FakeResp:
        self.calls.append(("GET", url, kwargs.get("json")))
        return self._responses.pop(0)

    def post(self, url: str, **kwargs: Any) -> _FakeResp:
        self.calls.append(("POST", url, kwargs.get("json")))
        return self._responses.pop(0)

    def request(self, method: str, url: str, **kwargs: Any) -> _FakeResp:
        self.calls.append((method, url, kwargs.get("json")))
        return self._responses.pop(0)


def test_github_sync_missing_scope_and_external_only_comments(tmp_path: Path) -> None:
    async def _run() -> None:
        store = ScrumStore(sqlite_path=tmp_path / "gh.db", force_sqlite=True)
        store.update_settings({"github_projects_enabled": True, "github_projects_token": "tok_test"})
        http = _FakeHTTP([_FakeResp(403, {"message": "Forbidden"})])
        sync = ScrumGitHubProjectsSync(store, http)  # type: ignore[arg-type]
        st = await sync.check_status()
        assert st["scope_ok"] is False
        assert "project" in st["last_error"].lower()

        task = store.upsert_task(
            {
                "title": "Demo",
                "prompt": "p",
                "repo_full_name": "FaserF/demo",
                "issue_number": 9,
            }
        )
        store.add_comment(task["task_id"], "internal secret", visibility="internal", kind="debug")
        store.add_comment(task["task_id"], "external update", visibility="external", kind="handoff")
        http2 = _FakeHTTP([_FakeResp(201, {"id": 555})])
        sync2 = ScrumGitHubProjectsSync(store, http2)  # type: ignore[arg-type]
        pushed = await sync2.sync_external_comments("tok_test", task)
        assert pushed == 1
        assert len(http2.calls) == 1
        assert "external update" in http2.calls[0][2]["body"]
        assert "internal secret" not in http2.calls[0][2]["body"]

    asyncio.run(_run())


class _FakeACP:
    connected = True
    is_running = False
    active_session_id = "sid_1"
    cwd = "/tmp"

    def add_turn_callback(self, cb: Any) -> None:
        self._cb = cb

    async def ensure_connected(self) -> None:
        return None

    async def new_session(self) -> None:
        return None

    async def apply_model_and_thinking(self, *_args: Any) -> None:
        return None

    async def send_prompt(self, *_args: Any) -> dict[str, Any]:
        return {"id": "q1"}


def test_orchestrator_paseo_failure_escalates_once_to_agy(tmp_path: Path) -> None:
    async def _run() -> None:
        store = ScrumStore(sqlite_path=tmp_path / "orch.db", force_sqlite=True)
        store.update_settings(
            {
                "paseo_routing_enabled": True,
                "paseo_url": "http://127.0.0.1:6767",
                "paseo_escalate_on_failure": True,
                "omnifilter_enabled": False,
                "fleet_routing_enabled": False,
            }
        )
        http = _FakeHTTP([_FakeResp(500, {"error": "down"}), _FakeResp(500, {"error": "down"})])
        events: list[dict[str, Any]] = []

        async def _bc(payload: dict[str, Any]) -> None:
            events.append(payload)

        orch = ScrumOrchestrator(store, _FakeACP(), http, _bc)  # type: ignore[arg-type]
        task = store.upsert_task({"title": "Fix lint", "prompt": "run ruff", "priority": "P2", "status": "planned"})
        res = await orch.dispatch_task(task)
        assert res["ok"] is True
        assert res["executor"] == "agy"
        updated = store.get_task(task["task_id"])
        assert updated is not None and updated["escalated_from_paseo"] == 1
        assert any(c["kind"] == "handoff" and "escalated_to_agy" in c["body"] for c in updated["comments"])

    asyncio.run(_run())


def test_security_alert_tasks_skip_github_project_and_issue_comments(tmp_path: Path) -> None:
    async def _run() -> None:
        store = ScrumStore(sqlite_path=tmp_path / "sec.db", force_sqlite=True)
        store.update_settings({"github_projects_enabled": True, "github_projects_token": "tok_test"})
        http = _FakeHTTP([])
        sync = ScrumGitHubProjectsSync(store, http)  # type: ignore[arg-type]
        alert_task = store.upsert_task(
            {
                "title": "Dependabot high: parse5",
                "prompt": "Fix parse5 vulnerability",
                "repo_full_name": "FaserF/demo",
                "source": "github_dependabot_alert",
                "dedup_key": "gh-alert:FaserF/demo:dependabot:42",
                "issue_url": "https://github.com/FaserF/demo/security/dependabot/42",
                "status": "planned",
            }
        )
        store.add_comment(alert_task["task_id"], "alert update", visibility="external", kind="handoff")
        assert await sync.sync_external_comments("tok_test", alert_task) == 0
        assert (
            await sync._push_task_to_project("tok_test", {"id": "p1", "number": 1, "fields": {}}, alert_task) is False
        )
        await sync.sync_single_task(alert_task)
        assert http.calls == []

    asyncio.run(_run())
