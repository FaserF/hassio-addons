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

LOG = logging.getLogger("agy-cluster-sync")

CLUSTER_PEERS_FILE = Path(os.environ.get("AGY_CLUSTER_PEERS_FILE", "/data/cluster_peers.json"))
CLUSTER_STATE_FILE = Path(os.environ.get("AGY_CLUSTER_STATE_FILE", "/tmp/.agy_cluster_state.json"))
NODE_ID = (os.environ.get("AGY_NODE") or os.environ.get("HOSTNAME") or "ha-addon").strip()
CLUSTER_API_KEY = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()

_LOCK = threading.Lock()
_PEER_STATES: dict[str, dict[str, Any]] = {}


def _load_peers() -> list[dict[str, str]]:
    """Load configured cluster peers from file and CLUSTER_PEERS env."""
    peers: dict[str, dict[str, str]] = {}
    if CLUSTER_PEERS_FILE.is_file():
        try:
            raw = json.loads(CLUSTER_PEERS_FILE.read_text(encoding="utf-8"))
            if isinstance(raw, list):
                for item in raw:
                    if isinstance(item, dict) and item.get("url"):
                        pid = str(item.get("id") or item["url"]).strip()
                        peers[pid] = {
                            "id": pid,
                            "name": str(item.get("name") or pid),
                            "url": str(item["url"]).strip().rstrip("/"),
                            "api_token": str(item.get("api_token") or CLUSTER_API_KEY).strip(),
                        }
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Failed reading cluster peers file: %s", exc)

    env_raw = os.environ.get("CLUSTER_PEERS", "").strip()
    if env_raw:
        if env_raw.startswith("["):
            try:
                parsed = json.loads(env_raw)
                if isinstance(parsed, list):
                    for item in parsed:
                        if isinstance(item, dict) and item.get("url"):
                            pid = str(item.get("id") or item["url"]).strip()
                            peers[pid] = {
                                "id": pid,
                                "name": str(item.get("name") or pid),
                                "url": str(item["url"]).strip().rstrip("/"),
                                "api_token": str(item.get("api_token") or CLUSTER_API_KEY).strip(),
                            }
            except json.JSONDecodeError:
                pass
        else:
            for part in env_raw.split(","):
                part = part.strip()
                if not part:
                    continue
                if "=" in part:
                    pid, url = part.split("=", 1)
                else:
                    pid, url = part, part
                pid = pid.strip()
                url = url.strip().rstrip("/")
                if url:
                    peers[pid] = {"id": pid, "name": pid, "url": url, "api_token": CLUSTER_API_KEY}

    return [p for p in peers.values() if p["id"] != NODE_ID]


def save_peers(peers_list: list[dict[str, Any]]) -> list[dict[str, str]]:
    """Persist cluster peer list to disk safely."""
    clean: list[dict[str, str]] = []
    for item in peers_list:
        if not isinstance(item, dict) or not item.get("url"):
            continue
        pid = str(item.get("id") or item["url"]).strip()
        if pid == NODE_ID:
            continue
        clean.append(
            {
                "id": pid,
                "name": str(item.get("name") or pid),
                "url": str(item["url"]).strip().rstrip("/"),
                "api_token": str(item.get("api_token") or CLUSTER_API_KEY).strip(),
            }
        )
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


def get_cluster_summary() -> dict[str, Any]:
    """Return compact peer sync summary for /api/status."""
    now = int(time.time())
    with _LOCK:
        active_peers = {nid: st for nid, st in _PEER_STATES.items() if now - int(st.get("received_at") or 0) < 900}
    last_sync_ts = max((int(st.get("received_at") or 0) for st in active_peers.values()), default=0)
    return {
        "node_id": NODE_ID,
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
    outbound = {"node_id": NODE_ID, "ts": int(time.time()), **local_state}
    if "account_events" not in outbound:
        try:
            from account_events import list_account_events

            outbound["account_events"] = list_account_events(limit=40)
        except ImportError:
            pass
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
) -> dict[str, Any]:
    """Intelligently score accounts using 5h + weekly % and peer busy leases."""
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

    busy_families: set[str] = set()
    for p_act in busy_accounts:
        q_act = account_quotas.get(p_act) or peer_quotas.get(p_act) or {}
        fg = q_act.get("family_group")
        if isinstance(fg, str) and fg:
            busy_families.add(fg)

    from datetime import datetime

    def _to_ts(val: Any) -> float | None:
        if val in (None, "", 0):
            return None
        if isinstance(val, (int, float)):
            f = float(val)
            return f / 1000.0 if f > 1e12 else f
        try:
            s = str(val).strip()
            if s.endswith("Z"):
                s = s[:-1] + "+00:00"
            return datetime.fromisoformat(s).timestamp()
        except ValueError:
            return None

    candidates: list[dict[str, Any]] = []
    skipped_reasons: dict[str, str] = {}
    for em in local_accounts:
        q = account_quotas.get(em) or peer_quotas.get(em) or {}
        if q.get("tos_healthy") is False or str(q.get("status") or "") == "tos_violation":
            skipped_reasons[em] = str(q.get("tos_status") or "tos_violation")
            continue
        if str(q.get("token_status") or "") in ("expired_no_refresh", "corrupt"):
            skipped_reasons[em] = str(q.get("token_status"))
            continue
        rem_5h = q.get("gemini_rem")
        rem_wk = q.get("gemini_weekly_rem")
        no_data = rem_5h is None and rem_wk is None
        exhausted = bool(q.get("quota_exhausted")) or str(q.get("status") or "") == "quota_exhausted"
        if no_data and not exhausted:
            skipped_reasons[em] = "unknown_quota"
            continue
        if exhausted:
            rst = _to_ts(q.get("available_at") or q.get("gemini_reset") or q.get("gemini_weekly_reset"))
            skipped_reasons[em] = "exhausted" if (rst and now < rst) else "exhausted_pending_probe"
            continue

        pct_5h = float(rem_5h) * 100.0 if isinstance(rem_5h, (int, float)) else 0.0
        pct_wk = float(rem_wk) * 100.0 if isinstance(rem_wk, (int, float)) else pct_5h
        if pct_5h <= 5.0 or pct_wk <= 2.0:
            skipped_reasons[em] = "low_quota"
            continue

        wk_reset_ts = _to_ts(q.get("gemini_weekly_reset"))
        # Tier 0: 7d refresh NOT started yet; Tier 1: 7d started (soonest reset first)
        rank_tier = 0 if wk_reset_ts is None else 1
        peers_busy = busy_accounts.get(em, [])
        peers_idle = idle_accounts.get(em, [])
        peers_using = sorted(set([*peers_busy, *peers_idle]))
        fg = q.get("family_group")
        if peers_busy or (isinstance(fg, str) and fg in busy_families):
            peer_collision = 2
        elif peers_idle:
            peer_collision = 1
        else:
            peer_collision = 0
        keep_cur = 0 if em == current_account else 1

        candidates.append(
            {
                "account": em,
                "rank_tier": rank_tier,
                "peer_collision": peer_collision,
                "weekly_reset_ts": wk_reset_ts or 0.0,
                "keep_cur": keep_cur,
                "score": round((0.65 * pct_5h) + (0.35 * pct_wk) - (25.0 * peer_collision), 2),
                "gemini_5h_pct": round(pct_5h, 1),
                "gemini_weekly_pct": round(pct_wk, 1),
                "busy_on_peers": peers_busy,
                "active_on_peers": peers_using,
            }
        )

    candidates.sort(
        key=lambda c: (c["peer_collision"], c["rank_tier"], c["weekly_reset_ts"], c["keep_cur"], c["account"].lower())
    )
    recommended = candidates[0] if candidates else None
    shared_last_survivor = bool(recommended and len(candidates) == 1 and recommended["peer_collision"] > 0)
    if not recommended:
        decision_reason = "no_healthy_candidates"
    elif shared_last_survivor:
        decision_reason = "shared_last_survivor"
    elif recommended["peer_collision"] == 0:
        decision_reason = "smart_spread"
    else:
        decision_reason = "best_available_collision"
    return {
        "recommended": recommended["account"] if recommended else None,
        "shared_last_survivor": shared_last_survivor,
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


def run_daemon(interval_sec: int = 60) -> None:
    """Run periodic peer/HA heartbeat sync without crashing when unconfigured."""
    logging.basicConfig(level=logging.INFO, format="[%(name)s] %(levelname)s %(message)s")
    ha_url = os.environ.get("AGY_HA_URL", "").strip().rstrip("/")
    token = (os.environ.get("AGY_CLUSTER_TOKEN") or os.environ.get("AGY_HA_TOKEN") or CLUSTER_API_KEY).strip()
    interval = max(15, int(os.environ.get("AGY_SYNC_INTERVAL_SEC", str(interval_sec))))
    LOG.info(
        "Cluster sync daemon started (node_id=%s, interval=%ds, ha_configured=%s)",
        NODE_ID,
        interval,
        bool(ha_url and token),
    )
    while True:
        try:
            state: dict[str, Any] = {"node_id": NODE_ID, "state": "online", "ts": int(time.time())}
            if _load_peers():
                sync_with_peers(state)
            if ha_url and token:
                req = urllib.request.Request(
                    f"{ha_url}/api/agy_headless/node/state",
                    data=json.dumps(state).encode("utf-8"),
                    headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=8) as resp:
                    resp.read()
        except (urllib.error.URLError, TimeoutError, OSError, ValueError) as exc:
            LOG.debug("Cluster sync cycle skipped: %s", exc)
        time.sleep(interval)


if __name__ == "__main__":
    run_daemon()
