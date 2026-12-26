"""Signed HMAC-SHA256 outbound webhook dispatcher for Antigravity Headless."""

from __future__ import annotations

import asyncio
import hashlib
import hmac
import json
import logging
import os
import platform
import time
import uuid
from collections import OrderedDict
from typing import Any

import aiohttp

logger = logging.getLogger("antigravity.webhooks")

_RECENT_EVENT_IDS: OrderedDict[str, float] = OrderedDict()
_MAX_RECENT_EVENTS = 500
_BACKGROUND_TASKS: set[asyncio.Task[None]] = set()

CANONICAL_EVENTS: frozenset[str] = frozenset(
    {
        "permission_request",
        "ask_question",
        "permission_resolved",
        "quota_exhausted",
        "account_switched",
        "tos_alert",
        "recovery_escalation",
        "session_compacted",
        "task_completed",
        "task_failed",
    }
)


def _env_bool(name: str, default: bool = True) -> bool:
    raw = os.environ.get(name)
    if raw is None or raw.strip() == "":
        return default
    return raw.strip().lower() in {"1", "true", "yes", "on"}


def parse_webhook_urls(raw: str | list[str] | None = None) -> list[str]:
    """Parse webhook URLs from JSON array or comma-separated string."""
    val = os.environ.get("AGY_WEBHOOK_URLS", "") if raw is None else raw
    if isinstance(val, list):
        return [str(u).strip() for u in val if str(u).strip().startswith(("http://", "https://"))]
    text = str(val or "").strip()
    if not text:
        return []
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                return [str(u).strip() for u in parsed if str(u).strip().startswith(("http://", "https://"))]
        except ValueError as exc:
            logger.debug("Invalid AGY_WEBHOOK_URLS JSON: %s", exc)
    return [u.strip() for u in text.split(",") if u.strip().startswith(("http://", "https://"))]


def parse_allowed_events(raw: str | None = None) -> set[str] | None:
    """Return lowercase event allowlist or None when all events are enabled."""
    text = (os.environ.get("AGY_WEBHOOK_EVENTS", "") if raw is None else raw).strip()
    if not text or text == "*":
        return None
    items = {e.strip().lower() for e in text.split(",") if e.strip()}
    return items or None


def sign_payload(body: bytes, secret: str) -> str:
    """Return ``sha256=<hex>`` HMAC-SHA256 signature header value."""
    digest = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    return f"sha256={digest}"


def verify_signature(body: bytes, signature: str, secret: str) -> bool:
    """Constant-time verification of ``X-Agy-Signature``."""
    if not secret or not signature:
        return False
    expected = sign_payload(body, secret)
    return hmac.compare_digest(expected, signature.strip())


def _is_duplicate(event_id: str) -> bool:
    if event_id in _RECENT_EVENT_IDS:
        return True
    _RECENT_EVENT_IDS[event_id] = time.time()
    _RECENT_EVENT_IDS.move_to_end(event_id)
    while len(_RECENT_EVENT_IDS) > _MAX_RECENT_EVENTS:
        _RECENT_EVENT_IDS.popitem(last=False)
    return False


def clear_dedup_cache() -> None:
    """Reset the bounded event_id deduplication ring (tests/diagnostics)."""
    _RECENT_EVENT_IDS.clear()


def get_webhook_config() -> dict[str, Any]:
    """Return current webhook dispatcher configuration (secret redacted)."""
    secret = os.environ.get("AGY_WEBHOOK_SECRET", "").strip()
    allowed = parse_allowed_events()
    return {
        "enabled": _env_bool("AGY_WEBHOOK_ENABLED", True),
        "urls": parse_webhook_urls(),
        "secret_configured": bool(secret),
        "events": sorted(allowed) if allowed else ["*"],
        "timeout_s": float(os.environ.get("AGY_WEBHOOK_TIMEOUT_S", "4") or 4),
        "retries": max(1, int(os.environ.get("AGY_WEBHOOK_RETRIES", "3") or 3)),
    }


def build_envelope(
    event_type: str,
    payload: dict[str, Any],
    *,
    event_id: str | None = None,
    node: str | None = None,
) -> dict[str, Any]:
    """Build canonical outbound webhook JSON envelope."""
    eid = event_id or f"agy_{uuid.uuid4().hex[:16]}"
    node_id = node or os.environ.get("AGY_NODE") or platform.node()
    return {
        "event_id": eid,
        "event_type": event_type,
        "node": node_id,
        "ts": time.time(),
        "payload": payload,
    }


async def _post_one(
    session: aiohttp.ClientSession,
    url: str,
    body: bytes,
    headers: dict[str, str],
    timeout_s: float,
    retries: int,
) -> bool:
    delay = 0.5
    for attempt in range(1, retries + 1):
        try:
            async with session.post(
                url,
                data=body,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=timeout_s),
            ) as resp:
                if resp.status < 300:
                    return True
                logger.debug("Webhook %s returned HTTP %s (attempt %d/%d)", url, resp.status, attempt, retries)
        except Exception as exc:
            logger.debug("Webhook %s failed (attempt %d/%d): %s", url, attempt, retries, exc)
        if attempt < retries:
            await asyncio.sleep(delay)
            delay = min(delay * 2.0, 4.0)
    return False


async def dispatch_webhook_event(
    event_type: str,
    payload: dict[str, Any],
    *,
    event_id: str | None = None,
    urls: list[str] | None = None,
    secret: str | None = None,
) -> dict[str, Any]:
    """Deliver a signed webhook event to all configured targets with backoff retry."""
    if not _env_bool("AGY_WEBHOOK_ENABLED", True):
        return {"ok": True, "skipped": True, "reason": "disabled", "delivered": 0}
    allowed = parse_allowed_events()
    if allowed is not None and event_type.lower() not in allowed:
        return {"ok": True, "skipped": True, "reason": "filtered", "delivered": 0}
    targets = parse_webhook_urls(urls)
    if not targets:
        return {"ok": True, "skipped": True, "reason": "no_urls", "delivered": 0}

    envelope = build_envelope(event_type, payload, event_id=event_id)
    eid = envelope["event_id"]
    if _is_duplicate(eid):
        return {"ok": True, "skipped": True, "reason": "duplicate", "event_id": eid, "delivered": 0}

    body = json.dumps(envelope, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
    sec = os.environ.get("AGY_WEBHOOK_SECRET", "").strip() if secret is None else secret.strip()
    headers = {
        "Content-Type": "application/json",
        "X-Agy-Event": event_type,
        "X-Agy-Event-Id": eid,
        "X-Agy-Node": envelope["node"],
    }
    if sec:
        headers["X-Agy-Signature"] = sign_payload(body, sec)

    timeout_s = max(1.0, float(os.environ.get("AGY_WEBHOOK_TIMEOUT_S", "4") or 4))
    retries = max(1, min(5, int(os.environ.get("AGY_WEBHOOK_RETRIES", "3") or 3)))
    delivered = 0
    async with aiohttp.ClientSession() as session:
        results = await asyncio.gather(
            *(_post_one(session, u, body, headers, timeout_s, retries) for u in targets),
            return_exceptions=True,
        )
        for res in results:
            if res is True:
                delivered += 1
    return {"ok": delivered > 0, "event_id": eid, "delivered": delivered, "total": len(targets)}


def emit_webhook_event(
    event_type: str,
    payload: dict[str, Any],
    *,
    event_id: str | None = None,
) -> None:
    """Fire-and-forget webhook emission safe from sync or async contexts."""
    if not _env_bool("AGY_WEBHOOK_ENABLED", True) or not parse_webhook_urls():
        return
    try:
        loop = asyncio.get_running_loop()
    except RuntimeError:
        return
    task = loop.create_task(dispatch_webhook_event(event_type, payload, event_id=event_id))
    _BACKGROUND_TASKS.add(task)
    task.add_done_callback(_BACKGROUND_TASKS.discard)
