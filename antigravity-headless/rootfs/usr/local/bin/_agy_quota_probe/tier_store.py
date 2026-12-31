"""Persistent editable account tier store with LWW sync and OmniRoute import."""

from __future__ import annotations

import json
import logging
import os
import tempfile
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-status-server")
_LOCK = threading.Lock()

VALID_PLAN_TIERS = frozenset({"ultra", "pro", "pro_trial", "plus", "free"})
_LABELS: dict[str, tuple[str, float, float]] = {
    "ultra": ("Ultra", 250.0, 25.0),
    "pro": ("Pro", 100.0, 15.0),
    "pro_trial": ("Pro Trial", 35.0, 5.0),
    "plus": ("Plus", 50.0, 8.0),
    "free": ("Free", 10.0, 2.0),
}


def account_tiers_path() -> Path:
    """Return path to the persistent account tier override JSON file."""
    return Path(os.environ.get("AGY_ACCOUNT_TIERS_FILE", "/data/account_tiers.json"))


def normalize_plan_tier_key(raw: str | None) -> tuple[str, str, float, float] | None:
    """Normalize explicit tier key or label into (plan_tier, label, wk_usd, fh_usd)."""
    text = str(raw or "").strip()
    low = text.lower().replace("-", "_").replace(" ", "_")
    if not low or low in ("auto", "unknown", "none", "null"):
        return None
    if low in ("pro_trial", "protrial") or ("trial" in low and ("pro" in low or "g1" in low or "ai" in low)):
        return "pro_trial", *_LABELS["pro_trial"]
    if "ultra" in low:
        return "ultra", *_LABELS["ultra"]
    if "g1_plus" in low or "plus" in low:
        return "plus", *_LABELS["plus"]
    if "pro" in low or "standard" in low:
        return "pro", *_LABELS["pro"]
    if "free" in low or "starter" in low or "trial" in low:
        return "free", *_LABELS["free"]
    return None


def _write_json_atomic(fp: Path, data: dict[str, Any]) -> None:
    fp.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
        json.dump(data, tmp, indent=2, sort_keys=True)
        tmp.write("\n")
        tmp_path = Path(tmp.name)
    try:
        os.chmod(tmp_path, 0o600)
    except OSError as exc:
        LOG.debug("chmod skipped on %s: %s", tmp_path, exc)
    os.replace(str(tmp_path), str(fp))


def load_tier_overrides() -> dict[str, dict[str, Any]]:
    """Load persisted account tier overrides keyed by lowercase email."""
    fp = account_tiers_path()
    if not fp.is_file():
        return {}
    try:
        raw = json.loads(fp.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        LOG.warning("Failed reading account tiers %s: %s", fp, exc)
        return {}
    if not isinstance(raw, dict):
        return {}
    out: dict[str, dict[str, Any]] = {}
    for k, v in raw.items():
        em = str(k or "").strip().lower()
        if not em or not isinstance(v, dict):
            continue
        norm = normalize_plan_tier_key(str(v.get("plan_tier") or v.get("subscription") or ""))
        if not norm:
            continue
        key, lbl, wk, fh = norm
        out[em] = {
            "plan_tier": key,
            "subscription": str(v.get("subscription") or lbl),
            "weekly_budget_usd": float(v.get("weekly_budget_usd") or wk),
            "five_hour_budget_usd": float(v.get("five_hour_budget_usd") or fh),
            "source": str(v.get("source") or "manual").strip().lower(),
            "updated_at": float(v.get("updated_at") or 0.0),
        }
    return out


def save_tier_override(
    email: str,
    plan_tier: str | None,
    *,
    source: str = "manual",
    updated_at: float | None = None,
) -> dict[str, Any] | None:
    """Persist or clear a tier override for email. Returns saved entry or None when cleared."""
    em = str(email or "").strip().lower()
    if not em:
        raise ValueError("email is required")
    src = str(source or "manual").strip().lower()
    ts = float(updated_at if updated_at is not None else time.time())
    with _LOCK:
        existing = load_tier_overrides()
        if src != "manual" and existing.get(em, {}).get("source") == "manual":
            return existing[em]
        norm = normalize_plan_tier_key(plan_tier)
        if norm is None:
            if src == "manual":
                existing.pop(em, None)
                _write_json_atomic(account_tiers_path(), existing)
            return None
        key, lbl, wk, fh = norm
        entry = {
            "plan_tier": key,
            "subscription": lbl,
            "weekly_budget_usd": wk,
            "five_hour_budget_usd": fh,
            "source": src,
            "updated_at": ts,
        }
        existing[em] = entry
        _write_json_atomic(account_tiers_path(), existing)
        return entry


def save_bulk_tier_overrides(
    tiers: dict[str, str | None],
    *,
    source: str = "manual",
) -> dict[str, Any]:
    """Batch save/clear tier overrides atomically."""
    now = time.time()
    saved: dict[str, Any] = {}
    for em, raw_tier in tiers.items():
        if not em:
            continue
        res = save_tier_override(em, raw_tier, source=source, updated_at=now)
        if res is not None:
            saved[str(em).strip().lower()] = res
    return saved


def merge_tier_overrides(incoming: dict[str, Any]) -> int:
    """LWW merge inbound tier overrides by updated_at (manual always beats auto/omniroute)."""
    if not isinstance(incoming, dict) or not incoming:
        return 0
    changed = 0
    with _LOCK:
        existing = load_tier_overrides()
        for raw_em, raw_entry in incoming.items():
            em = str(raw_em or "").strip().lower()
            if not em or not isinstance(raw_entry, dict):
                continue
            norm = normalize_plan_tier_key(str(raw_entry.get("plan_tier") or raw_entry.get("subscription") or ""))
            if not norm:
                continue
            inc_src = str(raw_entry.get("source") or "manual").strip().lower()
            inc_ts = float(raw_entry.get("updated_at") or 0.0)
            cur = existing.get(em)
            if cur is not None:
                cur_src = str(cur.get("source") or "auto").strip().lower()
                cur_ts = float(cur.get("updated_at") or 0.0)
                if cur_src == "manual" and inc_src != "manual":
                    continue
                if cur_src == inc_src and inc_ts <= cur_ts:
                    continue
            key, lbl, wk, fh = norm
            existing[em] = {
                "plan_tier": key,
                "subscription": str(raw_entry.get("subscription") or lbl),
                "weekly_budget_usd": float(raw_entry.get("weekly_budget_usd") or wk),
                "five_hour_budget_usd": float(raw_entry.get("five_hour_budget_usd") or fh),
                "source": inc_src,
                "updated_at": inc_ts or time.time(),
            }
            changed += 1
        if changed:
            _write_json_atomic(account_tiers_path(), existing)
    return changed


def resolve_omniroute_tier(psd: dict[str, Any]) -> tuple[str, str, float, float] | None:
    """Resolve tier from OmniRoute providerSpecificData (subscriptionTier first for Trial)."""
    sub = str(psd.get("subscriptionTier") or "").strip()
    tier_code = str(psd.get("tier") or "").strip()
    plan = str(psd.get("plan") or "").strip()
    # Check subscriptionTier first so "Google AI Pro · Trial" wins over plan="Pro".
    if sub and "trial" in sub.lower():
        return normalize_plan_tier_key(sub)
    if tier_code and ("free" in tier_code.lower() or "plus" in tier_code.lower()):
        return normalize_plan_tier_key(tier_code)
    for candidate in (sub, tier_code, plan):
        if not candidate:
            continue
        norm = normalize_plan_tier_key(candidate)
        if norm is not None:
            return norm
    return None


def sync_tiers_from_omniroute(
    *,
    base_url: str | None = None,
    api_key: str | None = None,
    timeout: float = 8.0,
) -> dict[str, Any]:
    """Fetch agy OAuth connections from OmniRoute /api/providers and persist non-manual tiers."""
    raw_url = str(base_url if base_url is not None else os.environ.get("OMNIROUTE_URL") or "").strip()
    if not raw_url:
        return {"ok": False, "error": "omniroute_url_not_configured", "updated": 0}
    url = raw_url.rstrip("/")
    if url.endswith("/v1"):
        url = url[:-3]
    key = str(api_key if api_key is not None else os.environ.get("OMNIROUTE_API_KEY") or "").strip()
    headers = {"Accept": "application/json"}
    if key:
        headers["Authorization"] = f"Bearer {key}"
    req = urllib.request.Request(f"{url}/api/providers", headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            payload = json.loads(resp.read().decode("utf-8", errors="replace"))
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
        return {"ok": False, "error": str(exc), "updated": 0}
    conns = payload.get("connections") if isinstance(payload, dict) else None
    if not isinstance(conns, list):
        return {"ok": False, "error": "invalid_omniroute_response", "updated": 0}
    now = time.time()
    imported: dict[str, str] = {}
    skipped_manual: list[str] = []
    existing = load_tier_overrides()
    for conn in conns:
        if not isinstance(conn, dict) or str(conn.get("provider") or "").lower() != "agy":
            continue
        em = str(conn.get("email") or conn.get("name") or "").strip().lower()
        if "@" not in em:
            continue
        psd = conn.get("providerSpecificData")
        if not isinstance(psd, dict):
            continue
        norm = resolve_omniroute_tier(psd)
        if norm is None:
            continue
        if existing.get(em, {}).get("source") == "manual":
            skipped_manual.append(em)
            continue
        saved = save_tier_override(em, norm[0], source="omniroute", updated_at=now)
        if saved is not None:
            imported[em] = saved["plan_tier"]
    return {
        "ok": True,
        "updated": len(imported),
        "tiers": imported,
        "skipped_manual": skipped_manual,
    }


def overlay_tier_overrides(account_quotas: dict[str, dict[str, Any]]) -> None:
    """Apply persisted account_tiers.json onto snapshot entries (manual always wins; others fill missing/unknown)."""
    tiers = load_tier_overrides()
    if not tiers:
        return
    for em, info in account_quotas.items():
        if not isinstance(info, dict):
            continue
        ov = tiers.get(str(em).strip().lower())
        if not ov:
            continue
        cur_pt = str(info.get("plan_tier") or "").strip().lower()
        if ov.get("source") == "manual" or not cur_pt or cur_pt == "unknown":
            info["plan_tier"] = ov["plan_tier"]
            info["subscription"] = ov.get("subscription") or info.get("subscription")
            info["tier_source"] = ov.get("source") or "manual"
