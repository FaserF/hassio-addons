"""Session update notification routing and metadata synchronization."""

from __future__ import annotations

import logging
from typing import Any

from acp_models import SessionState

logger = logging.getLogger("antigravity.acp_updates")


class ACPUpdatesMixin:
    """Mixin routing ACP `session/update` notifications into SessionState and WS clients."""

    async def _handle_session_update(self: Any, params: dict[str, Any]) -> None:
        session_id = params.get("sessionId") or self.active_session_id
        if session_id and session_id in self._session_states:
            st = self._session_states[session_id]
        elif not self.active_session_id or session_id == self.active_session_id:
            st = self._active_state()
        else:
            return

        is_active = (not self.active_session_id) or (session_id == self.active_session_id)
        should_broadcast = is_active and (self._loading_session_id != session_id)

        update = params.get("update") or {}
        kind = update.get("sessionUpdate")

        if kind == "current_mode_update":
            mode_id = update.get("currentModeId")
            if mode_id:
                st.modes["currentModeId"] = mode_id
                self._sync_mode_config_option(mode_id, state_obj=st, update_active=is_active)
                if is_active:
                    self.modes["currentModeId"] = mode_id
            if is_active:
                await self._broadcast({"type": "mode_update", "currentModeId": mode_id, "modes": self.modes})
            return

        if kind == "config_option_update":
            opts = update.get("configOptions")
            if isinstance(opts, list):
                st.config_options = opts
                if is_active:
                    self.config_options = opts
            if is_active:
                await self._broadcast({"type": "config_update", "configOptions": self.config_options})
            return

        if kind == "available_commands_update":
            cmds = update.get("availableCommands")
            if isinstance(cmds, list):
                self.available_commands = cmds
            if is_active:
                await self._broadcast({"type": "commands_update", "commands": self.available_commands})
            return

        if kind == "usage_update":
            usage_obj = {
                "used": update.get("used", 0),
                "size": update.get("size", 0),
            }
            st.usage = usage_obj
            if is_active:
                self.usage = usage_obj
                await self._broadcast({"type": "usage_update", "usage": self.usage})
            return

        if kind == "session_info_update":
            custom = self._custom_title(session_id)
            if custom:
                st.title = custom
                if is_active:
                    self.session_title = custom
            elif "title" in update and update["title"]:
                st.title = update["title"]
                if is_active:
                    self.session_title = update["title"]
            if is_active:
                await self._broadcast({"type": "session_info", "title": self.session_title, "sessionId": session_id})
            return

        if kind == "user_message_chunk":
            content = update.get("content") or {}
            text = content.get("text", "") if content.get("type") == "text" else ""
            if text:
                self._mark_asks_answered(st)
                if session_id:
                    self._awaiting_input_sessions.discard(session_id)
                self._append_text_item("user", text, state=st)
                if should_broadcast:
                    await self._broadcast({"type": "user_chunk", "text": text})
            return

        if kind == "agent_thought_chunk":
            content = update.get("content") or {}
            text = content.get("text", "") if content.get("type") == "text" else ""
            if text:
                self._append_text_item("thought", text, state=st)
                if should_broadcast:
                    await self._broadcast({"type": "thought_chunk", "text": text})
            return

        if kind == "agent_message_chunk":
            content = update.get("content") or {}
            text = content.get("text", "") if content.get("type") == "text" else ""
            if text:
                self._append_text_item("assistant", text, state=st)
                if should_broadcast:
                    await self._broadcast({"type": "assistant_chunk", "text": text})
            return

        if kind in ("tool_call", "tool_call_update"):
            is_steps, step_entries = self._extract_steps_update(update, state=st)
            if is_steps:
                if step_entries:
                    compacted = self._upsert_plan(step_entries, state=st)
                    if should_broadcast:
                        await self._broadcast({"type": "plan_update", "entries": compacted})
                return
            item = self._upsert_tool_call(update, state=st)
            tc_name = str(item.get("name") or "").lower()
            tc_id = str(item.get("toolCallId") or "")
            if "ask_question" in tc_name:
                if session_id and kind == "tool_call" and tc_id not in st.answered_ask_ids:
                    self._awaiting_input_sessions.add(session_id)
                    if self._loading_session_id != session_id:
                        await self._broadcast_session_statuses()
                        try:
                            from webhook_dispatcher import emit_webhook_event

                            emit_webhook_event(
                                "ask_question",
                                {
                                    "request_id": tc_id or f"ask_{session_id[:8]}",
                                    "session_id": session_id,
                                    "tool_name": tc_name,
                                    "summary": str(item.get("title") or item.get("rawInput") or "Input requested")[
                                        :600
                                    ],
                                    "kind": "question",
                                    "destructive": False,
                                },
                            )
                        except Exception as exc:
                            logger.debug("Webhook emit skipped for ask_question: %s", exc)
            elif session_id and session_id in self._awaiting_input_sessions:
                self._mark_asks_answered(st)
                self._awaiting_input_sessions.discard(session_id)
                if self._loading_session_id != session_id:
                    await self._broadcast_session_statuses()
            if self._loading_session_id != session_id and self._track_background_activity(st, item):
                if is_active:
                    await self._broadcast(
                        {
                            "type": "background_update",
                            "sessionId": session_id,
                            "backgroundActivities": list(st.background_activities.values()),
                        }
                    )
            if should_broadcast:
                await self._broadcast({"type": "tool_call", "toolCall": item})
            return

        if kind == "plan":
            entries = update.get("entries") or []
            compacted = self._upsert_plan(entries, state=st)
            if should_broadcast:
                await self._broadcast({"type": "plan_update", "entries": compacted})
            return

    def _apply_session_metadata(
        self: Any,
        res: dict[str, Any],
        fallback_session_id: str | None = None,
    ) -> None:
        sid = res.get("sessionId") or fallback_session_id
        self.active_session_id = sid
        st = self._session_states.get(sid) if sid else None
        if "modes" in res and isinstance(res["modes"], dict):
            self.modes = res["modes"]
            if st is not None:
                st.modes = res["modes"]
        if "models" in res and isinstance(res["models"], dict):
            self.models = res["models"]
            if st is not None:
                st.models = res["models"]
        if "configOptions" in res and isinstance(res["configOptions"], list):
            self.config_options = res["configOptions"]
            if st is not None:
                st.config_options = res["configOptions"]

    def _sync_mode_config_option(
        self: Any,
        mode_id: str,
        state_obj: SessionState | None = None,
        update_active: bool = True,
    ) -> None:
        def _patch(opts: list[dict[str, Any]]) -> None:
            for opt in opts:
                if isinstance(opt, dict) and opt.get("id") == "mode":
                    opt["currentValue"] = mode_id

        if update_active and isinstance(self.config_options, list):
            _patch(self.config_options)
        st = state_obj or (self._session_states.get(self.active_session_id) if self.active_session_id else None)
        if st is not None and isinstance(st.config_options, list):
            if update_active:
                st.modes["currentModeId"] = mode_id
            _patch(st.config_options)
