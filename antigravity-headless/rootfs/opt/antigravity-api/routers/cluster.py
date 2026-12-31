"""FastAPI router for cluster sync, peer discovery, and account rebalance routes."""

from __future__ import annotations

import asyncio
import logging
import os
from typing import Any

from cluster_sync import (
    get_cluster_snapshot,
    import_accounts_map,
    record_peer_snapshot,
    save_peers,
    select_best_account,
    sync_accounts_from_peers,
    sync_with_peers,
)
from config import ACCOUNTS_DIR, PORT
from fastapi import APIRouter, Request
from quota_service import export_accounts_map, get_cached_accounts_snapshot, switch_active_account

logger = logging.getLogger("antigravity.routers.cluster")

router = APIRouter(tags=["cluster"])


@router.get("/api/servers")
async def list_servers() -> dict[str, Any]:
    snap = await asyncio.to_thread(
        get_cluster_snapshot, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT}
    )
    return {"ok": True, "servers": snap.get("peers", []), "self": snap.get("self")}


@router.get("/cluster/state")
@router.get("/api/cluster/state")
async def cluster_state() -> dict[str, Any]:
    return await asyncio.to_thread(
        get_cluster_snapshot, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT}
    )


@router.post("/cluster/sync")
@router.post("/api/cluster/sync")
async def cluster_sync(request: Request) -> dict[str, Any]:
    from _agy_quota_probe.tier_store import load_tier_overrides
    from cluster_claims import get_active_claims

    try:
        body = await request.json()
    except Exception:
        body = None
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    if isinstance(body, dict) and (body.get("node_id") or body.get("ha_claims") or body.get("account_tiers")):
        if body.get("node_id"):
            await asyncio.to_thread(record_peer_snapshot, body)
        else:
            from _agy_quota_probe.tier_store import merge_tier_overrides
            from cluster_claims import record_ha_claims

            if isinstance(body.get("ha_claims"), dict):
                record_ha_claims(body["ha_claims"])
            if isinstance(body.get("account_tiers"), dict):
                await asyncio.to_thread(merge_tier_overrides, body["account_tiers"])
        return {
            "ok": True,
            "node_id": os.environ.get("AGY_NODE", "standalone"),
            "port": PORT,
            "claims": get_active_claims(),
            "account_tiers": await asyncio.to_thread(load_tier_overrides),
            **state,
        }
    res = await asyncio.to_thread(
        sync_with_peers, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT, **state}
    )
    acc_res = await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
    return {"ok": True, "peers_result": res, "accounts_sync": acc_res}


@router.get("/cluster/select")
@router.post("/cluster/select")
async def cluster_select(node_priority: str | None = None) -> dict[str, Any]:
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    return await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        state.get("active_account"),
        node_priority=node_priority,
    )


@router.post("/cluster/rebalance")
@router.post("/api/cluster/rebalance")
async def cluster_rebalance(request: Request) -> dict[str, Any]:
    from agy_watchdog import is_auto_resume_enabled
    from config import CLI_DATA_DIR
    from remote_control_manager import restart_and_verify_remote_control
    from switch_resume import execute_switch_with_resume

    from routers.status import _get_remote_name, _schedule_quota_refresh, record_local_switch

    try:
        body = await request.json()
    except Exception:
        body = {}
    req_prio = str((body or {}).get("node_priority") or "").strip().lower() or None if isinstance(body, dict) else None
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    cur = state.get("active_account")
    selection = await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        cur,
        node_priority=req_prio,
    )
    target = selection.get("recommended")
    if not target or (cur and str(target).lower() == str(cur).lower()):
        return {"ok": True, "switched": False, "active_account": cur, **selection}
    auto_resume = await asyncio.to_thread(is_auto_resume_enabled)
    reason = str(selection.get("decision_reason") or "rebalance")
    sw, rc, resumed_ids = await execute_switch_with_resume(
        from_email=cur,
        target_email=str(target),
        reason=reason,
        acp_client=request.app.state.acp_client,
        cli_data_dir=CLI_DATA_DIR,
        switch_fn=switch_active_account,
        restart_rc_fn=lambda em: restart_and_verify_remote_control(
            _get_remote_name(), stop_first=True, expected_email=em
        ),
        record_switch_fn=record_local_switch,
        auto_resume=auto_resume,
    )
    if sw.get("ok") and not sw.get("skipped"):
        _schedule_quota_refresh()
        refreshed = await asyncio.to_thread(get_cached_accounts_snapshot)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": refreshed})
            await broadcast(
                {
                    "type": "account_switched",
                    "from": cur,
                    "to": str(target),
                    "reason": reason,
                    "resumed_chats_count": len(resumed_ids),
                    "resumed_session_ids": resumed_ids,
                    "compacted_session_ids": list(sw.get("compacted_session_ids") or []),
                    "compact_fallback": bool(sw.get("compact_fallback", False)),
                    "failed_session_ids": list(sw.get("failed_session_ids") or []),
                }
            )
    return {
        "ok": bool(sw.get("ok")),
        "switched": bool(sw.get("ok") and not sw.get("skipped")),
        "active_account": target if sw.get("ok") and not sw.get("skipped") else cur,
        "remote_control": rc,
        "resumed_chats_count": len(resumed_ids),
        "resumed_session_ids": resumed_ids,
        "compacted_session_ids": list(sw.get("compacted_session_ids") or []),
        "compact_fallback": bool(sw.get("compact_fallback", False)),
        "failed_session_ids": list(sw.get("failed_session_ids") or []),
        **selection,
    }


@router.post("/cluster/accounts-sync")
@router.get("/cluster/accounts-sync")
@router.post("/api/cluster/accounts-sync")
@router.get("/api/cluster/accounts-sync")
async def cluster_accounts_sync(request: Request) -> dict[str, Any]:
    if request.method == "POST":
        body = await request.json()
        if isinstance(body, dict) and "accounts" in body:
            imported = await asyncio.to_thread(import_accounts_map, ACCOUNTS_DIR, body["accounts"])
            return {"ok": True, "imported": imported}
        return await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
    accounts_map = await asyncio.to_thread(export_accounts_map)
    return {"ok": True, "accounts": accounts_map, "count": len(accounts_map)}


@router.post("/cluster/peers")
async def cluster_peers(request: Request) -> dict[str, Any]:
    body = await request.json()
    raw_peers = body.get("peers", []) if isinstance(body, dict) else []
    norm_peers: list[dict[str, Any]] = []
    for p in raw_peers:
        if isinstance(p, str) and p.strip():
            norm_peers.append({"url": p.strip()})
        elif isinstance(p, dict):
            norm_peers.append(p)
    saved = await asyncio.to_thread(save_peers, norm_peers)
    return {"ok": True, "peers": saved, "count": len(saved)}


@router.post("/cluster/integrations-sync")
@router.post("/api/cluster/integrations-sync")
async def cluster_integrations_sync(request: Request) -> dict[str, Any]:
    try:
        body = await request.json()
    except Exception:
        body = {}
    return {"ok": True, "synced": True, "received": bool(body)}
