"""FastAPI router mounting the opt-in Antigravity Headless MCP server at /api/mcp."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

from config import OPTIONS_FILE
from mcp_tools import build_agy_addon_mcp_core

try:
    from faserf_addon_sdk.mcp_core import McpServerConfig  # type: ignore[import-not-found]
    from faserf_addon_sdk.mcp_server import build_fastapi_mcp_router, ensure_mcp_token  # type: ignore[import-not-found]
except ImportError:
    from mcp_core import McpServerConfig
    from mcp_server import build_fastapi_mcp_router, ensure_mcp_token


def _read_bool(raw: Any, default: bool = False) -> bool:
    if isinstance(raw, bool):
        return raw
    if raw is None:
        return default
    return str(raw).strip().lower() in {"1", "true", "yes", "on"}


def _load_runtime_options() -> dict[str, Any]:
    if not OPTIONS_FILE.is_file():
        return {}
    try:
        data = json.loads(OPTIONS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError):
        return {}


def get_mcp_config() -> McpServerConfig:
    """Resolve opt-in MCP configuration dynamically from env vars and /data/options.json."""
    opts = _load_runtime_options()
    enabled_env = os.environ.get("MCP_ENABLED")
    enabled = _read_bool(enabled_env if enabled_env is not None else opts.get("mcp_enabled"), False)
    ro_env = os.environ.get("MCP_READ_ONLY")
    read_only = _read_bool(ro_env if ro_env is not None else opts.get("mcp_read_only"), False)
    raw_token = str(os.environ.get("MCP_API_TOKEN") or opts.get("mcp_api_token") or "").strip()
    data_dir = Path(os.environ.get("DATA_DIR", "/data"))
    api_token = ensure_mcp_token(data_dir, raw_token) if enabled else raw_token
    return McpServerConfig(enabled=enabled, api_token=api_token, read_only=read_only, path="/api/mcp")


def build_mcp_router(app: Any) -> Any:
    """Build the FastAPI APIRouter for /api/mcp bound to ``app.state``."""
    core = build_agy_addon_mcp_core(lambda: app.state)
    return build_fastapi_mcp_router(core, get_mcp_config, path="/api/mcp")
