"""Lightweight CDP interactive live-browser API routes for Ingress fallback."""

import logging
from typing import Any

from fastapi import APIRouter, HTTPException, Security
from pydantic import BaseModel

from ..core.browser_auth import browser_service
from ..core.constants import ALLOWED_BROWSER_TARGETS
from ..core.state import state
from ..core.supervisor import require_auth

_LOGGER = logging.getLogger("googlehome-addon.browser_live")

router = APIRouter(dependencies=[Security(require_auth)])


class ClickRequest(BaseModel):
    x: float
    y: float


class TypeRequest(BaseModel):
    text: str


class KeyRequest(BaseModel):
    key: str


class ScrollRequest(BaseModel):
    x: float = 210.0
    y: float = 380.0
    delta_y: float = 200.0


class OpenTargetRequest(BaseModel):
    target: str


@router.get("/api/browser/screenshot")
@router.get("/api/v1/browser/screenshot")
async def get_browser_screenshot() -> dict[str, Any]:
    """Capture live Chromium screenshot + interactive session state."""
    shot = await browser_service.cdp.capture_screenshot_jpeg(quality=70)
    if not shot:
        return {
            "available": False,
            "image_b64": None,
            "width": 420,
            "height": 760,
            "url": "",
            "title": "",
            "auth_step": browser_service.auth_step,
            "extraction_step": browser_service.extraction_step,
            "interactive_needed": browser_service.interactive_needed,
            "interactive_reason": browser_service.interactive_reason,
            "is_logged_in": bool(state.master_token),
            "has_shared_key": bool(state.findmy_shared_key),
        }
    return {
        "available": True,
        **shot,
        "auth_step": browser_service.auth_step,
        "extraction_step": browser_service.extraction_step,
        "interactive_needed": browser_service.interactive_needed,
        "interactive_reason": browser_service.interactive_reason,
        "is_logged_in": bool(state.master_token),
        "has_shared_key": bool(state.findmy_shared_key),
    }


@router.post("/api/browser/click")
@router.post("/api/v1/browser/click")
async def post_browser_click(req: ClickRequest) -> dict[str, bool]:
    """Dispatch mouse click inside Chromium viewport."""
    ok = await browser_service.cdp.dispatch_click(req.x, req.y)
    return {"success": ok}


@router.post("/api/browser/type")
@router.post("/api/v1/browser/type")
async def post_browser_type(req: TypeRequest) -> dict[str, bool]:
    """Insert text into focused element inside Chromium."""
    ok = await browser_service.cdp.dispatch_text(req.text)
    return {"success": ok}


@router.post("/api/browser/key")
@router.post("/api/v1/browser/key")
async def post_browser_key(req: KeyRequest) -> dict[str, bool]:
    """Dispatch allowlisted special keyboard key to Chromium."""
    ok = await browser_service.cdp.dispatch_key(req.key)
    if not ok:
        raise HTTPException(status_code=400, detail=f"Unsupported key '{req.key}'")
    return {"success": True}


@router.post("/api/browser/scroll")
@router.post("/api/v1/browser/scroll")
async def post_browser_scroll(req: ScrollRequest) -> dict[str, bool]:
    """Dispatch mouse wheel scroll inside Chromium."""
    ok = await browser_service.cdp.dispatch_scroll(req.x, req.y, req.delta_y)
    return {"success": ok}


@router.post("/api/browser/open")
@router.post("/api/v1/browser/open")
async def post_browser_open(req: OpenTargetRequest) -> dict[str, Any]:
    """Navigate Chromium strictly to an allowlisted Google auth/unlock flow."""
    target = req.target.strip()
    if target not in ALLOWED_BROWSER_TARGETS:
        raise HTTPException(
            status_code=400,
            detail=f"Target '{target}' not allowed. Expected one of: {', '.join(ALLOWED_BROWSER_TARGETS)}",
        )
    opened = await browser_service.open_allowed_target(
        target,
        email=state.email,
        master_token=state.master_token,
    )
    return {"success": True, "target": opened}
