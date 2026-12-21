"""Timeline compaction, plan/tool-call tracking, background activity, and snapshots."""

from __future__ import annotations

import json
import re
import time
import uuid
from typing import Any

from acp_models import (
    HISTORY_PAGE_MAX_BYTES,
    HISTORY_PAGE_MAX_ITEMS,
    INITIAL_SYNC_MAX_BYTES,
    INITIAL_SYNC_MAX_ITEMS,
    MAX_TEXT_ITEM_CHARS,
    MAX_TIMELINE_ITEMS,
    SessionState,
    _compact_value,
    _truncate_str,
    extract_tool_output_text,
    serialize_queue,
)


class ACPTimelineMixin:
    """Mixin managing session timelines, background activity tracking, and UI snapshots."""

    _serialize_queue = staticmethod(serialize_queue)
    _extract_tool_output_text = staticmethod(extract_tool_output_text)

    def _waiting_session_ids(self: Any) -> list[str]:
        ids: list[str] = []
        for p in self._pending_permissions.values():
            sid = p.session_id
            if sid and sid not in ids:
                ids.append(sid)
        for sid in self._awaiting_input_sessions:
            if sid and sid not in ids:
                ids.append(sid)
        return ids

    def _session_status_payload(self: Any) -> dict[str, Any]:
        return {
            "runningSessionIds": list(self._running_tasks.keys()),
            "waitingSessionIds": self._waiting_session_ids(),
            "unreadSessionIds": list(self._unread_sessions),
        }

    def _mark_asks_answered(self: Any, st: SessionState) -> None:
        for item in st.timeline:
            if (
                item.get("type") == "tool_call"
                and "ask_question" in str(item.get("name") or "").lower()
                and item.get("toolCallId")
            ):
                st.answered_ask_ids.add(str(item["toolCallId"]))

    def _track_background_activity(self: Any, st: SessionState, item: dict[str, Any]) -> bool:
        """Detect background tasks, timers, and subagents from tool calls. Returns True if changed."""
        tc_name = str(item.get("name") or "").lower()
        tc_id = str(item.get("toolCallId") or "")
        args = item.get("args") if isinstance(item.get("args"), dict) else {}
        out_text = self._extract_tool_output_text(item)
        changed = False

        if "schedule" in tc_name and not args.get("IsDaemon"):
            dur = args.get("DurationSeconds")
            cron = args.get("CronExpression")
            prompt_hint = str(args.get("Prompt") or "").strip().splitlines()[0][:60] if args.get("Prompt") else ""
            if dur:
                try:
                    secs = int(dur)
                except (TypeError, ValueError):
                    secs = 0
                label = f"Timer ({secs}s)" + (f": {prompt_hint}" if prompt_hint else "")
                entry: dict[str, Any] = {
                    "id": tc_id or f"timer-{int(time.time())}",
                    "kind": "timer",
                    "label": label,
                    "startedAt": time.time(),
                    "fireAt": time.time() + secs if secs > 0 else None,
                }
            else:
                label = f"Schedule ({cron or 'cron'})" + (f": {prompt_hint}" if prompt_hint else "")
                entry = {
                    "id": tc_id or f"cron-{int(time.time())}",
                    "kind": "timer",
                    "label": label,
                    "startedAt": time.time(),
                    "fireAt": None,
                }
            if st.background_activities.get(entry["id"]) != entry:
                if entry["id"] in st.background_activities:
                    entry["startedAt"] = st.background_activities[entry["id"]].get("startedAt", entry["startedAt"])
                    entry["fireAt"] = st.background_activities[entry["id"]].get("fireAt", entry["fireAt"])
                st.background_activities[entry["id"]] = entry
                changed = True

        elif "invoke_subagent" in tc_name:
            role = str(args.get("Role") or args.get("TypeName") or "Subagent").strip()
            conv_match = re.search(r'"conversationId"\s*:\s*"([^"]+)"', out_text)
            act_id = conv_match.group(1) if conv_match else (tc_id or f"sub-{role}")
            if conv_match and tc_id and tc_id in st.background_activities and act_id != tc_id:
                st.background_activities.pop(tc_id, None)
            entry = {
                "id": act_id,
                "kind": "subagent",
                "label": f"Subagent: {role}",
                "startedAt": st.background_activities.get(act_id, {}).get("startedAt", time.time()),
                "fireAt": None,
            }
            if st.background_activities.get(act_id) != entry:
                st.background_activities[act_id] = entry
                changed = True

        elif "run_command" in tc_name and "running as a background task" in out_text.lower():
            task_match = re.search(r"task id:\s*([^\s\n]+)", out_text, re.IGNORECASE)
            act_id = task_match.group(1) if task_match else (tc_id or f"task-{int(time.time())}")
            summary = str(args.get("toolSummary") or item.get("title") or "Background command").strip()[:70]
            entry = {
                "id": act_id,
                "kind": "task",
                "label": summary,
                "startedAt": st.background_activities.get(act_id, {}).get("startedAt", time.time()),
                "fireAt": None,
            }
            if st.background_activities.get(act_id) != entry:
                st.background_activities[act_id] = entry
                changed = True

        elif "manage_task" in tc_name and str(args.get("Action") or "").lower() == "kill":
            tid = str(args.get("TaskId") or "")
            if tid and tid in st.background_activities:
                st.background_activities.pop(tid, None)
                changed = True

        elif "manage_subagents" in tc_name:
            action = str(args.get("Action") or "").lower()
            if action == "kill_all":
                before = len(st.background_activities)
                st.background_activities = {
                    k: v for k, v in st.background_activities.items() if v.get("kind") != "subagent"
                }
                changed = len(st.background_activities) != before
            elif action == "kill":
                for cid in args.get("ConversationIds") or []:
                    if str(cid) in st.background_activities:
                        st.background_activities.pop(str(cid), None)
                        changed = True

        return changed

    def _trim_timeline(self: Any, state: SessionState | None = None) -> None:
        st = state or self._active_state()
        if len(st.timeline) <= MAX_TIMELINE_ITEMS:
            return
        del st.timeline[:-MAX_TIMELINE_ITEMS]
        st.tool_call_index = {
            item["toolCallId"]: item
            for item in st.timeline
            if item.get("type") == "tool_call" and item.get("toolCallId")
        }

    def _append_text_item(self: Any, role: str, text: str, state: SessionState | None = None) -> None:
        st = state or self._active_state()
        if st.timeline and st.timeline[-1].get("type") == role:
            combined = st.timeline[-1]["text"] + text
            if len(combined) > MAX_TEXT_ITEM_CHARS:
                combined = _truncate_str(combined, MAX_TEXT_ITEM_CHARS)
            st.timeline[-1]["text"] = combined
        else:
            st.timeline.append({"type": role, "text": _truncate_str(text, MAX_TEXT_ITEM_CHARS)})
            self._trim_timeline(st)

    def _extract_steps_update(
        self: Any,
        update: dict[str, Any],
        state: SessionState | None = None,
    ) -> tuple[bool, list[dict[str, Any]] | None]:
        st = state or self._active_state()
        tc_id = str(update.get("toolCallId") or "")
        name = str(update.get("name") or "").lower()
        title = str(update.get("title") or "").lower()

        raw_args = update.get("args") or update.get("rawInput")
        parsed_args: dict[str, Any] | None = None
        if isinstance(raw_args, dict):
            parsed_args = raw_args
        elif isinstance(raw_args, str) and raw_args.strip().startswith("{"):
            try:
                loaded = json.loads(raw_args)
                if isinstance(loaded, dict):
                    parsed_args = loaded
            except json.JSONDecodeError:
                parsed_args = None

        steps_list = parsed_args.get("steps") if isinstance(parsed_args, dict) else None
        has_valid_steps = (
            isinstance(steps_list, list)
            and len(steps_list) > 0
            and all(isinstance(s, dict) and "title" in s for s in steps_list)
        )
        is_steps = (
            (tc_id and tc_id in st.steps_tool_call_ids)
            or "update_steps" in name
            or "update_steps" in title
            or has_valid_steps
        )
        if not is_steps:
            return False, None
        if tc_id:
            st.steps_tool_call_ids.add(tc_id)
        if not has_valid_steps:
            return True, None

        status_map = {
            "done": "completed",
            "completed": "completed",
            "in_progress": "in_progress",
            "pending": "pending",
            "skipped": "skipped",
            "failed": "failed",
        }
        entries: list[dict[str, Any]] = []
        for s in steps_list:
            raw_status = str(s.get("status") or "pending").lower()
            entries.append(
                {
                    "content": str(s.get("title") or ""),
                    "status": status_map.get(raw_status, "pending"),
                }
            )
        return True, entries

    def _upsert_plan(
        self: Any,
        entries: list[dict[str, Any]],
        state: SessionState | None = None,
    ) -> list[dict[str, Any]]:
        st = state or self._active_state()
        compacted = _compact_value(entries, limit=2_000)
        for item in reversed(st.timeline):
            if item.get("type") == "user":
                break
            if item.get("type") == "plan":
                item["entries"] = compacted
                return compacted
        st.timeline.append({"type": "plan", "entries": compacted})
        self._trim_timeline(st)
        return compacted

    def _upsert_tool_call(
        self: Any,
        update: dict[str, Any],
        state: SessionState | None = None,
    ) -> dict[str, Any]:
        st = state or self._active_state()
        tc_id = update.get("toolCallId") or str(uuid.uuid4())
        existing = st.tool_call_index.get(tc_id)

        if existing is None:
            existing = {
                "type": "tool_call",
                "toolCallId": tc_id,
                "name": update.get("name") or "",
                "title": _truncate_str(str(update.get("title") or update.get("name") or "Tool call"), 500),
                "kind": update.get("kind") or "other",
                "status": update.get("status") or "in_progress",
                "args": _compact_value(update.get("args") or update.get("rawInput") or {}),
                "content": _compact_value(update.get("content") or []),
                "locations": _compact_value(update.get("locations") or [], limit=500),
                "rawOutput": _compact_value(update.get("rawOutput")),
            }
            st.timeline.append(existing)
            st.tool_call_index[tc_id] = existing
            self._trim_timeline(st)
        else:
            for field_name in ("name", "kind", "status"):
                if update.get(field_name):
                    existing[field_name] = update[field_name]
            if update.get("title"):
                existing["title"] = _truncate_str(str(update["title"]), 500)
            if update.get("args") or update.get("rawInput"):
                existing["args"] = _compact_value(update.get("args") or update.get("rawInput"))
            if update.get("content"):
                existing["content"] = _compact_value(update["content"])
            if update.get("locations"):
                existing["locations"] = _compact_value(update["locations"], limit=500)
            if "rawOutput" in update and update["rawOutput"] is not None:
                existing["rawOutput"] = _compact_value(update["rawOutput"])
        return existing

    def _window_timeline(
        self: Any,
        end_index: int | None = None,
        max_items: int = INITIAL_SYNC_MAX_ITEMS,
        max_bytes: int = INITIAL_SYNC_MAX_BYTES,
    ) -> tuple[list[dict[str, Any]], int]:
        total = len(self.timeline)
        end = total if end_index is None else max(0, min(end_index, total))
        if end == 0:
            return [], 0

        selected: list[dict[str, Any]] = []
        used_bytes = 0
        start = end

        while start > 0 and len(selected) < max_items:
            item = self.timeline[start - 1]
            item_bytes = len(json.dumps(item, separators=(",", ":"), ensure_ascii=False).encode("utf-8"))
            if selected and used_bytes + item_bytes > max_bytes:
                break
            selected.append(item)
            used_bytes += item_bytes
            start -= 1

        selected.reverse()
        return selected, start

    def get_older_history(self: Any, before_offset: int) -> dict[str, Any]:
        """Return a bounded earlier page of timeline items before `before_offset`."""
        items, new_offset = self._window_timeline(
            end_index=before_offset,
            max_items=HISTORY_PAGE_MAX_ITEMS,
            max_bytes=HISTORY_PAGE_MAX_BYTES,
        )
        return {
            "items": items,
            "timelineOffset": new_offset,
            "timelineTotal": len(self.timeline),
        }

    def snapshot(self: Any) -> dict[str, Any]:
        """Build the serialized client state snapshot sent over WebSocket."""
        window, offset = self._window_timeline()
        return {
            "connected": self.connected,
            "agentInfo": self.agent_info,
            "workingDir": self.cwd,
            "sessionId": self.active_session_id,
            "title": self.session_title,
            "modes": self.modes,
            "allowTurbo": self.allow_turbo,
            "turboMode": self._turbo_active,
            "models": self.models,
            "configOptions": self.config_options,
            "availableCommands": self.available_commands,
            "usage": self.usage,
            "isRunning": self.is_running,
            **self._session_status_payload(),
            "authRequired": self.auth_required,
            "lastError": self.last_error,
            "timeline": window,
            "timelineOffset": offset,
            "timelineTotal": len(self.timeline),
            "queuedPrompts": self._serialize_queue(self._active_state()),
            "backgroundActivities": list(self._active_state().background_activities.values()),
            "pendingPermissions": [
                p.to_dict()
                for p in self._pending_permissions.values()
                if not p.session_id or p.session_id == self.active_session_id
            ],
        }
