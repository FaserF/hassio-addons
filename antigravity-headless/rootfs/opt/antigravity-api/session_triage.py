"""Deterministic 0-token session triage, question, step, and swarm parser."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import time
from pathlib import Path
from typing import Any

from cli_session_meta import parse_ts_epoch
from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.session_triage")

_DEFAULT_CONTEXT_LIMIT = int(os.environ.get("AGY_CONTEXT_LIMIT", "1000000"))
_REC_RE = re.compile(r"^\s*\(Recommended\)\s*", re.IGNORECASE)
_QUESTION_RE = re.compile(
    r"(\?\s*$|\b(?:would you like|shall i|should i|do you want|please confirm|"
    r"approve|ready to proceed|which option|let me know)\b)",
    re.IGNORECASE,
)
_QUOTA_ERR_RE = re.compile(r"(quota|rate.?limit|429|resource_exhausted|tos_violation)", re.IGNORECASE)
_OFFSET_CACHE: dict[str, tuple[int, int, dict[str, Any]]] = {}
_VALID_TRIAGE = (
    "needs_input",
    "waiting_approval",
    "blocked_quota",
    "error",
    "running",
    "done",
    "idle",
    "archived",
)


def _decode_arg(value: Any) -> Any:
    if isinstance(value, str):
        s = value.strip()
        if (s.startswith("[") and s.endswith("]")) or (s.startswith("{") and s.endswith("}")):
            try:
                return json.loads(s)
            except json.JSONDecodeError:
                return value
    return value


def _extract_text(ev: dict[str, Any]) -> str:
    content = ev.get("content")
    if isinstance(content, list):
        parts = [str(p.get("text") or "") for p in content if isinstance(p, dict) and p.get("text")]
        return "\n".join(parts).strip()
    return str(ev.get("text") or content or ev.get("message") or "").strip()


def _parse_ask_question(args: dict[str, Any], step_idx: int) -> dict[str, Any] | None:
    raw_qs = _decode_arg(args.get("questions"))
    q_list = raw_qs if isinstance(raw_qs, list) else []
    first = q_list[0] if q_list and isinstance(q_list[0], dict) else {}
    prompt = str(first.get("question") or args.get("question") or args.get("prompt") or "").strip()
    raw_opts = first.get("options") if isinstance(first.get("options"), list) else _decode_arg(args.get("options"))
    options: list[dict[str, Any]] = []
    if isinstance(raw_opts, list):
        for idx, opt in enumerate(raw_opts):
            if isinstance(opt, dict):
                label = str(opt.get("label") or opt.get("text") or "").strip()
                rec = bool(opt.get("recommended", False)) or bool(_REC_RE.match(label))
            else:
                label = str(opt).strip()
                rec = bool(_REC_RE.match(label))
            clean_label = _REC_RE.sub("", label).strip()
            if clean_label:
                options.append({"index": idx, "label": clean_label[:120], "recommended": rec})
    if not prompt and not options:
        return None
    return {
        "question_id": f"q_{step_idx}",
        "kind": "ask_question",
        "prompt": prompt[:500],
        "multi_select": bool(first.get("is_multi_select", first.get("multi_select", False))),
        "options": options,
    }


def _parse_steps(args: dict[str, Any]) -> list[dict[str, str]]:
    raw = _decode_arg(args.get("steps"))
    if not isinstance(raw, list):
        return []
    out: list[dict[str, str]] = []
    for item in raw[:24]:
        if not isinstance(item, dict):
            continue
        title = str(item.get("title") or "").strip()
        if not title:
            continue
        status = str(item.get("status") or "pending").strip().lower()
        if status not in ("pending", "in_progress", "done", "skipped", "failed"):
            status = "pending"
        out.append({"title": title[:120], "status": status})
    return out


def _read_tail_jsonl(fp: Path, max_bytes: int = 98304) -> tuple[int, int, list[dict[str, Any]]]:
    st = fp.stat()
    size = st.st_size
    mtime_ns = st.st_mtime_ns
    with fp.open("rb") as fh:
        if size > max_bytes:
            fh.seek(size - max_bytes)
            chunk = fh.read()
            nl = chunk.find(b"\n")
            if nl >= 0:
                chunk = chunk[nl + 1 :]
        else:
            chunk = fh.read()
    events: list[dict[str, Any]] = []
    for raw in chunk.decode("utf-8", errors="replace").splitlines():
        line = raw.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict):
            events.append(obj)
    return size, mtime_ns, events


def _inspect_transcript(fp: Path) -> dict[str, Any]:
    empty: dict[str, Any] = {
        "last_user_text": "",
        "last_assistant_text": "",
        "last_role": "",
        "last_error": None,
        "pending_question": None,
        "steps": [],
        "child_session_ids": [],
        "swarm_role": None,
        "saw_swarm": False,
        "model": "",
        "mode": "",
        "context_pct": None,
        "last_user_activity_ts": None,
    }
    if not fp.is_file():
        return empty
    try:
        st = fp.stat()
    except OSError:
        return empty
    key = str(fp)
    cached = _OFFSET_CACHE.get(key)
    if cached and cached[0] == st.st_size and cached[1] == st.st_mtime_ns:
        return dict(cached[2])

    try:
        size, mtime_ns, events = _read_tail_jsonl(fp)
    except OSError as exc:
        logger.debug("Transcript read skipped for %s: %s", fp, exc)
        return empty

    info = dict(empty)
    children: list[str] = []
    last_ask_idx = -1
    last_user_idx = -1
    last_exit_plan_idx = -1
    last_enter_plan_idx = -1
    last_err: str | None = None
    limit = max(1, _DEFAULT_CONTEXT_LIMIT)

    for idx, ev in enumerate(events):
        ev_type = str(ev.get("type") or ev.get("role") or "").upper()
        ts = str(ev.get("created_at") or ev.get("timestamp") or ev.get("ts") or "").strip() or None
        model = str(ev.get("model") or "").strip()
        if model:
            info["model"] = model
        err = ev.get("error")
        if err:
            last_err = str(err)[:240]
        elif ev_type == "USER_INPUT":
            last_err = None
        if ev.get("input_tokens") or ev.get("total_tokens"):
            total = max(int(ev.get("total_tokens") or 0), int(ev.get("input_tokens") or 0))
            if total > 0:
                info["context_pct"] = round(max(0.0, min(100.0, (total / float(limit)) * 100.0)), 1)

        if "USER" in ev_type or ev_type == "HUMAN":
            txt = _extract_text(ev)
            if txt:
                info["last_user_text"] = txt[:600]
                info["last_role"] = "user"
                last_user_idx = idx
                if ts:
                    info["last_user_activity_ts"] = ts
        elif "PLANNER" in ev_type or "ASSISTANT" in ev_type or "MODEL" in ev_type:
            txt = _extract_text(ev)
            if txt:
                info["last_assistant_text"] = txt[:600]
                info["last_role"] = "assistant"
            tcs = ev.get("tool_calls") or []
            if isinstance(tcs, list):
                for tc in tcs:
                    if not isinstance(tc, dict):
                        continue
                    name = str(tc.get("name") or "").strip()
                    args = _decode_arg(tc.get("args"))
                    args_dict = args if isinstance(args, dict) else {}
                    if name == "ask_question":
                        parsed_q = _parse_ask_question(args_dict, int(ev.get("step_index") or idx))
                        if parsed_q:
                            info["pending_question"] = parsed_q
                            last_ask_idx = idx
                    elif name == "update_steps":
                        parsed_steps = _parse_steps(args_dict)
                        if parsed_steps:
                            info["steps"] = parsed_steps
                    elif name == "exit_plan_mode":
                        last_exit_plan_idx = idx
                        info["mode"] = "plan"
                    elif name == "enter_plan_mode":
                        last_enter_plan_idx = idx
                        info["mode"] = "plan"
                    elif name == "swarm":
                        info["saw_swarm"] = True
                        if not info["swarm_role"]:
                            info["swarm_role"] = "coordinator"
                        nm = str(args_dict.get("name") or "").strip()
                        if nm and nm not in children:
                            children.append(nm)
                    elif name == "invoke_subagent":
                        info["saw_swarm"] = True
                        if not info["swarm_role"]:
                            info["swarm_role"] = "coordinator"
        elif ev_type == "GENERIC":
            txt = _extract_text(ev)
            if '"conversationId"' in txt:
                m = re.search(r'"conversationId"\s*:\s*"([^"]+)"', txt)
                if m and m.group(1) not in children:
                    children.append(m.group(1))

    if last_user_idx > last_ask_idx:
        info["pending_question"] = None
    if last_exit_plan_idx > last_user_idx and info["pending_question"] is None:
        info["pending_question"] = {
            "question_id": f"plan_{last_exit_plan_idx}",
            "kind": "plan_approval",
            "prompt": "Plan ready for approval. Proceed with execution?",
            "multi_select": False,
            "options": [
                {"index": 0, "label": "Approve", "recommended": True},
                {"index": 1, "label": "Request changes", "recommended": False},
            ],
        }
    elif last_enter_plan_idx > last_exit_plan_idx:
        info["mode"] = "plan"

    info["child_session_ids"] = children[:20]
    info["last_error"] = last_err
    if len(_OFFSET_CACHE) > 256:
        _OFFSET_CACHE.clear()
    _OFFSET_CACHE[key] = (size, mtime_ns, info)
    return dict(info)


def _one_line(text: str, limit: int = 140) -> str:
    clean = re.sub(r"<[^>]+>", " ", text or "")
    clean = re.sub(r"\s+", " ", clean).strip()
    return clean[: limit - 1] + "…" if len(clean) > limit else clean


def _compute_hash(payload: dict[str, Any]) -> str:
    basis = "|".join(
        [
            str(payload.get("status") or ""),
            str(payload.get("last_user_text") or "")[:240],
            str(payload.get("last_assistant_text") or "")[:240],
            str((payload.get("pending_question") or {}).get("prompt") or ""),
            str(len(payload.get("steps") or [])),
        ]
    )
    return hashlib.sha256(basis.encode("utf-8", errors="replace")).hexdigest()[:16]


def _classify_triage(
    *,
    archived: bool,
    is_running: bool,
    last_error: str | None,
    pending_question: dict[str, Any] | None,
    status_str: str,
    updated_at: str | None,
    steps: list[dict[str, str]],
) -> str:
    if archived:
        return "archived"
    if last_error:
        return "blocked_quota" if _QUOTA_ERR_RE.search(last_error) else "error"
    if pending_question:
        kind = str(pending_question.get("kind") or "")
        return "waiting_approval" if kind in ("plan_approval", "permission") else "needs_input"
    if is_running:
        return "running"
    upper = (status_str or "").upper()
    if any(tok in upper for tok in ("DONE", "COMPLETED", "FINISHED")):
        return "done"
    if steps and all(s.get("status") in ("done", "skipped") for s in steps):
        return "done"
    ts = parse_ts_epoch(updated_at)
    if ts is not None and (time.time() - ts) < 600.0 and "IDLE" not in upper:
        return "done"
    return "idle"


def build_session_triage(
    session_id: str,
    *,
    status_str: str = "",
    is_running: bool = False,
    archived: bool = False,
    muted: bool = False,
    updated_at: str | None = None,
    subtitle: str = "",
    backend_source: str = "cli",
    cli_dir: Path | None = None,
) -> dict[str, Any]:
    """Build deterministic 0-token SessionItem enrichment fields for one session."""
    base = cli_dir or CLI_DATA_DIR
    fp = base / "brain" / session_id / ".system_generated" / "logs" / "transcript.jsonl"
    tr = _inspect_transcript(fp)
    pq = tr["pending_question"]
    if not is_running and pq is None and tr["last_role"] == "assistant":
        tail = tr["last_assistant_text"][-420:]
        if _QUESTION_RE.search(tail):
            pq = {
                "question_id": f"free_{session_id[:8]}",
                "kind": "free_text",
                "prompt": _one_line(tail, 300),
                "multi_select": False,
                "options": [],
            }

    triage_state = _classify_triage(
        archived=archived,
        is_running=is_running,
        last_error=tr["last_error"],
        pending_question=pq,
        status_str=status_str,
        updated_at=updated_at,
        steps=tr["steps"],
    )
    if pq:
        summary_1l = _one_line(f"Waiting: {pq.get('prompt') or 'Needs input'}")
    elif tr["last_error"]:
        summary_1l = _one_line(f"Error: {tr['last_error']}")
    elif tr["steps"]:
        active = next((s["title"] for s in tr["steps"] if s["status"] == "in_progress"), "")
        done_n = sum(1 for s in tr["steps"] if s["status"] in ("done", "skipped"))
        summary_1l = _one_line(f"{done_n}/{len(tr['steps'])} {active}".strip() or subtitle)
    else:
        summary_1l = _one_line(tr["last_assistant_text"] or tr["last_user_text"] or subtitle)

    summary_hash = _compute_hash(
        {
            "status": triage_state,
            "last_user_text": tr["last_user_text"],
            "last_assistant_text": tr["last_assistant_text"],
            "pending_question": pq,
            "steps": tr["steps"],
        }
    )
    return {
        "session_id": session_id,
        "source": "swarm" if tr["saw_swarm"] or tr["swarm_role"] else "agy",
        "backend_source": backend_source,
        "triage_state": triage_state,
        "summary_1l": summary_1l,
        "summary_source": "local_heuristic",
        "summary_hash": summary_hash,
        "waiting_for_user": pq is not None,
        "pending_question": pq,
        "steps": tr["steps"],
        "parent_session_id": None,
        "child_session_ids": tr["child_session_ids"],
        "swarm_role": tr["swarm_role"],
        "context_pct": tr["context_pct"],
        "model": tr["model"],
        "mode": tr["mode"],
        "archived": archived,
        "muted": muted,
        "last_user_activity_ts": tr["last_user_activity_ts"],
        "last_error": tr["last_error"],
    }


def compute_triage_counts(sessions: list[dict[str, Any]]) -> dict[str, int]:
    """Aggregate session counts across all Wave 0 triage states."""
    counts = {k: 0 for k in _VALID_TRIAGE}
    total = 0
    for s in sessions:
        st = str(s.get("triage_state") or "idle")
        if st not in counts:
            st = "idle"
        counts[st] += 1
        if st != "archived":
            total += 1
    counts["total"] = total
    return counts
