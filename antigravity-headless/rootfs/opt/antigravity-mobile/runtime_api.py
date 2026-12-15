"""Shared runtime API handlers used by both the Ingress server and the :8091 status server."""

from __future__ import annotations

from typing import Any

from proactive_engine import ProactiveEngine, compute_next_run_ts
from runtime_store import RuntimeStore


def handle_runtime_get(
    store: RuntimeStore, path: str, query: dict[str, str] | None = None
) -> tuple[int, dict[str, Any]]:
    """Handle GET /threads, /routines, /checkpoints, /diagnostics/latest."""
    q = query or {}
    if path in ("/threads", "/api/threads"):
        return 200, {"threads": store.list_threads()}
    if path in ("/routines", "/api/routines"):
        return 200, {"routines": store.list_routines()}
    if path in ("/checkpoints", "/api/checkpoints"):
        sid = str(q.get("session_id") or "").strip() or None
        return 200, {"checkpoints": store.list_checkpoints(session_id=sid)}
    if path in ("/diagnostics/latest", "/api/diagnostics/latest"):
        return 200, {"diagnosis": store.latest_diagnosis()}
    return 404, {"error": "not_found"}


async def handle_runtime_post(
    store: RuntimeStore,
    path: str,
    body: dict[str, Any] | None,
    *,
    engine: ProactiveEngine | None = None,
    default_session_id: str | None = None,
) -> tuple[int, dict[str, Any]]:
    """Handle POST /threads, /routines, /checkpoints, /maintenance/cleanup."""
    data = body or {}
    if path in ("/threads", "/api/threads"):
        prompt = str(data.get("prompt") or "").strip()
        if not prompt:
            return 400, {"error": "missing_prompt"}
        title = str(data.get("title") or "Background Thread").strip()
        parent_sid = str(data.get("session_id") or "").strip() or None
        if engine is not None:
            thr = await engine.dispatch_thread(title=title, prompt=prompt, parent_session_id=parent_sid)
        else:
            thr = store.create_thread(title=title, prompt=prompt, parent_session_id=parent_sid)
        return 200, {"ok": True, "thread": thr}

    if path in ("/routines", "/api/routines"):
        prompt = str(data.get("prompt") or "").strip()
        if not prompt:
            return 400, {"error": "missing_prompt"}
        stype = str(data.get("schedule_type") or "interval").strip()
        sexpr = str(data.get("schedule_expr") or "3600").strip()
        next_ts, _ = compute_next_run_ts(stype, sexpr)
        rtn = store.create_routine(
            name=str(data.get("name") or "Proactive Routine").strip(),
            schedule_expr=sexpr,
            prompt=prompt,
            schedule_type=stype,
            precheck_type=str(data.get("precheck_type") or "always").strip(),
            precheck_target=str(data.get("precheck_target") or "").strip(),
            next_run_ts=next_ts,
        )
        return 200, {"ok": True, "routine": rtn}

    if path in ("/checkpoints", "/api/checkpoints"):
        summary = str(data.get("summary") or "").strip()
        if not summary:
            return 400, {"error": "missing_summary"}
        sid = str(data.get("session_id") or default_session_id or "default").strip()
        open_items = data.get("open_items")
        chk = store.save_checkpoint(sid, summary, open_items if isinstance(open_items, list) else None)
        return 200, {"ok": True, "checkpoint": chk}

    if path in ("/maintenance/cleanup", "/api/maintenance/cleanup"):
        pruned = store.cleanup()
        return 200, {"ok": True, "pruned": pruned}

    return 404, {"error": "not_found"}


def handle_runtime_delete(store: RuntimeStore, routine_id: str) -> tuple[int, dict[str, Any]]:
    """Handle DELETE /routines/{id}."""
    deleted = store.delete_routine(routine_id)
    return (200 if deleted else 404), {"ok": deleted}
