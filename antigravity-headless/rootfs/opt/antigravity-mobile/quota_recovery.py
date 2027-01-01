"""24/7 quota-exhaustion recovery: queue cleanup, account switch, auto-resume, and queue re-enqueue."""

from __future__ import annotations

import logging
import time
from datetime import datetime
from typing import Any

import aiohttp
from accounts_quota import fetch_accounts_quota, switch_account
from scrum_store import ScrumStore

logger = logging.getLogger("antigravity.quota_recovery")

_QUOTA_TOKENS = ("429", "rate limit", "quota", "exhausted", "resource_exhausted", "too many requests")


def is_quota_error(error_text: str) -> bool:
    """Return True if an error message indicates model quota or rate-limit exhaustion."""
    low = (error_text or "").lower()
    return any(tok in low for tok in _QUOTA_TOKENS)


def clean_queued_prompts(entries: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Deduplicate and sanitize queued prompts before account switch / resume."""
    cleaned: list[dict[str, Any]] = []
    seen_texts: set[str] = set()
    for item in entries:
        if not isinstance(item, dict):
            continue
        text = str(item.get("text") or "").strip()
        images = item.get("images") if isinstance(item.get("images"), list) else []
        if not text and not images:
            continue
        # Drop internal auto-retry markers so they don't pile up across switches
        if text.startswith("[auto-resume]") or text.startswith("[retry]"):
            continue
        norm = " ".join(text.split()).lower()
        if norm and norm in seen_texts and not images:
            continue
        if norm:
            seen_texts.add(norm)
        cleaned.append({"id": item.get("id"), "text": text, "images": images})
    return cleaned


def _parse_reset_ts(raw_reset: Any) -> float | None:
    if isinstance(raw_reset, (int, float)) and raw_reset > 0:
        return float(raw_reset)
    if isinstance(raw_reset, str) and raw_reset.strip():
        try:
            dt = datetime.fromisoformat(raw_reset.strip().replace("Z", "+00:00"))
            return dt.timestamp()
        except ValueError:
            return None
    return None


def _plan_tier_rank(info: dict[str, Any]) -> int:
    """Rank tiers: Free (0) < Plus (1) < Pro Trial (2) < Pro (3) < Ultra (4)."""
    raw = f"{info.get('plan_tier') or ''} {info.get('subscription') or ''}".strip().lower()
    if "ultra" in raw:
        return 4
    if "trial" in raw:
        return 2
    if "pro" in raw:
        return 3
    if "plus" in raw:
        return 1
    return 0


def _is_high_priority_node(quota_data: dict[str, Any]) -> bool:
    """Match quota_ranking/cluster_sync: explicit env, cluster_summary, or primary node."""
    import os

    prio = os.environ.get("CLUSTER_NODE_PRIORITY", "").strip().lower()
    if prio in {"low", "normal", "high"}:
        return prio == "high"
    csum = quota_data.get("cluster_summary")
    if isinstance(csum, dict):
        c_prio = str(csum.get("node_priority") or "").strip().lower()
        if c_prio in {"low", "normal", "high"}:
            return c_prio == "high"
        if bool(csum.get("is_primary")):
            return True
    primary = os.environ.get("CLUSTER_PRIMARY_NODE", "").strip().lower()
    node_id = os.environ.get("AGY_NODE", "").strip().lower()
    return bool(primary and node_id and primary == node_id)


_DEAD_TOKEN_STATUSES = frozenset({"expired_no_refresh", "corrupt", "missing"})


def _to_fraction(val: Any) -> float | None:
    """Normalize a remaining quota value (0..1 fraction or 0..100 percent) into 0.0..1.0."""
    if not isinstance(val, (int, float)) or isinstance(val, bool):
        return None
    f = float(val)
    return max(0.0, min(1.0, f / 100.0 if f > 1.0 else f))


def _is_account_healthy(info: dict[str, Any], *, min_rem: float = 0.05) -> bool:
    """Return True if an account is ToS-healthy, has a usable token, and has remaining quota above min_rem."""
    if not info:
        return False
    if not bool(info.get("tos_healthy", True)):
        return False
    if str(info.get("token_status") or "").strip().lower() in _DEAD_TOKEN_STATUSES:
        return False
    if bool(info.get("quota_exhausted", False)) or info.get("eligible") is False:
        return False
    frac = _to_fraction(info.get("gemini_rem"))
    if frac is not None and frac <= min_rem:
        return False
    return True


def _lookup_account_info(quota_data: dict[str, Any], email: str) -> dict[str, Any]:
    """Merge summary + local quota info for email (case-insensitive lookup)."""
    target = email.strip().lower()
    if not target:
        return {}
    merged: dict[str, Any] = {}
    for key in ("accounts_summary", "account_quotas"):
        bucket = quota_data.get(key)
        if not isinstance(bucket, dict):
            continue
        if email in bucket and isinstance(bucket[email], dict):
            merged.update(bucket[email])
            continue
        for k, v in bucket.items():
            if str(k).strip().lower() == target and isinstance(v, dict):
                merged.update(v)
                break
    return merged


def select_best_account(
    quota_data: dict[str, Any],
    *,
    exclude_account: str | None = None,
) -> tuple[str | None, float | None]:
    """Select the healthiest available account, or return (None, earliest_reset_ts) if all exhausted."""
    raw_local = quota_data.get("account_quotas")
    local_q: dict[str, Any] = raw_local if isinstance(raw_local, dict) else {}
    raw_summary = quota_data.get("accounts_summary")
    summary_q: dict[str, Any] = raw_summary if isinstance(raw_summary, dict) else {}
    raw_accounts = quota_data.get("accounts")
    accounts: list[Any] = raw_accounts if isinstance(raw_accounts, list) else []

    emails: list[str] = []
    for em in [*accounts, *local_q.keys(), *summary_q.keys()]:
        s = str(em).strip()
        if s and s not in emails:
            emails.append(s)

    candidates: list[tuple[int, int, float, str]] = []
    earliest_reset: float | None = None
    now = time.time()
    dead_tokens = {"expired_no_refresh", "corrupt", "missing"}
    is_high = _is_high_priority_node(quota_data)
    csum = quota_data.get("cluster_summary")
    peer_active_set = {
        str(p.get("active_account")).strip().lower()
        for p in (csum.get("peers") or [] if isinstance(csum, dict) else [])
        if isinstance(p, dict) and p.get("active_account")
    }

    for em in emails:
        info = {**(summary_q.get(em) or {}), **(local_q.get(em) or {})}
        if not bool(info.get("tos_healthy", True)):
            continue
        if str(info.get("token_status") or "").strip().lower() in dead_tokens:
            continue
        reset_ts = _parse_reset_ts(info.get("gemini_reset") or info.get("claude_reset"))
        if reset_ts and reset_ts > now:
            earliest_reset = reset_ts if earliest_reset is None else min(earliest_reset, reset_ts)

        if exclude_account and em == exclude_account:
            continue
        if bool(info.get("quota_exhausted", False)) or info.get("eligible") is False:
            continue
        g_frac = _to_fraction(info.get("gemini_rem"))
        score = g_frac if g_frac is not None else 0.5
        if score <= 0.02:
            continue
        peer_busy = (
            1 if (info.get("active_on_peers") or info.get("busy_on_peers") or em.lower() in peer_active_set) else 0
        )
        tier_rank = _plan_tier_rank(info)
        tier_pref = -tier_rank if is_high else (1 if tier_rank >= 4 else 0)
        candidates.append((peer_busy, tier_pref, -score, em))

    if candidates:
        candidates.sort(key=lambda item: (item[0], item[1], item[2], item[3]))
        return candidates[0][3], None

    return None, earliest_reset or (now + 300.0)


class QuotaRecoveryManager:
    """Coordinates queue cleanup, account switching, auto-resume, and queue re-submission."""

    def __init__(self, scrum_store: ScrumStore, acp_client: Any, *, switch_cooldown_sec: float = 60.0) -> None:
        self.scrum_store = scrum_store
        self.acp_client = acp_client
        self._recovering = False
        self._last_switch_ts = 0.0
        self._switch_cooldown_sec = switch_cooldown_sec

    async def handle_quota_exhausted(
        self,
        http_client: aiohttp.ClientSession,
        *,
        session_id: str,
        interrupted_prompt: str,
        task_id: str | None = None,
    ) -> dict[str, Any]:
        """Clean queue, switch account (or pause until reset), resume prompt, and re-enqueue."""
        if self._recovering:
            return {"ok": False, "reason": "recovery_already_running"}
        now_ts = time.monotonic()
        if self._last_switch_ts > 0.0 and (now_ts - self._last_switch_ts) < self._switch_cooldown_sec:
            return {"ok": False, "reason": "recovery_cooldown"}
        self._recovering = True
        try:
            # 1. Snapshot and clean queued prompts before switching/restarting ACP
            raw_queue = await self.acp_client.snapshot_and_clean_queue(session_id)
            cleaned_queue = clean_queued_prompts(raw_queue)

            # 2. Check quota across all accounts
            quota_data = await fetch_accounts_quota(http_client, force=True)
            active_em = quota_data.get("active_account")
            next_acc, earliest_reset = select_best_account(quota_data, exclude_account=active_em)

            if not next_acc:
                # All accounts exhausted -> persist paused_quota state & queue for 24/7 auto-resume
                resume_at = earliest_reset or (time.time() + 300.0)
                if task_id:
                    self.scrum_store.upsert_task(
                        {
                            "task_id": task_id,
                            "status": "paused_quota",
                            "resume_after": resume_at,
                            "error_summary": "All accounts quota exhausted; waiting for automatic reset.",
                        }
                    )
                self.scrum_store.update_settings({})  # ensure initialized
                return {
                    "ok": False,
                    "paused_quota": True,
                    "resume_after": resume_at,
                    "cleaned_queue_count": len(cleaned_queue),
                }

            # 3. Switch account and restart ACP cleanly
            sw_res = await switch_account(
                http_client,
                next_acc,
                acp_client=self.acp_client,
                reason="mobile_quota_recovery",
                force=False,
            )
            if not sw_res.get("ok"):
                logger.warning("Account switch to %s failed: %s", next_acc, sw_res)
                return {"ok": False, "error": sw_res.get("error", "switch_failed")}
            self._last_switch_ts = time.monotonic()

            # 4. Resume interrupted prompt (preserving model/thinking if task exists)
            task = self.scrum_store.get_task(task_id) if task_id else None
            if task:
                await self.acp_client.apply_model_and_thinking(
                    task.get("model") or "hydrogen",
                    task.get("thinking_level") or "medium",
                )
                self.scrum_store.upsert_task(
                    {
                        "task_id": task["task_id"],
                        "status": "running",
                        "session_id": self.acp_client.active_session_id,
                        "error_summary": "",
                        "resume_after": None,
                    }
                )

            resume_text = interrupted_prompt.strip() or "Continue the interrupted task from the last checkpoint."
            await self.acp_client.send_prompt(resume_text)

            # 5. Re-enqueue cleaned follow-up prompts into the active session
            if cleaned_queue and self.acp_client.active_session_id:
                await self.acp_client.requeue_cleaned_prompts(self.acp_client.active_session_id, cleaned_queue)

            return {
                "ok": True,
                "switched_to": next_acc,
                "requeued_count": len(cleaned_queue),
            }
        finally:
            self._recovering = False

    async def check_and_resume_paused(self, http_client: aiohttp.ClientSession) -> int:
        """Check paused_quota tasks whose reset window has passed and auto-resume them."""
        due = self.scrum_store.list_paused_quota_tasks()
        if not due or self._recovering:
            return 0
        quota_data = await fetch_accounts_quota(http_client, force=True)
        active_em = str(quota_data.get("active_account") or "").strip()
        active_info = _lookup_account_info(quota_data, active_em)
        active_healthy = bool(active_em) and _is_account_healthy(active_info)
        next_acc: str | None = active_em if active_healthy else None
        if next_acc is None:
            next_acc, _ = select_best_account(quota_data, exclude_account=active_em or None)
        if not next_acc:
            return 0

        resumed = 0
        for task in due[:1]:  # Resume highest-priority paused task first
            if next_acc.lower() != active_em.lower():
                now_ts = time.monotonic()
                if self._last_switch_ts > 0.0 and (now_ts - self._last_switch_ts) < self._switch_cooldown_sec:
                    logger.debug("Skipping paused-task account switch: cooldown active")
                    return 0
                sw_res = await switch_account(
                    http_client,
                    next_acc,
                    acp_client=self.acp_client,
                    reason="mobile_quota_resume",
                    force=False,
                )
                if not sw_res.get("ok"):
                    continue
                self._last_switch_ts = time.monotonic()
            await self.acp_client.apply_model_and_thinking(
                task.get("model") or "hydrogen",
                task.get("thinking_level") or "medium",
            )
            self.scrum_store.upsert_task(
                {
                    "task_id": task["task_id"],
                    "status": "running",
                    "session_id": self.acp_client.active_session_id,
                    "error_summary": "",
                    "resume_after": None,
                }
            )
            await self.acp_client.send_prompt(str(task.get("prompt") or ""))
            for sub in task.get("subtasks") or []:
                if sub.get("status") in ("pending", "queued_in_acp"):
                    res = await self.acp_client.send_prompt(str(sub.get("prompt") or ""))
                    self.scrum_store.update_subtask(
                        sub["subtask_id"],
                        status="queued_in_acp",
                        acp_queue_id=res.get("id"),
                    )
            resumed += 1
        return resumed
