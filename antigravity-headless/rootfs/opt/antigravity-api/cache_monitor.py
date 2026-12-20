"""Zero-dependency incremental transcript.jsonl prompt-cache & context-window monitor."""

from __future__ import annotations

import json
import os
import time
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

DEFAULT_CONTEXT_LIMIT = int(os.environ.get("AGY_CONTEXT_LIMIT", "1000000"))
CLAUDE_CACHE_TTL_SEC = 300
GEMINI_CACHE_TTL_SEC = 3600
MAX_TREND_STEPS = 24
COMPACTION_DROP_RATIO = 0.25


def _candidate_transcript_roots() -> list[Path]:
    env_dirs = os.environ.get("AGY_TRANSCRIPT_DIRS", "").strip()
    if env_dirs:
        return [Path(p.strip()).expanduser() for p in env_dirs.split(os.pathsep) if p.strip()]
    home = Path.home()
    roots = [
        home / ".gemini" / "antigravity" / "brain",
        home / ".gemini" / "antigravity-cli" / "brain",
        Path("/root/.gemini/antigravity/brain"),
        Path("/root/.gemini/antigravity-cli/brain"),
    ]
    seen: set[str] = set()
    unique: list[Path] = []
    for r in roots:
        key = str(r)
        if key not in seen:
            seen.add(key)
            unique.append(r)
    return unique


def find_latest_transcript(roots: list[Path] | None = None) -> Path | None:
    """Return the most recently modified transcript.jsonl across known brain dirs."""
    best: tuple[float, Path] | None = None
    for root in roots if roots is not None else _candidate_transcript_roots():
        if not root.is_dir():
            continue
        for fp in root.glob("*/.system_generated/logs/transcript.jsonl"):
            try:
                mtime = fp.stat().st_mtime
            except OSError:
                continue
            if best is None or mtime > best[0]:
                best = (mtime, fp)
    return best[1] if best else None


def _parse_ts(val: Any) -> float | None:
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    if isinstance(val, str):
        s = val.strip()
        try:
            f = float(s)
            return f / 1000.0 if f > 1e12 else f
        except ValueError:
            pass
        try:
            iso = s[:-1] + "+00:00" if s.endswith("Z") else s
            dt = datetime.fromisoformat(iso)
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=UTC)
            return dt.timestamp()
        except ValueError:
            return None
    return None


def _int_from(obj: dict[str, Any], *keys: str) -> int:
    for k in keys:
        v = obj.get(k)
        if isinstance(v, (int, float)) and not isinstance(v, bool):
            return max(0, int(v))
    return 0


def _infer_ttl_sec(model: str) -> int:
    low = (model or "").lower()
    if "claude" in low or "anthropic" in low:
        return CLAUDE_CACHE_TTL_SEC
    return GEMINI_CACHE_TTL_SEC


@dataclass
class _TailState:
    path: str = ""
    inode: int = 0
    offset: int = 0
    model: str = ""
    last_ts: float = 0.0
    prev_total_tokens: int = 0
    last_step_delta: int = 0
    compaction_count: int = 0
    last_compaction_detected: bool = False
    cum_cached: int = 0
    cum_fresh: int = 0
    warm_hit_sum: float = 0.0
    warm_hit_count: int = 0
    last_cached: int = 0
    last_fresh: int = 0
    last_hit_pct: float | None = None
    steps: list[dict[str, Any]] = field(default_factory=list)
    tool_bytes: dict[str, int] = field(default_factory=lambda: defaultdict(int))
    total_tool_bytes: int = 0
    largest_tool_bytes: int = 0
    largest_tool_name: str = ""
    output_tokens: int = 0
    user_messages: int = 0
    assistant_turns: int = 0
    errors: int = 0
    step_index: int = 0


_STATE = _TailState()


def _reset_state(target: Path, inode: int) -> _TailState:
    return _TailState(path=str(target), inode=inode)


def _extract_usage_dict(record: dict[str, Any]) -> dict[str, Any] | None:
    for key in ("usage", "token_usage", "tokenUsage", "usageMetadata", "metrics"):
        cand = record.get(key)
        if isinstance(cand, dict):
            return cand
    if any(
        k in record
        for k in (
            "cached_tokens",
            "cachedTokens",
            "cache_read_tokens",
            "cache_read_input_tokens",
            "cachedContentTokenCount",
            "input_tokens",
            "prompt_tokens",
            "promptTokenCount",
        )
    ):
        return record
    return None


def _process_record(st: _TailState, record: dict[str, Any]) -> None:
    ts = _parse_ts(record.get("created_at") or record.get("timestamp") or record.get("ts") or record.get("time"))
    if ts is not None and ts > st.last_ts:
        st.last_ts = ts

    model = record.get("model") or record.get("model_name")
    if isinstance(model, str) and model.strip():
        st.model = model.strip()

    raw_type = str(record.get("type") or "")
    if raw_type == "USER_INPUT":
        st.user_messages += 1
    elif raw_type == "PLANNER_RESPONSE":
        st.assistant_turns += 1
    if "exit_code" in record and record["exit_code"] is not None:
        try:
            if int(record["exit_code"]) != 0:
                st.errors += 1
        except (TypeError, ValueError):
            pass

    # Tool-return payload accounting
    tool_name = ""
    t_bytes = 0
    rtype = str(record.get("type") or record.get("role") or "").lower()
    if "tool_result" in rtype or "tool_response" in rtype or rtype == "tool" or "tool_output" in record:
        tool_name = str(record.get("tool_name") or record.get("name") or record.get("tool") or "tool")
        payload = record.get("output") or record.get("result") or record.get("content") or record.get("tool_output")
        if payload is not None:
            raw = payload if isinstance(payload, str) else json.dumps(payload, ensure_ascii=False)
            t_bytes = len(raw.encode("utf-8", errors="ignore"))
    elif isinstance(record.get("tool_calls"), list):
        for tc in record["tool_calls"]:
            if isinstance(tc, dict) and (tc.get("output") is not None or tc.get("result") is not None):
                tname = str(tc.get("name") or tc.get("tool_name") or "tool")
                val = tc.get("output") if tc.get("output") is not None else tc.get("result")
                raw = val if isinstance(val, str) else json.dumps(val, ensure_ascii=False)
                sz = len(raw.encode("utf-8", errors="ignore"))
                st.tool_bytes[tname] += sz
                st.total_tool_bytes += sz
                if sz > st.largest_tool_bytes:
                    st.largest_tool_bytes = sz
                    st.largest_tool_name = tname
                t_bytes += sz

    if t_bytes > 0 and tool_name:
        st.tool_bytes[tool_name] += t_bytes
        st.total_tool_bytes += t_bytes
        if t_bytes > st.largest_tool_bytes:
            st.largest_tool_bytes = t_bytes
            st.largest_tool_name = tool_name

    usage = _extract_usage_dict(record)
    if usage is None:
        if t_bytes > 0 and st.steps:
            st.steps[-1]["tool_bytes"] = int(st.steps[-1].get("tool_bytes", 0)) + t_bytes
        return

    cached = _int_from(
        usage,
        "cache_read_tokens",
        "cached_tokens",
        "cachedTokens",
        "cache_read_input_tokens",
        "cacheReadInputTokens",
        "cachedContentTokenCount",
    )
    prompt_total = _int_from(
        usage,
        "input_tokens",
        "inputTokens",
        "prompt_tokens",
        "promptTokens",
        "promptTokenCount",
    )
    st.output_tokens += _int_from(usage, "output_tokens", "outputTokens", "completion_tokens")
    # Antigravity (cache_read_tokens) & Anthropic (cache_read_input_tokens) report uncached and cached separately;
    # Gemini/OpenAI often report prompt_tokens including cached tokens.
    if "cache_read_tokens" in usage or "cache_read_input_tokens" in usage or "cacheReadInputTokens" in usage:
        fresh = prompt_total + _int_from(usage, "cache_creation_input_tokens", "cacheCreationInputTokens")
    elif prompt_total >= cached and cached > 0:
        fresh = prompt_total - cached
    else:
        fresh = prompt_total

    total_ctx = cached + fresh
    if total_ctx <= 0:
        return

    st.step_index += 1
    hit_pct = round((cached / total_ctx) * 100.0, 1)

    if st.prev_total_tokens > 0:
        delta = total_ctx - st.prev_total_tokens
        st.last_step_delta = delta
        if delta < 0 and abs(delta) >= int(st.prev_total_tokens * COMPACTION_DROP_RATIO):
            st.compaction_count += 1
            st.last_compaction_detected = True
        else:
            st.last_compaction_detected = False
    else:
        st.last_step_delta = total_ctx
        st.last_compaction_detected = False

    st.prev_total_tokens = total_ctx
    st.last_cached = cached
    st.last_fresh = fresh
    st.last_hit_pct = hit_pct
    st.cum_cached += cached
    st.cum_fresh += fresh

    # Warm-cache average excludes the first cold step and 0% cold misses
    if st.step_index > 1 and cached > 0:
        st.warm_hit_sum += hit_pct
        st.warm_hit_count += 1

    st.steps.append(
        {
            "step": st.step_index,
            "cached_tokens": cached,
            "fresh_tokens": fresh,
            "hit_pct": hit_pct,
            "tool_bytes": t_bytes,
        }
    )
    if len(st.steps) > MAX_TREND_STEPS:
        st.steps = st.steps[-MAX_TREND_STEPS:]


def _empty_snapshot(reason: str = "no_transcript") -> dict[str, Any]:
    return {
        "available": False,
        "reason": reason,
        "transcript_path": None,
        "model": "",
        "context_tokens_used": 0,
        "context_limit": DEFAULT_CONTEXT_LIMIT,
        "context_usage_pct": None,
        "last_step_delta": 0,
        "compaction_count": 0,
        "compaction_detected": False,
        "cache_hit_rate_pct": None,
        "session_cache_hit_pct": None,
        "warm_cache_avg_pct": None,
        "cached_tokens": 0,
        "fresh_tokens": 0,
        "cache_ttl_sec": GEMINI_CACHE_TTL_SEC,
        "cache_ttl_remaining_sec": None,
        "last_turn_age_sec": None,
        "cache_freshness": "unknown",
        "total_tool_bytes": 0,
        "largest_tool_bytes": 0,
        "largest_tool_name": "",
        "top_tools": [],
        "steps": [],
    }


def _snapshot_from_state(st: _TailState, now: float) -> dict[str, Any]:
    total_cum = st.cum_cached + st.cum_fresh
    session_hit = round((st.cum_cached / total_cum) * 100.0, 1) if total_cum > 0 else None
    warm_avg = round(st.warm_hit_sum / st.warm_hit_count, 1) if st.warm_hit_count > 0 else None
    ttl_sec = _infer_ttl_sec(st.model)
    age_sec = max(0, int(now - st.last_ts)) if st.last_ts > 0 else None
    remaining_sec = max(0, ttl_sec - age_sec) if age_sec is not None else None

    if age_sec is None:
        freshness = "unknown"
    elif remaining_sec is not None and remaining_sec > int(ttl_sec * 0.5):
        freshness = "hot"
    elif remaining_sec is not None and remaining_sec > 0:
        freshness = "warm"
    else:
        freshness = "cold"

    ctx_pct = (
        round((st.prev_total_tokens / DEFAULT_CONTEXT_LIMIT) * 100.0, 1)
        if st.prev_total_tokens > 0 and DEFAULT_CONTEXT_LIMIT > 0
        else None
    )
    top_tools = sorted(
        (
            {
                "name": name,
                "bytes": sz,
                "share_pct": round((sz / st.total_tool_bytes) * 100.0, 1) if st.total_tool_bytes > 0 else 0.0,
            }
            for name, sz in st.tool_bytes.items()
        ),
        key=lambda x: x["bytes"],
        reverse=True,
    )[:5]

    return {
        "available": st.step_index > 0 or st.total_tool_bytes > 0,
        "transcript_path": st.path,
        "model": st.model,
        "context_tokens_used": st.prev_total_tokens,
        "context_limit": DEFAULT_CONTEXT_LIMIT,
        "context_usage_pct": ctx_pct,
        "last_step_delta": st.last_step_delta,
        "compaction_count": st.compaction_count,
        "compaction_detected": st.last_compaction_detected,
        "cache_hit_rate_pct": st.last_hit_pct,
        "session_cache_hit_pct": session_hit,
        "warm_cache_avg_pct": warm_avg,
        "cached_tokens": st.last_cached,
        "fresh_tokens": st.last_fresh,
        "cache_ttl_sec": ttl_sec,
        "cache_ttl_remaining_sec": remaining_sec,
        "last_turn_age_sec": age_sec,
        "cache_freshness": freshness,
        "total_tool_bytes": st.total_tool_bytes,
        "largest_tool_bytes": st.largest_tool_bytes,
        "largest_tool_name": st.largest_tool_name,
        "top_tools": top_tools,
        "steps": list(st.steps),
    }


def collect_cache_snapshot(
    transcript_path: Path | None = None,
    *,
    state: _TailState | None = None,
    now: float | None = None,
) -> dict[str, Any]:
    """Incrementally read the latest transcript.jsonl and return cache & context metrics."""
    global _STATE
    st = state if state is not None else _STATE
    target = transcript_path if transcript_path is not None else find_latest_transcript()
    if target is None or not target.is_file():
        return _empty_snapshot("no_transcript")

    try:
        stat = target.stat()
    except OSError:
        return _empty_snapshot("stat_failed")

    inode = int(getattr(stat, "st_ino", 0))
    if st.path != str(target) or (inode and st.inode != inode) or stat.st_size < st.offset:
        st = _reset_state(target, inode)
        if state is None:
            _STATE = st

    if stat.st_size > st.offset:
        try:
            with target.open("rb") as fh:
                fh.seek(st.offset)
                chunk = fh.read()
                new_offset = fh.tell()
            for raw_line in chunk.splitlines():
                line = raw_line.strip()
                if not line:
                    continue
                try:
                    rec = json.loads(line.decode("utf-8", errors="ignore"))
                except json.JSONDecodeError:
                    continue
                if isinstance(rec, dict):
                    _process_record(st, rec)
            st.offset = new_offset
            if st.last_ts <= 0:
                st.last_ts = stat.st_mtime
        except OSError:
            return _empty_snapshot("read_failed")

    return _snapshot_from_state(st, now if now is not None else time.time())
