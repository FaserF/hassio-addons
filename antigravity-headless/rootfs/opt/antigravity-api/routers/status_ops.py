"""Resume, recovery, vector sync, generation, orphan cleanup, and CLI update routes."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import subprocess
from typing import Any

from agy_generate_api import prune_orphaned_summaries, run_generate
from agy_watchdog import resume_conversation, set_auto_resume_enabled
from cli_updater import install_latest_cli
from config import CLI_DATA_DIR
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from quota_service import get_cached_accounts_snapshot, switch_active_account

logger = logging.getLogger("antigravity.routers.status")

router = APIRouter(tags=["status"])


@router.post("/resume")
async def api_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    conv_id = str((body or {}).get("conversation_id") or (body or {}).get("session_id") or "").strip() or None
    prompt = str((body or {}).get("prompt") or "").strip() or None
    return await asyncio.to_thread(
        resume_conversation, conv_id=conv_id, prompt=prompt, trigger="api", cli_data_dir=CLI_DATA_DIR
    )


@router.post("/config/auto-resume")
async def api_auto_resume(request: Request) -> dict[str, Any]:
    body = await request.json()
    enabled = bool((body or {}).get("enabled", True))
    res = await asyncio.to_thread(set_auto_resume_enabled, enabled)
    return {"ok": True, "auto_resume": bool(res)}


@router.post("/api/recovery/action")
async def api_recovery_action(request: Request) -> JSONResponse:
    """Handle manual escalation actions (resume | switch | cancel) from HA/Telegram."""
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    eng = getattr(request.app.state, "recovery_engine", None)
    if eng is None:
        return JSONResponse({"ok": False, "error": "recovery_engine_unavailable"}, status_code=503)
    session_id = str((body or {}).get("session_id") or "active").strip()
    action = str((body or {}).get("action") or "").strip().lower()
    res = eng.handle_manual_action(session_id, action)
    if not res.get("ok"):
        return JSONResponse(res, status_code=400)
    if action in ("resume", "switch"):
        from cluster_sync import select_best_account

        acp = request.app.state.acp_client
        snap = await asyncio.to_thread(get_cached_accounts_snapshot)

        def _do_switch() -> dict[str, Any]:
            sel = select_best_account(
                list(snap.get("accounts") or []),
                dict(snap.get("account_quotas") or {}),
                snap.get("active_account"),
            )
            tgt = sel.get("recommended")
            return switch_active_account(str(tgt)) if tgt else {"ok": False, "error": "no_candidate"}

        run_res = await eng.execute_acp_resume(
            acp,
            session_id,
            needs_switch=(action == "switch"),
            switch_fn=_do_switch if action == "switch" else None,
            quota_snapshot=snap if action == "switch" else None,
            cli_data_dir=CLI_DATA_DIR,
        )
        res["execution"] = run_res
    return JSONResponse(res)


@router.post("/config/vector-sync")
async def api_vector_sync(request: Request) -> dict[str, Any]:
    from routers.status import _collect_vector_memory_status

    body = await request.json()
    enabled = bool((body or {}).get("enabled", False))
    os.environ["AGY_VECTOR_SYNC_ENABLED"] = "true" if enabled else "false"
    status_info = await asyncio.to_thread(_collect_vector_memory_status)
    return {"ok": True, "vector_sync_enabled": enabled, "vector_memory": status_info}


@router.post("/api/vector/backfill")
async def api_vector_backfill(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    dry_run = bool((body or {}).get("dry_run", False))
    if not dry_run and os.environ.get("AGY_VECTOR_SYNC_ENABLED", "false").strip().lower() not in {
        "1",
        "true",
        "yes",
        "on",
    }:
        return JSONResponse({"ok": False, "error": "vector_sync_disabled"}, status_code=400)
    cmd = ["agy-vector-sync", "--backfill"]
    if dry_run:
        cmd.append("--dry-run")
    proc = await asyncio.to_thread(
        subprocess.run,
        cmd,
        capture_output=True,
        text=True,
        timeout=120,
        check=False,
    )
    try:
        payload = json.loads(proc.stdout) if proc.stdout.strip() else {"ok": proc.returncode == 0}
    except ValueError:
        payload = {"ok": proc.returncode == 0, "stdout": proc.stdout[:500], "stderr": proc.stderr[:500]}
    return JSONResponse(payload, status_code=200 if proc.returncode == 0 else 500)


@router.post("/api/generate")
async def api_generate(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    payload_in = body if isinstance(body, dict) else {}
    prompt = str(payload_in.get("prompt") or "").strip()
    if not prompt:
        return JSONResponse({"ok": False, "error": "missing_prompt"}, status_code=400)
    backend = str(payload_in.get("backend") or "auto").lower()
    sdk = request.app.state.sdk_runner
    if backend == "sdk" or (
        backend == "auto" and sdk.is_available() and not getattr(request.app.state.acp_client, "connected", False)
    ):
        res = await sdk.run_prompt(
            prompt,
            cwd=payload_in.get("cwd"),
            model=payload_in.get("model"),
        )
        return JSONResponse(res, status_code=200 if res.get("ok") else 500)
    code, payload = await asyncio.to_thread(run_generate, payload_in, CLI_DATA_DIR)
    return JSONResponse(payload, status_code=code)


@router.post("/api/cleanup-orphans")
async def api_cleanup_orphans() -> dict[str, Any]:
    return await asyncio.to_thread(prune_orphaned_summaries, CLI_DATA_DIR)


@router.post("/update")
@router.post("/update-cli")
@router.post("/api/update-cli")
async def api_update_cli(request: Request) -> JSONResponse:
    res = await asyncio.to_thread(install_latest_cli)
    audit = getattr(request.app.state, "audit_log", None)
    if res.get("ok"):
        res["cli_version"] = res.get("version")
        if audit is not None:
            audit.record("cli_update", "ok", {"version": res.get("version")})
    else:
        logger.warning("CLI update failed: %s", res.get("error") or "unknown error")
        if audit is not None:
            audit.record("cli_update", "error", {"error": str(res.get("error") or "unknown")})
    return JSONResponse(res, status_code=200 if res.get("ok") else 500)
