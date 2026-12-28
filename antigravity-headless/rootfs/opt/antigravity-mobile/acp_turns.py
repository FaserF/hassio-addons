"""Prompt dispatch, queue management, turn lifecycle, mode/config setters, and callbacks."""

from __future__ import annotations

import asyncio
import base64
import logging
import re
import time
import uuid
from pathlib import Path
from typing import Any

from acp_models import EFFORT_ALIASES, SessionState

logger = logging.getLogger("antigravity.acp")


class ACPTurnsMixin:
    """Mixin handling prompts, prompt queues, turn execution, cancellation, and mode/config."""

    def add_turn_callback(self: Any, cb: Any) -> None:
        if cb not in self._turn_callbacks:
            self._turn_callbacks.append(cb)

    async def _emit_turn_event(self: Any, payload: dict[str, Any]) -> None:
        for cb in list(self._turn_callbacks):
            try:
                res = cb(payload)
                if asyncio.iscoroutine(res):
                    await res
            except Exception as exc:
                logger.warning("Turn callback error: %s", exc)

    async def snapshot_and_clean_queue(self: Any, session_id: str | None = None) -> list[dict[str, Any]]:
        """Snapshot queued prompts for a session and clear the active queue before switch/resume."""
        target_sid = session_id or self.active_session_id
        if not target_sid or target_sid not in self._session_states:
            return []
        st = self._session_states[target_sid]
        snap = [dict(q) for q in st.queued_prompts]
        st.queued_prompts.clear()
        if target_sid == self.active_session_id:
            await self._broadcast({"type": "queue_update", "sessionId": target_sid, "queuedPrompts": []})
        return snap

    async def requeue_cleaned_prompts(
        self: Any, session_id: str, entries: list[dict[str, Any]]
    ) -> list[dict[str, Any]]:
        """Re-enqueue cleaned prompts into a session after account switch/resume."""
        st = self._session_states.setdefault(
            session_id, SessionState(session_id=session_id, title=self.session_title or "New Chat")
        )
        for entry in entries:
            st.queued_prompts.append(
                {
                    "id": str(entry.get("id") or uuid.uuid4()),
                    "text": str(entry.get("text") or ""),
                    "images": entry.get("images") or [],
                }
            )
        serialized = self._serialize_queue(st)
        if session_id == self.active_session_id:
            await self._broadcast({"type": "queue_update", "sessionId": session_id, "queuedPrompts": serialized})
        return serialized

    async def apply_model_and_thinking(self: Any, model: str | None = None, thought_level: str | None = None) -> None:
        """Apply desired model and thinking level via ACP config options."""
        if model:
            _, matched_model = self._match_config_option(self.config_options, "model", model)
            if matched_model:
                await self.set_config_option("model", matched_model)
        if thought_level:
            _, matched_effort = self._match_config_option(
                self.config_options, "thought_level", thought_level, aliases=EFFORT_ALIASES
            )
            if matched_effort:
                await self.set_config_option("thought_level", matched_effort)

    async def set_mode(self: Any, mode_id: str) -> dict[str, Any]:
        """Switch session execution mode (restarting ACP when toggling Turbo)."""
        await self.ensure_connected()
        if not self.active_session_id:
            raise RuntimeError("No active session")

        if mode_id == "turbo":
            if not self.allow_turbo:
                raise RuntimeError(
                    "Turbo mode is disabled. Enable allow_turbo_mode in Home Assistant app Configuration."
                )
            if self._turbo_active:
                res = await self._request(
                    "session/set_mode",
                    {"sessionId": self.active_session_id, "modeId": "default"},
                    timeout=15.0,
                )
                self.modes["currentModeId"] = "default"
                self._sync_mode_config_option("default")
                await self._broadcast(
                    {"type": "mode_update", "currentModeId": "default", "modes": self.modes, "turboMode": True}
                )
                return res

            if self.has_any_running:
                raise RuntimeError("Wait for running conversations to finish before enabling Turbo mode.")
            prev_sid = self.active_session_id
            prev_title = self.session_title
            self._turbo_active = True
            self.command = self._build_command()
            await self.restart()
            if prev_sid:
                await self.load_session(prev_sid, title=prev_title)
            else:
                await self.new_session()
            return {"turboMode": True}

        if self._turbo_active and mode_id != "plan":
            if self.has_any_running:
                raise RuntimeError("Wait for running conversations to finish before disabling Turbo mode.")
            prev_sid = self.active_session_id
            prev_title = self.session_title
            self._turbo_active = False
            self.command = self._build_command()
            await self.restart()
            if prev_sid:
                await self.load_session(prev_sid, title=prev_title)
            else:
                await self.new_session()
            if mode_id != "default" and self.active_session_id:
                res = await self._request(
                    "session/set_mode",
                    {"sessionId": self.active_session_id, "modeId": mode_id},
                    timeout=15.0,
                )
                self.modes["currentModeId"] = mode_id
                self._sync_mode_config_option(mode_id)
                await self._broadcast(
                    {"type": "mode_update", "currentModeId": mode_id, "modes": self.modes, "turboMode": False}
                )
                return res
            return {"turboMode": False}

        res = await self._request(
            "session/set_mode",
            {"sessionId": self.active_session_id, "modeId": mode_id},
            timeout=15.0,
        )
        self.modes["currentModeId"] = mode_id
        self._sync_mode_config_option(mode_id)
        await self._broadcast(
            {"type": "mode_update", "currentModeId": mode_id, "modes": self.modes, "turboMode": self._turbo_active}
        )
        return res

    async def set_config_option(self: Any, config_id: str, value: str) -> dict[str, Any]:
        """Set an ACP config option (e.g. model or thought_level) on the active session."""
        await self.ensure_connected()
        if not self.active_session_id:
            raise RuntimeError("No active session")
        res = await self._request(
            "session/set_config_option",
            {"sessionId": self.active_session_id, "configId": config_id, "value": value},
            timeout=15.0,
        )
        opts = res.get("configOptions")
        if isinstance(opts, list):
            self.config_options = opts
            st = self._session_states.get(self.active_session_id) if self.active_session_id else None
            if st is not None:
                st.config_options = opts
            await self._broadcast({"type": "config_update", "configOptions": self.config_options})
        return res

    async def send_prompt(
        self: Any,
        text: str,
        images: list[dict[str, str]] | None = None,
    ) -> dict[str, Any]:
        """Send a prompt immediately or queue it if the session already has a running turn."""
        await self.ensure_connected()
        if not self.active_session_id:
            await self.new_session()

        sid = self.active_session_id
        assert sid is not None
        clean_images = [img for img in (images or []) if img.get("data")]
        if not text and not clean_images:
            return {"queued": False}

        st = self._session_states.setdefault(sid, SessionState(session_id=sid, title=self.session_title or "New Chat"))
        st.last_accessed = time.time()
        self._last_prompt_by_session[sid] = text

        if sid in self._running_tasks:
            entry = {"id": str(uuid.uuid4()), "text": text, "images": clean_images}
            st.queued_prompts.append(entry)
            serialized = self._serialize_queue(st)
            if sid == self.active_session_id:
                await self._broadcast({"type": "queue_update", "sessionId": sid, "queuedPrompts": serialized})
            return {"queued": True, "id": entry["id"], "queuedPrompts": serialized}

        await self._start_turn_for_session(sid, text, clean_images)
        return {"queued": False}

    async def remove_queued_prompt(
        self: Any,
        item_id: str | None = None,
        session_id: str | None = None,
    ) -> list[dict[str, Any]]:
        target_sid = session_id or self.active_session_id
        if not target_sid or target_sid not in self._session_states:
            return []
        st = self._session_states[target_sid]
        if item_id:
            st.queued_prompts = [q for q in st.queued_prompts if q.get("id") != item_id]
        else:
            st.queued_prompts.clear()
        serialized = self._serialize_queue(st)
        if target_sid == self.active_session_id:
            await self._broadcast({"type": "queue_update", "sessionId": target_sid, "queuedPrompts": serialized})
        return serialized

    def _build_prompt_blocks(self: Any, text: str, images: list[dict[str, str]] | None) -> list[dict[str, Any]]:
        blocks: list[dict[str, Any]] = []
        if text:
            blocks.append({"type": "text", "text": text})
        for img in images or []:
            data = img.get("data")
            mime = str(img.get("mimeType") or "application/octet-stream")
            name = str(img.get("name") or "attachment")
            text_body = img.get("textContent")
            if isinstance(text_body, str) and text_body:
                blocks.append(
                    {"type": "text", "text": f"\n\n[Attached file: {name} ({mime})]\n```\n{text_body[:120000]}\n```"}
                )
            elif data and mime.startswith("image/"):
                blocks.append({"type": "image", "mimeType": mime, "data": data})
            elif data:
                raw_bytes = base64.b64decode(data, validate=False)
                upload_dir = Path(self.cwd) / ".agy_uploads"
                upload_dir.mkdir(parents=True, exist_ok=True)
                safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", Path(name).name) or "upload.bin"
                dest = upload_dir / safe_name
                dest.write_bytes(raw_bytes)
                blocks.append(
                    {"type": "text", "text": f"\n\n[Attached file saved at {dest} ({mime}, {len(raw_bytes)} bytes)]"}
                )
        return blocks

    async def _start_turn_for_session(
        self: Any,
        sid: str,
        text: str,
        images: list[dict[str, str]] | None = None,
    ) -> None:
        blocks = self._build_prompt_blocks(text, images)
        if not blocks:
            return

        st = self._session_states.setdefault(sid, SessionState(session_id=sid, title=self.session_title or "New Chat"))
        st.last_accessed = time.time()
        self._last_prompt_by_session[sid] = text
        self._mark_asks_answered(st)
        st.background_activities.clear()
        self._unread_sessions.discard(sid)
        self._awaiting_input_sessions.discard(sid)

        user_item: dict[str, Any] = {"type": "user", "text": text}
        if images:
            user_item["images"] = [
                {"mimeType": img.get("mimeType", "image/jpeg"), "name": img.get("name", "image")} for img in images
            ]
        st.timeline.append(user_item)
        self._trim_timeline(st)

        async def _run_turn() -> None:
            try:
                res = await self._request("session/prompt", {"sessionId": sid, "prompt": blocks}, timeout=None)
                self._running_tasks.pop(sid, None)
                st.background_activities.clear()
                stop_reason = res.get("stopReason", "end_turn")

                if stop_reason != "cancelled" and st.queued_prompts and self.connected:
                    next_q = st.queued_prompts.pop(0)
                    if sid == self.active_session_id:
                        await self._broadcast(
                            {"type": "queue_update", "sessionId": sid, "queuedPrompts": self._serialize_queue(st)}
                        )
                    await self._start_turn_for_session(sid, str(next_q.get("text") or ""), next_q.get("images") or [])
                    return

                if sid != self.active_session_id and sid not in self._awaiting_input_sessions:
                    self._unread_sessions.add(sid)
                await self._broadcast_session_statuses()
                if sid == self.active_session_id:
                    await self._broadcast({"type": "background_update", "sessionId": sid, "backgroundActivities": []})
                    await self._broadcast(
                        {
                            "type": "turn_end",
                            "sessionId": sid,
                            "stopReason": stop_reason,
                            "usage": res.get("usage"),
                        }
                    )
                await self._emit_turn_event({"event": "turn_end", "sessionId": sid, "stopReason": stop_reason})
            except asyncio.CancelledError:
                self._running_tasks.pop(sid, None)
                st.background_activities.clear()
                await self._broadcast_session_statuses()
                if sid == self.active_session_id:
                    await self._broadcast({"type": "background_update", "sessionId": sid, "backgroundActivities": []})
                    await self._broadcast({"type": "turn_end", "sessionId": sid, "stopReason": "cancelled"})
                await self._emit_turn_event({"event": "turn_end", "sessionId": sid, "stopReason": "cancelled"})
                raise
            except Exception as exc:
                self._running_tasks.pop(sid, None)
                st.background_activities.clear()
                if sid != self.active_session_id:
                    self._unread_sessions.add(sid)
                await self._broadcast_session_statuses()
                err_text = str(exc)
                logger.warning("Prompt failed on session %s: %s", sid, err_text)
                if self.auth_required or "auth" in err_text.lower() or "sign in" in err_text.lower():
                    self.auth_required = True
                    await self._broadcast({"type": "auth_required", "message": err_text})
                if sid == self.active_session_id:
                    await self._broadcast({"type": "background_update", "sessionId": sid, "backgroundActivities": []})
                    await self._broadcast({"type": "turn_error", "sessionId": sid, "error": err_text})
                await self._emit_turn_event(
                    {
                        "event": "turn_error",
                        "sessionId": sid,
                        "error": err_text,
                        "lastPrompt": self._last_prompt_by_session.get(sid, ""),
                    }
                )

        task = asyncio.create_task(_run_turn(), name=f"acp-prompt-{sid[:8]}")
        self._running_tasks[sid] = task
        if sid == self.active_session_id:
            await self._broadcast({"type": "turn_start", "sessionId": sid, "userItem": user_item})
        await self._broadcast_session_statuses()

    async def cancel_turn(self: Any, session_id: str | None = None) -> None:
        target_sid = session_id or self.active_session_id
        if not target_sid or not self.connected:
            return
        for req_id, perm in list(self._pending_permissions.items()):
            if perm.session_id == target_sid or not perm.session_id:
                try:
                    await self.respond_permission(req_id, cancelled=True)
                except Exception as exc:
                    logger.debug("Failed cancelling pending permission %s: %s", req_id, exc)
        try:
            await self._notify("session/cancel", {"sessionId": target_sid})
        except Exception:
            logger.exception("Failed sending session/cancel")
