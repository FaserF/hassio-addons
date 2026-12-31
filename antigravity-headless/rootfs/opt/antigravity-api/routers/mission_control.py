"""Read-only /api/mission-control endpoints backed by faserf-agy-suite v1.6 observer."""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

from fastapi import APIRouter
from fastapi.responses import JSONResponse

from routers.runtime_paths import safe_workspace_cwd

router = APIRouter(tags=["mission-control"])


def _load_suite_module(mod_name: str) -> Any | None:
    gemini_dir = Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini"))
    suite_scripts = gemini_dir / "config" / "plugins" / "faserf-agy-suite" / "scripts"
    if suite_scripts.is_dir() and str(suite_scripts) not in sys.path:
        sys.path.insert(0, str(suite_scripts))
    try:
        return __import__(mod_name)
    except ImportError:
        return None


def _resolve_cwd(cwd: str) -> str:
    default_cwd = os.environ.get("AGY_WORK_DIR", "/homeassistant")
    try:
        resolved_str = os.path.realpath(str(safe_workspace_cwd((cwd or "").strip(), default_cwd)))
    except (ValueError, OSError):
        return os.getcwd()
    roots = (os.path.realpath(str(Path.home())), "/tmp", "/var/tmp", os.path.realpath(default_cwd))
    if any(resolved_str == r or resolved_str.startswith(r + os.sep) for r in roots):
        return resolved_str if os.path.isdir(resolved_str) else os.getcwd()
    return os.getcwd()


@router.get("/api/mission-control")
async def get_mission_control(cwd: str = "") -> JSONResponse:
    """Return Live Swarm Mission Control snapshot (native /swarm, /fswarm, reviews & worktrees)."""
    mod = _load_suite_module("native_swarm_observer")
    if mod is None:
        return JSONResponse({"ok": False, "error": "faserf_agy_suite_unavailable"}, status_code=503)
    snap = mod.build_mission_control_snapshot(_resolve_cwd(cwd))
    return JSONResponse(snap)


@router.get("/api/mission-control/recap")
async def get_session_recap(cwd: str = "") -> JSONResponse:
    """Return concise 2-sentence session recap and copyable Preserve: compaction block."""
    mod = _load_suite_module("session_recap")
    if mod is None:
        return JSONResponse({"ok": False, "error": "faserf_agy_suite_unavailable"}, status_code=503)
    return JSONResponse(mod.build_session_recap(_resolve_cwd(cwd)))
