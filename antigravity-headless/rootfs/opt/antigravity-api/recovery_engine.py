"""Unified autonomous chat monitoring, failure classification, and auto-resume engine."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import tempfile
import threading
import time
import uuid
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.recovery_engine")

DEFAULT_STALL_TIMEOUT_SEC = int(os.environ.get("AGY_STALL_TIMEOUT_SEC", "900"))
DEFAULT_MAX_RETRIES = int(os.environ.get("AGY_RECOVERY_MAX_RETRIES", "3"))
BACKOFF_SCHEDULE_SEC = (30.0, 120.0, 300.0)

_QUOTA_RE = re.compile(
    r"(quota_rate_limit|resource_exhausted|http\s*429|429\s+too\s+many|"
    r"quota\s+exceeded|rate[\s_-]?limit[\s_-]?exceeded|too\s+many\s+requests)",
    re.IGNORECASE,
)
_PENDING_ONLY_VALUES: frozenset[str] = frozenset({"pending_response", "pending_tool_call"})
_CONFLICT_ERRORS: frozenset[str] = frozenset({"conversation_locked_by_other_app", "conversation_active_or_locked"})
_TRANSIENT_RE = re.compile(
    r"(http\s*50[0234]|bad\s+gateway|service\s+unavailable|gateway\s+timeout|timed?\s*out|"
    r"connection\s+reset|broken\s+pipe|eof\b|stream\s+ended|acp\s+disconnect|network\s+error|temporarily\s+unavailable)",
    re.IGNORECASE,
)
_AUTH_TOS_RE = re.compile(
    r"(tos_violation|terms\s+of\s+service|account_ineligible|ineligible|validation_required|"
    r"verification_required|verify\s+your\s+account|http\s*403|403\s+forbidden|invalid_grant|"
    r"token\s+expired|unauthenticated|suspended|banned)",
    re.IGNORECASE,
)
_DESTRUCTIVE_RE = re.compile(
    r"(rm\s+-rf\s+/|git\s+push\s+--force|git\s+reset\s+--hard|drop\s+(table|database)|"
    r"format\s+disk|delete\s+all|approve\s+destructive|confirm\s+delete)",
    re.IGNORECASE,
)


def is_account_truly_exhausted(quota_snapshot: dict[str, Any] | None) -> bool:
    """Return True only when the snapshot confirms quota exhaustion or unhealthy ToS."""
    if not isinstance(quota_snapshot, dict) or not quota_snapshot:
        return True
    if quota_snapshot.get("tos_healthy") is False:
        return True
    if bool(quota_snapshot.get("quota_exhausted")):
        return True
    g5 = quota_snapshot.get("gemini_rem")
    gw = quota_snapshot.get("gemini_weekly_rem")
    if isinstance(g5, (int, float)) and not isinstance(g5, bool) and float(g5) <= 0.0:
        return True
    return bool(isinstance(gw, (int, float)) and not isinstance(gw, bool) and float(gw) <= 0.0)


def classify_failure(
    text: str,
    *,
    last_activity_age_sec: float | None = None,
    stall_timeout_sec: float = DEFAULT_STALL_TIMEOUT_SEC,
) -> str | None:
    """Classify a failure/tail message into recovery category or None if healthy."""
    sample = str(text or "").strip()
    if sample.lower() in _PENDING_ONLY_VALUES or sample.lower() == "error_or_rate_limit":
        if last_activity_age_sec is not None and float(last_activity_age_sec) >= float(stall_timeout_sec):
            return "stalled"
        return None
    if sample and _DESTRUCTIVE_RE.search(sample):
        return "destructive_prompt"
    if sample and _AUTH_TOS_RE.search(sample):
        return "auth_or_tos"
    if sample and _QUOTA_RE.search(sample):
        return "quota_exhausted"
    if sample and _TRANSIENT_RE.search(sample):
        return "transient_error"
    if last_activity_age_sec is not None and float(last_activity_age_sec) >= float(stall_timeout_sec):
        return "stalled"
    return None


def _state_path() -> Path:
    return Path(os.environ.get("AGY_RECOVERY_STATE_FILE", "/data/recovery_state.json"))


def _now_iso() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


class RecoveryEngine:
    """Coordinates retry/backoff ledgers, silent auto-resume, and deduplicated escalations."""

    def __init__(
        self,
        *,
        max_retries: int = DEFAULT_MAX_RETRIES,
        stall_timeout_sec: int = DEFAULT_STALL_TIMEOUT_SEC,
    ) -> None:
        self.max_retries = max(1, int(max_retries))
        self.stall_timeout_sec = max(60, int(stall_timeout_sec))
        self._lock = threading.Lock()
        self._ledger: dict[str, dict[str, Any]] = {}
        self._last_action: dict[str, Any] | None = None
        self._last_escalation: dict[str, Any] | None = None
        self._load()

    def _load(self) -> None:
        fp = _state_path()
        if not fp.is_file():
            return
        try:
            raw = json.loads(fp.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                self._ledger = dict(raw.get("ledger") or {})
                self._last_action = raw.get("last_action")
                self._last_escalation = raw.get("last_escalation")
        except (OSError, json.JSONDecodeError) as exc:
            logger.debug("Failed loading recovery state: %s", exc)

    def _save(self) -> None:
        fp = _state_path()
        payload = {
            "ledger": self._ledger,
            "last_action": self._last_action,
            "last_escalation": self._last_escalation,
        }
        try:
            fp.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
                json.dump(payload, tmp, indent=2)
                tmp_path = Path(tmp.name)
            os.chmod(tmp_path, 0o600)
            os.replace(str(tmp_path), str(fp))
        except OSError as exc:
            logger.debug("Failed persisting recovery state: %s", exc)

    def record_success(self, session_id: str) -> None:
        """Reset retry ledger for a session once it completes normally."""
        key = str(session_id or "").strip()
        if not key:
            return
        with self._lock:
            if self._ledger.pop(key, None) is not None:
                self._save()

    def _build_escalation(self, session_id: str, category: str, summary: str, retries: int) -> dict[str, Any]:
        return {
            "incident_id": uuid.uuid4().hex[:12],
            "session_id": session_id,
            "category": category,
            "summary": summary[:300],
            "retries": retries,
            "max_retries": self.max_retries,
            "node": os.environ.get("AGY_NODE", "standalone"),
            "actions": ["resume", "switch", "cancel"],
            "created_at": _now_iso(),
        }

    def evaluate(
        self,
        session_id: str,
        category: str,
        summary: str = "",
        *,
        now: float | None = None,
    ) -> dict[str, Any]:
        """Decide whether to retry silently, wait on backoff, skip, or escalate."""
        key = str(session_id or "").strip()
        if not key:
            return {"decision": "skip", "reason": "missing_session_id"}
        ts = time.time() if now is None else float(now)
        with self._lock:
            entry = dict(
                self._ledger.get(key) or {"retries": 0, "last_attempt_ts": 0.0, "escalated": False, "cancelled": False}
            )
            if entry.get("cancelled"):
                return {"decision": "skip", "reason": "cancelled"}
            if category in ("auth_or_tos", "destructive_prompt"):
                if not entry.get("escalated"):
                    entry["escalated"] = True
                    entry["last_category"] = category
                    entry["last_attempt_ts"] = ts
                    self._ledger[key] = entry
                    esc = self._build_escalation(key, category, summary or category, int(entry.get("retries") or 0))
                    self._last_escalation = esc
                    self._save()
                    return {"decision": "escalate", "category": category, "escalation": esc}
                return {"decision": "skip", "reason": "already_escalated"}

            retries = int(entry.get("retries") or 0)
            if retries >= self.max_retries:
                if not entry.get("escalated"):
                    entry["escalated"] = True
                    entry["last_category"] = category
                    self._ledger[key] = entry
                    esc = self._build_escalation(key, category, summary or f"Max retries reached ({category})", retries)
                    self._last_escalation = esc
                    self._save()
                    return {"decision": "escalate", "category": category, "escalation": esc}
                return {"decision": "skip", "reason": "max_retries_escalated"}

            wait_sec = BACKOFF_SCHEDULE_SEC[min(retries, len(BACKOFF_SCHEDULE_SEC) - 1)]
            last_ts = float(entry.get("last_attempt_ts") or 0.0)
            if last_ts > 0 and (ts - last_ts) < wait_sec:
                return {"decision": "backoff", "retry_in_sec": round(wait_sec - (ts - last_ts), 1)}

            entry["retries"] = retries + 1
            entry["last_attempt_ts"] = ts
            entry["last_category"] = category
            self._ledger[key] = entry
            self._last_action = {
                "session_id": key,
                "category": category,
                "action": "auto_resume",
                "attempt": entry["retries"],
                "at": _now_iso(),
            }
            self._save()
            return {
                "decision": "retry",
                "category": category,
                "attempt": entry["retries"],
                "needs_switch": category == "quota_exhausted",
            }

    def handle_manual_action(self, session_id: str, action: str) -> dict[str, Any]:
        """Handle manual Telegram inline-button action: resume, switch, or cancel."""
        key = str(session_id or "").strip() or "active"
        act = str(action or "").strip().lower()
        with self._lock:
            entry = dict(
                self._ledger.get(key) or {"retries": 0, "last_attempt_ts": 0.0, "escalated": False, "cancelled": False}
            )
            if act == "cancel":
                entry["cancelled"] = True
                entry["escalated"] = False
                self._ledger[key] = entry
            elif act in ("resume", "switch"):
                entry["retries"] = 0
                entry["escalated"] = False
                entry["cancelled"] = False
                entry["last_attempt_ts"] = 0.0
                self._ledger[key] = entry
            else:
                return {"ok": False, "error": f"unsupported_action:{act}"}
            self._last_action = {"session_id": key, "action": f"manual_{act}", "at": _now_iso()}
            self._save()
        return {"ok": True, "session_id": key, "action": act}

    def status(self) -> dict[str, Any]:
        """Return compact recovery telemetry for /status."""
        with self._lock:
            pending = sum(1 for v in self._ledger.values() if not v.get("cancelled") and not v.get("escalated"))
            escalated = sum(1 for v in self._ledger.values() if v.get("escalated") and not v.get("cancelled"))
            return {
                "enabled": True,
                "max_retries": self.max_retries,
                "stall_timeout_sec": self.stall_timeout_sec,
                "pending_retries": pending,
                "escalated_count": escalated,
                "last_recovery_action": self._last_action,
                "last_recovery_escalation": self._last_escalation,
            }

    async def execute_acp_resume(
        self,
        acp_client: Any,
        session_id: str,
        *,
        needs_switch: bool = False,
        switch_fn: Any = None,
        prompt: str = "Continue the interrupted task from the last checkpoint.",
        quota_snapshot: dict[str, Any] | None = None,
        cli_data_dir: Path | None = None,
        active_session_ids: set[str] | list[str] | None = None,
    ) -> dict[str, Any]:
        """Clean ACP queue, optionally switch account if truly exhausted, restart ACP, and resume safely."""
        sid = str(session_id or "").strip()
        is_real_sid = bool(sid and sid.lower() != "active" and len(sid) >= 8)
        if is_real_sid and (cli_data_dir is not None or active_session_ids is not None):
            try:
                from agy_watchdog import get_active_session_ids

                active_set = {s.lower() for s in get_active_session_ids(cli_data_dir, active_session_ids)}
                if sid.lower() in active_set:
                    logger.info("Skipping ACP resume for active/locked session %s", sid)
                    return {
                        "ok": False,
                        "skipped": "conversation_active_or_locked",
                        "switched_to": None,
                        "requeued": 0,
                        "in_place": False,
                    }
            except Exception as exc:
                logger.debug("Active-session check skipped for %s: %s", sid, exc)
        cleaned_queue: list[dict[str, Any]] = []
        if hasattr(acp_client, "snapshot_and_clean_queue"):
            try:
                raw_q = await acp_client.snapshot_and_clean_queue(session_id)
                cleaned_queue = [q for q in (raw_q or []) if isinstance(q, dict) and q.get("text")]
            except Exception as exc:
                logger.debug("ACP queue cleanup skipped: %s", exc)
        switched_to: str | None = None
        if needs_switch and callable(switch_fn):
            if quota_snapshot is not None and not is_account_truly_exhausted(quota_snapshot):
                logger.info(
                    "Skipping account switch during resume for %s: active account %s still healthy",
                    sid,
                    quota_snapshot.get("active_account"),
                )
            else:
                sw = await asyncio.to_thread(switch_fn)
                if isinstance(sw, dict) and sw.get("ok"):
                    switched_to = sw.get("active_account")
        if hasattr(acp_client, "restart"):
            await acp_client.restart()

        resumed_in_place = False
        if is_real_sid and hasattr(acp_client, "resume_session"):
            try:
                await acp_client.resume_session(sid)
                resumed_in_place = True
            except Exception as exc:
                logger.debug("ACP resume_session(%s) failed: %s", sid, exc)
        elif is_real_sid:
            try:
                from agy_watchdog import resume_conversation

                kwargs: dict[str, Any] = {"conv_id": sid, "prompt": prompt, "trigger": "recovery"}
                if cli_data_dir is not None:
                    kwargs["cli_data_dir"] = cli_data_dir
                r = await asyncio.to_thread(resume_conversation, **kwargs)
                if isinstance(r, dict) and r.get("error") in _CONFLICT_ERRORS:
                    return {
                        "ok": False,
                        "skipped": r["error"],
                        "switched_to": switched_to,
                        "requeued": 0,
                        "in_place": False,
                    }
                resumed_in_place = bool(isinstance(r, dict) and r.get("ok"))
            except Exception as exc:
                logger.debug("tmux resume_conversation(%s) failed: %s", sid, exc)

        if not resumed_in_place:
            if hasattr(acp_client, "new_session"):
                await acp_client.new_session()
            if hasattr(acp_client, "send_prompt"):
                await acp_client.send_prompt(prompt)
        if (
            cleaned_queue
            and getattr(acp_client, "active_session_id", None)
            and hasattr(acp_client, "requeue_cleaned_prompts")
        ):
            await acp_client.requeue_cleaned_prompts(acp_client.active_session_id, cleaned_queue)
        return {"ok": True, "switched_to": switched_to, "requeued": len(cleaned_queue), "in_place": resumed_in_place}
