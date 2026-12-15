"""FastAPI entrypoint for Google Auth Hub."""

import asyncio
import logging
import os
import re
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from starlette.types import ASGIApp, Receive, Scope, Send

from .core.browser_auth import browser_service
from .core.callbacks import on_shared_key_acquired, on_token_acquired
from .core.constants import DEFAULT_PORT
from .core.findmy_service import validate_findmy_bundle
from .core.integrations_service import get_integration_version
from .core.state import state
from .core.supervisor import (
    auto_stop_inactivity_worker,
    get_addon_version,
    refresh_supervisor_cache,
    register_supervisor_discovery,
    update_activity_timestamp,
)
from .routers.auth import router as auth_router
from .routers.browser_live import router as browser_live_router
from .routers.findmy import router as findmy_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
_LOGGER = logging.getLogger("googlehome-addon")

browser_service.set_on_success_callback(on_token_acquired)
browser_service.set_on_shared_key_callback(on_shared_key_acquired)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Initialize Supervisor cache, discovery registration, Chromium CDP, and inactivity monitor."""
    _LOGGER.info("Starting Google Auth Hub...")
    await refresh_supervisor_cache()
    asyncio.create_task(register_supervisor_discovery())
    asyncio.create_task(browser_service.start_chromium())
    asyncio.create_task(auto_stop_inactivity_worker())
    yield


app = FastAPI(title="Google Auth Hub", lifespan=lifespan)


class IngressPrefixMiddleware:
    """Pure ASGI middleware to normalize Ingress subpath prefixes without BaseHTTPMiddleware stream bugs."""

    def __init__(self, asgi_app: ASGIApp) -> None:
        self.app = asgi_app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] == "http":
            update_activity_timestamp()
            path = re.sub(r"/+", "/", scope.get("path", "/") or "/")
            ingress_path = ""
            for raw_key, raw_val in scope.get("headers") or ():
                if raw_key.lower() == b"x-forwarded-prefix":
                    ingress_path = raw_val.decode("latin-1")
                    break
                if raw_key.lower() == b"x-ingress-path" and not ingress_path:
                    ingress_path = raw_val.decode("latin-1")
            if ingress_path:
                clean_prefix = re.sub(r"/+", "/", ingress_path).rstrip("/")
                if clean_prefix and path.startswith(clean_prefix):
                    path = path[len(clean_prefix) :] or "/"
                    path = re.sub(r"/+", "/", path)
            scope["path"] = path or "/"
        await self.app(scope, receive, send)


app.add_middleware(IngressPrefixMiddleware)


_BASE_DIR = os.path.dirname(__file__)
template_dir = (
    os.path.join(_BASE_DIR, "templates")
    if os.path.exists(os.path.join(_BASE_DIR, "templates"))
    else ("/opt/googlehome/app/templates" if os.path.exists("/opt/googlehome/app/templates") else "templates")
)
templates = Jinja2Templates(directory=template_dir)

static_dir = (
    os.path.join(_BASE_DIR, "static")
    if os.path.exists(os.path.join(_BASE_DIR, "static"))
    else ("/opt/googlehome/app/static" if os.path.exists("/opt/googlehome/app/static") else "static")
)
if os.path.exists(static_dir):
    app.mount("/static", StaticFiles(directory=static_dir), name="static")

app.include_router(auth_router)
app.include_router(browser_live_router)
app.include_router(findmy_router)


def _format_last_sync(last_sync_time: float | None) -> str:
    """Format elapsed time since last Home Assistant sync."""
    if not last_sync_time:
        return "—"
    diff = max(0, int(time.time() - last_sync_time))
    if diff < 5:
        return "Just now"
    if diff < 60:
        return f"{diff}s ago"
    if diff < 3600:
        return f"{diff // 60}m ago"
    return f"{diff // 3600}h ago"


@app.get("/", response_class=HTMLResponse)
@app.get("", response_class=HTMLResponse)
@app.get("/index.html", response_class=HTMLResponse)
async def get_index(request: Request) -> HTMLResponse:
    """Render Google Auth Hub Ingress Web UI."""
    root_path = (
        request.headers.get("X-Forwarded-Prefix")
        or request.headers.get("x-forwarded-prefix")
        or request.headers.get("X-Ingress-Path")
        or request.headers.get("x-ingress-path")
        or ""
    ).rstrip("/")
    findmy_validation = validate_findmy_bundle(
        email=state.email,
        master_token=state.master_token,
        shared_key=state.findmy_shared_key,
        adm_token=state.findmy_adm_token,
        owner_key=state.findmy_owner_key,
    )
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={
            "root_path": root_path,
            "addon_version": get_addon_version(),
            "integration_version": get_integration_version(),
            "email": state.email or "",
            "master_token": state.master_token or "",
            "is_logged_in": bool(state.master_token),
            "status": state.status,
            "last_error": state.last_error,
            "requests_count": state.requests_count,
            "last_sync": _format_last_sync(state.last_sync_time),
            "request_counts_by_type": state.request_counts_by_type,
            "last_interaction_type": state.last_interaction_type,
            "last_interaction_details": state.last_interaction_details,
            "findmy_adm_token": state.findmy_adm_token or "",
            "findmy_shared_key": state.findmy_shared_key or "",
            "findmy_owner_key": state.findmy_owner_key or "",
            "has_findmy_ready": bool(findmy_validation["ready_for_import"]),
            "findmy_bundle_json": findmy_validation["bundle_json"],
            "findmy_checks": findmy_validation["checks"],
        },
    )


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", str(DEFAULT_PORT)))
    uvicorn.run("app.main:app", host="0.0.0.0", port=port, log_level="info")
