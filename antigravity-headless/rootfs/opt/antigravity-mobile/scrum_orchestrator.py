"""24/7 Scrum task dispatcher, live ACP queue bridge, and quota recovery orchestrator."""

from __future__ import annotations

import logging
import os
from collections.abc import Awaitable, Callable
from typing import Any

import aiohttp
from prompt_prefilter import check_omniroute_available, prefilter_prompt
from quota_recovery import QuotaRecoveryManager, is_quota_error
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.scrum_orchestrator")


class ScrumOrchestrator:
    """Coordinates Scrum tasks, live ACP execution, subtasks, OmniRoute pre-filter, and 24/7 quota recovery."""

    def __init__(
        self,
        store: ScrumStore,
        acp_client: Any,
        http_client: aiohttp.ClientSession,
        broadcast_cb: Callable[[dict[str, Any]], Awaitable[None]],
    ) -> None:
        self.store = store
        self.acp_client = acp_client
        self.http_client = http_client
        self.broadcast_cb = broadcast_cb
        self.recovery = QuotaRecoveryManager(store, acp_client)
        self._dispatch_lock = False
        self.acp_client.add_turn_callback(self._on_acp_turn_event)

    async def broadcast_state(self) -> None:
        """Broadcast full Scrum board state to all connected WebSocket clients."""
        await self.broadcast_cb(
            {
                "type": "scrum_update",
                "tasks": self.store.list_tasks(),
                "settings": self.store.get_settings(),
                "dbBackend": self.store.backend_info(),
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
                self.store.upsert_task({"task_id": task["task_id"], "status": new_status, "error_summary": ""})
                for sub in task.get("subtasks") or []:
                    if sub.get("status") == "queued_in_acp":
                        self.store.update_subtask(
                            sub["subtask_id"], status="done" if new_status == "done" else "pending"
                        )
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
                logger.info("Quota recovery result: %s", res)
                await self.broadcast_state()
                return

            if active_task:
                self.store.upsert_task(
                    {
                        "task_id": active_task["task_id"],
                        "status": "failed",
                        "error_summary": err_text[:500],
                    }
                )
                await self.broadcast_state()

    async def add_subtask_and_enqueue(self, task_id: str, prompt: str) -> dict[str, Any]:
        """Add a subtask to a Scrum task and enqueue it live in ACP if the task is running."""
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
        if task.get("status") == "running" and self.acp_client.connected:
            # Ensure active session matches task session, then enqueue directly into ACP queue
            if task.get("session_id") and self.acp_client.active_session_id != task["session_id"]:
                try:
                    await self.acp_client.load_session(task["session_id"])
                except Exception as exc:
                    logger.debug("Could not switch session for subtask enqueue: %s", exc)
            res = await self.acp_client.send_prompt(clean_prompt)
            self.store.update_subtask(
                sub["subtask_id"],
                status="queued_in_acp",
                acp_queue_id=res.get("id"),
            )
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

    async def dispatch_task(self, task: dict[str, Any]) -> dict[str, Any]:
        """Dispatch a single Scrum task to ACP with repo cwd, model, thinking, and OmniRoute pre-filter."""
        settings = self.store.get_settings()
        prompt = str(task.get("prompt") or "").strip()
        if not prompt:
            return {"ok": False, "error": "empty_prompt"}

        pf_mode = str(task.get("prefilter_mode") or "auto")
        if settings.get("omnifilter_enabled") and pf_mode != "off":
            if await check_omniroute_available(self.http_client):
                pf = await prefilter_prompt(
                    self.http_client,
                    prompt,
                    mode="compress" if pf_mode == "compress" else "new_chat",
                    model=str(settings.get("omnifilter_model") or "auto/smart"),
                    repo_path=str(task.get("repo_path") or ""),
                )
                if pf.get("ok") and pf.get("optimized"):
                    prompt = str(pf["optimized"])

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
                "error_summary": "",
            }
        )
        await self.acp_client.send_prompt(prompt)

        for sub in updated.get("subtasks") or []:
            if sub.get("status") == "pending":
                res = await self.acp_client.send_prompt(str(sub.get("prompt") or ""))
                self.store.update_subtask(
                    sub["subtask_id"],
                    status="queued_in_acp",
                    acp_queue_id=res.get("id"),
                )

        await self.broadcast_state()
        return {"ok": True, "task_id": task["task_id"], "session_id": sid}

    async def tick(self) -> None:
        """24/7 autonomous Scrum tick: resume paused quota tasks, then dispatch next due task if idle."""
        if self._dispatch_lock:
            return
        self._dispatch_lock = True
        try:
            settings = self.store.get_settings()
            if settings.get("auto_quota_recovery", True):
                resumed = await self.recovery.check_and_resume_paused(self.http_client)
                if resumed:
                    await self.broadcast_state()
                    return

            if not settings.get("auto_dispatch_enabled", True):
                return
            if self.acp_client.is_running:
                return
            if self.store.list_tasks(status="running"):
                return

            due = self.store.next_due_task()
            if due:
                await self.dispatch_task(due)
        except Exception as exc:
            logger.warning("Scrum tick failed: %s", exc)
        finally:
            self._dispatch_lock = False
