"""Zero-API smart /compact decision and checkpoint summary builder for auto-resume."""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

DEFAULT_THRESHOLD_KB = 150
DEFAULT_BUDGET_BYTES = 512 * 1024
_TAIL_READ_BYTES = 65536
_CHECKPOINT_RE = re.compile(rb'"type"\s*:\s*"CHECKPOINT"')
_PATH_RE = re.compile(r"(?:file://)?((?:/[A-Za-z0-9._-]+){2,}(?:\.[A-Za-z0-9]{1,10})?)")
_REJECT_MARKERS = ("not available in print mode", "unknown command")


def _budget_bytes() -> int:
    try:
        return max(65536, int(os.environ.get("AGY_COMPACT_BUDGET_BYTES", str(DEFAULT_BUDGET_BYTES))))
    except ValueError:
        return DEFAULT_BUDGET_BYTES


def find_transcript_path(cli_data_dir: Path, session_id: str) -> Path | None:
    """Locate transcript.jsonl for a session ID without scanning unrelated directories."""
    sid = str(session_id or "").strip()
    if not sid:
        return None
    logs_dir = cli_data_dir / "brain" / sid / ".system_generated" / "logs"
    return next((p for n in ("transcript.jsonl", "transcript_full.jsonl") if (p := logs_dir / n).is_file()), None)


def measure_active_transcript_bytes(cli_data_dir: Path, session_id: str, *, scan_threshold_bytes: int = 0) -> int:
    """Return active bytes since last CHECKPOINT marker (O(1) stat fast-path below threshold)."""
    fp = find_transcript_path(cli_data_dir, session_id)
    if fp is None:
        return 0
    try:
        size = fp.stat().st_size
    except OSError:
        return 0
    if size <= 0 or (scan_threshold_bytes > 0 and size < scan_threshold_bytes):
        return max(0, size)
    try:
        with fp.open("rb") as fh:
            end = size
            while end > 0:
                start = max(0, end - _TAIL_READ_BYTES)
                fh.seek(start)
                chunk = fh.read(min(size, end + 64) - start)
                matches = list(_CHECKPOINT_RE.finditer(chunk))
                if matches:
                    last_end = matches[-1].end()
                    nl = chunk.find(b"\n", last_end)
                    return max(0, size - (start + (nl + 1 if nl != -1 else last_end)))
                end = start
    except OSError:
        return max(0, size)
    return max(0, size)


def should_compact_before_resume(
    cli_data_dir: Path, session_id: str, *, enabled: bool = True, threshold_kb: int = DEFAULT_THRESHOLD_KB
) -> tuple[bool, int, float]:
    """Return (should_compact, active_bytes, context_pct) with zero API calls."""
    if not enabled:
        return False, 0, 0.0
    threshold_bytes = max(1, int(threshold_kb)) * 1024
    active_bytes = measure_active_transcript_bytes(cli_data_dir, session_id, scan_threshold_bytes=threshold_bytes)
    context_pct = round(min(100.0, (active_bytes / float(_budget_bytes())) * 100.0), 1)
    return active_bytes >= threshold_bytes, active_bytes, context_pct


def is_compact_rejected(exit_code: int | None, log_text: str) -> bool:
    """Detect whether agy rejected /compact in print mode."""
    low = (log_text or "").lower()
    if any(marker in low for marker in _REJECT_MARKERS):
        return True
    return isinstance(exit_code, int) and exit_code != 0 and "/compact" in low


def _extract_text(obj: dict[str, Any]) -> str:
    for key in ("text", "content", "message", "prompt"):
        val = obj.get(key)
        if isinstance(val, str) and val.strip():
            return " ".join(val.split())
        if isinstance(val, dict):
            nested = val.get("text") or val.get("message")
            if isinstance(nested, str) and nested.strip():
                return " ".join(nested.split())
    return ""


def build_smart_compact_prompt(
    cli_data_dir: Path, session_id: str, base_prompt: str, *, hint: str | None = None, max_chars: int = 900
) -> str:
    """Build a bounded '/compact <summary>' prompt from the last 64 KB of transcript.jsonl."""
    goal = " ".join(str(hint or "").split())[:120]
    last_user, last_err = "", ""
    touched: list[str] = []
    seen_paths: set[str] = set()
    fp = find_transcript_path(cli_data_dir, session_id)
    if fp is not None:
        try:
            size = fp.stat().st_size
            with fp.open("rb") as fh:
                if size > _TAIL_READ_BYTES:
                    fh.seek(size - _TAIL_READ_BYTES)
                raw = fh.read(_TAIL_READ_BYTES).decode("utf-8", errors="replace")
            for line in (ln.strip() for ln in raw.splitlines() if ln.strip()):
                for m in _PATH_RE.finditer(line):
                    p = m.group(1)
                    if p not in seen_paths and not p.startswith(("/tmp/", "/proc/", "/usr/lib/")):
                        seen_paths.add(p)
                        touched.append(p)
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not isinstance(obj, dict):
                    continue
                if not goal and isinstance(obj.get("title"), str) and obj["title"].strip():
                    goal = " ".join(obj["title"].split())[:120]
                if "user" in str(obj.get("role") or obj.get("type") or "").lower():
                    txt = _extract_text(obj)
                    if txt:
                        last_user = txt[:180]
                err = obj.get("error")
                if err or str(obj.get("status") or "").lower() == "error":
                    msg = err.get("message") if isinstance(err, dict) else (err if isinstance(err, str) else "")
                    if msg:
                        last_err = " ".join(str(msg).split())[:140]
        except OSError:
            last_err = last_err or ""
    parts = ["Preserve key state and continue after account switch."]
    if goal:
        parts.append(f"Goal: {goal}.")
    if last_user:
        parts.append(f"Last instruction: {last_user}.")
    if touched:
        parts.append(f"Files: {', '.join(touched[-5:])}.")
    if last_err:
        parts.append(f"Interrupted by: {last_err}.")
    clean_base = " ".join(str(base_prompt or "").split())[:140]
    if clean_base:
        parts.append(f"Next: {clean_base}")
    return f"/compact {' '.join(parts)}"[: max(32, int(max_chars))].rstrip()
