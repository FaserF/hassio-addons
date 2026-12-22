"""Shared constants, dataclasses, and pure helper utilities for ACPClient."""

from __future__ import annotations

import os
import re
import shlex
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import artifacts as _artifacts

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
MAX_CACHED_IDLE_SESSIONS = 5

EFFORT_ALIASES: dict[str, str] = {
    "none": "none",
    "low": "low",
    "medium": "medium",
    "high": "high",
    "xhigh": "xhigh",
    "extra": "xhigh",
    "max": "xhigh",
}


def _truncate_str(text: str, limit: int = MAX_FIELD_CHARS) -> str:
    """Truncate text to at most `limit` characters with an omission marker."""
    if len(text) <= limit:
        return text
    omitted = len(text) - limit
    return f"{text[:limit]}\n… (truncated {omitted:,} chars)"


def _compact_value(val: Any, limit: int = MAX_FIELD_CHARS, depth: int = 0) -> Any:
    """Recursively bound nested JSON values for WebSocket safety."""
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
    """Tracks an outstanding ACP `session/request_permission` prompt."""

    request_id: str
    rpc_id: Any
    session_id: str
    params: dict[str, Any]
    created_at: float = field(default_factory=time.time)

    def to_dict(self) -> dict[str, Any]:
        """Serialize permission request for WebSocket clients."""
        return {
            "requestId": self.request_id,
            "sessionId": self.session_id,
            "toolCall": self.params.get("toolCall") or {},
            "options": self.params.get("options") or [],
            "createdAt": self.created_at,
        }


@dataclass
class SessionState:
    """In-memory live state cache for a single ACP session."""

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


def serialize_queue(st: SessionState) -> list[dict[str, Any]]:
    """Serialize a session's queued follow-up prompts for UI broadcasts."""
    return [
        {
            "id": q["id"],
            "text": q.get("text") or "",
            "imageCount": len(q.get("images") or []),
        }
        for q in st.queued_prompts
    ]


def extract_tool_output_text(item: dict[str, Any]) -> str:
    """Flatten rawOutput and text content blocks from a tool call entry."""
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


def resolve_meta_path(meta_path: str | Path | None) -> Path:
    """Resolve persistent session metadata JSON path."""
    if meta_path is not None:
        return Path(meta_path)
    env_path = os.environ.get("AGY_SESSION_META_PATH", "").strip()
    if env_path:
        return Path(env_path)
    data_dir = Path("/data")
    if data_dir.is_dir() and os.access(data_dir, os.W_OK):
        return data_dir / "session_meta.json"
    return Path.home() / ".gemini" / "antigravity-mobile-meta.json"


def resolve_settings_path(settings_path: str | Path | None, env: dict[str, str] | None = None) -> Path:
    """Resolve agy CLI settings.json path."""
    if settings_path is not None:
        return Path(settings_path)
    home = ((env or {}).get("HOME") or os.environ.get("HOME") or str(Path.home())).strip()
    return Path(home) / ".gemini" / "antigravity-cli" / "settings.json"


def parse_model_setting(setting: str) -> tuple[str, str | None]:
    """Parse a model string like 'Hydrogen (High)' into (base_model, effort)."""
    text = (setting or "").strip()
    if not text:
        return ("", None)
    m = re.match(r"^(?P<base>.+?)\s*\((?P<effort>[A-Za-z]+)\)\s*$", text)
    if m:
        effort_key = m.group("effort").strip().lower()
        if effort_key in EFFORT_ALIASES:
            return (m.group("base").strip(), EFFORT_ALIASES[effort_key])
    return (text, None)


def match_config_option(
    config_options: list[dict[str, Any]],
    config_id: str,
    target: str,
    aliases: dict[str, str] | None = None,
) -> tuple[str | None, str | None]:
    """Find (current_value, matched_option_value) inside ACP configOptions."""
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


def default_base_command() -> list[str]:
    """Resolve the default base `agy acp` command without turbo flags."""
    raw = os.environ.get("AGY_ACP_CMD", "").strip()
    if raw:
        return [arg for arg in shlex.split(raw) if arg != "--dangerously-skip-permissions"]
    return ["agy", "acp"]
