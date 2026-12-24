"""Google Family group config persistence and quota/ToS reconciliation."""

from __future__ import annotations

import json
import os
import time
from pathlib import Path
from typing import Any

from _agy_quota_probe.tiers import _as_ts

_NON_TOS_STATUSES = frozenset(
    {"ok", "disabled", "rate_limited", "auth_expired", "missing_token", "unauthenticated", "family_quota_exhausted"}
)


def load_family_config() -> dict[str, Any]:
    """Load optional manual family group overrides from AGY_FAMILY_GROUPS_FILE."""
    cfg_path = Path(os.environ.get("AGY_FAMILY_GROUPS_FILE", "/data/family_groups.json"))
    if not cfg_path.is_file():
        return {"groups": {}, "unlinked": [], "updated_at": 0.0}
    try:
        data = json.loads(cfg_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return {"groups": {}, "unlinked": [], "updated_at": 0.0}
        return {
            "groups": data.get("groups") if isinstance(data.get("groups"), dict) else {},
            "unlinked": data.get("unlinked") if isinstance(data.get("unlinked"), list) else [],
            "updated_at": float(data.get("updated_at") or 0.0),
        }
    except (OSError, json.JSONDecodeError, ValueError):
        return {"groups": {}, "unlinked": [], "updated_at": 0.0}


def save_family_config(
    groups: dict[str, list[str]],
    unlinked: list[str],
    *,
    updated_at: float | None = None,
) -> dict[str, Any]:
    """Persist manual family group overrides to AGY_FAMILY_GROUPS_FILE."""
    cfg_path = Path(os.environ.get("AGY_FAMILY_GROUPS_FILE", "/data/family_groups.json"))
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "groups": groups,
        "unlinked": sorted({e.strip().lower() for e in unlinked if e.strip()}),
        "updated_at": float(updated_at) if updated_at is not None else time.time(),
    }
    cfg_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def _to_fraction(val: Any) -> float | None:
    """Normalize a remaining quota value to 0.0..1.0 fraction inside backend."""
    if not isinstance(val, (int, float)) or isinstance(val, bool):
        return None
    f = float(val)
    return f / 100.0 if f > 1.0 else f


def reconcile_family_accounts(account_quotas: dict[str, dict[str, Any]]) -> dict[str, list[str]]:
    """Group Google Family accounts by manual config, explicit ID, or shared weekly reset (freshest-wins)."""
    cfg = load_family_config()
    unlinked_set = {str(e).strip().lower() for e in cfg.get("unlinked", [])}
    explicit_groups: dict[str, list[str]] = {}
    manual_assigned: set[str] = set()
    # Clear stale auto-assigned family metadata before recomputing groups.
    for info in account_quotas.values():
        if not isinstance(info, dict):
            continue
        fg_old = info.get("family_group")
        if isinstance(fg_old, str) and fg_old.startswith("family_"):
            info["family_group"] = None
        info.pop("family_members", None)
    for gid, members in (cfg.get("groups") or {}).items():
        if isinstance(members, list):
            clean_m = [str(m).strip() for m in members if str(m).strip() in account_quotas]
            if len(clean_m) > 1:
                explicit_groups[str(gid)] = clean_m
                manual_assigned.update(m.lower() for m in clean_m)

    reset_buckets: list[tuple[float, list[str]]] = []

    for email in sorted(account_quotas):
        info = account_quotas[email]
        if not isinstance(info, dict):
            continue
        if email.lower() in unlinked_set or email.lower() in manual_assigned:
            info["family_group"] = None
            continue
        fg = info.get("family_group")
        if isinstance(fg, str) and fg.strip() and not fg.startswith("family_"):
            explicit_groups.setdefault(fg.strip(), []).append(email)
            continue
        rst = _as_ts(info.get("gemini_weekly_reset")) or _as_ts(info.get("claude_weekly_reset"))
        if rst is None:
            continue
        matched = False
        for bucket_ts, members in reset_buckets:
            if abs(bucket_ts - rst) <= 2.0:
                members.append(email)
                matched = True
                break
        if not matched:
            reset_buckets.append((rst, [email]))

    groups: dict[str, list[str]] = {}
    for gid, members in explicit_groups.items():
        if len(members) > 1:
            groups[gid] = members
    idx = 1
    for _, members in reset_buckets:
        if len(members) > 1:
            while f"family_{idx}" in groups:
                idx += 1
            groups[f"family_{idx}"] = members
            idx += 1

    quota_fields = (
        "gemini_rem",
        "gemini_weekly_rem",
        "claude_rem",
        "claude_weekly_rem",
        "gemini_reset",
        "claude_reset",
        "gemini_weekly_reset",
        "claude_weekly_reset",
    )

    for gid, members in groups.items():
        banned_source: tuple[str, str, float] | None = None
        freshest_info: dict[str, Any] | None = None
        freshest_ts = -1.0
        for em in members:
            inf = account_quotas[em]
            ts = float(inf.get("last_checked") or 0)
            st = str(inf.get("tos_status") or "ok").strip().lower()
            if inf.get("tos_healthy") is False and st not in _NON_TOS_STATUSES:
                if banned_source is None or ts > banned_source[2]:
                    banned_source = (em, st, ts)
            has_q = inf.get("gemini_rem") is not None or inf.get("claude_rem") is not None
            if has_q and ts >= freshest_ts:
                freshest_ts = ts
                freshest_info = inf

        # Freshest-wins exhaustion instead of sticky OR across stale siblings.
        freshest_exhausted = bool(freshest_info.get("quota_exhausted")) if freshest_info else False
        active_ban = banned_source is not None and banned_source[2] >= freshest_ts

        for em in members:
            inf = account_quotas[em]
            inf["family_group"] = gid
            inf["family_members"] = members
            if freshest_info is not None:
                cur_ts = float(inf.get("last_checked") or 0)
                for qk in quota_fields:
                    if cur_ts < freshest_ts or (inf.get(qk) is None and freshest_info.get(qk) is not None):
                        inf[qk] = freshest_info.get(qk)
            if freshest_exhausted and not active_ban:
                inf["quota_exhausted"] = True
                inf["eligible"] = False
                g_frac = _to_fraction(inf.get("gemini_rem"))
                if g_frac is None or g_frac > 0.05:
                    inf["gemini_rem"] = 0.0
                if str(inf.get("tos_status") or "ok").lower() == "ok":
                    inf["tos_status"] = "family_quota_exhausted"
            elif freshest_info is not None and not freshest_exhausted and not active_ban:
                inf["quota_exhausted"] = False
                if str(inf.get("tos_status") or "").lower() == "family_quota_exhausted":
                    inf["tos_status"] = "ok"
            if active_ban and banned_source is not None:
                src_em, src_st, _ = banned_source
                inf["tos_healthy"] = False
                inf["eligible"] = False
                inf["quota_exhausted"] = True
                inf["gemini_rem"] = 0.0
                inf["gemini_weekly_rem"] = 0.0
                inf["claude_rem"] = 0.0
                inf["claude_weekly_rem"] = 0.0
                if em != src_em:
                    inf["tos_source_account"] = src_em
                    if str(inf.get("tos_status") or "ok").lower() in ("ok", "family_quota_exhausted"):
                        inf["tos_status"] = "family_tos_ban"
                else:
                    inf["tos_status"] = src_st
            else:
                gw = _to_fraction(inf.get("gemini_weekly_rem"))
                gr = _to_fraction(inf.get("gemini_rem"))
                if gw is not None:
                    if gr is not None:
                        inf["gemini_rem"] = min(gr, gw)
                    if gw <= 0.05:
                        inf["quota_exhausted"] = True
                        inf["eligible"] = False
                cw = _to_fraction(inf.get("claude_weekly_rem"))
                cr = _to_fraction(inf.get("claude_rem"))
                if cw is not None and cr is not None:
                    inf["claude_rem"] = min(cr, cw)

    return groups
