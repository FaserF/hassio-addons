"""Transcript and error-classification helpers for agy_watchdog."""

from __future__ import annotations

import json
import logging
import os
import re
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-status-server")

_TOS_ERROR_RE = re.compile(
    r"(tos_violation|terms\s+of\s+service|service\s+has\s+been\s+disabled|http\s*403|"
    r"PermissionDenied|account_ineligible|verification_required|verify\s+your\s+account)",
    re.IGNORECASE,
)
_QUOTA_ERROR_RE = re.compile(
    r"(RESOURCE_EXHAUSTED|HTTP\s*429|429\s+too\s+many|quota\s+exceeded|"
    r"rate[\s_-]?limit[\s_-]?exceeded|too\s+many\s+requests|quota_rate_limit)",
    re.IGNORECASE,
)
_TRANSIENT_ERROR_RE = re.compile(
    r"(interrupted|aborted|timed?\s*out|http\s*50[0234]|bad\s+gateway|"
    r"service\s+unavailable|connection\s+reset|broken\s+pipe|\beof\b)",
    re.IGNORECASE,
)
_UUID_RE = re.compile(r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", re.IGNORECASE)


def _extract_conv_id(fp: Path) -> str:
    m = _UUID_RE.search(str(fp))
    return m.group(1) if m else fp.parent.name


def _effective_cli_data_dir(cli_data_dir: Path | None) -> Path:
    if cli_data_dir is not None:
        return cli_data_dir
    return Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))


def _extract_structured_error_text(obj: dict[str, Any], status: str) -> str:
    """Extract only structured error fields, never arbitrary assistant/tool prose."""
    parts: list[str] = []
    err = obj.get("error")
    if isinstance(err, dict):
        parts.extend(str(err.get(k) or "") for k in ("message", "reason", "code", "status", "details"))
    elif err:
        parts.append(str(err))
    for k in ("error_message", "errorMessage", "reason"):
        val = obj.get(k)
        if val:
            parts.append(str(val))
    if status in {"error", "failed", "interrupted", "cancelled"}:
        for k in ("message", "text"):
            val = obj.get(k)
            if isinstance(val, str) and val.strip():
                parts.append(val[:1000])
    return " ".join(p for p in parts if p).strip()


def _classify_structured_line(obj: dict[str, Any]) -> str | None:
    role = str(obj.get("role") or obj.get("type") or "").lower()
    status = str(obj.get("status") or "").lower()
    if obj.get("error") or status in {"error", "failed", "interrupted", "cancelled"}:
        err_text = _extract_structured_error_text(obj, status)
        if err_text and _TOS_ERROR_RE.search(err_text):
            return "tos_violation"
        if err_text and _QUOTA_ERROR_RE.search(err_text):
            return "quota_rate_limit"
        if err_text and _TRANSIENT_ERROR_RE.search(err_text):
            return "transient_error"
        return "interrupted"
    if role in {"user", "tool", "tool_result", "function"}:
        return "pending_response"
    if obj.get("tool_calls") or obj.get("toolUse"):
        return "pending_tool_call"
    return None


def _classify_transcript_tail(fp: Path) -> str | None:
    """Return interruption reason if transcript tail indicates an unfinished turn, else None."""
    try:
        st = fp.stat()
        with fp.open("rb") as fh:
            if st.st_size > 16384:
                fh.seek(st.st_size - 16384)
            tail = fh.read().decode("utf-8", errors="replace")
        lines = [ln.strip() for ln in tail.splitlines() if ln.strip()]
        if not lines:
            return None
        try:
            last_obj = json.loads(lines[-1])
        except json.JSONDecodeError:
            return "incomplete_turn"
        if not isinstance(last_obj, dict):
            return None
        last_reason = _classify_structured_line(last_obj)
        if last_reason is not None:
            return last_reason
        if str(last_obj.get("role") or last_obj.get("type") or "").lower() == "assistant":
            return None
        for prev in reversed(lines[-5:-1]):
            try:
                prev_obj = json.loads(prev)
            except json.JSONDecodeError:
                continue
            if isinstance(prev_obj, dict):
                rsn = _classify_structured_line(prev_obj)
                if rsn in {"tos_violation", "quota_rate_limit", "transient_error", "interrupted"}:
                    return rsn
    except OSError as exc:
        LOG.debug("Failed inspecting transcript %s: %s", fp, exc)
    return None
