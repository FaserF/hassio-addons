"""Unified FastAPI + Uvicorn entrypoint for Antigravity Headless."""

from __future__ import annotations

import logging
import os
from typing import Any

import config as _cfg  # noqa: F401 - ensures sys.path includes mobile/bin dirs
from auth import build_auth_router, create_auth_manager, is_bearer_authorized, is_request_authorized
from config import PORT
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse, Response
from main_lifespan import _supervised_loop, lifespan  # noqa: F401
from routers.a2a import router as a2a_router
from routers.blackice import router as blackice_router
from routers.cluster import router as cluster_router
from routers.fleet_ops import router as fleet_ops_router
from routers.hub_proxy import router as hub_proxy_router
from routers.logs import install_backend_ring_buffer
from routers.logs import router as logs_router
from routers.mcp import build_mcp_router
from routers.mission_control import router as mission_control_router
from routers.quotanap import router as quotanap_router
from routers.runtime import router as runtime_router
from routers.scrum import router as scrum_router
from routers.scrum_inbox import router as scrum_inbox_router
from routers.sessions import router as sessions_router
from routers.status import router as status_router
from routers.ttyd_proxy import router as ttyd_router
from routers.usage import router as usage_router

logging.basicConfig(
    level=os.environ.get("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger("antigravity.api")
install_backend_ring_buffer()


def create_app() -> FastAPI:
    """Create and configure the unified FastAPI application."""
    app = FastAPI(
        title="Antigravity Headless API",
        version=os.environ.get("APP_VERSION", "2.0.0"),
        lifespan=lifespan,
    )
    auth_mgr = create_auth_manager()
    app.state.auth_manager = auth_mgr

    @app.middleware("http")
    async def auth_middleware(request: Request, call_next: Any) -> Response:
        if is_bearer_authorized(request, auth_mgr):
            return await call_next(request)
        if not is_request_authorized(request, auth_mgr):
            if not auth_mgr.should_redirect_to_oidc(request.method, request.url.path):
                return JSONResponse({"ok": False, "error": "unauthorized"}, status_code=401)
            if auth_mgr.config.oidc_enabled and auth_mgr.config.oidc_seamless_sso:
                return RedirectResponse(url=f"/auth/oidc/login?next={request.url.path}", status_code=302)
            return JSONResponse({"ok": False, "error": "authentication_required"}, status_code=401)
        return await call_next(request)

    app.include_router(build_auth_router(auth_mgr))
    app.include_router(a2a_router)
    app.include_router(status_router)
    app.include_router(cluster_router)
    app.include_router(fleet_ops_router)
    app.include_router(scrum_router)
    app.include_router(scrum_inbox_router)
    app.include_router(sessions_router)
    app.include_router(runtime_router)
    app.include_router(usage_router)
    app.include_router(quotanap_router)
    app.include_router(blackice_router)
    app.include_router(ttyd_router)
    app.include_router(hub_proxy_router)
    app.include_router(logs_router)
    app.include_router(mission_control_router)
    app.include_router(build_mcp_router(app))

    @app.get("/", response_class=HTMLResponse)
    async def index() -> Response:
        return HTMLResponse(
            "<!doctype html><html><head><meta charset='utf-8'><title>Antigravity Headless API</title></head>"
            "<body style='font-family:system-ui,sans-serif;padding:2rem;background:#0b1020;color:#e6edf7'>"
            "<h1>Antigravity Headless (Headless API)</h1>"
            "<p>UI is managed centrally via the Home Assistant <strong>Antigravity</strong> integration panel.</p>"
            "<ul>"
            "<li><a style='color:#60a5fa' href='/health'>/health</a></li>"
            "<li><a style='color:#60a5fa' href='/docs'>/docs (OpenAPI)</a></li>"
            "<li><a style='color:#60a5fa' href='/terminal/'>/terminal/ (Web Terminal)</a></li>"
            "</ul></body></html>"
        )

    return app


app = create_app()

if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=PORT, log_level=os.environ.get("LOG_LEVEL", "info").lower())
