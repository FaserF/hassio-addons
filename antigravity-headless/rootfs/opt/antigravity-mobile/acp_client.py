"""Async JSON-RPC 2.0 client for Antigravity ACP Server (`agy acp`)."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import shlex
import shutil
import sqlite3
import time
import uuid
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import artifacts as _artifacts

logger = logging.getLogger("antigravity.acp")

EventCallback = Callable[[dict[str, Any]], Awaitable[None]]

_SESSION_ID_RE = _artifacts.SESSION_ID_RE
_BEARER_TOKEN_RE = re.compile(r"(?i)(Bearer\s+)[^\s\"']+")

# Bounds to prevent oversized WebSocket frames (HA Ingress ~4 MiB proxy limit)
# and mobile WebView freezes when resuming large CLI conversations.
MAX_FIELD_CHARS = 8_000
MAX_TEXT_ITEM_CHARS = 64_000
MAX_TIMELINE_ITEMS = 600
INITIAL_SYNC_MAX_ITEMS = 80
INITIAL_SYNC_MAX_BYTES = 900_000
HISTORY_PAGE_MAX_ITEMS = 60
HISTORY_PAGE_MAX_BYTES = 500_000


def _truncate_str(text: str, limit: int = MAX_FIELD_CHARS) -> str:
    if len(text) <= limit:
        return text
    omitted = len(text) - limit
    return f"{text[:limit]}\n… (truncated {omitted:,} chars)"


def _compact_value(val: Any, limit: int = MAX_FIELD_CHARS, depth: int = 0) -> Any:
    if val is None or isinstance(val, (bool, int, float)):
        return val
    if isinstance(val, str):
        return _truncate_str(val, limit)
    if depth >= 4:
        return _truncate_str(str(val), limit)
    if isinstance(val, list):
        max_len = 50
        items = [_compact_value(v, limit, depth + 1) for v in val[:max_len]]
        if len(val) > max_len:
            items.append(f"… ({len(val) - max_len} more items omitted)")
        return items
    if isinstance(val, dict):
        out: dict[str, Any] = {}
        for idx, (k, v) in enumerate(val.items()):
            if idx >= 40:
                out["_truncated"] = f"{len(val) - 40} more keys omitted"
                break
            out[str(k)] = _compact_value(v, limit, depth + 1)
        return out
    return _truncate_str(str(val), limit)


@dataclass
class PendingPermission:
    request_id: str
    rpc_id: Any
    session_id: str
    params: dict[str, Any]
    created_at: float = field(default_factory=time.time)

    def to_dict(self) -> dict[str, Any]:
        return {
            "requestId": self.request_id,
            "sessionId": self.session_id,
            "toolCall": self.params.get("toolCall") or {},
            "options": self.params.get("options") or [],
            "createdAt": self.created_at,
        }


@dataclass
class SessionState:
    session_id: str
    title: str = "New Chat"
    timeline: list[dict[str, Any]] = field(default_factory=list)
    tool_call_index: dict[str, dict[str, Any]] = field(default_factory=dict)
    steps_tool_call_ids: set[str] = field(default_factory=set)
    answered_ask_ids: set[str] = field(default_factory=set)
    queued_prompts: list[dict[str, Any]] = field(default_factory=list)
    background_activities: dict[str, dict[str, Any]] = field(default_factory=dict)
    usage: dict[str, Any] = field(default_factory=dict)
    modes: dict[str, Any] = field(default_factory=dict)
    models: dict[str, Any] = field(default_factory=dict)
    config_options: list[dict[str, Any]] = field(default_factory=list)
    last_accessed: float = field(default_factory=time.time)


MAX_CACHED_IDLE_SESSIONS = 5


class ACPClient:
    """Manages a persistent `agy acp` subprocess and bridges ACP events."""

    _EFFORT_ALIASES = {
        "none": "none",
        "low": "low",
        "medium": "medium",
        "high": "high",
        "xhigh": "xhigh",
        "extra": "xhigh",
        "max": "xhigh",
    }

    def __init__(
        self,
        cwd: str = "/homeassistant",
        command: list[str] | None = None,
        env: dict[str, str] | None = None,
        default_mode: str = "default",
        clean_command: list[str] | None = None,
        meta_path: str | Path | None = None,
        allow_turbo: bool = False,
        settings_path: str | Path | None = None,
    ) -> None:
        self.cwd = cwd
        self.allow_turbo = bool(allow_turbo)
        self.default_mode = default_mode
        if default_mode == "turbo" and not self.allow_turbo:
            logger.warning(
                "execution_mode is 'turbo' but allow_turbo_mode is false; starting safely in 'default' mode."
            )
            self.default_mode = "default"
        self._base_command = (
            [arg for arg in command if arg != "--dangerously-skip-permissions"]
            if command is not None
            else self._default_base_command()
        )
        self._turbo_active = (self.allow_turbo and self.default_mode == "turbo") or (
            command is not None and "--dangerously-skip-permissions" in command
        )
        self.command = self._build_command()
        self.env = env
        self.clean_command = clean_command
        self.meta_path: Path = self._resolve_meta_path(meta_path)
        self.settings_path: Path = self._resolve_settings_path(settings_path, env)
        self._session_meta: dict[str, dict[str, Any]] = self._load_session_meta()

        self._proc: asyncio.subprocess.Process | None = None
        self._reader_task: asyncio.Task[None] | None = None
        self._stderr_task: asyncio.Task[None] | None = None
        self._write_lock = asyncio.Lock()
        self._start_lock = asyncio.Lock()
        self._session_lock = asyncio.Lock()

        self._next_id = 1
        self._pending_requests: dict[Any, asyncio.Future[dict[str, Any]]] = {}
        self._pending_permissions: dict[str, PendingPermission] = {}
        self._subscribers: set[EventCallback] = set()

        # Runtime state synced to reconnecting mobile clients
        self.connected = False
        self.agent_info: dict[str, Any] = {}
        self.agent_capabilities: dict[str, Any] = {}
        self.auth_methods: list[dict[str, Any]] = []
        self.active_session_id: str | None = None
        self.session_title: str = ""
        self.modes: dict[str, Any] = {}
        self.models: dict[str, Any] = {}
        self.config_options: list[dict[str, Any]] = []
        self.available_commands: list[dict[str, Any]] = []
        self.usage: dict[str, Any] = {}
        self.auth_required: bool = False
        self.last_error: str | None = None

        # Per-session live state cache so background sessions keep updating without
        # triggering `session/load` (which causes `agy acp` to ForceStopCascadeTree).
        self._default_state = SessionState(session_id="")
        self._session_states: dict[str, SessionState] = {}
        self._loading_session_id: str | None = None
        self._running_tasks: dict[str, asyncio.Task[None]] = {}
        self._unread_sessions: set[str] = set()
        self._awaiting_input_sessions: set[str] = set()
        self._turn_callbacks: list[Any] = []
        self._last_prompt_by_session: dict[str, str] = {}

    def add_turn_callback(self, cb: Any) -> None:
        if cb not in self._turn_callbacks:
            self._turn_callbacks.append(cb)

    async def _emit_turn_event(self, payload: dict[str, Any]) -> None:
        for cb in list(self._turn_callbacks):
            try:
                res = cb(payload)
                if asyncio.iscoroutine(res):
                    await res
            except Exception as exc:
                logger.warning("Turn callback error: %s", exc)

    async def snapshot_and_clean_queue(self, session_id: str | None = None) -> list[dict[str, Any]]:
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

    async def requeue_cleaned_prompts(self, session_id: str, entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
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

    async def apply_model_and_thinking(self, model: str | None = None, thought_level: str | None = None) -> None:
        """Apply desired model and thinking level via ACP config options."""
        if model:
            _, matched_model = self._match_config_option(self.config_options, "model", model)
            if matched_model:
                await self.set_config_option("model", matched_model)
        if thought_level:
            _, matched_effort = self._match_config_option(
                self.config_options, "thought_level", thought_level, aliases=self._EFFORT_ALIASES
            )
            if matched_effort:
                await self.set_config_option("thought_level", matched_effort)

    def _waiting_session_ids(self) -> list[str]:
        ids: list[str] = []
        for p in self._pending_permissions.values():
            sid = p.session_id
            if sid and sid not in ids:
                ids.append(sid)
        for sid in self._awaiting_input_sessions:
            if sid and sid not in ids:
                ids.append(sid)
        return ids

    def _session_status_payload(self) -> dict[str, Any]:
        return {
            "runningSessionIds": list(self._running_tasks.keys()),
            "waitingSessionIds": self._waiting_session_ids(),
            "unreadSessionIds": list(self._unread_sessions),
        }

    def _mark_asks_answered(self, st: SessionState) -> None:
        for item in st.timeline:
            if (
                item.get("type") == "tool_call"
                and "ask_question" in str(item.get("name") or "").lower()
                and item.get("toolCallId")
            ):
                st.answered_ask_ids.add(str(item["toolCallId"]))

    @staticmethod
    def _serialize_queue(st: SessionState) -> list[dict[str, Any]]:
        return [
            {
                "id": q["id"],
                "text": q.get("text") or "",
                "imageCount": len(q.get("images") or []),
            }
            for q in st.queued_prompts
        ]

    @staticmethod
    def _extract_tool_output_text(item: dict[str, Any]) -> str:
        parts: list[str] = []
        raw_out = item.get("rawOutput")
        if isinstance(raw_out, str):
            parts.append(raw_out)
        elif raw_out is not None:
            parts.append(str(raw_out))
        for blk in item.get("content") or []:
            if isinstance(blk, dict):
                if isinstance(blk.get("text"), str):
                    parts.append(blk["text"])
                inner = blk.get("content")
                if isinstance(inner, dict) and isinstance(inner.get("text"), str):
                    parts.append(inner["text"])
        return "\n".join(parts)

    def _track_background_activity(self, st: SessionState, item: dict[str, Any]) -> bool:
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
                # Preserve original fireAt if already tracked on a tool_call_update
                if entry["id"] in st.background_activities:
                    entry["startedAt"] = st.background_activities[entry["id"]].get("startedAt", entry["startedAt"])
                    entry["fireAt"] = st.background_activities[entry["id"]].get("fireAt", entry["fireAt"])
                st.background_activities[entry["id"]] = entry
                changed = True

        elif "invoke_subagent" in tc_name:
            role = str(args.get("Role") or args.get("TypeName") or "Subagent").strip()
            conv_match = re.search(r'"conversationId"\s*:\s*"([^"]+)"', out_text)
            act_id = conv_match.group(1) if conv_match else (tc_id or f"sub-{role}")
            # Migrate temporary tc_id key once conversationId appears in output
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

    async def _broadcast_session_statuses(self) -> None:
        await self._broadcast({"type": "running_sessions", **self._session_status_payload()})

    def _active_state(self) -> SessionState:
        if self.active_session_id and self.active_session_id in self._session_states:
            return self._session_states[self.active_session_id]
        return self._default_state

    @property
    def timeline(self) -> list[dict[str, Any]]:
        return self._active_state().timeline

    @property
    def is_running(self) -> bool:
        return bool(self.active_session_id and self.active_session_id in self._running_tasks)

    @property
    def has_any_running(self) -> bool:
        return bool(self._running_tasks)

    def _prune_session_states(self) -> None:
        idle = [
            (st.last_accessed, sid)
            for sid, st in self._session_states.items()
            if sid != self.active_session_id and sid not in self._running_tasks
        ]
        if len(idle) <= MAX_CACHED_IDLE_SESSIONS:
            return
        idle.sort()
        for _, old_sid in idle[: len(idle) - MAX_CACHED_IDLE_SESSIONS]:
            self._session_states.pop(old_sid, None)

    @staticmethod
    def _resolve_meta_path(meta_path: str | Path | None) -> Path:
        if meta_path is not None:
            return Path(meta_path)
        env_path = os.environ.get("AGY_SESSION_META_PATH", "").strip()
        if env_path:
            return Path(env_path)
        data_dir = Path("/data")
        if data_dir.is_dir() and os.access(data_dir, os.W_OK):
            return data_dir / "session_meta.json"
        return Path.home() / ".gemini" / "antigravity-mobile-meta.json"

    @staticmethod
    def _resolve_settings_path(
        settings_path: str | Path | None,
        env: dict[str, str] | None = None,
    ) -> Path:
        if settings_path is not None:
            return Path(settings_path)
        home = ((env or {}).get("HOME") or os.environ.get("HOME") or str(Path.home())).strip()
        return Path(home) / ".gemini" / "antigravity-cli" / "settings.json"

    def _read_default_model_setting(self) -> str:
        try:
            if not self.settings_path.is_file():
                return ""
            data = json.loads(self.settings_path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return str(data.get("model") or "").strip()
        except Exception as exc:
            logger.debug("Failed reading default model from %s: %s", self.settings_path, exc)
        return ""

    @classmethod
    def _parse_model_setting(cls, setting: str) -> tuple[str, str | None]:
        text = (setting or "").strip()
        if not text:
            return ("", None)
        m = re.match(r"^(?P<base>.+?)\s*\((?P<effort>[A-Za-z]+)\)\s*$", text)
        if m:
            effort_key = m.group("effort").strip().lower()
            if effort_key in cls._EFFORT_ALIASES:
                return (m.group("base").strip(), cls._EFFORT_ALIASES[effort_key])
        return (text, None)

    @staticmethod
    def _match_config_option(
        config_options: list[dict[str, Any]],
        config_id: str,
        target: str,
        aliases: dict[str, str] | None = None,
    ) -> tuple[str | None, str | None]:
        needle = (target or "").strip().lower()
        if not needle:
            return (None, None)
        needle_alt = aliases[needle].lower() if (aliases and needle in aliases) else needle
        for opt_group in config_options:
            if not isinstance(opt_group, dict) or opt_group.get("id") != config_id:
                continue
            current = opt_group.get("currentValue")
            current_s = str(current) if current is not None else None
            for choice in opt_group.get("options") or []:
                if not isinstance(choice, dict):
                    continue
                val = str(choice.get("value") or "")
                name = str(choice.get("name") or "")
                if val.lower() in (needle, needle_alt) or name.lower() in (needle, needle_alt):
                    return (current_s, val)
            return (current_s, None)
        return (None, None)

    async def _apply_default_model(self) -> None:
        raw_setting = self._read_default_model_setting()
        if not raw_setting:
            return
        base_model, desired_effort = self._parse_model_setting(raw_setting)
        if not base_model:
            return

        cur_model, matched_model = self._match_config_option(self.config_options, "model", base_model)
        if matched_model is None and desired_effort is None:
            m = re.match(r"^(?P<base>.+?)-(?P<effort>low|medium|high|xhigh)$", base_model, re.IGNORECASE)
            if m:
                alt_base = m.group("base").strip()
                cur_model, matched_model = self._match_config_option(self.config_options, "model", alt_base)
                if matched_model is not None:
                    desired_effort = m.group("effort").lower()

        if matched_model and matched_model != cur_model:
            try:
                await self.set_config_option("model", matched_model)
            except Exception:
                logger.warning("Failed to apply default model %s", matched_model)

        if desired_effort:
            cur_effort, matched_effort = self._match_config_option(
                self.config_options, "thought_level", desired_effort, aliases=self._EFFORT_ALIASES
            )
            if matched_effort and matched_effort != cur_effort:
                try:
                    await self.set_config_option("thought_level", matched_effort)
                except Exception:
                    logger.warning("Failed to apply default effort %s", matched_effort)

    def _load_session_meta(self) -> dict[str, dict[str, Any]]:
        try:
            if self.meta_path.is_file():
                loaded = json.loads(self.meta_path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    return {str(k): dict(v) for k, v in loaded.items() if isinstance(v, dict)}
        except Exception as exc:
            logger.warning("Failed reading session metadata %s: %s", self.meta_path, exc)
        return {}

    def _save_session_meta(self) -> None:
        try:
            self.meta_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.meta_path.with_suffix(".tmp")
            payload = json.dumps(self._session_meta, indent=2) + "\n"
            fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as f:
                    f.write(payload)
            except BaseException:
                tmp.unlink(missing_ok=True)
                raise
            os.chmod(tmp, 0o600)
            os.replace(tmp, self.meta_path)
        except Exception as exc:
            logger.warning("Failed saving session metadata %s: %s", self.meta_path, exc)

    def list_artifacts(self, session_id: str | None = None) -> dict[str, Any]:
        sid = (session_id or self.active_session_id or "").strip()
        return _artifacts.list_artifacts(sid, env=self.env)

    def read_artifact(self, name: str, session_id: str | None = None) -> dict[str, Any]:
        sid = (session_id or self.active_session_id or "").strip()
        return _artifacts.read_artifact(sid, name, env=self.env)

    def resolve_artifact_image(self, session_id: str, name: str) -> tuple[Path, str]:
        return _artifacts.resolve_artifact_image(session_id, name, env=self.env)

    def _custom_title(self, session_id: str | None) -> str | None:
        if not session_id:
            return None
        meta = self._session_meta.get(session_id)
        if not meta:
            return None
        title = str(meta.get("title") or "").strip()
        return title or None

    def _enrich_sessions(self, sessions: list[dict[str, Any]]) -> list[dict[str, Any]]:
        enriched: list[dict[str, Any]] = []
        for s in sessions:
            item = dict(s)
            sid = str(item.get("sessionId") or "")
            meta = self._session_meta.get(sid) or {}
            if meta.get("deleted") is True and sid != self.active_session_id and sid not in self._running_tasks:
                continue
            custom_title = str(meta.get("title") or "").strip()
            if custom_title:
                item["title"] = custom_title
            item["pinned"] = bool(meta.get("pinned", False))
            enriched.append(item)
        enriched.sort(key=lambda s: 0 if s.get("pinned") else 1)
        return enriched

    def _purge_orphan_session_artifacts(self, session_id: str) -> None:
        """Remove leftover brain/annotation/summary-DB entries when the conversation file is gone."""
        home_dir = Path((self.env or {}).get("HOME") or Path.home())
        base = home_dir / ".gemini" / "antigravity-cli"
        conv_dir = base / "conversations"
        if not base.is_dir():
            return
        # Only purge if the main conversation file is genuinely absent
        if (conv_dir / f"{session_id}.db").exists() or (conv_dir / f"{session_id}.pb").exists():
            return

        brain_dir = base / "brain" / session_id
        if brain_dir.is_dir():
            shutil.rmtree(brain_dir, ignore_errors=True)

        ann_dir = base / "annotations"
        if ann_dir.is_dir():
            for p in ann_dir.glob(f"{session_id}*"):
                try:
                    if p.is_dir():
                        shutil.rmtree(p, ignore_errors=True)
                    else:
                        p.unlink(missing_ok=True)
                except Exception:
                    pass

        summary_db = base / "conversation_summaries.db"
        if summary_db.is_file():
            try:
                with sqlite3.connect(str(summary_db), timeout=2.0) as con:
                    for sql in (
                        "DELETE FROM conversation_summaries WHERE conversation_id = ?",
                        "DELETE FROM conversations_fts WHERE conversation_id = ?",
                        "DELETE FROM conversation_parents WHERE conversation_id = ? OR parent_id = ?",
                    ):
                        try:
                            params = (session_id, session_id) if sql.count("?") == 2 else (session_id,)
                            con.execute(sql, params)
                        except sqlite3.Error:
                            pass
                    con.commit()
            except Exception as exc:
                logger.debug("Orphan summary DB cleanup skipped for %s: %s", session_id, exc)

    @staticmethod
    def _default_base_command() -> list[str]:
        raw = os.environ.get("AGY_ACP_CMD", "").strip()
        if raw:
            return [arg for arg in shlex.split(raw) if arg != "--dangerously-skip-permissions"]
        return ["agy", "acp"]

    def _build_command(self) -> list[str]:
        cmd = list(self._base_command)
        if self._turbo_active and "--dangerously-skip-permissions" not in cmd:
            cmd.append("--dangerously-skip-permissions")
        return cmd

    def _agy_binary(self) -> str:
        return self.command[0] if self.command and os.path.basename(self.command[0]) == "agy" else "agy"

    def _default_clean_command(self) -> list[str]:
        if self.clean_command is not None:
            return list(self.clean_command)
        return [self._agy_binary(), "conversations", "clean", "--yes"]

    async def run_cli_info(
        self,
        command_name: str,
        *,
        cli_prefix: list[str] | None = None,
    ) -> dict[str, Any]:
        cmd_key = (command_name or "").strip().lower()
        allowed: dict[str, list[str]] = {
            "usage": ["usage", "--json"],
            "mcp": ["mcp", "list"],
            "plugins": ["plugin", "list"],
            "changelog": ["changelog"],
        }
        if cmd_key not in allowed:
            raise ValueError(f"Unsupported CLI info command: {command_name}")

        prefix = list(cli_prefix) if cli_prefix is not None else [self._agy_binary()]
        full_cmd = [*prefix, *allowed[cmd_key]]

        proc_env = os.environ.copy()
        if self.env:
            proc_env.update(self.env)

        try:
            proc = await asyncio.create_subprocess_exec(
                *full_cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=proc_env,
            )
            stdout_b, stderr_b = await asyncio.wait_for(proc.communicate(), timeout=20.0)
        except TimeoutError as exc:
            raise RuntimeError(f"Timed out running /{cmd_key}") from exc
        except FileNotFoundError as exc:
            raise RuntimeError(f"CLI binary not found: {full_cmd[0]}") from exc

        stdout_text = _BEARER_TOKEN_RE.sub(r"\1[REDACTED]", stdout_b.decode("utf-8", errors="replace").strip())
        stderr_text = _BEARER_TOKEN_RE.sub(r"\1[REDACTED]", stderr_b.decode("utf-8", errors="replace").strip())
        if proc.returncode != 0:
            raise RuntimeError(stderr_text or stdout_text or f"/{cmd_key} failed (exit {proc.returncode})")

        data: dict[str, Any] | None = None
        if cmd_key == "usage" and stdout_text.startswith("{"):
            try:
                parsed = json.loads(stdout_text)
                if isinstance(parsed, dict):
                    cmd_obj = parsed.get("command") or {}
                    data = cmd_obj.get("data") if isinstance(cmd_obj, dict) else None
                    if not data and "groups" in parsed:
                        data = parsed
                    if isinstance(parsed.get("response"), str) and parsed["response"].strip():
                        stdout_text = parsed["response"].strip()
            except json.JSONDecodeError:
                data = None

        if len(stdout_text) > 12_000:
            stdout_text = _truncate_str(stdout_text, 12_000)

        return {"command": cmd_key, "data": data, "text": stdout_text}

    def subscribe(self, callback: EventCallback) -> Callable[[], None]:
        self._subscribers.add(callback)

        def unsubscribe() -> None:
            self._subscribers.discard(callback)

        return unsubscribe

    async def _broadcast(self, event: dict[str, Any]) -> None:
        if not self._subscribers:
            return
        dead: list[EventCallback] = []
        for cb in list(self._subscribers):
            try:
                await cb(event)
            except Exception:
                logger.exception("Subscriber callback failed")
                dead.append(cb)
        for cb in dead:
            self._subscribers.discard(cb)

    async def start(self) -> dict[str, Any]:
        """Spawn `agy acp` and perform the ACP initialize handshake."""
        async with self._start_lock:
            if self.connected and self._proc and self._proc.returncode is None:
                return {"agentInfo": self.agent_info, "connected": True}

            await self._cleanup_process()
            self.last_error = None

            proc_env = os.environ.copy()
            if self.env:
                proc_env.update(self.env)

            work_dir = self.cwd if os.path.isdir(self.cwd) else "/"
            logger.info("Starting ACP subprocess: %s (cwd=%s)", self.command, work_dir)
            try:
                self._proc = await asyncio.create_subprocess_exec(
                    *self.command,
                    stdin=asyncio.subprocess.PIPE,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    cwd=work_dir,
                    env=proc_env,
                    limit=16 * 1024 * 1024,  # 16 MiB line buffer for large diffs/tool outputs
                )
            except FileNotFoundError as exc:
                self.last_error = (
                    f"Antigravity CLI not found ({self.command[0]}). Open the Terminal tab to install or sign in."
                )
                await self._broadcast({"type": "status", "connected": False, "error": self.last_error})
                raise RuntimeError(self.last_error) from exc

            self._reader_task = asyncio.create_task(self._read_stdout(), name="acp-stdout")
            self._stderr_task = asyncio.create_task(self._read_stderr(), name="acp-stderr")

            try:
                init_res = await self._request(
                    "initialize",
                    {
                        "protocolVersion": 1,
                        "clientCapabilities": {
                            "fs": {"readTextFile": False, "writeTextFile": False},
                            "terminal": False,
                        },
                        "clientInfo": {
                            "name": "Antigravity Mobile HA",
                            "version": "1.0.0",
                        },
                    },
                    timeout=20.0,
                )
            except Exception as exc:
                self.last_error = f"ACP initialize failed: {exc}"
                await self._cleanup_process()
                raise

            self.agent_info = init_res.get("agentInfo") or {}
            self.agent_capabilities = init_res.get("agentCapabilities") or {}
            self.auth_methods = init_res.get("authMethods") or []
            self.connected = True
            self.auth_required = False
            logger.info("Connected to %s %s", self.agent_info.get("name"), self.agent_info.get("version"))
            await self._broadcast(
                {
                    "type": "status",
                    "connected": True,
                    "agentInfo": self.agent_info,
                }
            )
            return init_res

    async def stop(self) -> None:
        await self._cleanup_process()

    async def restart(self) -> dict[str, Any]:
        await self._cleanup_process()
        self.active_session_id = None
        self._session_states.clear()
        self._default_state = SessionState(session_id="")
        self._pending_permissions.clear()
        return await self.start()

    async def _cleanup_process(self) -> None:
        self.connected = False
        self._loading_session_id = None
        for task in list(self._running_tasks.values()):
            if not task.done():
                task.cancel()
        self._running_tasks.clear()
        self._unread_sessions.clear()
        self._awaiting_input_sessions.clear()
        self._session_states.clear()

        for fut in self._pending_requests.values():
            if not fut.done():
                fut.set_exception(ConnectionError("ACP process closed"))
        self._pending_requests.clear()

        for bg_task in (self._reader_task, self._stderr_task):
            if bg_task and not bg_task.done():
                bg_task.cancel()
        self._reader_task = None
        self._stderr_task = None

        if self._proc:
            proc = self._proc
            self._proc = None
            if proc.returncode is None:
                try:
                    proc.terminate()
                    await asyncio.wait_for(proc.wait(), timeout=3.0)
                except Exception:
                    try:
                        proc.kill()
                    except Exception:
                        pass

    async def _write_json(self, payload: dict[str, Any]) -> None:
        if not self._proc or not self._proc.stdin or self._proc.returncode is not None:
            raise ConnectionError("ACP subprocess is not running")
        data = (json.dumps(payload, separators=(",", ":")) + "\n").encode("utf-8")
        async with self._write_lock:
            self._proc.stdin.write(data)
            await self._proc.stdin.drain()

    async def _request(
        self,
        method: str,
        params: dict[str, Any] | None = None,
        timeout: float | None = 60.0,
    ) -> dict[str, Any]:
        req_id = self._next_id
        self._next_id += 1
        fut: asyncio.Future[dict[str, Any]] = asyncio.get_running_loop().create_future()
        self._pending_requests[req_id] = fut

        msg: dict[str, Any] = {"jsonrpc": "2.0", "id": req_id, "method": method}
        if params is not None:
            msg["params"] = params

        try:
            await self._write_json(msg)
            if timeout is not None:
                return await asyncio.wait_for(fut, timeout=timeout)
            return await fut
        except Exception:
            self._pending_requests.pop(req_id, None)
            raise

    async def _notify(self, method: str, params: dict[str, Any] | None = None) -> None:
        msg: dict[str, Any] = {"jsonrpc": "2.0", "method": method}
        if params is not None:
            msg["params"] = params
        await self._write_json(msg)

    async def _read_stderr(self) -> None:
        assert self._proc and self._proc.stderr
        try:
            while True:
                line = await self._proc.stderr.readline()
                if not line:
                    break
                text = line.decode("utf-8", errors="replace").rstrip()
                if text:
                    logger.debug("[agy acp stderr] %s", text)
                    low = text.lower()
                    if "authentication required" in low or "not authenticated" in low or "sign in" in low:
                        self.auth_required = True
                        await self._broadcast({"type": "auth_required", "message": text})
        except asyncio.CancelledError:
            return
        except Exception:
            logger.exception("Error reading ACP stderr")

    async def _read_stdout(self) -> None:
        assert self._proc and self._proc.stdout
        try:
            while True:
                raw = await self._proc.stdout.readline()
                if not raw:
                    break
                text = raw.decode("utf-8", errors="replace").strip()
                if not text:
                    continue
                try:
                    msg = json.loads(text)
                except json.JSONDecodeError:
                    logger.warning("Non-JSON line from ACP stdout: %s", text[:200])
                    continue
                await self._handle_incoming(msg)
        except asyncio.CancelledError:
            return
        except Exception:
            logger.exception("Error reading ACP stdout")
        finally:
            was_connected = self.connected
            self.connected = False
            self._running_tasks.clear()
            for fut in self._pending_requests.values():
                if not fut.done():
                    fut.set_exception(ConnectionError("ACP subprocess exited"))
            self._pending_requests.clear()
            if was_connected:
                logger.warning("ACP subprocess exited unexpectedly")
                await self._broadcast(
                    {
                        "type": "status",
                        "connected": False,
                        "error": "Antigravity ACP process exited. Tap Reconnect to restart.",
                    }
                )

    async def _handle_incoming(self, msg: dict[str, Any]) -> None:
        # 1. Server-initiated RPC request (has both id and method)
        if "id" in msg and "method" in msg:
            method = msg["method"]
            rpc_id = msg["id"]
            params = msg.get("params") or {}
            if method == "session/request_permission":
                await self._handle_permission_request(rpc_id, params)
            else:
                logger.warning("Unsupported server RPC request: %s", method)
                await self._write_json(
                    {
                        "jsonrpc": "2.0",
                        "id": rpc_id,
                        "error": {"code": -32601, "message": f"Method not supported: {method}"},
                    }
                )
            return

        # 2. Response to our outgoing request
        if "id" in msg:
            req_id = msg["id"]
            fut = self._pending_requests.pop(req_id, None)
            if fut and not fut.done():
                if "error" in msg and msg["error"] is not None:
                    err = msg["error"]
                    err_msg = err.get("message", str(err)) if isinstance(err, dict) else str(err)
                    err_code = err.get("code") if isinstance(err, dict) else None
                    if err_code == -32000 or "auth" in err_msg.lower() or "login" in err_msg.lower():
                        self.auth_required = True
                    fut.set_exception(RuntimeError(err_msg))
                else:
                    fut.set_result(msg.get("result") or {})
            return

        # 3. Server notification
        method = msg.get("method")
        params = msg.get("params") or {}
        if method == "session/update":
            await self._handle_session_update(params)

    async def _handle_permission_request(self, rpc_id: Any, params: dict[str, Any]) -> None:
        req_id = str(uuid.uuid4())
        session_id = params.get("sessionId") or self.active_session_id or ""
        perm = PendingPermission(
            request_id=req_id,
            rpc_id=rpc_id,
            session_id=session_id,
            params=params,
        )
        self._pending_permissions[req_id] = perm
        if not session_id or session_id == self.active_session_id:
            await self._broadcast({"type": "permission_request", "permission": perm.to_dict()})
        await self._broadcast_session_statuses()

    async def respond_permission(
        self,
        request_id: str,
        option_id: str | None = None,
        cancelled: bool = False,
    ) -> bool:
        perm = self._pending_permissions.pop(request_id, None)
        if not perm:
            return False

        if cancelled or not option_id:
            result = {"outcome": {"outcome": "cancelled"}}
        else:
            result = {"outcome": {"outcome": "selected", "optionId": option_id}}

        await self._write_json({"jsonrpc": "2.0", "id": perm.rpc_id, "result": result})
        await self._broadcast(
            {
                "type": "permission_resolved",
                "requestId": request_id,
                "optionId": option_id,
                "cancelled": cancelled,
            }
        )
        await self._broadcast_session_statuses()
        return True

    async def _handle_session_update(self, params: dict[str, Any]) -> None:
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

        # Timeline content events (always accumulated into per-session state,
        # only streamed live to WS clients when viewing that session)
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

    def _trim_timeline(self, state: SessionState | None = None) -> None:
        st = state or self._active_state()
        if len(st.timeline) <= MAX_TIMELINE_ITEMS:
            return
        del st.timeline[:-MAX_TIMELINE_ITEMS]
        st.tool_call_index = {
            item["toolCallId"]: item
            for item in st.timeline
            if item.get("type") == "tool_call" and item.get("toolCallId")
        }

    def _append_text_item(self, role: str, text: str, state: SessionState | None = None) -> None:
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
        self,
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
        self,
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
        self,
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

    # ------------------------------------------------------------------
    # High-level session operations
    # ------------------------------------------------------------------

    async def ensure_connected(self) -> None:
        if not self.connected or not self._proc or self._proc.returncode is not None:
            await self.start()

    async def list_sessions(self) -> list[dict[str, Any]]:
        await self.ensure_connected()
        merged: dict[str, dict[str, Any]] = {}
        for params in ({}, {"cwd": self.cwd}):
            try:
                res = await self._request("session/list", params, timeout=20.0)
                for item in res.get("sessions") or []:
                    if isinstance(item, dict):
                        sid = str(item.get("sessionId") or item.get("id") or "").strip()
                        if sid and sid not in merged:
                            merged[sid] = item
            except Exception as exc:
                logger.debug("session/list(%s) failed: %s", params, exc)
        if not merged:
            home_dir = Path((self.env or {}).get("HOME") or Path.home())
            conv_dir = home_dir / ".gemini" / "antigravity-cli" / "conversations"
            if conv_dir.is_dir():
                for fp in sorted(conv_dir.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True)[:50]:
                    sid = fp.stem if fp.is_file() else fp.name
                    if _SESSION_ID_RE.match(sid) and sid not in merged:
                        merged[sid] = {"sessionId": sid, "cwd": self.cwd}
        return self._enrich_sessions(list(merged.values()))

    async def pin_session(self, session_id: str, pinned: bool) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        meta = dict(self._session_meta.get(sid) or {})
        if pinned:
            meta["pinned"] = True
        else:
            meta.pop("pinned", None)
        if meta:
            self._session_meta[sid] = meta
        else:
            self._session_meta.pop(sid, None)
        self._save_session_meta()

        sessions = await self.list_sessions()
        await self._broadcast({"type": "sessions_list", "sessions": sessions})
        return sessions

    async def rename_session(self, session_id: str, title: str) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        clean_title = " ".join((title or "").split())[:120]
        meta = dict(self._session_meta.get(sid) or {})
        if clean_title:
            meta["title"] = clean_title
        else:
            meta.pop("title", None)
        if meta:
            self._session_meta[sid] = meta
        else:
            self._session_meta.pop(sid, None)
        self._save_session_meta()

        sessions = await self.list_sessions()
        effective_title = clean_title
        if not effective_title:
            for s in sessions:
                if s.get("sessionId") == sid and s.get("title"):
                    effective_title = str(s["title"])
                    break
        if sid in self._session_states and effective_title:
            self._session_states[sid].title = effective_title
        if sid == self.active_session_id and effective_title:
            self.session_title = effective_title
            await self._broadcast({"type": "session_info", "title": effective_title, "sessionId": sid})
        await self._broadcast({"type": "sessions_list", "sessions": sessions})
        return sessions

    async def new_session(self, mode_id: str | None = None) -> dict[str, Any]:
        async with self._session_lock:
            return await self._new_session_locked(mode_id=mode_id)

    async def _new_session_locked(self, mode_id: str | None = None) -> dict[str, Any]:
        await self.ensure_connected()

        # Keep any in-flight turns on previous sessions running in the background
        res = await self._request(
            "session/new",
            {"cwd": self.cwd, "mcpServers": []},
            timeout=30.0,
        )
        new_sid = res.get("sessionId")
        if new_sid:
            st = SessionState(session_id=new_sid, title="New Chat")
            self._session_states[new_sid] = st
            self.active_session_id = new_sid
        self.usage = {}
        self.session_title = "New Chat"
        self._apply_session_metadata(res, fallback_session_id=new_sid)
        self._prune_session_states()

        desired_mode = mode_id or self.default_mode
        if desired_mode and desired_mode != self.modes.get("currentModeId"):
            avail = {m.get("id") for m in self.modes.get("availableModes", [])}
            if desired_mode in avail:
                try:
                    await self.set_mode(desired_mode)
                except Exception:
                    logger.warning("Failed to apply default mode %s", desired_mode)

        await self._apply_default_model()

        snap = self.snapshot()
        await self._broadcast({"type": "state_sync", "state": snap})
        return snap

    async def delete_session(self, session_id: str) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        async with self._session_lock:
            await self.ensure_connected()
            deleting_active = sid == self.active_session_id

            if sid in self._running_tasks:
                await self.cancel_turn(session_id=sid)

            if deleting_active or sid in self._running_tasks:
                session_caps = (
                    self.agent_capabilities.get("sessionCapabilities")
                    or self.agent_capabilities.get("session_capabilities")
                    or {}
                )
                if isinstance(session_caps, dict) and "close" in session_caps:
                    try:
                        await self._request("session/close", {"sessionId": sid}, timeout=10.0)
                    except Exception as exc:
                        logger.debug("session/close before delete ignored: %s", exc)

            self._session_states.pop(sid, None)
            self._unread_sessions.discard(sid)
            self._awaiting_input_sessions.discard(sid)
            if sid in self._session_meta:
                self._session_meta.pop(sid, None)
                self._save_session_meta()
            if deleting_active:
                self.active_session_id = None
                self.usage = {}
                self.session_title = "New Chat"

            cmd = [*self._default_clean_command(), sid]
            proc_env = os.environ.copy()
            if self.env:
                proc_env.update(self.env)

            try:
                proc = await asyncio.create_subprocess_exec(
                    *cmd,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    env=proc_env,
                )
                stdout_b, stderr_b = await asyncio.wait_for(proc.communicate(), timeout=30.0)
            except TimeoutError as exc:
                raise RuntimeError("Timed out deleting conversation") from exc
            except FileNotFoundError as exc:
                raise RuntimeError(f"Delete command not found: {cmd[0]}") from exc

            if proc.returncode != 0:
                err_msg = (
                    stderr_b.decode("utf-8", errors="replace").strip()
                    or stdout_b.decode("utf-8", errors="replace").strip()
                    or f"Failed to delete conversation (exit {proc.returncode})"
                )
                if "not found" not in err_msg.lower():
                    raise RuntimeError(err_msg)
                logger.info("Conversation %s already missing from CLI store (%s); cleaning ghost entry.", sid, err_msg)

            self._purge_orphan_session_artifacts(sid)

            res_list = await self._request("session/list", {"cwd": self.cwd}, timeout=20.0)
            raw_sessions = res_list.get("sessions") or []

            # If ACP cached the deleted session in memory, recycle ACP cleanly when idle
            if any(s.get("sessionId") == sid for s in raw_sessions) and not self.has_any_running:
                prev_active = self.active_session_id
                prev_title = self.session_title
                await self.restart()
                if prev_active and prev_active != sid:
                    st = SessionState(session_id=prev_active, title=prev_title or "Conversation")
                    self._session_states[prev_active] = st
                    self.active_session_id = prev_active
                    try:
                        self._loading_session_id = prev_active
                        res = await self._request(
                            "session/load",
                            {"sessionId": prev_active, "cwd": self.cwd, "mcpServers": []},
                            timeout=30.0,
                        )
                        self.session_title = prev_title
                        st.title = prev_title
                        self._apply_session_metadata(res, fallback_session_id=prev_active)
                    finally:
                        self._loading_session_id = None
                    await self._broadcast({"type": "state_sync", "state": self.snapshot()})
                res_list = await self._request("session/list", {"cwd": self.cwd}, timeout=20.0)
                raw_sessions = res_list.get("sessions") or []

            # If ACP still reports a ghost entry (e.g. from jetbox_summaries_proto.pb or active turn),
            # persist a tombstone so it disappears immediately and never resurrects across restarts.
            if any(s.get("sessionId") == sid for s in raw_sessions):
                self._session_meta[sid] = {"deleted": True}
                self._save_session_meta()
            elif sid in self._session_meta:
                self._session_meta.pop(sid, None)
                self._save_session_meta()

            sessions = self._enrich_sessions(raw_sessions)

            if deleting_active and not self.active_session_id:
                await self._new_session_locked()

            await self._broadcast({"type": "sessions_list", "sessions": sessions})
            return sessions

    async def load_session(self, session_id: str, title: str | None = None) -> dict[str, Any]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")
        session_id = sid
        async with self._session_lock:
            await self.ensure_connected()
            self._unread_sessions.discard(session_id)

            # If this session is already warm in memory (especially if currently running!),
            # switch straight to its live state WITHOUT calling `session/load` on ACP,
            # because `agy acp`'s `session/load` triggers ForceStopCascadeTree on active runs.
            existing = self._session_states.get(session_id)
            custom_title = self._custom_title(session_id)
            if existing is not None:
                existing.last_accessed = time.time()
                if custom_title:
                    existing.title = custom_title
                elif title and existing.title in ("", "New Chat", "Conversation"):
                    existing.title = title
                self.active_session_id = session_id
                self.session_title = existing.title or title or "Conversation"
                self.usage = existing.usage
                if existing.modes:
                    self.modes = existing.modes
                if existing.models:
                    self.models = existing.models
                if existing.config_options:
                    self.config_options = existing.config_options
                self._prune_session_states()
                snap = self.snapshot()
                await self._broadcast({"type": "state_sync", "state": snap})
                return snap

            st = SessionState(session_id=session_id, title=custom_title or title or "Conversation")
            self._session_states[session_id] = st
            self.active_session_id = session_id
            self.session_title = st.title
            self.usage = {}
            self._loading_session_id = session_id
            try:
                res = await self._request(
                    "session/load",
                    {"sessionId": session_id, "cwd": self.cwd, "mcpServers": []},
                    timeout=90.0,
                )
                self._apply_session_metadata(res, fallback_session_id=session_id)
            except Exception:
                self._session_states.pop(session_id, None)
                raise
            finally:
                self._loading_session_id = None

            self._prune_session_states()
            snap = self.snapshot()
            await self._broadcast({"type": "state_sync", "state": snap})
            return snap

    def _apply_session_metadata(
        self,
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
        self,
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

    async def set_mode(self, mode_id: str) -> dict[str, Any]:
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

        # Switching out of Turbo into Default or Accept Edits requires restarting ACP without the flag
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

    async def set_config_option(self, config_id: str, value: str) -> dict[str, Any]:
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
        self,
        text: str,
        images: list[dict[str, str]] | None = None,
    ) -> dict[str, Any]:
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

        # If this session is already processing a turn, queue the follow-up message
        if sid in self._running_tasks:
            entry = {
                "id": str(uuid.uuid4()),
                "text": text,
                "images": clean_images,
            }
            st.queued_prompts.append(entry)
            serialized = self._serialize_queue(st)
            if sid == self.active_session_id:
                await self._broadcast({"type": "queue_update", "sessionId": sid, "queuedPrompts": serialized})
            return {"queued": True, "id": entry["id"], "queuedPrompts": serialized}

        await self._start_turn_for_session(sid, text, clean_images)
        return {"queued": False}

    async def remove_queued_prompt(
        self,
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

    async def _start_turn_for_session(
        self,
        sid: str,
        text: str,
        images: list[dict[str, str]] | None = None,
    ) -> None:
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
                import base64

                raw_bytes = base64.b64decode(data, validate=False)
                upload_dir = Path(self.cwd) / ".agy_uploads"
                upload_dir.mkdir(parents=True, exist_ok=True)
                safe_name = re.sub(r"[^a-zA-Z0-9._-]", "_", Path(name).name) or "upload.bin"
                dest = upload_dir / safe_name
                dest.write_bytes(raw_bytes)
                blocks.append(
                    {"type": "text", "text": f"\n\n[Attached file saved at {dest} ({mime}, {len(raw_bytes)} bytes)]"}
                )
        if not blocks:
            return

        st = self._session_states.setdefault(sid, SessionState(session_id=sid, title=self.session_title or "New Chat"))
        st.last_accessed = time.time()
        self._last_prompt_by_session[sid] = text
        self._mark_asks_answered(st)
        st.background_activities.clear()
        self._unread_sessions.discard(sid)
        self._awaiting_input_sessions.discard(sid)

        # Record user turn immediately in timeline and notify clients
        user_item: dict[str, Any] = {"type": "user", "text": text}
        if images:
            user_item["images"] = [
                {"mimeType": img.get("mimeType", "image/jpeg"), "name": img.get("name", "image")} for img in images
            ]
        st.timeline.append(user_item)
        self._trim_timeline(st)

        async def _run_turn() -> None:
            try:
                res = await self._request(
                    "session/prompt",
                    {"sessionId": sid, "prompt": blocks},
                    timeout=None,
                )
                self._running_tasks.pop(sid, None)
                st.background_activities.clear()
                stop_reason = res.get("stopReason", "end_turn")

                # Automatically dispatch next queued prompt if turn completed normally
                if stop_reason != "cancelled" and st.queued_prompts and self.connected:
                    next_q = st.queued_prompts.pop(0)
                    if sid == self.active_session_id:
                        await self._broadcast(
                            {
                                "type": "queue_update",
                                "sessionId": sid,
                                "queuedPrompts": self._serialize_queue(st),
                            }
                        )
                    await self._start_turn_for_session(
                        sid,
                        str(next_q.get("text") or ""),
                        next_q.get("images") or [],
                    )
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

    async def cancel_turn(self, session_id: str | None = None) -> None:
        target_sid = session_id or self.active_session_id
        if not target_sid or not self.connected:
            return
        # Cancel any pending permissions for this session so the turn can unwind immediately
        for req_id, perm in list(self._pending_permissions.items()):
            if perm.session_id == target_sid or not perm.session_id:
                try:
                    await self.respond_permission(req_id, cancelled=True)
                except Exception:
                    pass
        try:
            await self._notify("session/cancel", {"sessionId": target_sid})
        except Exception:
            logger.exception("Failed sending session/cancel")

    def _window_timeline(
        self,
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

    def get_older_history(self, before_offset: int) -> dict[str, Any]:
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

    def snapshot(self) -> dict[str, Any]:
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
