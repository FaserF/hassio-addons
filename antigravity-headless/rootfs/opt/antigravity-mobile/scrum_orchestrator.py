"""24/7 Scrum dispatcher, Paseo/AGY smart router, QuotaNap gate, Swarm Handoffs, and recovery."""

from __future__ import annotations

import json
import logging
import os
import time
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any

import aiohttp
from prompt_prefilter import check_omniroute_available, prefilter_prompt
from quota_recovery import QuotaRecoveryManager, is_quota_error
from scrum_router import (
    choose_executor,
    dispatch_to_paseo,
    format_swarm_handoff,
    forward_task_to_peer,
    poll_paseo_session,
    resolve_paseo_credentials,
    resolve_target_node,
)
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.scrum_orchestrator")


def _wrap_autonomy_prompt(task: dict[str, Any], prompt: str) -> str:
    """Apply skill preset prefix and branch/PR autonomy guardrails to outgoing prompts."""
    out = prompt.strip()
    preset = str(task.get("skill_preset") or "").strip()
    if preset and not out.startswith(preset):
        out = f"{preset}\n{out}"
    mode = str(task.get("autonomy_mode") or "branch_pr").strip().lower()
    tid = str(task.get("task_id") or "")
    if mode == "branch_pr" and tid:
        branch = str(task.get("branch_name") or f"scrum/{tid}")
        out += (
            f"\n\n[Scrum Autonomy Contract · {tid}]\n"
            f"- Work on feature branch `{branch}` (never force-push `main`/`master`).\n"
            "- Run relevant linters/tests, open a PR, and report completion via `agy_scrum_complete_task`."
        )
    src = str(task.get("source") or "")
    if src in {"github_dependabot_alert", "github_code_scanning_alert", "github_secret_scanning_alert"} or str(
        task.get("dedup_key") or ""
    ).startswith("gh-alert:"):
        alert_url = str(task.get("issue_url") or "")
        out += (
            "\n- Security Alert remediation: fix root cause on feature branch and reference "
            f"{alert_url or 'the GitHub Alert URL'} in the PR."
            "\n- Only dismiss an alert if no upstream patch exists and usage is verified absent."
            "\n- NEVER output, log, or commit raw secret values."
        )
    return out


def _sync_local_backlog(repo_path: str, task_id: str, status: str) -> None:
    """Best-effort update of existing .faserf-swarm/backlog.json (never creates tracked files)."""
    if not repo_path:
        return
    bf = Path(repo_path) / ".faserf-swarm" / "backlog.json"
    if not bf.is_file():
        return
    try:
        data = json.loads(bf.read_text(encoding="utf-8"))
        items = data.get("items") if isinstance(data, dict) else (data if isinstance(data, list) else [])
        changed = False
        for item in items:
            if isinstance(item, dict) and str(item.get("scrum_task_id") or item.get("id") or "") == task_id:
                item["status"] = status
                item["updated_at"] = time.time()
                changed = True
        if changed:
            bf.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    except (OSError, ValueError) as exc:
        logger.debug("Skipping backlog.json sync for %s: %s", repo_path, exc)


class ScrumOrchestrator:
    """Coordinates Scrum tasks, Paseo/AGY routing, QuotaNap gating, Swarm Handoffs, and recovery."""

    def __init__(
        self,
        store: ScrumStore,
        acp_client: Any,
        http_client: aiohttp.ClientSession,
        broadcast_cb: Callable[[dict[str, Any]], Awaitable[None]],
        *,
        quotanap_engine: Any = None,
        github_sync: Any = None,
    ) -> None:
        self.store = store
        self.acp_client = acp_client
        self.http_client = http_client
        self.broadcast_cb = broadcast_cb
        self.quotanap_engine = quotanap_engine
        self.github_sync = github_sync
        self.recovery = QuotaRecoveryManager(store, acp_client)
        self._dispatch_lock = False
        self.acp_client.add_turn_callback(self._on_acp_turn_event)

    def quotanap_light(self) -> str:
        if self.quotanap_engine is None:
            return "green"
        return str(getattr(getattr(self.quotanap_engine, "state", None), "traffic_light", "green") or "green").lower()

    def local_node(self) -> str:
        return str(os.environ.get("AGY_NODE") or "standalone").strip().lower()

    async def _sync_gh_safe(self, task: dict[str, Any]) -> None:
        if self.github_sync is None:
            return
        try:
            await self.github_sync.sync_single_task(task)
        except Exception as exc:  # noqa: BLE001
            logger.debug("GitHub single-task sync skipped: %s", exc)

    def _add_handoff(self, task: dict[str, Any], stage: str, agent: str, summary: str, **extra: Any) -> None:
        body = format_swarm_handoff(task, stage=stage, agent=agent, summary=summary, **extra)
        self.store.add_comment(str(task["task_id"]), body, author=agent, visibility="external", kind="handoff")

    async def broadcast_state(self) -> None:
        """Broadcast full Scrum board state to all connected WebSocket clients."""
        paseo_url, _ = resolve_paseo_credentials(self.store.get_settings())
        await self.broadcast_cb(
            {
                "type": "scrum_update",
                "tasks": self.store.list_tasks(),
                "settings": self.store.get_settings(),
                "dbBackend": self.store.backend_info(),
                "quotanapLight": self.quotanap_light(),
                "localNode": self.local_node(),
                "paseoAvailable": bool(paseo_url),
            }
        )

    async def _on_acp_turn_event(self, event: dict[str, Any]) -> None:
        """React immediately when an ACP turn finishes or errors."""
        ev_type = event.get("event")
        sid = str(event.get("sessionId") or "")
        running_tasks = [t for t in self.store.list_tasks(status="running") if t.get("session_id") == sid]

        if ev_type == "turn_end":
            stop_reason = str(event.get("stopReason") or "end_turn")
            new_status = "done" if stop_reason != "cancelled" else "planned"
            for task in running_tasks:
                updated = self.store.upsert_task(
                    {"task_id": task["task_id"], "status": new_status, "error_summary": ""}
                )
                _sync_local_backlog(str(updated.get("repo_path") or ""), str(updated["task_id"]), new_status)
                self._add_handoff(updated, new_status, "agy", f"ACP turn finished ({stop_reason}).")
                for sub in task.get("subtasks") or []:
                    if sub.get("status") == "queued_in_acp":
                        self.store.update_subtask(
                            sub["subtask_id"], status="done" if new_status == "done" else "pending"
                        )
                await self._sync_gh_safe(updated)
            await self.broadcast_state()
            await self.tick()
            return

        if ev_type == "turn_error":
            err_text = str(event.get("error") or "")
            last_prompt = str(event.get("lastPrompt") or "")
            settings = self.store.get_settings()
            active_task = running_tasks[0] if running_tasks else None
            task_id = active_task["task_id"] if active_task else None

            if is_quota_error(err_text) and settings.get("auto_quota_recovery", True):
                res = await self.recovery.handle_quota_exhausted(
                    self.http_client,
                    session_id=sid,
                    interrupted_prompt=last_prompt or str((active_task or {}).get("prompt") or ""),
                    task_id=task_id,
                )
                if active_task:
                    self.store.add_comment(
                        str(active_task["task_id"]),
                        f"Quota exhaustion recovery: {res}",
                        author="quotanap",
                        visibility="internal",
                        kind="quotanap",
                    )
                await self.broadcast_state()
                return

            if active_task:
                updated = self.store.upsert_task(
                    {"task_id": active_task["task_id"], "status": "failed", "error_summary": err_text[:500]}
                )
                self._add_handoff(
                    updated, "failed", "agy", f"Execution error: {err_text[:300]}", blockers=err_text[:200]
                )
                await self._sync_gh_safe(updated)
                await self.broadcast_state()

    async def add_subtask_and_enqueue(self, task_id: str, prompt: str) -> dict[str, Any]:
        task = self.store.get_task(task_id)
        if not task:
            raise ValueError("task_not_found")
        clean_prompt = prompt.strip()
        if not clean_prompt:
            raise ValueError("empty_prompt")
        settings = self.store.get_settings()
        if settings.get("omnifilter_enabled") and task.get("prefilter_mode") != "off":
            if await check_omniroute_available(self.http_client):
                pf = await prefilter_prompt(
                    self.http_client,
                    clean_prompt,
                    mode="compress",
                    model=str(settings.get("omnifilter_model") or "auto/smart"),
                    repo_path=str(task.get("repo_path") or ""),
                )
                if pf.get("ok") and pf.get("optimized"):
                    clean_prompt = str(pf["optimized"])
        sub = self.store.add_subtask(task_id, clean_prompt, status="pending")
        if task.get("status") == "running" and task.get("resolved_executor") != "paseo" and self.acp_client.connected:
            if task.get("session_id") and self.acp_client.active_session_id != task["session_id"]:
                try:
                    await self.acp_client.load_session(task["session_id"])
                except Exception as exc:  # noqa: BLE001
                    logger.debug("Could not switch session for subtask enqueue: %s", exc)
            res = await self.acp_client.send_prompt(clean_prompt)
            self.store.update_subtask(sub["subtask_id"], status="queued_in_acp", acp_queue_id=res.get("id"))
            sub = next(
                (
                    s
                    for s in (self.store.get_task(task_id) or {}).get("subtasks", [])
                    if s["subtask_id"] == sub["subtask_id"]
                ),
                sub,
            )
        await self.broadcast_state()
        return sub

    async def _forward_to_peer(self, task: dict[str, Any], target_node: str) -> dict[str, Any] | None:
        return await forward_task_to_peer(self.http_client, task, target_node)

    async def _poll_running_paseo_tasks(self, settings: dict[str, Any]) -> bool:
        paseo_url, paseo_key = resolve_paseo_credentials(settings)
        if not paseo_url:
            return False
        changed = False
        for task in self.store.list_tasks(status="running"):
            if task.get("resolved_executor") != "paseo":
                continue
            sid = str(task.get("paseo_session_id") or "").strip()
            if not sid:
                continue
            st = await poll_paseo_session(self.http_client, paseo_url, paseo_key, sid)
            state = str(st.get("state") or "").lower()
            if state in ("done", "completed", "succeeded"):
                updated = self.store.upsert_task({"task_id": task["task_id"], "status": "done", "error_summary": ""})
                _sync_local_backlog(str(updated.get("repo_path") or ""), str(updated["task_id"]), "done")
                self._add_handoff(updated, "done", "paseo", f"Paseo session {sid} completed.")
                await self._sync_gh_safe(updated)
                changed = True
            elif state in ("failed", "error", "cancelled", "canceled"):
                err = str(st.get("error") or f"paseo_{state}")[:400]
                updated = self.store.upsert_task({"task_id": task["task_id"], "status": "failed", "error_summary": err})
                self._add_handoff(updated, "failed", "paseo", f"Paseo session {sid} ended: {err}", blockers=err[:200])
                await self._sync_gh_safe(updated)
                changed = True
        return changed

    async def dispatch_task(self, task: dict[str, Any], *, _lock_held: bool = False) -> dict[str, Any]:
        """Dispatch a Scrum task via smart Paseo vs. AGY routing, QuotaNap gate, and Fleet routing."""
        if not _lock_held:
            if self._dispatch_lock:
                return {"ok": False, "error": "dispatch_busy"}
            self._dispatch_lock = True
            try:
                return await self.dispatch_task(task, _lock_held=True)
            finally:
                self._dispatch_lock = False
        settings = self.store.get_settings()
        prompt = str(task.get("prompt") or "").strip()
        if not prompt:
            return {"ok": False, "error": "empty_prompt"}

        paseo_url, paseo_key = resolve_paseo_credentials(settings)
        light = self.quotanap_light()
        executor, reason = choose_executor(task, settings, quotanap_light=light, paseo_available=bool(paseo_url))

        # Paseo path (high quota, lighter model) with 1x auto-escalation to AGY on failure
        if executor == "paseo":
            wrapped = _wrap_autonomy_prompt(task, prompt)
            p_res = await dispatch_to_paseo(self.http_client, paseo_url, paseo_key, {**task, "prompt": wrapped})
            if p_res.get("ok"):
                updated = self.store.upsert_task(
                    {
                        "task_id": task["task_id"],
                        "status": "running",
                        "resolved_executor": "paseo",
                        "paseo_session_id": str(p_res.get("session_id") or ""),
                        "progress_summary": f"Dispatched to Paseo ({reason})",
                        "error_summary": "",
                        "last_heartbeat_at": time.time(),
                    }
                )
                _sync_local_backlog(str(updated.get("repo_path") or ""), str(updated["task_id"]), "running")
                self._add_handoff(updated, "dispatched_paseo", "paseo", f"Dispatched to Paseo ({reason}).")
                await self._sync_gh_safe(updated)
                await self.broadcast_state()
                return {
                    "ok": True,
                    "task_id": task["task_id"],
                    "executor": "paseo",
                    "reason": reason,
                    "session_id": p_res.get("session_id"),
                }
            if settings.get("paseo_escalate_on_failure", True) and not bool(task.get("escalated_from_paseo")):
                updated = self.store.upsert_task(
                    {
                        "task_id": task["task_id"],
                        "status": "planned",
                        "escalated_from_paseo": 1,
                        "resolved_executor": "agy",
                        "error_summary": f"Paseo failed: {p_res.get('error', '')}"[:300],
                    }
                )
                self._add_handoff(
                    updated,
                    "escalated_to_agy",
                    "router",
                    f"Paseo dispatch failed ({p_res.get('error')}); escalating 1x to AGY.",
                )
                await self._sync_gh_safe(updated)
                await self.broadcast_state()
                return await self.dispatch_task(updated, _lock_held=True)
            updated = self.store.upsert_task(
                {
                    "task_id": task["task_id"],
                    "status": "failed",
                    "error_summary": str(p_res.get("error") or "paseo_failed")[:400],
                }
            )
            await self.broadcast_state()
            return {"ok": False, "executor": "paseo", "error": p_res.get("error")}

        # AGY path: QuotaNap red gate
        if settings.get("quotanap_gate_enabled", True) and light == "red" and self.quotanap_engine is not None:
            qn_state = getattr(self.quotanap_engine, "state", None)
            resume_ts = (
                getattr(qn_state, "next_wake_ts", None)
                or getattr(qn_state, "reset_at_ts", None)
                or (time.time() + 300.0)
            )
            updated = self.store.upsert_task(
                {
                    "task_id": task["task_id"],
                    "status": "paused_quota",
                    "resume_after": resume_ts,
                    "error_summary": "QuotaNap red gate active; waiting for reset or Paseo route.",
                }
            )
            self.store.add_comment(
                str(task["task_id"]),
                "Paused by QuotaNap red gate.",
                author="quotanap",
                visibility="internal",
                kind="quotanap",
            )
            await self.broadcast_state()
            return {"ok": False, "paused_quota": True, "reason": "quotanap_red"}

        # Optional fleet node forwarding
        if settings.get("fleet_routing_enabled", True):
            t_node = resolve_target_node(task, self.local_node())
            if t_node and t_node != self.local_node() and not str(task.get("target_node") or "").strip():
                fwd = await self._forward_to_peer(task, t_node)
                if fwd:
                    self.store.upsert_task(
                        {
                            "task_id": task["task_id"],
                            "target_node": t_node,
                            "status": "queued",
                            "progress_summary": f"Forwarded to fleet node {t_node}",
                        }
                    )
                    await self.broadcast_state()
                    return fwd

        pf_mode = str(task.get("prefilter_mode") or "auto")
        if (
            settings.get("omnifilter_enabled")
            and pf_mode != "off"
            and await check_omniroute_available(self.http_client)
        ):
            pf = await prefilter_prompt(
                self.http_client,
                prompt,
                mode="compress" if pf_mode == "compress" else "new_chat",
                model=str(settings.get("omnifilter_model") or "auto/smart"),
                repo_path=str(task.get("repo_path") or ""),
            )
            if pf.get("ok") and pf.get("optimized"):
                prompt = str(pf["optimized"])

        final_prompt = _wrap_autonomy_prompt(task, prompt)
        repo_path = str(task.get("repo_path") or "").strip()
        if repo_path and os.path.isdir(repo_path):
            self.acp_client.cwd = repo_path
        await self.acp_client.ensure_connected()
        await self.acp_client.new_session()
        await self.acp_client.apply_model_and_thinking(
            str(task.get("model") or settings.get("default_model") or "hydrogen"),
            str(task.get("thinking_level") or settings.get("default_thinking") or "medium"),
        )
        sid = self.acp_client.active_session_id
        updated = self.store.upsert_task(
            {
                "task_id": task["task_id"],
                "prompt": prompt,
                "status": "running",
                "session_id": sid,
                "resolved_executor": "agy",
                "claimed_by": "agy",
                "progress_summary": f"Dispatched to AGY ({reason})",
                "error_summary": "",
                "last_heartbeat_at": time.time(),
            }
        )
        _sync_local_backlog(repo_path, str(updated["task_id"]), "running")
        self._add_handoff(updated, "dispatched_agy", "agy", f"Dispatched to AGY ({reason}).")
        await self.acp_client.send_prompt(final_prompt)
        for sub in updated.get("subtasks") or []:
            if sub.get("status") == "pending":
                res = await self.acp_client.send_prompt(str(sub.get("prompt") or ""))
                self.store.update_subtask(sub["subtask_id"], status="queued_in_acp", acp_queue_id=res.get("id"))
        await self._sync_gh_safe(updated)
        await self.broadcast_state()
        return {"ok": True, "task_id": task["task_id"], "executor": "agy", "reason": reason, "session_id": sid}

    async def tick(self) -> None:
        """24/7 autonomous Scrum tick with QuotaNap gate, recovery, and smart dispatch."""
        if self._dispatch_lock:
            return
        self._dispatch_lock = True
        try:
            settings = self.store.get_settings()
            if (
                settings.get("quotanap_gate_enabled", True)
                and self.quotanap_light() == "red"
                and self.quotanap_engine is not None
            ):
                running = self.store.list_tasks(status="running")
                for rtask in running:
                    if rtask.get("resolved_executor") != "paseo":
                        self.quotanap_engine.trigger_checkpoint(
                            current_phase=f"scrum:{rtask['task_id']}",
                            next_action=f"Resume Scrum task {rtask['task_id']}",
                            reason="scrum_quotanap_red_gate",
                        )
                        self.store.upsert_task(
                            {"task_id": rtask["task_id"], "status": "paused_quota", "resume_after": time.time() + 300.0}
                        )
                        self.store.add_comment(
                            str(rtask["task_id"]),
                            "Checkpointed by QuotaNap red gate.",
                            author="quotanap",
                            visibility="internal",
                            kind="quotanap",
                        )
                # Only allow Paseo-routable tasks while QuotaNap is red
            if settings.get("auto_quota_recovery", True):
                resumed = await self.recovery.check_and_resume_paused(self.http_client)
                if resumed:
                    await self.broadcast_state()
                    return
            if await self._poll_running_paseo_tasks(settings):
                await self.broadcast_state()
            if not settings.get("auto_dispatch_enabled", True):
                return
            due = self.store.next_due_task()
            if not due:
                return
            acp_busy = bool(
                self.acp_client.is_running
                or [t for t in self.store.list_tasks(status="running") if t.get("resolved_executor") != "paseo"]
            )
            if acp_busy:
                paseo_url, _ = resolve_paseo_credentials(settings)
                light = self.quotanap_light()
                chosen, _ = choose_executor(due, settings, quotanap_light=light, paseo_available=bool(paseo_url))
                if chosen != "paseo":
                    return
            await self.dispatch_task(due, _lock_held=True)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Scrum tick failed: %s", exc)
        finally:
            self._dispatch_lock = False
