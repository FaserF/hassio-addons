"""Google Family group config persistence and quota/ToS reconciliation."""

from __future__ import annotations

import json
import os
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
        return {"groups": {}, "unlinked": []}
    try:
        data = json.loads(cfg_path.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            return {"groups": {}, "unlinked": []}
        return {
            "groups": data.get("groups") if isinstance(data.get("groups"), dict) else {},
            "unlinked": data.get("unlinked") if isinstance(data.get("unlinked"), list) else [],
        }
    except (OSError, json.JSONDecodeError):
        return {"groups": {}, "unlinked": []}


def save_family_config(groups: dict[str, list[str]], unlinked: list[str]) -> dict[str, Any]:
    """Persist manual family group overrides to AGY_FAMILY_GROUPS_FILE."""
    cfg_path = Path(os.environ.get("AGY_FAMILY_GROUPS_FILE", "/data/family_groups.json"))
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    payload = {"groups": groups, "unlinked": sorted({e.strip().lower() for e in unlinked if e.strip()})}
    cfg_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return payload


def reconcile_family_accounts(account_quotas: dict[str, dict[str, Any]]) -> dict[str, list[str]]:
    """Group Google Family accounts by manual config, explicit ID, or shared reset, propagating ToS & quota."""
    cfg = load_family_config()
    unlinked_set = {str(e).strip().lower() for e in cfg.get("unlinked", [])}
    explicit_groups: dict[str, list[str]] = {}
    manual_assigned: set[str] = set()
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
            continue
        fg = info.get("family_group")
        if isinstance(fg, str) and fg.strip():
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
        banned_source: tuple[str, str] | None = None
        for em in members:
            inf = account_quotas[em]
            st = str(inf.get("tos_status") or "ok").strip().lower()
            if inf.get("tos_healthy") is False and st not in _NON_TOS_STATUSES:
                banned_source = (em, st)
                break

        freshest_info: dict[str, Any] | None = None
        freshest_ts = -1.0
        any_exhausted = False
        for em in members:
            inf = account_quotas[em]
            if inf.get("quota_exhausted"):
                any_exhausted = True
            ts = float(inf.get("last_checked") or 0)
            has_q = inf.get("gemini_rem") is not None or inf.get("claude_rem") is not None
            if has_q and ts >= freshest_ts:
                freshest_ts = ts
                freshest_info = inf

        for em in members:
            inf = account_quotas[em]
            inf["family_group"] = gid
            inf["family_members"] = members
            if freshest_info is not None:
                cur_ts = float(inf.get("last_checked") or 0)
                for qk in quota_fields:
                    if inf.get(qk) is None or cur_ts < freshest_ts:
                        if freshest_info.get(qk) is not None:
                            inf[qk] = freshest_info[qk]
            if any_exhausted:
                inf["quota_exhausted"] = True
                inf["eligible"] = False
                if inf.get("gemini_rem") is None or float(inf.get("gemini_rem") or 0) > 0.05:
                    inf["gemini_rem"] = 0.0
                if str(inf.get("tos_status") or "ok").lower() == "ok":
                    inf["tos_status"] = "family_quota_exhausted"
            if banned_source is not None:
                src_em, src_st = banned_source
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
                gw = inf.get("gemini_weekly_rem")
                gr = inf.get("gemini_rem")
                if isinstance(gw, (int, float)):
                    if isinstance(gr, (int, float)):
                        inf["gemini_rem"] = min(float(gr), float(gw))
                    if float(gw) <= 0.05:
                        inf["quota_exhausted"] = True
                        inf["eligible"] = False
                cw = inf.get("claude_weekly_rem")
                cr = inf.get("claude_rem")
                if isinstance(cw, (int, float)) and isinstance(cr, (int, float)):
                    inf["claude_rem"] = min(float(cr), float(cw))

    return groups
