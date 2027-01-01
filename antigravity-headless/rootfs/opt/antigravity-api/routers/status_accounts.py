"""Account quota, rotation, pin, alias, cleanup, export, and login routes."""

from __future__ import annotations

import asyncio
import logging
import os
from pathlib import Path
from typing import Any

from agy_quota_probe import load_family_config, save_family_config
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from login_manager import LoginManager
from quota_service import (
    get_cached_accounts_snapshot,
    logout_active_account,
    probe_all_accounts_quota,
    rotate_active_account,
    switch_active_account,
)

logger = logging.getLogger("antigravity.routers.status_accounts")
router = APIRouter(tags=["status"])


@router.get("/accounts/quotas")
@router.get("/api/accounts/quotas")
async def accounts_quotas(request: Request, force: int = 0) -> dict[str, Any]:
    data = await asyncio.to_thread(probe_all_accounts_quota, force=bool(force))
    broadcast = getattr(request.app.state, "broadcast", None)
    if callable(broadcast) and force:
        await broadcast({"type": "accounts_quota", "data": data})
    return data


@router.post("/switch")
@router.post("/api/accounts/switch")
async def api_switch_account(request: Request) -> JSONResponse:
    from agy_watchdog import is_auto_resume_enabled
    from config import CLI_DATA_DIR

    from routers import status as st

    if str(request.headers.get("X-Agy-Auto-Switch-Claim") or "").lower() == "true":
        st.record_ha_control_heartbeat()
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    email = (
        str((body or {}).get("account") or (body or {}).get("email") or "").strip() if isinstance(body, dict) else ""
    )
    if not email:
        return JSONResponse({"ok": False, "error": "missing_email"}, status_code=400)
    auto_resume = (
        bool(body["auto_resume"])
        if isinstance(body, dict) and "auto_resume" in body and body["auto_resume"] is not None
        else await asyncio.to_thread(is_auto_resume_enabled)
    )
    auto_resume_compact = (
        bool(body["auto_resume_compact"])
        if isinstance(body, dict) and "auto_resume_compact" in body and body["auto_resume_compact"] is not None
        else None
    )
    compact_threshold_kb = (
        max(50, min(1000, int(body["auto_resume_compact_kb"])))
        if isinstance(body, dict) and body.get("auto_resume_compact_kb") is not None
        else 150
    )
    acp = request.app.state.acp_client
    prev_email = (st._LAST_QUOTAS or {}).get("active_account")
    reason = str((body or {}).get("reason") or "manual_or_ha_switch").strip() or "manual_or_ha_switch"
    force_switch = bool(body.get("force", False)) if isinstance(body, dict) and "force" in body else False
    req_family = str((body or {}).get("model_family") or "").strip().lower() if isinstance(body, dict) else ""
    req_override = (body or {}).get("model_override") if isinstance(body, dict) else None
    if req_family in {"gemini", "claude"}:
        os.environ["AGY_ACTIVE_MODEL_FAMILY"] = req_family
        if req_family == "claude" and req_override:
            os.environ["AGY_ACTIVE_MODEL_OVERRIDE"] = str(req_override).strip()
        else:
            os.environ.pop("AGY_ACTIVE_MODEL_OVERRIDE", None)
    from remote_control_manager import restart_and_verify_remote_control
    from switch_resume import execute_switch_with_resume

    manual_allowed = reason in {"manual_select", "pin_switch", "preferred_account_return"}
    collision_info: dict[str, Any] = {}
    node_id = os.environ.get("AGY_NODE", "standalone")
    try:
        from cluster_claims import claim_local_account, release_local_claim
        from cluster_sync import find_peer_collision

        snap = await asyncio.to_thread(get_cached_accounts_snapshot)
        collision_info = await asyncio.to_thread(
            find_peer_collision,
            email,
            list(snap.get("accounts") or []),
            dict(snap.get("account_quotas") or {}),
            include_idle=True,
        )
        if (
            collision_info.get("colliding")
            and collision_info.get("has_free_alternative")
            and not force_switch
            and not manual_allowed
        ):
            return JSONResponse(
                {
                    "ok": False,
                    "error": "account_in_use_on_peer",
                    "peer_nodes": collision_info.get("peer_nodes") or [],
                    "family_members": collision_info.get("family_members") or [],
                    "hint": "Use force=true or pick a free account.",
                },
                status_code=409,
            )
        claim_local_account(email, node_id, ttl=300.0)
    except Exception as exc:  # noqa: BLE001
        logger.debug("Pre-switch collision check skipped: %s", exc)
        claim_local_account = None  # type: ignore[assignment]
        release_local_claim = None  # type: ignore[assignment]

    res, rc, resumed_ids = await execute_switch_with_resume(
        from_email=prev_email,
        target_email=email,
        reason=reason,
        acp_client=acp,
        cli_data_dir=CLI_DATA_DIR,
        switch_fn=switch_active_account,
        restart_rc_fn=lambda em: restart_and_verify_remote_control(
            st._get_remote_name(), stop_first=True, expected_email=em
        ),
        record_switch_fn=st.record_local_switch,
        auto_resume=auto_resume,
        auto_resume_compact=auto_resume_compact,
        compact_threshold_kb=compact_threshold_kb,
        force=force_switch,
    )
    if not res.get("ok") and callable(release_local_claim):
        release_local_claim(node_id)
    if res.get("ok") and collision_info.get("colliding"):
        res["collision_warning"] = collision_info.get("peer_nodes") or []
    if res.get("ok") and not res.get("skipped"):
        if qn := getattr(request.app.state, "quotanap_engine", None):
            qn.reset_account_baseline(email)
        res["remote_control"] = rc
        res["remote_control_restarted"] = bool(rc.get("ok"))
        res["resumed_chats_count"] = len(resumed_ids)
        res["resumed_session_ids"] = resumed_ids
        res["active_model_family"] = os.environ.get("AGY_ACTIVE_MODEL_FAMILY", "gemini")
        res["active_model_override"] = os.environ.get("AGY_ACTIVE_MODEL_OVERRIDE") or None
        failed_ids = list(res.get("failed_session_ids") or [])
        failed_sessions = list(res.get("failed_sessions") or [])
        data = await asyncio.to_thread(get_cached_accounts_snapshot)
        st._LAST_QUOTAS = data
        st._schedule_quota_refresh()
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
            await broadcast(
                {
                    "type": "account_switched",
                    "from": prev_email,
                    "to": email,
                    "reason": reason,
                    "resumed_chats_count": len(resumed_ids),
                    "resumed_session_ids": resumed_ids,
                    "compacted_session_ids": list(res.get("compacted_session_ids") or []),
                    "compact_fallback": bool(res.get("compact_fallback", False)),
                    "failed_session_ids": failed_ids,
                }
            )
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record(
                "account_switch",
                "warn" if (not rc.get("ok") or failed_ids) else "ok",
                {
                    "from": prev_email,
                    "account": email,
                    "reason": reason,
                    "caller": request.client.host if request.client else None,
                    "rc_ok": bool(rc.get("ok")),
                    "resumed_chats_count": len(resumed_ids),
                    "failed_session_ids": failed_ids,
                    "failed_sessions": failed_sessions[:5],
                },
            )
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.get("/api/accounts/pin")
async def api_get_account_pin() -> dict[str, Any]:
    from account_policy import load_account_policy
    from remote_control_manager import get_remote_control_health

    return {"ok": True, "policy": load_account_policy(), "remote_control": get_remote_control_health()}


@router.post("/api/accounts/pin")
async def api_set_account_pin(request: Request) -> JSONResponse:
    from account_policy import save_account_policy
    from remote_control_manager import restart_and_verify_remote_control

    from routers import status as st

    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    pref = str(body.get("preferred_account") or body.get("account") or body.get("email") or "").strip()
    mode = str(body.get("pin_mode") or ("auto_return" if pref else "off")).strip().lower()
    switch_now = bool(body.get("switch_now", bool(pref)))
    try:
        policy = await asyncio.to_thread(save_account_policy, pref, mode)
    except ValueError as exc:
        logger.warning("Account pin update rejected: %s", exc)
        return JSONResponse({"ok": False, "error": "invalid_account_policy"}, status_code=400)
    payload: dict[str, Any] = {"ok": True, "policy": policy}
    if switch_now and pref:
        sw = await asyncio.to_thread(switch_active_account, pref)
        payload["switch"] = sw
        if sw.get("ok"):
            st.record_local_switch((st._LAST_QUOTAS or {}).get("active_account"), pref, "pin_switch", "switched")
            acp = request.app.state.acp_client
            if getattr(acp, "connected", False):
                await acp.restart()
            rc = await asyncio.to_thread(
                restart_and_verify_remote_control, st._get_remote_name(), stop_first=True, expected_email=pref
            )
            payload["remote_control"] = rc
            payload["ok"] = bool(rc.get("ok"))
        else:
            payload["ok"] = False
    return JSONResponse(payload, status_code=200 if payload["ok"] else 500)


@router.post("/api/accounts/rotate")
async def api_rotate_account(request: Request) -> JSONResponse:
    from routers import status as st

    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    force = bool(body.get("force", False)) if isinstance(body, dict) else False
    res = await asyncio.to_thread(rotate_active_account, force=force)
    if res.get("ok"):
        acp = request.app.state.acp_client
        if getattr(acp, "connected", False):
            await acp.restart()
        await asyncio.to_thread(st._restart_remote_control_with_name, st._get_remote_name(), True)
        data = await asyncio.to_thread(get_cached_accounts_snapshot)
        st._LAST_QUOTAS = data
        st._schedule_quota_refresh()
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record("account_rotate", "ok", {"account": res.get("active_account")})
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.post("/api/accounts/alias")
async def api_set_account_alias(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    query = str(body.get("query") or body.get("account") or body.get("email") or "").strip()
    alias = body.get("alias")
    if not query:
        return JSONResponse({"ok": False, "error": "missing_query"}, status_code=400)
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        if alias is None or str(alias).strip() == "":
            res = await asyncio.to_thread(agy_auth_client.clear_alias, query)
        else:
            res = await asyncio.to_thread(agy_auth_client.set_alias, query, str(alias).strip())
        return JSONResponse({"ok": True, **res})
    except Exception as exc:
        logger.warning("Account alias update failed: %s", exc)
        return JSONResponse({"ok": False, "error": "alias_update_failed"}, status_code=400)


@router.post("/api/accounts/clean")
async def api_clean_accounts(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    dry_run = bool(body.get("dry_run", False)) if isinstance(body, dict) else False
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        res = await asyncio.to_thread(agy_auth_client.clean, dry_run=dry_run)
        return JSONResponse({"ok": True, **res})
    except Exception as exc:
        logger.warning("Account cleanup failed: %s", exc)
        return JSONResponse({"ok": False, "error": "account_cleanup_failed"}, status_code=400)


@router.post("/api/accounts/export")
async def api_export_accounts(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        body = {}
    queries = body.get("queries") if isinstance(body, dict) and isinstance(body.get("queries"), list) else None
    export_dir = (
        Path(str(body.get("dir") or "/data/agy-auth/exports"))
        if isinstance(body, dict)
        else Path("/data/agy-auth/exports")
    )
    try:
        import agy_auth_client

        if not agy_auth_client.is_available():
            return JSONResponse({"ok": False, "error": "agy_auth_not_found"}, status_code=503)
        res = await asyncio.to_thread(
            agy_auth_client.export_accounts,
            export_dir,
            [str(q) for q in queries] if queries else None,
        )
        return JSONResponse({"ok": True, "warning": "Exported credentials are plaintext; delete after use.", **res})
    except Exception as exc:
        logger.warning("Account export failed: %s", exc)
        return JSONResponse({"ok": False, "error": "account_export_failed"}, status_code=400)


@router.post("/accounts/logout")
@router.post("/api/accounts/logout")
async def api_logout_account(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    email = (
        str((body or {}).get("account") or (body or {}).get("email") or "").strip() if isinstance(body, dict) else ""
    )
    res = await asyncio.to_thread(logout_active_account, email)
    if res.get("ok"):
        data = await asyncio.to_thread(probe_all_accounts_quota)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
        audit = getattr(request.app.state, "audit_log", None)
        if audit is not None:
            audit.record("account_logout", "ok", {"account": email or "active"})
    return JSONResponse(res, status_code=200 if res.get("ok") else 400)


@router.post("/api/accounts/tos/recheck")
async def api_recheck_account_tos(request: Request) -> JSONResponse:
    from quota_service import recheck_account_tos

    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    email = str(body.get("account") or body.get("email") or "").strip()
    if not email:
        return JSONResponse({"ok": False, "error": "missing_email"}, status_code=400)
    manual_unban = bool(body.get("manual_unban", False))
    res = await asyncio.to_thread(recheck_account_tos, email, manual_unban=manual_unban)
    if res.get("ok"):
        data = await asyncio.to_thread(get_cached_accounts_snapshot)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": data})
            ev_type = "tos_recovered" if res.get("recovered") else "tos_alert"
            await broadcast({"type": ev_type, "email": res.get("email") or email, "data": res})
    status_code = 200 if res.get("ok") else (404 if res.get("error") == "account_not_found" else 400)
    return JSONResponse(res, status_code=status_code)


@router.get("/api/accounts/family-groups")
async def api_get_family_groups() -> dict[str, Any]:
    return {"ok": True, **await asyncio.to_thread(load_family_config)}


@router.post("/api/accounts/family-groups")
async def api_set_family_groups(request: Request) -> dict[str, Any]:
    body = await request.json()
    raw_groups = body.get("groups") if isinstance(body, dict) else None
    raw_unlinked = body.get("unlinked") if isinstance(body, dict) else None
    groups: dict[str, list[str]] = raw_groups if isinstance(raw_groups, dict) else {}
    unlinked: list[str] = raw_unlinked if isinstance(raw_unlinked, list) else []
    saved = await asyncio.to_thread(save_family_config, groups, unlinked)
    return {"ok": True, **saved}


@router.post("/accounts/login")
@router.post("/api/accounts/login")
async def api_login_account(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    mgr: LoginManager = request.app.state.login_manager
    broadcast = request.app.state.broadcast
    action = str((body or {}).get("action") or "start")
    if action == "status":
        return JSONResponse({"ok": True, **mgr.snapshot()})
    if action == "cancel":
        await mgr.cancel(broadcast)
        return JSONResponse({"ok": True, **mgr.snapshot()})
    payload = body if isinstance(body, dict) else {}
    alias = str(payload.get("alias") or "").strip() or None
    gcp = bool(payload.get("gcp", False))
    project = str(payload.get("project") or payload.get("gcp_project") or "").strip() or None
    region = str(payload.get("region") or payload.get("gcp_region") or "").strip() or None
    res = await mgr.start(broadcast, alias=alias, gcp=gcp, project=project, region=region)
    return JSONResponse({"ok": res.get("status") != "error", **res})


@router.post("/accounts/login/code")
@router.post("/api/accounts/login/code")
async def api_login_account_code(request: Request) -> JSONResponse:
    try:
        body = await request.json()
    except Exception:
        body = {}
    code = str((body or {}).get("code") or "").strip()
    mgr: LoginManager = request.app.state.login_manager
    broadcast = request.app.state.broadcast
    acp = request.app.state.acp_client

    async def _on_login_success() -> None:
        from quota_service import sync_current_oauth_to_accounts

        await asyncio.to_thread(sync_current_oauth_to_accounts)
        if getattr(acp, "connected", False):
            await acp.restart()
        data = await asyncio.to_thread(probe_all_accounts_quota, force=True)
        await broadcast({"type": "accounts_quota", "data": data})

    res = await mgr.submit_code(code, broadcast, on_success=_on_login_success)
    return JSONResponse({"ok": res.get("status") != "error", **res})


@router.get("/api/accounts/tiers")
async def api_get_account_tiers() -> dict[str, Any]:
    from _agy_quota_probe.tier_store import load_tier_overrides

    return {"ok": True, "tiers": await asyncio.to_thread(load_tier_overrides)}


@router.post("/api/accounts/tiers")
async def api_set_account_tiers(request: Request) -> JSONResponse:
    from _agy_quota_probe.tier_store import load_tier_overrides, save_bulk_tier_overrides, save_tier_override

    try:
        body = await request.json()
    except (ValueError, TypeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    if not isinstance(body, dict):
        return JSONResponse({"ok": False, "error": "invalid_payload"}, status_code=400)
    try:
        if isinstance(body.get("tiers"), dict):
            await asyncio.to_thread(save_bulk_tier_overrides, body["tiers"], source="manual")
        else:
            em = str(body.get("email") or body.get("account") or "").strip()
            if not em:
                return JSONResponse({"ok": False, "error": "missing_email"}, status_code=400)
            await asyncio.to_thread(save_tier_override, em, body.get("plan_tier"), source="manual")
    except ValueError as exc:
        logger.warning("Invalid tier override request: %s", exc)
        return JSONResponse({"ok": False, "error": "invalid_tier_override"}, status_code=400)
    snap = await asyncio.to_thread(probe_all_accounts_quota, force=False)
    broadcast = getattr(request.app.state, "broadcast", None)
    if callable(broadcast):
        await broadcast({"type": "accounts_quota", "data": snap})
    return JSONResponse({"ok": True, "tiers": await asyncio.to_thread(load_tier_overrides)})


@router.post("/api/accounts/tiers/sync-omniroute")
async def api_sync_tiers_omniroute(request: Request) -> JSONResponse:
    from _agy_quota_probe.tier_store import sync_tiers_from_omniroute

    res = await asyncio.to_thread(sync_tiers_from_omniroute)
    if res.get("ok"):
        snap = await asyncio.to_thread(probe_all_accounts_quota, force=False)
        broadcast = getattr(request.app.state, "broadcast", None)
        if callable(broadcast):
            await broadcast({"type": "accounts_quota", "data": snap})
    return JSONResponse(res, status_code=200 if res.get("ok") else 502)
