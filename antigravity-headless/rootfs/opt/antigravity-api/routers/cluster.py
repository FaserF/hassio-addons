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
    try:
        body = await request.json()
    except Exception:
        body = None
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    if isinstance(body, dict) and body.get("node_id"):
        await asyncio.to_thread(record_peer_snapshot, body)
        return {"ok": True, "node_id": os.environ.get("AGY_NODE", "standalone"), "port": PORT, **state}
    res = await asyncio.to_thread(
        sync_with_peers, {"node": os.environ.get("AGY_NODE", "standalone"), "port": PORT, **state}
    )
    acc_res = await asyncio.to_thread(sync_accounts_from_peers, ACCOUNTS_DIR)
    return {"ok": True, "peers_result": res, "accounts_sync": acc_res}


@router.get("/cluster/select")
@router.post("/cluster/select")
async def cluster_select() -> dict[str, Any]:
    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    return await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        state.get("active_account"),
    )


@router.post("/cluster/rebalance")
@router.post("/api/cluster/rebalance")
async def cluster_rebalance(request: Request) -> dict[str, Any]:
    from routers.status import _get_remote_name, _restart_remote_control_with_name, record_local_switch

    state = await asyncio.to_thread(get_cached_accounts_snapshot)
    cur = state.get("active_account")
    selection = await asyncio.to_thread(
        select_best_account,
        list(state.get("accounts") or []),
        dict(state.get("account_quotas") or {}),
        cur,
    )
    target = selection.get("recommended")
    if not target or (cur and str(target).lower() == str(cur).lower()):
        return {"ok": True, "switched": False, "active_account": cur, **selection}
    sw = await asyncio.to_thread(switch_active_account, str(target))
    if sw.get("ok"):
        record_local_switch(cur, str(target), str(selection.get("decision_reason") or "rebalance"), "switched")
        acp = request.app.state.acp_client
        if getattr(acp, "connected", False):
            await acp.restart()
        await asyncio.to_thread(_restart_remote_control_with_name, _get_remote_name(), True)
        refreshed = await asyncio.to_thread(get_cached_accounts_snapshot)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": refreshed})
    return {
        "ok": bool(sw.get("ok")),
        "switched": bool(sw.get("ok")),
        "active_account": target if sw.get("ok") else cur,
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
    norm_peers = [
        {"url": p.strip()} if isinstance(p, str) and p.strip() else p for p in raw_peers if isinstance(p, (str, dict))
    ]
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
