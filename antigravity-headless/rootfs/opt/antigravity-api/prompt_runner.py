"""Unified prompt execution & conversation compaction helper with self-deadlock guard."""

from __future__ import annotations

import asyncio
import logging
import os
import shutil
import subprocess
from typing import Any

from agy_generate_api import run_generate
from cli_history import count_active_cli_runs, get_session_context_pct
from config import CLI_DATA_DIR

logger = logging.getLogger("antigravity.prompt_runner")


def _normalize_response(
    *,
    ok: bool,
    text: str,
    conversation_id: str | None,
    backend: str,
    compacted: bool = False,
    extra: dict[str, Any] | None = None,
) -> dict[str, Any]:
    out: dict[str, Any] = {
        "ok": ok,
        "text": text,
        "output": text,
        "response": text,
        "conversation_id": conversation_id,
        "session_id": conversation_id,
        "backend": backend,
        "compacted": compacted,
    }
    if extra:
        for k, v in extra.items():
            if k not in out:
                out[k] = v
    return out


def run_compact_session(session_id: str) -> tuple[int, dict[str, Any]]:
    """Compact an idle CLI conversation via `agy conversations compact --yes <session_id>`."""
    sid = str(session_id or "").strip()
    if not sid or "/" in sid or "\\" in sid or ".." in sid:
        return 400, {"ok": False, "error": "invalid_session_id", "session_id": sid}
    _cnt, active_ids = count_active_cli_runs(CLI_DATA_DIR)
    env_sid = str(os.environ.get("ANTIGRAVITY_CONVERSATION_ID") or "").strip()
    if sid in active_ids or (env_sid and sid == env_sid):
        return 409, {
            "ok": False,
            "status": "busy_active_turn",
            "error": "Cannot compact a conversation while it is actively running.",
            "session_id": sid,
        }
    agy_bin = shutil.which("agy") or shutil.which("agy-bin")
    if not agy_bin:
        return 503, {"ok": False, "error": "cli_unavailable", "session_id": sid}
    try:
        res = subprocess.run(
            [agy_bin, "conversations", "compact", "--yes", sid],
            capture_output=True,
            text=True,
            timeout=90,
            check=False,
        )
    except subprocess.TimeoutExpired:
        return 504, {"ok": False, "error": "compact_timeout", "session_id": sid}
    except (OSError, subprocess.SubprocessError) as exc:
        logger.warning("Compact failed for %s: %s", sid, exc)
        return 500, {"ok": False, "error": "compact_failed", "session_id": sid}
    stdout = (res.stdout or "").strip()
    stderr = (res.stderr or "").strip()
    ok = res.returncode == 0
    payload: dict[str, Any] = {
        "ok": ok,
        "session_id": sid,
        "stdout": stdout[:2000],
        "stderr": stderr[:1000],
    }
    if not ok:
        payload["error"] = stderr or stdout or "compact_failed"
    return (200 if ok else 500), payload


async def _try_acp_dispatch(acp: Any, session_id: str, prompt: str, timeout_s: int) -> dict[str, Any] | None:
    if acp is None or not getattr(acp, "connected", False) or getattr(acp, "is_running", False):
        return None
    owns_session = False
    if hasattr(acp, "list_sessions"):
        try:
            sessions = await acp.list_sessions()
            owns_session = any(
                str(s.get("id") or s.get("sessionId") or "") == session_id
                for s in (sessions or [])
                if isinstance(s, dict)
            )
        except Exception as exc:
            logger.debug("ACP ownership check failed for %s: %s", session_id, exc)
            return None
    if not owns_session and getattr(acp, "active_session_id", None) != session_id:
        return None
    try:
        if hasattr(acp, "select_session") and getattr(acp, "active_session_id", None) != session_id:
            await acp.select_session(session_id)
        if not hasattr(acp, "send_prompt"):
            return None
        raw = await asyncio.wait_for(acp.send_prompt(prompt), timeout=float(timeout_s))
        text = str(raw.get("text") or raw.get("response") or "") if isinstance(raw, dict) else str(raw or "")
        return _normalize_response(ok=True, text=text, conversation_id=session_id, backend="acp")
    except Exception as exc:
        logger.warning("ACP dispatch failed for %s (falling back to CLI): %s", session_id, exc)
        return None


async def execute_node_prompt(app_state: Any, body: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    """Execute a prompt via SDK, ACP, or `agy --print` with self-deadlock guard and auto-compact."""
    prompt = str(body.get("prompt") or "").strip()
    if not prompt:
        return 400, _normalize_response(
            ok=False, text="", conversation_id=None, backend="none", extra={"error": "missing_prompt"}
        )

    cwd = str(body.get("cwd") or "").strip() or None
    model = str(body.get("model") or "").strip() or None
    session_id = str(body.get("session_id") or body.get("conversation_id") or "").strip() or None
    system_prompt = str(body.get("system_prompt") or "").strip()
    allow_busy_fork = bool(body.get("allow_busy_fork", False))
    timeout_s = max(10, min(600, int(body.get("timeout") or 120)))
    raw_ephemeral = body.get("ephemeral")
    ephemeral = bool(raw_ephemeral) if raw_ephemeral is not None else (session_id is None)
    raw_thresh = body.get("auto_compact_threshold_pct")
    compact_threshold: float | None = None
    if raw_thresh is not None and raw_thresh != "":
        try:
            compact_threshold = float(raw_thresh)
        except (TypeError, ValueError):
            compact_threshold = None

    compacted = False
    forked_from_busy = False
    if session_id:
        _cnt, active_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
        env_sid = str(os.environ.get("ANTIGRAVITY_CONVERSATION_ID") or "").strip()
        is_busy = (session_id in active_ids) or (bool(env_sid) and session_id == env_sid)
        if is_busy:
            if not allow_busy_fork:
                return 409, {
                    "ok": False,
                    "status": "busy_active_turn",
                    "error": "Target conversation is actively running a turn; cannot dispatch synchronously without deadlock.",
                    "session_id": session_id,
                }
            forked_from_busy = True
            session_id = None
            ephemeral = True
        elif compact_threshold is not None and compact_threshold > 0:
            ctx_pct = await asyncio.to_thread(get_session_context_pct, session_id, CLI_DATA_DIR)
            if ctx_pct is not None and ctx_pct >= compact_threshold:
                c_code, c_res = await asyncio.to_thread(run_compact_session, session_id)
                compacted = c_code == 200 and bool(c_res.get("ok"))
                if not compacted:
                    logger.warning("Auto-compact skipped/failed for %s: %s", session_id, c_res.get("error"))

    full_prompt = f"{system_prompt}\n\n{prompt}" if system_prompt else prompt
    sdk = getattr(app_state, "sdk_runner", None)
    acp = getattr(app_state, "acp_client", None)

    # 1. Official SDK runner when available and no existing session targeted
    if sdk is not None and hasattr(sdk, "is_available") and sdk.is_available() and not session_id:
        res = await sdk.run_prompt(full_prompt, cwd=cwd, model=model)
        if res.get("ok"):
            txt = str(res.get("text") or "")
            rid = str(res.get("run_id") or "") or None
            return 200, _normalize_response(
                ok=True,
                text=txt,
                conversation_id=rid,
                backend="sdk",
                compacted=compacted,
                extra={"forked_from_busy": forked_from_busy},
            )
        logger.warning("SDK run failed (%s); falling back to CLI", res.get("error"))

    # 2. Live ACP dispatch if connected, idle, and owning the target session
    if session_id:
        acp_res = await _try_acp_dispatch(acp, session_id, full_prompt, timeout_s)
        if acp_res is not None:
            acp_res["compacted"] = compacted
            return 200, acp_res

    # 3. CLI `agy --print --output-format json`
    gen_body: dict[str, Any] = {
        "prompt": full_prompt,
        "timeout": timeout_s,
        "ephemeral": ephemeral,
    }
    if model:
        gen_body["model"] = model
    if session_id:
        gen_body["conversation_id"] = session_id
    if cwd:
        gen_body["cwd"] = cwd
    if body.get("effort"):
        gen_body["effort"] = body["effort"]
    if body.get("json_schema"):
        gen_body["json_schema"] = body["json_schema"]

    code, payload = await asyncio.to_thread(run_generate, gen_body, CLI_DATA_DIR)
    txt = str(payload.get("response") or payload.get("text") or "")
    out_cid = payload.get("conversation_id") or (None if ephemeral else session_id)
    ok = bool(payload.get("ok")) and code < 400
    extra = {k: v for k, v in payload.items() if k not in ("ok", "response", "text", "conversation_id")}
    if forked_from_busy:
        extra["forked_from_busy"] = True
    try:
        from webhook_dispatcher import emit_webhook_event

        emit_webhook_event(
            "task_completed" if ok else "task_failed",
            {
                "session_id": str(out_cid) if out_cid else None,
                "backend": "cli",
                "ok": ok,
                "summary": txt[:400] if ok else str(payload.get("error") or txt)[:400],
                "compacted": compacted,
            },
        )
    except Exception as exc:
        logger.debug("Webhook emit skipped for CLI task: %s", exc)
    return code, _normalize_response(
        ok=ok,
        text=txt,
        conversation_id=str(out_cid) if out_cid else None,
        backend="cli",
        compacted=compacted,
        extra=extra,
    )
