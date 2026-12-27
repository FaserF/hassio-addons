"""FastAPI router for Colab Remote GPU, Goal Mode, and Auditable Action Log."""

from __future__ import annotations

import logging
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel

logger = logging.getLogger("antigravity.routers.blackice")
router = APIRouter(tags=["blackice"])


class RemoteGpuStartRequest(BaseModel):
    compute_units_remaining: float | None = None
    endpoint_url: str | None = None


class GoalStartRequest(BaseModel):
    objective: str
    done_when: list[str] = []
    turn_limit: int = 0
    stop_at: str | None = None


@router.get("/api/remote-gpu/status")
async def remote_gpu_status(request: Request) -> dict[str, Any]:
    return request.app.state.remote_gpu.get_status()


@router.post("/api/remote-gpu/settings")
async def remote_gpu_settings(request: Request) -> JSONResponse:
    body = await request.json()
    try:
        res = request.app.state.remote_gpu.update_settings(body if isinstance(body, dict) else {})
        request.app.state.audit_log.record("remote_gpu_settings", "ok", {"gpu": res["settings"]["gpu"]})
        return JSONResponse(res)
    except ValueError as exc:
        logger.warning("Remote GPU settings rejected: %s", exc)
        return JSONResponse({"ok": False, "error": "invalid_gpu_settings"}, status_code=400)


@router.post("/api/remote-gpu/start")
async def remote_gpu_start(request: Request, body: RemoteGpuStartRequest | None = None) -> JSONResponse:
    req = body or RemoteGpuStartRequest()
    try:
        res = request.app.state.remote_gpu.start(
            compute_units_remaining=req.compute_units_remaining,
            endpoint_url=req.endpoint_url,
        )
        request.app.state.audit_log.record("remote_gpu_start", "ok", {"gpu": res["settings"]["gpu"]})
        return JSONResponse(res)
    except ValueError as exc:
        logger.warning("Remote GPU start rejected: %s", exc)
        return JSONResponse({"ok": False, "error": "remote_gpu_start_failed"}, status_code=400)


@router.post("/api/remote-gpu/stop")
async def remote_gpu_stop(request: Request) -> dict[str, Any]:
    res = request.app.state.remote_gpu.stop(reason="manual")
    request.app.state.audit_log.record("remote_gpu_stop", "ok", {"reason": "manual"})
    return res


@router.get("/api/goals/status")
async def goals_status(request: Request) -> dict[str, Any]:
    return request.app.state.goal_manager.status()


@router.post("/api/goals/start")
async def goals_start(request: Request, body: GoalStartRequest) -> JSONResponse:
    try:
        res = request.app.state.goal_manager.start(
            objective=body.objective,
            done_when=body.done_when,
            turn_limit=body.turn_limit,
            stop_at=body.stop_at,
        )
        request.app.state.audit_log.record("goal_start", "ok", {"objective": body.objective[:120]})
        return JSONResponse(res)
    except ValueError as exc:
        logger.warning("Goal start rejected: %s", exc)
        return JSONResponse({"ok": False, "error": "invalid_goal"}, status_code=400)


@router.post("/api/goals/pause")
async def goals_pause(request: Request) -> dict[str, Any]:
    res = request.app.state.goal_manager.pause()
    request.app.state.audit_log.record("goal_pause", "ok")
    return res


@router.post("/api/goals/resume")
async def goals_resume(request: Request) -> JSONResponse:
    try:
        res = request.app.state.goal_manager.resume()
        request.app.state.audit_log.record("goal_resume", "ok")
        return JSONResponse(res)
    except ValueError as exc:
        logger.warning("Goal resume rejected: %s", exc)
        return JSONResponse({"ok": False, "error": "goal_resume_failed"}, status_code=400)


@router.post("/api/goals/clear")
async def goals_clear(request: Request) -> dict[str, Any]:
    res = request.app.state.goal_manager.clear()
    request.app.state.audit_log.record("goal_clear", "ok")
    return res


@router.get("/api/audit")
async def audit_recent(request: Request, limit: int = 100) -> dict[str, Any]:
    items = request.app.state.audit_log.recent(limit=max(1, min(limit, 500)))
    return {"ok": True, "entries": items, "count": len(items)}
