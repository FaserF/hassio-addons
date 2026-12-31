"""Contract tests for Android AVF HTTP API FastAPI parity."""

from __future__ import annotations

import json
import sys
import threading
import urllib.error
import urllib.request
from collections.abc import Iterator
from http.server import HTTPServer
from pathlib import Path
from typing import Any

import pytest

ADDON_DIR = Path(__file__).resolve().parents[1]
ANDROID_BIN = ADDON_DIR / "android" / "bin"


def _load_api_module() -> Any:
    if str(ANDROID_BIN) not in sys.path:
        sys.path.insert(0, str(ANDROID_BIN))
    import agy_android_api

    return agy_android_api


@pytest.fixture
def api_server(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> Iterator[tuple[str, Path, Path]]:
    state_dir = tmp_path / "state"
    cli_dir = tmp_path / "cli"
    install_root = tmp_path / "install"
    workspace_dir = tmp_path / "workspace"
    cfg_env = tmp_path / "config.env"
    settings_json = tmp_path / "settings.json"
    (install_root / "current").mkdir(parents=True)
    (install_root / "current" / "VERSION").write_text("1.9.0\n", encoding="utf-8")
    workspace_dir.mkdir(parents=True)
    (cli_dir / "brain" / "sess-1" / ".system_generated" / "logs").mkdir(parents=True)
    (cli_dir / "brain" / "sess-1" / "metadata.json").write_text(
        json.dumps({"title": "Alpha Session", "project": "hassio-addons", "updatedAt": "2026-12-01T00:00:00Z"}),
        encoding="utf-8",
    )
    (cli_dir / "brain" / "sess-1" / ".system_generated" / "logs" / "transcript_full.jsonl").write_text(
        json.dumps({"role": "user", "content": "hello"}) + "\n",
        encoding="utf-8",
    )
    (cli_dir / "brain" / "sess-2").mkdir(parents=True)
    (cli_dir / "brain" / "sess-2" / "metadata.json").write_text(
        json.dumps({"title": "Beta Session", "project": "hassio-addons", "updatedAt": "2026-12-02T00:00:00Z"}),
        encoding="utf-8",
    )
    (cli_dir / "summaries").mkdir(parents=True)
    (cli_dir / "summaries" / "orphan-1.json").write_text("{}", encoding="utf-8")
    (cli_dir / "summaries" / "sess-1.json").write_text("{}", encoding="utf-8")

    state_dir.mkdir(parents=True)
    (state_dir / "pending_permissions.json").write_text(
        json.dumps([{"request_id": "perm-1", "kind": "permission", "options": [{"optionId": "allow_once"}]}]),
        encoding="utf-8",
    )

    monkeypatch.setenv("AGY_STATE_DIR", str(state_dir))
    monkeypatch.setenv("AGY_CLI_DATA_DIR", str(cli_dir))
    monkeypatch.setenv("AGY_CONFIG_ENV", str(cfg_env))
    monkeypatch.setenv("AGY_SETTINGS_JSON", str(settings_json))
    monkeypatch.setenv("AGY_CAPABILITIES_CACHE", str(tmp_path / "caps.json"))
    monkeypatch.delenv("AGY_API_TOKEN", raising=False)

    mod = _load_api_module()

    def _fake_auth(args: list[str], timeout: int = 30) -> dict[str, Any]:
        _ = timeout
        cmd = args[0] if args else ""
        if cmd == "list":
            return {
                "ok": True,
                "accounts": [
                    {
                        "id": "a1",
                        "email": "one@example.com",
                        "alias": "primary",
                        "active": True,
                        "auth_method": "oauth",
                        "plan": "ultra",
                        "usage": {
                            "five_hour": {"remaining_percent": 80, "resets_at": "2026-12-31T20:00:00Z"},
                            "weekly": {"remaining_percent": 65, "resets_at": "2027-01-05T00:00:00Z"},
                        },
                    }
                ],
            }
        if cmd == "status":
            return {"ok": True, "slot": "slot-1", "session_flag": "--session"}
        if cmd in ("switch", "rotate", "alias", "clean", "export", "remove", "login"):
            return {"ok": True, "cmd": cmd, "args": args}
        return {"ok": False, "error": "unsupported"}

    monkeypatch.setattr(mod, "_run_agy_auth", _fake_auth)
    monkeypatch.setattr(mod, "detect_cli_version", lambda: "1.2.3")
    monkeypatch.setattr(
        mod, "check_os_updates", lambda *, force=False: {"ok": True, "force": force, "pending_count": 2}
    )
    monkeypatch.setattr(mod, "install_os_updates", lambda: {"ok": True, "installed": 2})
    monkeypatch.setattr(mod, "load_cached_os_updates", lambda: {"pending_count": 1, "updates": []})
    caps_cache = tmp_path / "caps.json"
    caps_cache.write_text(
        json.dumps(
            {
                "version": "1.2.3",
                "efforts": ["low", "medium", "high"],
                "modes": ["auto", "plan"],
                "flags": [],
                "subcommands": [],
                "models": ["gemini-pro"],
                "runtime": "android17_debian",
            }
        ),
        encoding="utf-8",
    )
    import agy_android_ops

    monkeypatch.setattr(agy_android_ops.shutil, "which", lambda _cmd: None)

    server = HTTPServer(("127.0.0.1", 0), mod.create_handler(install_root, workspace_dir))
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    try:
        yield f"http://127.0.0.1:{port}", state_dir, cli_dir
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def _req(
    base_url: str,
    method: str,
    path: str,
    body: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
) -> tuple[int, dict[str, Any]]:
    data = json.dumps(body).encode("utf-8") if body is not None else None
    hdrs = {"Content-Type": "application/json", **(headers or {})}
    req = urllib.request.Request(f"{base_url}{path}", data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def test_accounts_endpoints_parity(api_server: tuple[str, Path, Path]) -> None:
    base, _, _ = api_server
    code, data = _req(base, "GET", "/api/accounts/quotas?force=1")
    assert code == 200 and data["ok"] is True
    assert data["active_account"] == "one@example.com"
    assert data["account_quotas"]["one@example.com"]["gemini_5h_pct"] == 80

    code, data = _req(base, "POST", "/api/accounts/switch", {"email": "one@example.com", "model_family": "claude"})
    assert code == 200 and data["active_model_family"] == "claude"

    code, data = _req(base, "POST", "/api/accounts/switch", {})
    assert code == 400 and data["error"] == "missing_email"

    code, data = _req(base, "POST", "/api/accounts/rotate", {"force": True})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/accounts/pin", {"email": "one@example.com", "pin_mode": "auto_return"})
    assert code == 200 and data["policy"]["preferred_account"] == "one@example.com"

    code, data = _req(base, "GET", "/api/accounts/pin")
    assert code == 200 and data["policy"]["pin_mode"] == "auto_return"

    code, data = _req(base, "POST", "/api/accounts/alias", {"email": "one@example.com", "alias": "work"})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/accounts/clean", {"dry_run": True})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/accounts/export", {"queries": ["one@example.com"]})
    assert code == 200 and "warning" in data

    code, data = _req(base, "POST", "/api/accounts/tos/recheck", {"email": "one@example.com", "manual_unban": True})
    assert code == 200 and data["recovered"] is True

    code, data = _req(base, "POST", "/api/accounts/family-groups", {"groups": {"fam": ["one@example.com"]}})
    assert code == 200 and data["groups"]["fam"] == ["one@example.com"]

    code, data = _req(base, "GET", "/api/accounts/family-groups")
    assert code == 200 and data["groups"]["fam"] == ["one@example.com"]

    code, data = _req(base, "POST", "/api/accounts/tiers", {"email": "one@example.com", "plan_tier": "ultra"})
    assert code == 200 and data["tiers"]["one@example.com"]["plan_tier"] == "ultra"

    code, data = _req(base, "GET", "/api/accounts/tiers")
    assert code == 200 and "one@example.com" in data["tiers"]

    code, data = _req(base, "POST", "/api/accounts/tiers/sync-omniroute", {})
    assert code == 502 and data["ok"] is False

    code, data = _req(base, "POST", "/api/accounts/logout", {"email": "one@example.com"})
    assert (
        code == 200 and data["cmd"] == "remove" and data["args"] == ["remove", "one@example.com", "--logout", "--yes"]
    )

    code, data = _req(base, "POST", "/api/accounts/logout", {})
    assert (
        code == 200 and data["cmd"] == "remove" and data["args"] == ["remove", "one@example.com", "--logout", "--yes"]
    )


def test_sessions_and_projects_parity(api_server: tuple[str, Path, Path]) -> None:
    base, _, cli_dir = api_server
    code, data = _req(base, "GET", "/api/projects")
    assert code == 200 and data["projects"][0]["name"] == "hassio-addons"

    code, data = _req(base, "GET", "/api/sessions?q=alpha")
    assert code == 200 and data["total"] == 1 and data["sessions"][0]["id"] == "sess-1"

    code, data = _req(base, "GET", "/api/sessions/sess-1")
    assert code == 200 and data["messages"][0]["content"] == "hello"

    code, data = _req(base, "DELETE", "/api/sessions/%2E")
    assert code == 400 and data["error"] == "invalid_session_id"

    code, data = _req(base, "PATCH", "/api/sessions/sess-1", {"pinned": True, "title": "Renamed"})
    assert code == 200 and data["annotations"]["title"] == "Renamed"

    code, data = _req(base, "POST", "/api/sessions/sess-1/compact", {})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/sessions/sess-1/answer", {"text": "Proceed"})
    assert code == 501 and data["error"] == "answer_dispatch_unavailable"

    code, data = _req(base, "POST", "/api/sessions/sess-1/cancel", {})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/sessions/sess-1/handoff", {"target": "dell"})
    assert code == 200 and data["status"] == "queued"

    code, data = _req(base, "POST", "/api/sessions/ha-chat/rotate", {"project": "hassio-addons", "keep": 1})
    assert code == 501 and data["error"] == "session_rotation_requires_acp"

    code, data = _req(base, "POST", "/api/sessions/cleanup", {"dry_run": True, "older_than_days": 0})
    assert code == 200 and data["candidates"] == []

    code, data = _req(
        base,
        "POST",
        "/api/sessions/cleanup",
        {"dry_run": False, "older_than_days": 1, "ingest_to_pgvector": True, "require_ingest_success": True},
    )
    assert code == 501 and data["error"] == "pgvector_ingest_unavailable"
    assert (cli_dir / "brain" / "sess-1").exists()

    code, data = _req(base, "DELETE", "/api/sessions/project/hassio-addons/prune?keep=1")
    assert code == 200 and data["kept"] == 1 and data["pruned"] == ["sess-1"]
    assert not (cli_dir / "brain" / "sess-1").exists()

    code, data = _req(base, "DELETE", "/api/sessions/sess-2")
    assert code == 200 and data["ok"] is True
    assert not (cli_dir / "brain" / "sess-2").exists()


def test_permissions_recovery_os_updates_and_capabilities(api_server: tuple[str, Path, Path]) -> None:
    base, _, cli_dir = api_server
    code, data = _req(base, "GET", "/api/capabilities")
    assert code == 200 and data["runtime"] == "android17_debian" and "efforts" in data

    code, data = _req(base, "GET", "/api/models")
    assert code == 200 and "modes" in data and "thoughtLevels" in data

    code, data = _req(base, "GET", "/api/permissions")
    assert code == 200 and data["count"] == 1

    code, data = _req(base, "POST", "/api/permissions/perm-1/respond", {"decision": "allow"})
    assert code == 501 and data["error"] == "permission_delivery_unavailable"

    code, data = _req(base, "GET", "/api/permissions")
    assert code == 200 and data["count"] == 1

    code, data = _req(base, "POST", "/api/permissions/ask_abc/respond", {"reply_text": "yes"})
    assert code == 501 and data["error"] == "permission_delivery_unavailable"

    code, data = _req(base, "POST", "/resume", {"session_id": "sess-1"})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/config/auto-resume", {"enabled": False})
    assert code == 200 and data["auto_resume"] is False

    code, data = _req(base, "POST", "/api/recovery/action", {"session_id": "sess-1", "action": "switch"})
    assert code == 200 and data["execution"]["ok"] is True

    code, data = _req(base, "POST", "/api/recovery/action", {"session_id": "sess-1", "action": "invalid"})
    assert code == 400 and data["error"] == "invalid_action"

    code, data = _req(base, "POST", "/api/cleanup-orphans", {})
    assert code == 200 and data["pruned"] == 1
    assert not (cli_dir / "summaries" / "orphan-1.json").exists()

    code, data = _req(base, "GET", "/api/os-updates")
    assert code == 200 and data["pending_count"] == 1

    code, data = _req(base, "POST", "/api/os-updates/check", {})
    assert code == 200 and data["pending_count"] == 2

    code, data = _req(base, "POST", "/api/os-updates/install", {})
    assert code == 200 and data["installed"] == 2

    code, data = _req(base, "POST", "/api/restart", {})
    assert code == 501 and data["error"] == "restart_unavailable"


def test_auth_and_invalid_json_and_sse(api_server: tuple[str, Path, Path], monkeypatch: pytest.MonkeyPatch) -> None:
    base, _, _ = api_server
    with urllib.request.urlopen(f"{base}/api/events/stream", timeout=5) as resp:
        assert resp.status == 200
        assert "text/event-stream" in resp.headers.get("Content-Type", "")
        assert b'"type":"ready"' in resp.read()

    monkeypatch.setenv("AGY_API_TOKEN", "secret-token")
    code, data = _req(base, "GET", "/api/health")
    assert code == 200 and data["status"] == "healthy"

    code, data = _req(base, "GET", "/api/sessions")
    assert code == 401 and data["error"] == "unauthorized"

    code, data = _req(base, "GET", "/api/sessions/sess-1")
    assert code == 401 and data["error"] == "unauthorized"

    code, data = _req(base, "GET", "/api/sessions", headers={"Authorization": "Bearer secret-token"})
    assert code == 200 and data["ok"] is True

    code, data = _req(base, "POST", "/api/restart", {})
    assert code == 401 and data["error"] == "unauthorized"

    code, data = _req(base, "PATCH", "/api/sessions/sess-1", {"pinned": True})
    assert code == 401 and data["error"] == "unauthorized"

    code, data = _req(base, "DELETE", "/api/sessions/sess-1")
    assert code == 401 and data["error"] == "unauthorized"

    code, data = _req(base, "POST", "/api/restart", {}, headers={"Authorization": "Bearer secret-token"})
    assert code == 501 and data["error"] == "restart_unavailable"

    req = urllib.request.Request(
        f"{base}/api/restart",
        data=b"{bad json",
        headers={"Content-Type": "application/json", "Authorization": "Bearer secret-token"},
        method="POST",
    )
    with pytest.raises(urllib.error.HTTPError) as exc_info:
        urllib.request.urlopen(req, timeout=5)
    assert exc_info.value.code == 400


def test_db_summaries_transcript_and_running_delete_guard(api_server: tuple[str, Path, Path]) -> None:
    import os
    import sqlite3
    from datetime import UTC, datetime

    base, _, cli_dir = api_server
    db_path = cli_dir / "conversation_summaries.db"
    now_iso = datetime.now(UTC).isoformat()
    conn = sqlite3.connect(db_path)
    conn.execute(
        "CREATE TABLE conversation_summaries ("
        "conversation_id TEXT, title TEXT, preview TEXT, step_count INTEGER, "
        "last_modified_time TEXT, workspace_uris TEXT, status TEXT, project_id TEXT, agent_name TEXT)"
    )
    conn.execute(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        ("run-1", "Active Run", "running", 3, now_iso, "[]", "RUNNING", "proj-x", ""),
    )
    conn.execute(
        "INSERT INTO conversation_summaries VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
        ("db-only", "DB Only Chat", "preview", 2, now_iso, "[]", "IDLE", "proj-x", ""),
    )
    conn.commit()
    conn.close()

    run_dir = cli_dir / "brain" / "run-1" / ".system_generated" / "logs"
    run_dir.mkdir(parents=True)
    transcript = run_dir / "transcript.jsonl"
    transcript.write_text(json.dumps({"role": "user", "text": "from transcript"}) + "\n", encoding="utf-8")
    old_ts = 1_600_000_000
    os.utime(cli_dir / "brain" / "run-1", (old_ts, old_ts))

    code, data = _req(base, "GET", "/api/sessions?project=proj-x")
    assert code == 200 and {s["id"] for s in data["sessions"]} == {"run-1", "db-only"}

    code, data = _req(base, "GET", "/api/sessions/run-1")
    assert code == 200 and data["messages"][0]["text"] == "from transcript"

    code, data = _req(base, "DELETE", "/api/sessions/run-1")
    assert code == 409 and data["error"] == "session_running"

    code, data = _req(base, "POST", "/api/sessions/cleanup", {"dry_run": True, "older_than_days": 7})
    assert code == 200 and "run-1" not in data["candidates"]

    # Prune db-only session removes .db*, .pbtxt, and conversation_summaries row
    convs_dir = cli_dir / "conversations"
    ann_dir = cli_dir / "annotations"
    convs_dir.mkdir(parents=True, exist_ok=True)
    ann_dir.mkdir(parents=True, exist_ok=True)
    for ext in (".db", ".db-wal", ".db-shm"):
        (convs_dir / f"db-only{ext}").write_bytes(b"stub")
    (ann_dir / "db-only.pbtxt").write_text("title: db-only\n", encoding="utf-8")
    code, data = _req(base, "DELETE", "/api/sessions/db-only")
    assert code == 200 and data["ok"] is True
    for ext in (".db", ".db-wal", ".db-shm"):
        assert not (convs_dir / f"db-only{ext}").exists()
    assert not (ann_dir / "db-only.pbtxt").exists()
    check_conn = sqlite3.connect(str(db_path))
    row_count = check_conn.execute(
        "SELECT COUNT(*) FROM conversation_summaries WHERE conversation_id = ?",
        ("db-only",),
    ).fetchone()[0]
    check_conn.close()
    assert row_count == 0


def test_accounts_login_rejects_invalid_cli_args(
    api_server: tuple[str, Path, Path],
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    import agy_android_accounts

    base, _, _ = api_server
    monkeypatch.setattr(agy_android_accounts.shutil, "which", lambda _cmd: "/usr/bin/agy-auth")

    for field, bad_val in (
        ("alias", "--exec=sh"),
        ("project", "--bad-project"),
        ("region", "us;id"),
    ):
        code, data = _req(base, "POST", "/api/accounts/login", {"action": "start", field: bad_val})
        assert code == 400 and data["error"] == "invalid_argument" and data["field"] == field
