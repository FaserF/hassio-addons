"""FastAPI Streamable HTTP adapter for FaserF Home Assistant Add-on MCP servers."""

import hmac
import logging
import os
import secrets
import uuid
from collections.abc import Callable
from pathlib import Path
from typing import Any

try:
    from .mcp_core import McpServerConfig, McpServerCore, extract_token, verify_token
except ImportError:
    from mcp_core import McpServerConfig, McpServerCore, extract_token, verify_token

_LOGGER = logging.getLogger(__name__)
_TOKEN_FILENAME = ".mcp_api_token"


def ensure_mcp_token(data_dir: Path | str, configured_token: str = "") -> str:
    """Return configured MCP API token, or load/generate a persistent token in data_dir."""
    token = (configured_token or "").strip()
    if token:
        return token
    target_dir = Path(data_dir)
    token_path = target_dir / _TOKEN_FILENAME
    try:
        if token_path.is_file():
            stored = token_path.read_text(encoding="utf-8").strip()
            if stored:
                return stored
    except OSError as err:
        _LOGGER.debug("Failed reading persisted MCP token at %s: %s", token_path, err)

    generated = secrets.token_urlsafe(32)
    try:
        target_dir.mkdir(parents=True, exist_ok=True)
        token_path.write_text(generated, encoding="utf-8")
        os.chmod(token_path, 0o600)
    except OSError as err:
        _LOGGER.warning("Could not persist generated MCP token at %s: %s", token_path, err)
    return generated


def build_fastapi_mcp_router(
    core: McpServerCore,
    config_provider: Callable[[], McpServerConfig],
    *,
    path: str = "/api/mcp",
) -> Any:
    """Build a FastAPI APIRouter exposing stateless MCP Streamable HTTP on ``path``.

    FastAPI is imported lazily so ``faserf-addon-sdk`` retains zero runtime dependencies.
    """
    from fastapi import APIRouter, Request
    from fastapi.responses import JSONResponse, Response

    router = APIRouter()

    def _verify_mcp_or_cluster_token(provided: str, expected: str) -> bool:
        if verify_token(provided, expected):
            return True
        if not provided:
            return False
        cluster_tok = (os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or "").strip()
        if not cluster_tok:
            try:
                from cluster_sync import CLUSTER_API_KEY

                cluster_tok = str(CLUSTER_API_KEY or "").strip()
            except ImportError:
                cluster_tok = ""
        if not cluster_tok:
            return False
        return hmac.compare_digest(provided.encode("utf-8"), cluster_tok.encode("utf-8"))

    def _auth_guard(request: Request) -> tuple[McpServerConfig | None, Response | None]:
        cfg = config_provider()
        if not cfg.enabled:
            return None, JSONResponse(
                {"error": "mcp_disabled", "message": "MCP server is disabled (opt-in)."},
                status_code=404,
            )
        provided = extract_token(request.headers, request.query_params)
        if not _verify_mcp_or_cluster_token(provided, cfg.api_token):
            return None, JSONResponse(
                {
                    "error": "unauthorized",
                    "message": "Invalid or missing MCP API token. Use Authorization: Bearer <token> or ?token=<token>.",
                },
                status_code=401,
                headers={"WWW-Authenticate": 'Bearer realm="mcp"'},
            )
        return cfg, None

    @router.post(path)
    async def mcp_post(request: Request) -> Response:
        cfg, err = _auth_guard(request)
        if err is not None or cfg is None:
            return err  # type: ignore[return-value]
        try:
            payload = await request.json()
        except Exception as exc:  # noqa: BLE001
            _LOGGER.debug("Invalid JSON received on MCP endpoint: %s", exc)
            return JSONResponse(
                {
                    "jsonrpc": "2.0",
                    "id": None,
                    "error": {"code": -32700, "message": "Parse error: invalid JSON"},
                },
                status_code=400,
            )
        result = await core.handle_jsonrpc(payload, read_only=cfg.read_only)
        if result is None:
            return Response(status_code=202)
        session_id = request.headers.get("mcp-session-id") or uuid.uuid4().hex
        return JSONResponse(
            result,
            status_code=200,
            headers={"Mcp-Session-Id": session_id},
        )

    @router.get(path)
    async def mcp_get(request: Request) -> Response:
        _cfg, err = _auth_guard(request)
        if err is not None:
            return err
        return JSONResponse(
            {
                "error": "method_not_allowed",
                "message": "Stateless Streamable HTTP MCP server accepts POST requests.",
            },
            status_code=405,
            headers={"Allow": "POST, DELETE"},
        )

    @router.delete(path)
    async def mcp_delete(request: Request) -> Response:
        _cfg, err = _auth_guard(request)
        if err is not None:
            return err
        return Response(status_code=204)

    return router
