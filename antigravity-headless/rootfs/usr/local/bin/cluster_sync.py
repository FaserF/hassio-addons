#!/usr/bin/env python3
"""ToS-safe Cluster Sync & intelligent percentage-based account coordinator."""

from __future__ import annotations

import json
import logging
import os
import threading
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from cluster_policy import apply_primary_policy, parse_iso_epoch, plan_tier_rank, resolve_node_priority
from cluster_sync_daemon import run_daemon

LOG = logging.getLogger("agy-cluster-sync")

CLUSTER_PEERS_FILE = Path(os.environ.get("AGY_CLUSTER_PEERS_FILE", "/data/cluster_peers.json"))
CLUSTER_STATE_FILE = Path(os.environ.get("AGY_CLUSTER_STATE_FILE", "/tmp/.agy_cluster_state.json"))
NODE_ID = (os.environ.get("AGY_NODE") or os.environ.get("HOSTNAME") or "ha-addon").strip()
CLUSTER_API_KEY = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()

_LOCK = threading.Lock()
_PEER_STATES: dict[str, dict[str, Any]] = {}


def _norm_peer(item: dict[str, Any]) -> tuple[str, dict[str, str]]:
    pid = str(item.get("id") or item["url"]).strip()
    return pid, {
        "id": pid,
        "name": str(item.get("name") or pid),
        "url": str(item["url"]).strip().rstrip("/"),
        "api_token": str(item.get("api_token") or CLUSTER_API_KEY).strip(),
    }


def _load_peers() -> list[dict[str, str]]:
    """Load configured cluster peers from file and CLUSTER_PEERS env."""
    peers: dict[str, dict[str, str]] = {}
    if CLUSTER_PEERS_FILE.is_file():
        try:
            raw = json.loads(CLUSTER_PEERS_FILE.read_text(encoding="utf-8"))
            for item in raw if isinstance(raw, list) else ():
                if isinstance(item, dict) and item.get("url"):
                    pid, entry = _norm_peer(item)
                    peers[pid] = entry
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Failed reading cluster peers file: %s", exc)
    env_raw = os.environ.get("CLUSTER_PEERS", "").strip()
    if env_raw.startswith("["):
        try:
            parsed = json.loads(env_raw)
            for item in parsed if isinstance(parsed, list) else ():
                if isinstance(item, dict) and item.get("url"):
                    pid, entry = _norm_peer(item)
                    peers[pid] = entry
        except json.JSONDecodeError as exc:
            LOG.debug("Ignoring invalid CLUSTER_PEERS JSON: %s", exc)
    elif env_raw:
        for part in (p.strip() for p in env_raw.split(",") if p.strip()):
            pid, url = part.split("=", 1) if "=" in part else (part, part)
            if url.strip():
                peers[pid.strip()] = {
                    "id": pid.strip(),
                    "name": pid.strip(),
                    "url": url.strip().rstrip("/"),
                    "api_token": CLUSTER_API_KEY,
                }
    return [p for p in peers.values() if p["id"] != NODE_ID]


def save_peers(peers_list: list[dict[str, Any]]) -> list[dict[str, str]]:
    """Persist cluster peer list to disk safely."""
    clean = [
        _norm_peer(item)[1]
        for item in peers_list
        if isinstance(item, dict) and item.get("url") and str(item.get("id") or item["url"]).strip() != NODE_ID
    ]
    CLUSTER_PEERS_FILE.parent.mkdir(parents=True, exist_ok=True)
    CLUSTER_PEERS_FILE.write_text(json.dumps(clean, indent=2), encoding="utf-8")
    os.chmod(CLUSTER_PEERS_FILE, 0o600)
    return clean


def authorize_cluster_request(headers: Any) -> bool:
    """Validate Bearer token if CLUSTER_API_KEY / AGY_API_TOKEN is configured."""
    if not CLUSTER_API_KEY:
        return True
    auth = str(headers.get("Authorization") or "").strip()
    if auth.lower().startswith("bearer "):
        return auth[7:].strip() == CLUSTER_API_KEY
    return str(headers.get("X-Api-Key") or "").strip() == CLUSTER_API_KEY


def record_peer_snapshot(snapshot: dict[str, Any]) -> None:
    """Store an inbound peer cluster snapshot and merge fresh peer quotas into disk cache."""
    nid = str(snapshot.get("node_id") or "").strip()
    if not nid or nid == NODE_ID:
        return
    with _LOCK:
        _PEER_STATES[nid] = {**snapshot, "received_at": int(time.time())}
    peer_quotas = snapshot.get("account_quotas")
    if isinstance(peer_quotas, dict) and peer_quotas:
        try:
            from quota_cache_store import merge_peer_quotas

            merge_peer_quotas(peer_quotas, max_age_sec=300)
        except ImportError:
            LOG.debug("quota_cache_store unavailable; peer quotas kept in memory only")
    peer_events = snapshot.get("account_events")
    if isinstance(peer_events, list) and peer_events:
        try:
            from account_events import merge_peer_events

            merge_peer_events(peer_events)
        except ImportError:
            LOG.debug("account_events unavailable; peer events kept in memory only")
    peer_fam = snapshot.get("family_config")
    if isinstance(peer_fam, dict) and isinstance(peer_fam.get("groups"), dict):
        try:
            from agy_quota_probe import load_family_config, save_family_config

            local_fam = load_family_config()
            if float(peer_fam.get("updated_at") or 0.0) > float(local_fam.get("updated_at") or 0.0):
                raw_unlinked = peer_fam.get("unlinked")
                unlinked_list: list[str] = raw_unlinked if isinstance(raw_unlinked, list) else []
                save_family_config(
                    peer_fam["groups"],
                    unlinked_list,
                    updated_at=float(peer_fam.get("updated_at") or 0.0),
                )
        except ImportError:
            LOG.debug("agy_quota_probe unavailable; family_config sync skipped")
    peer_bans = snapshot.get("tos_bans")
    if isinstance(peer_bans, dict) and peer_bans:
        try:
            from tos_log_watcher import merge_tos_bans

            merge_tos_bans(peer_bans)
        except ImportError:
            LOG.debug("tos_log_watcher unavailable; tos_bans sync skipped")


def _get_primary_node() -> str:
    return os.environ.get("CLUSTER_PRIMARY_NODE", "").strip().lower()


def _is_primary_node() -> bool:
    primary = _get_primary_node()
    return bool(primary and NODE_ID.lower() == primary)


def get_cluster_summary() -> dict[str, Any]:
    """Return compact peer sync summary for /api/status."""
    now = int(time.time())
    with _LOCK:
        active_peers = {nid: st for nid, st in _PEER_STATES.items() if now - int(st.get("received_at") or 0) < 900}
    last_sync_ts = max((int(st.get("received_at") or 0) for st in active_peers.values()), default=0)
    return {
        "node_id": NODE_ID,
        "primary_node": _get_primary_node() or None,
        "is_primary": _is_primary_node(),
        "peer_count": len(active_peers),
        "configured_count": len(_load_peers()),
        "last_sync_ts": last_sync_ts or None,
        "peers": [
            {
                "id": nid,
                "active_account": st.get("active_account"),
                "busy": bool(st.get("busy")) or int(st.get("agents_running") or 0) > 0,
                "received_at": st.get("received_at"),
            }
            for nid, st in sorted(active_peers.items())
        ],
    }


def get_cluster_snapshot(local_state: dict[str, Any]) -> dict[str, Any]:
    """Return merged cluster view: local node + cached peer states."""
    now = int(time.time())
    with _LOCK:
        peers = {nid: st for nid, st in _PEER_STATES.items() if now - int(st.get("received_at") or 0) < 900}
    return {
        "node_id": NODE_ID,
        "ts": now,
        "local": local_state,
        "peers": peers,
        "configured_peers": [{"id": p["id"], "name": p["name"], "url": p["url"]} for p in _load_peers()],
    }


def sync_with_peers(local_state: dict[str, Any]) -> dict[str, Any]:
    """Push local cached quota/busy metadata to peers and collect their cached states (zero CLI calls)."""
    peers = _load_peers()
    results: dict[str, Any] = {}
    outbound = {
        "node_id": NODE_ID,
        "primary_node": _get_primary_node() or None,
        "is_primary": _is_primary_node(),
        "ts": int(time.time()),
        **local_state,
    }
    if "account_events" not in outbound:
        try:
            from account_events import list_account_events

            outbound["account_events"] = list_account_events(limit=40)
        except ImportError as exc:
            LOG.debug("account_events unavailable: %s", exc)
    if "family_config" not in outbound:
        try:
            from agy_quota_probe import load_family_config

            outbound["family_config"] = load_family_config()
        except ImportError as exc:
            LOG.debug("agy_quota_probe unavailable: %s", exc)
    if "tos_bans" not in outbound:
        try:
            from tos_log_watcher import load_tos_bans

            outbound["tos_bans"] = load_tos_bans()
        except ImportError as exc:
            LOG.debug("tos_log_watcher unavailable: %s", exc)
    payload = json.dumps(outbound).encode("utf-8")
    for peer in peers:
        headers = {"Content-Type": "application/json"}
        if peer.get("api_token"):
            headers["Authorization"] = f"Bearer {peer['api_token']}"
        req = urllib.request.Request(f"{peer['url']}/cluster/sync", data=payload, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=5) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
                if isinstance(data, dict):
                    record_peer_snapshot(data)
                    results[peer["id"]] = {"ok": True, "active_account": data.get("active_account")}
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            results[peer["id"]] = {"ok": False, "error": str(exc)}
    return results


def select_best_account(
    local_accounts: list[str],
    account_quotas: dict[str, dict[str, Any]],
    current_account: str | None = None,
    *,
    node_priority: str | None = None,
) -> dict[str, Any]:
    """Intelligently score accounts using priority-smart 7d-first rules and peer/family leases."""
    now = time.time()
    with _LOCK:
        peer_list = [st for st in _PEER_STATES.values() if now - int(st.get("received_at") or 0) < 900]

    busy_accounts: dict[str, list[str]] = {}
    idle_accounts: dict[str, list[str]] = {}
    peer_quotas: dict[str, dict[str, Any]] = {}
    for p in peer_list:
        p_id = str(p.get("node_id") or "peer")
        p_act = str(p.get("active_account") or "").strip()
        is_busy = bool(p.get("busy")) or int(p.get("agents_running") or 0) > 0
        if p_act:
            if is_busy:
                busy_accounts.setdefault(p_act, []).append(p_id)
            else:
                idle_accounts.setdefault(p_act, []).append(p_id)
        for em, q in (p.get("account_quotas") or {}).items():
            if isinstance(q, dict):
                prev = peer_quotas.get(em)
                if not prev or int(q.get("last_checked") or 0) > int(prev.get("last_checked") or 0):
                    peer_quotas[em] = q

    def _fam_of(em: str) -> str:
        fg = (account_quotas.get(em) or peer_quotas.get(em) or {}).get("family_group")
        return fg if isinstance(fg, str) else ""

    busy_families = {fg for em in busy_accounts if (fg := _fam_of(em))}
    idle_families = {fg for em in idle_accounts if (fg := _fam_of(em))}
    claimed_accounts = {
        str(c_em).strip()
        for p in peer_list
        if isinstance(p.get("ha_claims"), dict)
        for c_em, c_node in p["ha_claims"].items()
        if str(c_node or "").strip() not in ("", NODE_ID)
    }
    claimed_families = {fg for em in claimed_accounts if (fg := _fam_of(em))}

    candidates: list[dict[str, Any]] = []
    skipped_reasons: dict[str, str] = {}
    for em in local_accounts:
        q = account_quotas.get(em) or peer_quotas.get(em) or {}
        if q.get("tos_healthy") is False or str(q.get("status") or "") == "tos_violation":
            skipped_reasons[em] = str(q.get("tos_status") or "tos_violation")
            continue
        if q.get("eligible") is False and not bool(q.get("quota_exhausted")):
            skipped_reasons[em] = str(q.get("status") or "ineligible")
            continue
        if str(q.get("token_status") or "").lower() in ("expired_no_refresh", "corrupt", "missing"):
            skipped_reasons[em] = str(q.get("token_status"))
            continue
        if bool(q.get("stale", False)):
            skipped_reasons[em] = "stale_quota"
            continue
        rem_5h = q.get("gemini_rem")
        rem_wk = q.get("gemini_weekly_rem")
        c_rem_5h = q.get("claude_rem")
        c_rem_wk = q.get("claude_weekly_rem")
        no_data = rem_5h is None and rem_wk is None and c_rem_5h is None and c_rem_wk is None
        g_exh = (
            bool(q.get("gemini_exhausted"))
            or bool(q.get("quota_exhausted"))
            or str(q.get("status") or "") == "quota_exhausted"
        )
        c_exh = bool(q.get("claude_exhausted")) or (c_rem_5h is None and c_rem_wk is None)
        exhausted = g_exh and c_exh
        if no_data and not exhausted:
            skipped_reasons[em] = "unknown_quota"
            continue
        if exhausted:
            rst = parse_iso_epoch(q.get("available_at") or q.get("gemini_reset") or q.get("gemini_weekly_reset"))
            skipped_reasons[em] = "exhausted" if (rst and now < rst) else "exhausted_pending_probe"
            continue

        pct_5h = float(rem_5h) * 100.0 if isinstance(rem_5h, (int, float)) else 0.0
        pct_wk = float(rem_wk) * 100.0 if isinstance(rem_wk, (int, float)) else pct_5h
        c_pct_5h = float(c_rem_5h) * 100.0 if isinstance(c_rem_5h, (int, float)) else None
        c_pct_wk = float(c_rem_wk) * 100.0 if isinstance(c_rem_wk, (int, float)) else c_pct_5h
        g_low = pct_5h <= 5.0 or pct_wk <= 5.0
        c_ok = c_pct_5h is not None and c_pct_5h > 5.0 and (c_pct_wk is None or c_pct_wk > 5.0) and not c_exh
        if g_low and not c_ok:
            skipped_reasons[em] = "low_quota"
            continue

        wk_reset_ts = parse_iso_epoch(q.get("gemini_weekly_reset"))
        h5_reset_ts = parse_iso_epoch(q.get("gemini_reset"))
        c_wk_reset_ts = parse_iso_epoch(q.get("claude_weekly_reset"))
        c_h5_reset_ts = parse_iso_epoch(q.get("claude_reset"))
        rank_tier = 0 if wk_reset_ts is not None else 1
        peers_busy = busy_accounts.get(em, [])
        peers_idle = idle_accounts.get(em, [])
        peers_using = sorted(set([*peers_busy, *peers_idle]))
        q_fg = q.get("family_group")
        fam_busy = isinstance(q_fg, str) and q_fg in busy_families
        fam_idle = isinstance(q_fg, str) and q_fg in idle_families
        is_claimed = em in claimed_accounts or (isinstance(q_fg, str) and q_fg in claimed_families)
        if peers_busy or fam_busy or is_claimed:
            peer_collision = 2
        elif peers_idle or fam_idle:
            peer_collision = 1
        else:
            peer_collision = 0
        keep_cur = 0 if em == current_account else 1

        tok_st = str(q.get("token_status") or "").strip().lower()
        tok_rank = 1 if tok_st == "expiring_soon" else (2 if tok_st == "expired_refreshable" else 0)
        raw_tier = f"{q.get('plan_tier') or ''} {q.get('subscription') or ''}".strip().lower()
        tier_r = plan_tier_rank(q.get("plan_tier"), q.get("subscription"))
        candidates.append(
            {
                "account": em,
                "rank_tier": rank_tier,
                "tier_rank": tier_r,
                "paid_rank": 1 if "free" in raw_tier else 0,
                "is_ultra_rank": 1 if tier_r >= 4 else 0,
                "token_status": tok_st,
                "token_rank": tok_rank,
                "peer_collision": peer_collision,
                "weekly_reset_ts": wk_reset_ts or 0.0,
                "h5_reset_ts": h5_reset_ts or 0.0,
                "keep_cur": keep_cur,
                "score": round((0.65 * pct_5h) + (0.35 * pct_wk) - (25.0 * peer_collision), 2),
                "gemini_5h_pct": round(pct_5h, 1),
                "gemini_weekly_pct": round(pct_wk, 1),
                "claude_5h_pct": round(c_pct_5h, 1) if c_pct_5h is not None else None,
                "claude_weekly_pct": round(c_pct_wk, 1) if c_pct_wk is not None else None,
                "claude_weekly_reset_ts": c_wk_reset_ts or 0.0,
                "claude_h5_reset_ts": c_h5_reset_ts or 0.0,
                "gemini_exhausted": g_exh,
                "claude_exhausted": c_exh,
                "busy_on_peers": peers_busy,
                "active_on_peers": peers_using,
                "tos_healthy": q.get("tos_healthy", True),
                "eligible": q.get("eligible", True),
                "quota_exhausted": bool(q.get("quota_exhausted", False)),
            }
        )

    primary_id = _get_primary_node()
    eff_prio = resolve_node_priority(node_priority, is_primary=bool(primary_id and NODE_ID.lower() == primary_id))
    recommended, shared_last_survivor, reserved_for_primary, decision_reason = apply_primary_policy(
        candidates,
        node_id=NODE_ID,
        primary_id=primary_id,
        peer_list=peer_list,
        configured_peer_ids=[p["id"] for p in _load_peers()],
        node_priority=eff_prio,
    )
    return {
        "recommended": recommended["account"] if recommended else None,
        "recommended_model_family": recommended.get("model_family", "gemini") if recommended else "gemini",
        "active_model_family": os.environ.get("AGY_ACTIVE_MODEL_FAMILY", "gemini"),
        "shared_last_survivor": shared_last_survivor,
        "reserved_for_primary": reserved_for_primary,
        "primary_node": primary_id or None,
        "node_priority": eff_prio,
        "decision_reason": decision_reason,
        "skipped_reasons": skipped_reasons,
        "candidates": candidates,
    }


def export_local_accounts(accounts_dir: Path) -> dict[str, dict[str, Any]]:
    """Export local OAuth JSON tokens keyed by account email for authenticated cluster peers."""
    exported: dict[str, dict[str, Any]] = {}
    if not accounts_dir.is_dir():
        return exported
    for p in sorted(accounts_dir.glob("*.json")):
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                em = str(data.get("id_token_email") or p.stem).strip()
                if em:
                    exported[em] = data
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Skipping unreadable account file %s: %s", p, exc)
    return exported


def _is_token_newer(existing: dict[str, Any] | None, incoming: dict[str, Any]) -> bool:
    try:
        from token_inspector import is_incoming_token_newer

        return is_incoming_token_newer(existing, incoming)
    except ImportError:
        return existing is None


def import_accounts_map(accounts_dir: Path, accounts_map: dict[str, Any], oauth_file: Path | None = None) -> list[str]:
    """Import missing or strictly fresher OAuth account JSONs from a peer (chmod 0600)."""
    imported: list[str] = []
    if not isinstance(accounts_map, dict):
        return imported
    accounts_dir.mkdir(parents=True, exist_ok=True)
    active_path = oauth_file or (accounts_dir.parent / "antigravity-oauth-token")
    active_data: dict[str, Any] | None = None
    active_email = ""
    if active_path.is_file():
        try:
            loaded = json.loads(active_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                active_data = loaded
                active_email = str(loaded.get("id_token_email") or "").strip()
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Active OAuth file unreadable during sync: %s", exc)

    for em, data in accounts_map.items():
        email = str(em or "").strip()
        if not email or not isinstance(data, dict):
            continue
        target = accounts_dir / f"{email}.json"
        existing: dict[str, Any] | None = None
        if target.is_file():
            try:
                loaded_ex = json.loads(target.read_text(encoding="utf-8"))
                if isinstance(loaded_ex, dict):
                    existing = loaded_ex
            except (OSError, json.JSONDecodeError) as exc:
                LOG.debug("Existing account file %s unreadable; replacing: %s", target, exc)
        if existing is not None and not _is_token_newer(existing, data):
            continue
        try:
            tmp_path = target.with_suffix(".json.tmp")
            tmp_path.write_text(json.dumps(data), encoding="utf-8")
            os.chmod(tmp_path, 0o600)
            os.replace(str(tmp_path), str(target))
            imported.append(email)
            if active_email and email.lower() == active_email.lower() and _is_token_newer(active_data, data):
                act_tmp = active_path.with_suffix(".tmp")
                act_tmp.write_text(json.dumps(data), encoding="utf-8")
                os.chmod(act_tmp, 0o600)
                os.replace(str(act_tmp), str(active_path))
                LOG.info("Updated active OAuth token from fresher peer copy for %s", email)
        except OSError as exc:
            LOG.debug("Failed writing synced account %s: %s", email, exc)
    return imported


def sync_accounts_from_peers(accounts_dir: Path) -> dict[str, Any]:
    """Pull missing OAuth account tokens from all configured cluster peers."""
    peers = _load_peers()
    imported_all: list[str] = []
    errors: dict[str, str] = {}
    for peer in peers:
        headers = {"Accept": "application/json"}
        if peer.get("api_token"):
            headers["Authorization"] = f"Bearer {peer['api_token']}"
        req = urllib.request.Request(f"{peer['url']}/cluster/accounts-sync", headers=headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=8) as resp:
                payload = json.loads(resp.read().decode("utf-8", errors="replace"))
                if isinstance(payload, dict) and isinstance(payload.get("accounts"), dict):
                    imported_all.extend(import_accounts_map(accounts_dir, payload["accounts"]))
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError, OSError) as exc:
            errors[peer["id"]] = str(exc)
    return {"ok": True, "imported": imported_all, "errors": errors}


if __name__ == "__main__":
    run_daemon()
