"""Scrum autonomy, comments, handoff, and GitHub Projects MCP tools for the add-on."""

from __future__ import annotations

import time
from typing import Any

from scrum_router import format_swarm_handoff


def register_scrum_mcp_tools(core: Any, app_state_getter: Any) -> None:
    """Register extended Scrum Swarm & comment MCP tools on McpServerCore."""

    @core.tool(
        "agy_scrum_claim_task",
        "Claim a Scrum task for execution by an agent and post a Swarm Handoff comment.",
        {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "agent_id": {"type": "string", "default": "agy"},
                "branch_name": {"type": "string"},
            },
            "required": ["task_id"],
        },
        read_only=False,
        category="scrum",
    )
    async def _claim(args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        store = getattr(st, "scrum_store", None)
        orch = getattr(st, "scrum_orchestrator", None)
        if store is None:
            return {"ok": False, "error": "scrum_store_unavailable"}
        tid = str(args.get("task_id") or "").strip()
        existing = store.get_task(tid)
        if not existing:
            return {"ok": False, "error": "task_not_found"}
        agent_id = str(args.get("agent_id") or "agy").strip()
        patch: dict[str, Any] = {
            "task_id": tid,
            "status": "running",
            "claimed_by": agent_id,
            "last_heartbeat_at": time.time(),
        }
        if args.get("branch_name"):
            patch["branch_name"] = str(args["branch_name"]).strip()
        task = store.upsert_task(patch)
        handoff = format_swarm_handoff(
            task,
            stage="claimed",
            agent=agent_id,
            summary=f"Claimed task `{task.get('title', tid)}` and started execution.",
            branch_name=str(task.get("branch_name") or ""),
        )
        store.add_comment(tid, handoff, author=agent_id, visibility="external", kind="handoff")
        if orch is not None:
            await orch.broadcast_state()
        return {"ok": True, "task": store.get_task(tid)}

    @core.tool(
        "agy_scrum_report_progress",
        "Report live progress heartbeat on a Scrum task.",
        {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "summary": {"type": "string"},
                "branch_name": {"type": "string"},
                "visibility": {"type": "string", "enum": ["internal", "external"], "default": "internal"},
            },
            "required": ["task_id", "summary"],
        },
        read_only=False,
        category="scrum",
    )
    async def _progress(args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        store = getattr(st, "scrum_store", None)
        orch = getattr(st, "scrum_orchestrator", None)
        if store is None:
            return {"ok": False, "error": "scrum_store_unavailable"}
        tid = str(args.get("task_id") or "").strip()
        existing = store.get_task(tid)
        if not existing:
            return {"ok": False, "error": "task_not_found"}
        summary = str(args.get("summary") or "").strip()[:500]
        patch: dict[str, Any] = {
            "task_id": tid,
            "progress_summary": summary,
            "last_heartbeat_at": time.time(),
        }
        if args.get("branch_name"):
            patch["branch_name"] = str(args["branch_name"]).strip()
        task = store.upsert_task(patch)
        vis = str(args.get("visibility") or "internal").lower()
        if vis not in ("internal", "external"):
            vis = "internal"
        store.add_comment(tid, summary, author=str(task.get("claimed_by") or "agent"), visibility=vis, kind="progress")
        if orch is not None:
            await orch.broadcast_state()
        return {"ok": True, "task": store.get_task(tid)}

    @core.tool(
        "agy_scrum_post_comment",
        "Post an internal (local-only) or external (GitHub-synced) comment on a Scrum task.",
        {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "body": {"type": "string"},
                "visibility": {"type": "string", "enum": ["internal", "external"], "default": "internal"},
                "kind": {"type": "string", "default": "note"},
                "author": {"type": "string", "default": "agent"},
            },
            "required": ["task_id", "body"],
        },
        read_only=False,
        category="scrum",
    )
    async def _post_comment(args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        store = getattr(st, "scrum_store", None)
        orch = getattr(st, "scrum_orchestrator", None)
        gh_sync = getattr(st, "scrum_github_sync", None)
        if store is None:
            return {"ok": False, "error": "scrum_store_unavailable"}
        tid = str(args.get("task_id") or "").strip()
        task = store.get_task(tid)
        if not task:
            return {"ok": False, "error": "task_not_found"}
        comment = store.add_comment(
            tid,
            str(args.get("body") or ""),
            author=str(args.get("author") or "agent"),
            visibility=str(args.get("visibility") or "internal"),
            kind=str(args.get("kind") or "note"),
        )
        if comment.get("visibility") == "external" and gh_sync is not None:
            await gh_sync.sync_single_task(task)
        if orch is not None:
            await orch.broadcast_state()
        return {"ok": True, "comment": comment}

    @core.tool(
        "agy_scrum_complete_task",
        "Complete or move a Scrum task to in_review with optional PR link and external Swarm Handoff.",
        {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "status": {"type": "string", "enum": ["in_review", "done", "failed"], "default": "done"},
                "branch_name": {"type": "string"},
                "pr_url": {"type": "string"},
                "pr_number": {"type": "integer"},
                "summary": {"type": "string"},
                "next_action": {"type": "string"},
            },
            "required": ["task_id"],
        },
        read_only=False,
        category="scrum",
    )
    async def _complete(args: dict[str, Any]) -> dict[str, Any]:
        st = app_state_getter()
        store = getattr(st, "scrum_store", None)
        orch = getattr(st, "scrum_orchestrator", None)
        gh_sync = getattr(st, "scrum_github_sync", None)
        if store is None:
            return {"ok": False, "error": "scrum_store_unavailable"}
        tid = str(args.get("task_id") or "").strip()
        if not store.get_task(tid):
            return {"ok": False, "error": "task_not_found"}
        status = str(args.get("status") or "done").lower()
        if status not in ("in_review", "done", "failed"):
            status = "done"
        patch: dict[str, Any] = {"task_id": tid, "status": status, "last_heartbeat_at": time.time()}
        for k in ("branch_name", "pr_url", "pr_number"):
            if args.get(k) not in (None, ""):
                patch[k] = args[k]
        if args.get("summary"):
            patch["progress_summary"] = str(args["summary"])[:500]
        task = store.upsert_task(patch)
        handoff = format_swarm_handoff(
            task,
            stage=status,
            agent=str(task.get("claimed_by") or task.get("resolved_executor") or "agent"),
            summary=str(args.get("summary") or f"Task transitioned to `{status}`."),
            next_action=str(args.get("next_action") or ""),
            branch_name=str(task.get("branch_name") or ""),
            pr_url=str(task.get("pr_url") or ""),
        )
        store.add_comment(tid, handoff, author="agent", visibility="external", kind="handoff")
        if gh_sync is not None:
            await gh_sync.sync_single_task(task)
        if orch is not None:
            await orch.broadcast_state()
        return {"ok": True, "task": store.get_task(tid)}

    @core.tool(
        "agy_scrum_github_sync",
        "Trigger bidirectional sync between AGY Scrum and GitHub Projects v2.",
        read_only=False,
        category="scrum",
    )
    async def _gh_sync(_args: dict[str, Any]) -> dict[str, Any]:
        gh_sync = getattr(app_state_getter(), "scrum_github_sync", None)
        if gh_sync is None:
            return {"ok": False, "error": "github_sync_unavailable"}
        return await gh_sync.sync_now()
