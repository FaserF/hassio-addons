"""Local, zero-API account health derivation, switch/re-auth ring log, and overview filtering."""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
import time
import uuid
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

LOG = logging.getLogger("antigravity.account_events")

MAX_EVENTS = 200
_DEDUP_AUTH_WINDOW_SEC = 900.0
_LOCK = threading.Lock()
_ALLOWED_KEYS = (
    "event_id",
    "event_type",
    "ts",
    "iso",
    "node_id",
    "email",
    "from_email",
    "to_email",
    "status",
    "reason",
    "source",
    "resumed_chats_count",
    "resumed_session_ids",
    "compacted_session_ids",
    "failed_session_ids",
    "resume_error",
    "appeal_url",
)
_TOS_BAD = frozenset(
    {
        "tos_violation",
        "verification_required",
        "validation_required",
        "http_403",
        "account_ineligible",
        "family_tos_ban",
    }
)


def _events_path() -> Path:
    return Path(os.environ.get("AGY_ACCOUNT_EVENTS_FILE", "/data/account_events.json"))


def _read_events_unlocked() -> list[dict[str, Any]]:
    fp = _events_path()
    if not fp.is_file():
        return []
    try:
        raw = json.loads(fp.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        LOG.debug("Failed reading account events %s: %s", fp, exc)
        return []
    raw_events = raw.get("events") if isinstance(raw, dict) else raw
    items: list[Any] = raw_events if isinstance(raw_events, list) else []
    return [dict(x) for x in items if isinstance(x, dict) and x.get("event_type")]


def _write_events_unlocked(events: list[dict[str, Any]]) -> None:
    fp = _events_path()
    try:
        fp.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
            json.dump({"events": events[-MAX_EVENTS:]}, tmp, separators=(",", ":"))
            tmp_path = Path(tmp.name)
        try:
            os.chmod(tmp_path, 0o600)
        except OSError as exc:
            LOG.debug("chmod skipped on %s: %s", tmp_path, exc)
        os.replace(str(tmp_path), str(fp))
    except OSError as exc:
        LOG.debug("Failed persisting account events %s: %s", fp, exc)


def _sanitize_event(raw: dict[str, Any]) -> dict[str, Any]:
    out = {k: raw[k] for k in _ALLOWED_KEYS if k in raw and raw[k] is not None}
    ts = float(out.get("ts") or time.time())
    out["ts"] = ts
    out.setdefault("iso", datetime.fromtimestamp(ts, UTC).isoformat().replace("+00:00", "Z"))
    out.setdefault("event_id", uuid.uuid4().hex[:16])
    out.setdefault("source", "local")
    for list_key in ("resumed_session_ids", "compacted_session_ids", "failed_session_ids"):
        if list_key in out:
            raw_list = out[list_key]
            if isinstance(raw_list, list):
                out[list_key] = [str(x).strip()[:64] for x in raw_list if str(x).strip()][:10]
            else:
                out.pop(list_key, None)
    if "appeal_url" in out:
        url = str(out["appeal_url"]).strip()
        if url.startswith("https://"):
            out["appeal_url"] = url[:512]
        else:
            out.pop("appeal_url", None)
    if "resume_error" in out:
        err = str(out["resume_error"]).strip()
        if err:
            out["resume_error"] = err[:160]
        else:
            out.pop("resume_error", None)
    return out


def derive_health_state(info: dict[str, Any]) -> tuple[str, str | None]:
    """Derive normalized account health_state and reason using local fields only (0 API calls)."""
    tok_status = str(info.get("token_status") or "").strip().lower()
    status = str(info.get("status") or info.get("tos_status") or "unknown").strip().lower()
    if info.get("tos_healthy") is False or status in _TOS_BAD:
        return "tos_issue", str(info.get("tos_status") or status or "tos_violation")
    if tok_status in {"corrupt", "expired_no_refresh", "missing"} or (
        tok_status == "expired" and info.get("has_refresh_token") is False
    ):
        return "reauth_required", tok_status
    if status in {"reauth_required", "302_redirect", "auth_invalid"}:
        return "reauth_required", status
    if bool(info.get("quota_exhausted")) or status == "quota_exhausted":
        return "exhausted", "quota_exhausted"
    if tok_status == "expiring_soon":
        return "expiring_soon", "token_expiring_soon"
    if status == "ok" or tok_status in {"ok", "valid"} or info.get("logged_in") is True:
        return "ok", None
    return "unknown", None


def record_account_event(
    event_type: str,
    *,
    node_id: str = "",
    email: str = "",
    from_email: str = "",
    to_email: str = "",
    status: str = "",
    reason: str = "",
    source: str = "local",
    ts: float | None = None,
    event_id: str | None = None,
    resumed_chats_count: int | None = None,
    resumed_session_ids: list[str] | None = None,
    compacted_session_ids: list[str] | None = None,
    failed_session_ids: list[str] | None = None,
    resume_error: str | None = None,
    appeal_url: str | None = None,
) -> dict[str, Any]:
    """Append an account switch or auth event to the bounded local ring log."""
    node = node_id or os.environ.get("AGY_NODE") or os.environ.get("HOSTNAME") or "local"
    now = time.time() if ts is None else float(ts)
    entry = _sanitize_event(
        {
            "event_id": event_id or uuid.uuid4().hex[:16],
            "event_type": event_type,
            "ts": now,
            "node_id": node,
            "email": email,
            "from_email": from_email,
            "to_email": to_email,
            "status": status,
            "reason": reason,
            "source": source,
            "resumed_chats_count": resumed_chats_count,
            "resumed_session_ids": resumed_session_ids,
            "compacted_session_ids": compacted_session_ids,
            "failed_session_ids": failed_session_ids,
            "resume_error": resume_error,
            "appeal_url": appeal_url,
        }
    )
    with _LOCK:
        events = _read_events_unlocked()
        if any(e.get("event_id") == entry["event_id"] for e in events):
            return entry
        if event_type == "auth_issue":
            for prev in reversed(events[-20:]):
                if (
                    prev.get("event_type") == "auth_issue"
                    and prev.get("email") == email
                    and prev.get("status") == status
                    and (now - float(prev.get("ts") or 0.0)) < _DEDUP_AUTH_WINDOW_SEC
                ):
                    return prev
        events.append(entry)
        _write_events_unlocked(events)
    if source == "local":
        try:
            from webhook_dispatcher import emit_webhook_event

            wh_type = (
                "account_switched"
                if event_type == "account_switch"
                else (
                    "tos_alert" if "tos" in status.lower() else ("quota_exhausted" if "quota" in reason.lower() else "")
                )
            )
            if wh_type:
                emit_webhook_event(wh_type, entry, event_id=entry["event_id"])
        except Exception as exc:
            LOG.debug("Webhook emit skipped for account event: %s", exc)
    return entry


def list_account_events(
    *,
    limit: int = 50,
    event_type: str | None = None,
    node_id: str | None = None,
) -> list[dict[str, Any]]:
    """Return newest-first filtered account events from disk."""
    with _LOCK:
        events = _read_events_unlocked()
    events.sort(key=lambda e: float(e.get("ts") or 0.0), reverse=True)
    out: list[dict[str, Any]] = []
    for ev in events:
        if event_type and ev.get("event_type") != event_type:
            continue
        if node_id and str(ev.get("node_id") or "").lower() != node_id.lower():
            continue
        out.append(ev)
        if len(out) >= max(1, limit):
            break
    return out


def merge_peer_events(peer_events: list[dict[str, Any]] | None, *, max_keep: int = MAX_EVENTS) -> int:
    """Merge inbound peer account events into local ring log, deduplicated by event_id."""
    if not isinstance(peer_events, list) or not peer_events:
        return 0
    with _LOCK:
        events = _read_events_unlocked()
        seen = {str(e.get("event_id") or "") for e in events}
        added = 0
        for raw in peer_events:
            if not isinstance(raw, dict) or not raw.get("event_type"):
                continue
            eid = str(raw.get("event_id") or "").strip()
            if not eid or eid in seen:
                continue
            events.append(_sanitize_event({**raw, "source": raw.get("source") or "peer"}))
            seen.add(eid)
            added += 1
        if added:
            events.sort(key=lambda e: float(e.get("ts") or 0.0))
            _write_events_unlocked(events[-max_keep:])
    return added


def build_accounts_overview(
    accounts: list[dict[str, Any]],
    *,
    agx_accounts: list[dict[str, Any]] | None = None,
    provider: str = "all",
    status_filter: str = "all",
    node_filter: str = "",
    search: str = "",
    sort_by: str = "priority",
    events_limit: int = 30,
) -> dict[str, Any]:
    """Build filterable, sortable central overview across AGY and AGX accounts (0 API calls)."""
    combined: list[dict[str, Any]] = []
    for raw in accounts:
        item = dict(raw)
        h_state, h_reason = derive_health_state(item)
        item["provider"] = str(item.get("provider") or "agy")
        item["health_state"] = h_state
        item["reauth_reason"] = h_reason
        combined.append(item)
    for raw in agx_accounts or []:
        item = dict(raw)
        h_state, h_reason = derive_health_state(item)
        item["provider"] = "agx"
        item["health_state"] = h_state
        item["reauth_reason"] = h_reason
        combined.append(item)

    counts = {"total": len(combined), "ok": 0, "reauth_required": 0, "tos_issue": 0, "exhausted": 0, "unknown": 0}
    for it in combined:
        hs = it["health_state"]
        key = "reauth_required" if hs == "expiring_soon" else hs
        if key in counts:
            counts[key] += 1

    prov = provider.strip().lower() or "all"
    st = status_filter.strip().lower() or "all"
    nf = node_filter.strip().lower()
    qf = search.strip().lower()

    filtered: list[dict[str, Any]] = []
    for it in combined:
        if prov != "all" and it.get("provider") != prov:
            continue
        if st != "all":
            hs = it["health_state"]
            if st == "issues" and hs not in {"reauth_required", "tos_issue", "expiring_soon"}:
                continue
            if st != "issues" and hs != st:
                continue
        if nf:
            nodes = [str(n).lower() for n in (it.get("used_by_nodes") or [])]
            if it.get("node_id"):
                nodes.append(str(it["node_id"]).lower())
            if nf not in nodes:
                continue
        if qf:
            hay = " ".join(
                str(it.get(k) or "") for k in ("email", "name", "plan_tier", "tier_badge", "provider")
            ).lower()
            if qf not in hay:
                continue
        filtered.append(it)

    if sort_by == "quota":
        filtered.sort(key=lambda x: float(x.get("gemini_rem") or -1.0), reverse=True)
    elif sort_by == "reset":
        filtered.sort(key=lambda x: str(x.get("gemini_reset") or x.get("available_at") or "9999"))
    elif sort_by == "health":
        order = {"reauth_required": 0, "tos_issue": 1, "exhausted": 2, "expiring_soon": 3, "unknown": 4, "ok": 5}
        filtered.sort(key=lambda x: (order.get(x["health_state"], 9), str(x.get("email") or x.get("name") or "")))
    else:
        filtered.sort(key=lambda x: (int(x.get("priority_rank") or 999), str(x.get("email") or x.get("name") or "")))

    events = list_account_events(limit=events_limit, node_id=nf or None)
    return {"ok": True, "counts": counts, "accounts": filtered, "events": events}
