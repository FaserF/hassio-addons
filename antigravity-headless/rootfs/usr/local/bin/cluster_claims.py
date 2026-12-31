"""TTL claim leases and cross-node collision checks for Antigravity Headless."""

from __future__ import annotations

import threading
import time
from typing import Any

_LOCK = threading.Lock()
_LOCAL_CLAIMS: dict[str, tuple[str, float]] = {}
_HA_CLAIMS: dict[str, tuple[str, float]] = {}


def _prune(store: dict[str, tuple[str, float]], now: float) -> None:
    for owner in [k for k, (_, exp) in store.items() if exp <= now]:
        store.pop(owner, None)


def claim_local_account(email: str, owner_node: str, *, ttl: float = 300.0, now: float | None = None) -> None:
    """Record a TTL lease indicating owner_node is switching to or holds email."""
    em = str(email or "").strip().lower()
    nid = str(owner_node or "").strip()
    if not em or not nid:
        return
    cur = time.time() if now is None else now
    with _LOCK:
        _prune(_LOCAL_CLAIMS, cur)
        _LOCAL_CLAIMS[nid] = (em, cur + max(1.0, float(ttl)))


def release_local_claim(owner_node: str) -> None:
    """Release any active local claim held by owner_node."""
    nid = str(owner_node or "").strip()
    if not nid:
        return
    with _LOCK:
        _LOCAL_CLAIMS.pop(nid, None)


def record_ha_claims(claims: dict[str, Any], *, ttl: float = 300.0, now: float | None = None) -> None:
    """Ingest active {email: node_id} claims broadcast by Home Assistant."""
    if not isinstance(claims, dict):
        return
    cur = time.time() if now is None else now
    exp = cur + max(1.0, float(ttl))
    with _LOCK:
        _prune(_HA_CLAIMS, cur)
        _HA_CLAIMS.clear()
        for raw_em, raw_owner in claims.items():
            em = str(raw_em or "").strip().lower()
            owner = str(raw_owner or "").strip()
            if em and owner:
                _HA_CLAIMS[owner] = (em, exp)


def get_active_claims(*, exclude_node: str | None = None, now: float | None = None) -> dict[str, str]:
    """Return merged active {email: node_id} claims (excluding exclude_node when given)."""
    cur = time.time() if now is None else now
    excl = str(exclude_node or "").strip()
    out: dict[str, str] = {}
    with _LOCK:
        _prune(_LOCAL_CLAIMS, cur)
        _prune(_HA_CLAIMS, cur)
        for owner, (em, _) in _LOCAL_CLAIMS.items():
            if not excl or owner != excl:
                out[em] = owner
        for owner, (em, _) in _HA_CLAIMS.items():
            if not excl or owner != excl:
                out[em] = owner
    return out


def clear_all_claims() -> None:
    """Clear in-memory claim maps (for unit tests)."""
    with _LOCK:
        _LOCAL_CLAIMS.clear()
        _HA_CLAIMS.clear()


def _family_of(email: str, account_quotas: dict[str, dict[str, Any]], peer_quotas: dict[str, dict[str, Any]]) -> str:
    info = account_quotas.get(email) or peer_quotas.get(email) or {}
    fg = info.get("family_group")
    return fg if isinstance(fg, str) and fg.strip() else ""


def _is_healthy_for_fallback(q: dict[str, Any]) -> bool:
    if not isinstance(q, dict):
        return False
    if q.get("tos_healthy") is False or str(q.get("status") or "").lower() == "tos_violation":
        return False
    if str(q.get("token_status") or "").lower() in ("expired_no_refresh", "corrupt", "missing"):
        return False
    if bool(q.get("stale", False)):
        return False
    g5, gw = q.get("gemini_rem"), q.get("gemini_weekly_rem")
    c5, cw = q.get("claude_rem"), q.get("claude_weekly_rem")
    g_ok = (
        not bool(q.get("gemini_exhausted"))
        and not bool(q.get("quota_exhausted"))
        and (isinstance(g5, (int, float)) or isinstance(gw, (int, float)))
        and (g5 is None or float(g5) > 0.05)
        and (gw is None or float(gw) > 0.05)
    )
    c_ok = (
        not bool(q.get("claude_exhausted"))
        and (isinstance(c5, (int, float)) or isinstance(cw, (int, float)))
        and (c5 is None or float(c5) > 0.05)
        and (cw is None or float(cw) > 0.05)
    )
    return g_ok or c_ok


def check_peer_collision(
    target_email: str,
    *,
    self_node_id: str,
    peer_list: list[dict[str, Any]],
    account_quotas: dict[str, dict[str, Any]],
    local_accounts: list[str],
    include_idle: bool = True,
    include_claims: bool = True,
) -> dict[str, Any]:
    """Detect whether target_email (or its family sibling) is active/claimed on another node."""
    tgt = str(target_email or "").strip()
    tgt_l = tgt.lower()
    peer_quotas: dict[str, dict[str, Any]] = {}
    used_by: dict[str, set[str]] = {}
    for p in peer_list:
        pid = str(p.get("node_id") or "peer").strip()
        if pid == self_node_id:
            continue
        p_act = str(p.get("active_account") or "").strip().lower()
        is_busy = bool(p.get("busy")) or int(p.get("agents_running") or 0) > 0
        if p_act and (include_idle or is_busy):
            used_by.setdefault(p_act, set()).add(pid)
        if include_claims:
            for cmap_key in ("ha_claims", "claims"):
                cmap = p.get(cmap_key)
                if isinstance(cmap, dict):
                    for c_em, c_owner in cmap.items():
                        owner = str(c_owner or "").strip()
                        em_l = str(c_em or "").strip().lower()
                        if em_l and owner and owner != self_node_id:
                            used_by.setdefault(em_l, set()).add(owner)
        for em, q in (p.get("account_quotas") or {}).items():
            if isinstance(q, dict):
                peer_quotas[em.lower()] = q
    if include_claims:
        for c_em, c_owner in get_active_claims(exclude_node=self_node_id).items():
            used_by.setdefault(c_em.lower(), set()).add(c_owner)

    aq_lower = {k.lower(): v for k, v in account_quotas.items() if isinstance(v, dict)}
    tgt_fam = _family_of(tgt_l, aq_lower, peer_quotas)
    peer_nodes: set[str] = set(used_by.get(tgt_l, set()))
    family_members: set[str] = set()
    if tgt_fam:
        for used_em, nodes in used_by.items():
            if used_em != tgt_l and _family_of(used_em, aq_lower, peer_quotas) == tgt_fam:
                peer_nodes |= nodes
                family_members.add(used_em)

    occupied_fams = {fg for em in used_by if (fg := _family_of(em, aq_lower, peer_quotas))}
    has_free = False
    for em in local_accounts:
        em_l = str(em or "").strip().lower()
        if not em_l or em_l == tgt_l or em_l in used_by:
            continue
        fam = _family_of(em_l, aq_lower, peer_quotas)
        if fam and fam in occupied_fams:
            continue
        if _is_healthy_for_fallback(aq_lower.get(em_l) or peer_quotas.get(em_l) or {}):
            has_free = True
            break

    return {
        "colliding": bool(peer_nodes),
        "peer_nodes": sorted(peer_nodes),
        "family_members": sorted(family_members),
        "has_free_alternative": has_free,
    }
