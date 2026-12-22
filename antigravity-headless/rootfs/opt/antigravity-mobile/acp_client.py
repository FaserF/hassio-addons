"""Async JSON-RPC 2.0 client for Antigravity ACP Server (`agy acp`)."""

from __future__ import annotations

import asyncio
import logging
from pathlib import Path
from typing import Any

from acp_meta import ACPMetaMixin
from acp_models import (
    _BEARER_TOKEN_RE,
    _SESSION_ID_RE,
    EFFORT_ALIASES,
    HISTORY_PAGE_MAX_BYTES,
    HISTORY_PAGE_MAX_ITEMS,
    INITIAL_SYNC_MAX_BYTES,
    INITIAL_SYNC_MAX_ITEMS,
    MAX_CACHED_IDLE_SESSIONS,
    MAX_FIELD_CHARS,
    MAX_TEXT_ITEM_CHARS,
    MAX_TIMELINE_ITEMS,
    EventCallback,
    PendingPermission,
    SessionState,
    _compact_value,
    _truncate_str,
)
from acp_sessions import ACPSessionsMixin
from acp_timeline import ACPTimelineMixin
from acp_transport import ACPTransportMixin
from acp_turns import ACPTurnsMixin
from acp_updates import ACPUpdatesMixin

logger = logging.getLogger("antigravity.acp")

__all__ = [
    "HISTORY_PAGE_MAX_BYTES",
    "HISTORY_PAGE_MAX_ITEMS",
    "INITIAL_SYNC_MAX_BYTES",
    "INITIAL_SYNC_MAX_ITEMS",
    "MAX_CACHED_IDLE_SESSIONS",
    "MAX_FIELD_CHARS",
    "MAX_TEXT_ITEM_CHARS",
    "MAX_TIMELINE_ITEMS",
    "ACPClient",
    "EventCallback",
    "PendingPermission",
    "SessionState",
    "_BEARER_TOKEN_RE",
    "_SESSION_ID_RE",
    "_compact_value",
    "_truncate_str",
]


class ACPClient(
    ACPMetaMixin,
    ACPTransportMixin,
    ACPUpdatesMixin,
    ACPTimelineMixin,
    ACPSessionsMixin,
    ACPTurnsMixin,
):
    """Manages a persistent `agy acp` subprocess and bridges ACP events."""

    _EFFORT_ALIASES = EFFORT_ALIASES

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

        self._default_state = SessionState(session_id="")
        self._session_states: dict[str, SessionState] = {}
        self._loading_session_id: str | None = None
        self._running_tasks: dict[str, asyncio.Task[None]] = {}
        self._unread_sessions: set[str] = set()
        self._awaiting_input_sessions: set[str] = set()
        self._turn_callbacks: list[Any] = []
        self._last_prompt_by_session: dict[str, str] = {}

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
