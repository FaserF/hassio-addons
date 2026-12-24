"""FastAPI router exposing public AgentCard discovery and JSON-RPC 2.0 A2A endpoints."""

from __future__ import annotations

import asyncio
import logging
import os
import platform
from typing import Any

from a2a_core import A2ADispatcher, build_agent_card
from cli_history import count_active_cli_runs, list_sessions
from config import CLI_DATA_DIR, PORT
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from hardware_probe import collect_hardware_metrics
from prompt_runner import execute_node_prompt
from quota_service import get_cached_accounts_snapshot

logger = logging.getLogger("antigravity.routers.a2a")

router = APIRouter(tags=["a2a"])


def _node_capabilities() -> list[str]:
    raw = os.environ.get("AGY_NODE_CAPABILITIES", "").strip()
    if raw:
        return [c.strip() for c in raw.split(",") if c.strip()]
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    runtime = os.environ.get("AGY_RUNTIME", "antigravity-headless")
    node = os.environ.get("AGY_NODE", platform.node()).lower()
    caps = ["antigravity", "a2a", runtime, arch]
    if node in ("ha", "homeassistant") or os.environ.get("SUPERVISOR_TOKEN"):
        caps.extend(["home-assistant", "supervisor"])
    return caps


def _build_node_card(base_url: str, *, hw: dict[str, Any], active_runs: int, quota_ok: bool) -> dict[str, Any]:
    node_name = os.environ.get("AGY_REMOTE_NAME") or os.environ.get("AGY_NODE") or platform.node()
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    return build_agent_card(
        name=f"Antigravity Headless ({node_name})",
        description="Autonomous headless Antigravity coding & Home Assistant node supporting A2A JSON-RPC 2.0.",
        url=base_url,
        version=os.environ.get("APP_VERSION", "1.5.1"),
        capabilities=_node_capabilities(),
        metadata={
            "node": os.environ.get("AGY_NODE", platform.node()),
            "remote_name": node_name,
            "runtime": os.environ.get("AGY_RUNTIME", "antigravity-headless"),
            "arch": arch,
            "active_runs": active_runs,
            "quota_available": quota_ok,
            "hardware": {
                "cpu_count": hw.get("cpu_count"),
                "cpu_load_pct": hw.get("cpu_load_pct"),
                "ram_free_mb": hw.get("ram_free_mb"),
                "ram_total_mb": hw.get("ram_total_mb"),
                "ram_used_pct": hw.get("ram_used_pct"),
                "disk_free_gb": hw.get("disk_free_gb"),
                "battery_pct": hw.get("battery_pct"),
                "on_battery": hw.get("on_battery"),
                "thermal_c": hw.get("thermal_c"),
            },
        },
    )


async def _gather_card(base_url: str) -> dict[str, Any]:
    work_dir = os.environ.get("AGY_WORK_DIR", "/")
    hw = await asyncio.to_thread(collect_hardware_metrics, work_dir)
    active_cnt, _active_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
    snap = await asyncio.to_thread(get_cached_accounts_snapshot)
    quota_ok = bool(snap.get("healthy_accounts", 0) > 0) or (
        bool(snap.get("authenticated"))
        and not bool(snap.get("quota_exhausted"))
        and bool(snap.get("tos_healthy", True))
    )
    return _build_node_card(base_url, hw=hw, active_runs=active_cnt, quota_ok=quota_ok)


async def _gather_status(app_state: Any) -> dict[str, Any]:
    work_dir = os.environ.get("AGY_WORK_DIR", "/")
    hw = await asyncio.to_thread(collect_hardware_metrics, work_dir)
    active_cnt, active_ids = await asyncio.to_thread(count_active_cli_runs, CLI_DATA_DIR)
    acp = getattr(app_state, "acp_client", None)
    acp_running = bool(getattr(acp, "is_running", False))
    snap = await asyncio.to_thread(get_cached_accounts_snapshot)
    quota_ok = bool(snap.get("healthy_accounts", 0) > 0) or (
        bool(snap.get("authenticated"))
        and not bool(snap.get("quota_exhausted"))
        and bool(snap.get("tos_healthy", True))
    )
    return {
        "ok": True,
        "node": os.environ.get("AGY_NODE", platform.node()),
        "running": acp_running or active_cnt > 0,
        "agents_running": (1 if acp_running else 0) + active_cnt,
        "active_session_ids": active_ids,
        "quota_available": quota_ok,
        "hardware": hw,
    }


def _get_dispatcher(app: Any, base_url: str) -> A2ADispatcher:
    dispatcher: A2ADispatcher | None = getattr(app.state, "a2a_dispatcher", None)
    if dispatcher is None:

        async def _list_sess(params: dict[str, Any]) -> dict[str, Any]:
            limit = int(params.get("limit") or 50)
            q = str(params.get("q") or params.get("query") or "")
            return await asyncio.to_thread(list_sessions, query=q, limit=limit)

        dispatcher = A2ADispatcher(
            card_provider=lambda: _gather_card(base_url),
            status_provider=lambda: _gather_status(app.state),
            sessions_provider=_list_sess,
            prompt_executor=lambda body: execute_node_prompt(app.state, body),
        )
        app.state.a2a_dispatcher = dispatcher
    return dispatcher


@router.get("/.well-known/agent.json")
@router.get("/.well-known/agent-card.json")
async def well_known_agent_card(request: Request) -> JSONResponse:
    base_url = str(request.base_url).rstrip("/") or f"http://127.0.0.1:{PORT}"
    card = await _gather_card(base_url)
    return JSONResponse(card)


@router.post("/a2a")
@router.post("/api/a2a")
async def a2a_jsonrpc(request: Request) -> JSONResponse:
    try:
        payload = await request.json()
    except Exception as exc:
        logger.debug("Invalid A2A JSON payload: %s", exc)
        return JSONResponse(
            {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error: invalid JSON"}},
            status_code=400,
        )
    base_url = str(request.base_url).rstrip("/") or f"http://127.0.0.1:{PORT}"
    dispatcher = _get_dispatcher(request.app, base_url)
    result = await dispatcher.handle(payload)
    return JSONResponse(result)
