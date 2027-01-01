"""FastAPI router exposing QuotaNap status, circuit breakers, and manual controls."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Request
from pydantic import BaseModel

router = APIRouter(prefix="/api/quotanap", tags=["quotanap"])


class CheckpointRequest(BaseModel):
    goal: str | None = None
    current_phase: str = "checkpoint"
    next_action: str = "Resume after quota reset or account rotation"
    reason: str = "manual"


def _get_engine(request: Request) -> Any:
    return getattr(request.app.state, "quotanap_engine", None)


@router.get("/status")
async def quotanap_status(request: Request) -> dict[str, Any]:
    engine = _get_engine(request)
    if engine is None:
        return {"enabled": False, "traffic_light": "green", "breaker_reason": ""}
    return engine.to_status_dict()


@router.post("/checkpoint")
async def quotanap_checkpoint(request: Request, body: CheckpointRequest | None = None) -> dict[str, Any]:
    engine = _get_engine(request)
    if engine is None:
        return {"ok": False, "error": "QuotaNap engine not initialized"}
    req = body or CheckpointRequest()
    res = engine.trigger_checkpoint(
        goal=req.goal,
        current_phase=req.current_phase,
        next_action=req.next_action,
        reason=req.reason,
    )
    return {"ok": True, **res, "status": engine.to_status_dict()}


@router.post("/poll")
async def quotanap_poll(request: Request) -> dict[str, Any]:
    import asyncio

    engine = _get_engine(request)
    if engine is None:
        return {"ok": False, "error": "QuotaNap engine not initialized"}
    from quota_service import probe_all_accounts_quota

    quotas = await asyncio.to_thread(probe_all_accounts_quota, force=True)
    g5 = quotas.get("gemini_rem")
    gw = quotas.get("gemini_weekly_rem")
    rem_5h = float(g5) * 100.0 if isinstance(g5, (int, float)) else None
    rem_wk = float(gw) * 100.0 if isinstance(gw, (int, float)) else None
    engine.record_quota_sample(
        remaining_5h_pct=rem_5h,
        remaining_weekly_pct=rem_wk,
        account=str(quotas.get("active_account") or "") or None,
    )
    return {"ok": True, "status": engine.to_status_dict()}


@router.post("/resume")
async def quotanap_resume(request: Request) -> dict[str, Any]:
    engine = _get_engine(request)
    if engine is None:
        return {"ok": False, "error": "QuotaNap engine not initialized"}
    from quotanap_engine import read_handoff

    handoff = read_handoff(engine.workspace)
    return {"ok": True, "handoff": handoff, "status": engine.to_status_dict()}


@router.get("/handoff")
async def quotanap_handoff(request: Request) -> dict[str, Any]:
    engine = _get_engine(request)
    if engine is None:
        return {"handoff": None}
    from quotanap_engine import read_handoff

    return {"handoff": read_handoff(engine.workspace)}
