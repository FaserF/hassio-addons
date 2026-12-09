"""Authentication, session, token verification, and status API routes."""

import asyncio
import logging
import os
from typing import Any

from fastapi import APIRouter, HTTPException, Security
from pydantic import BaseModel

from ..core.browser_auth import browser_service
from ..core.callbacks import on_token_acquired
from ..core.constants import DATA_DIR
from ..core.findmy_service import validate_findmy_bundle
from ..core.integrations_service import get_integration_version
from ..core.state import state
from ..core.supervisor import (
    get_addon_hostname,
    get_addon_slug,
    get_addon_version,
    require_auth,
)

_LOGGER = logging.getLogger("googlehome-addon.auth")

router = APIRouter(dependencies=[Security(require_auth)])


class LoginRequest(BaseModel):
    email: str
    password: str | None = None
    token: str | None = None


class TwoFactorRequest(BaseModel):
    code: str


class VerifyTokenRequest(BaseModel):
    email: str | None = None
    master_token: str | None = None


def _verify_token_sync(email: str, master_token: str) -> tuple[bool, str]:
    """Verify master_token against Google OAuth endpoint synchronously."""
    import gpsoauth

    res = gpsoauth.perform_oauth(
        email=email,
        master_token=master_token,
        android_id="android-701ab861a7be",
        service="oauth2:https://www.google.com/accounts/OAuthLogin",
        app="com.google.android.gms",
        client_sig="38918a453d07199354f8b19af05ec6562ced5788",
    )
    if isinstance(res, dict) and res.get("Auth"):
        return True, "Master Token verified successfully against Google."
    err = res.get("Error", "Invalid or expired token") if isinstance(res, dict) else "Unknown error"
    return False, f"Google rejected token: {err}"


@router.post("/api/auth/start")
@router.post("/api/v1/auth/start")
@router.post("/api/login")
@router.post("/api/v1/login")
async def post_login(req: LoginRequest) -> dict[str, Any]:
    """Authenticate with Google via password (App Password or CDP 2FA) or direct token."""
    email = req.email.strip()
    raw_token = "".join((req.token or "").split())
    password = (req.password or "").strip()

    if not email or "@" not in email or "." not in email:
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid Google email address (e.g. name@gmail.com).",
        )

    if raw_token:
        if raw_token.startswith("oauth_token="):
            raw_token = raw_token.split("oauth_token=")[1].split(";")[0].strip()
        if (
            not raw_token.startswith("aas_et/")
            and not raw_token.startswith("oauth2_4/")
            and not raw_token.startswith("1//")
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid token format. Expected 'aas_et/' (Master Token) or 'oauth2_4/' (Web OAuth Token).",
            )

        if raw_token.startswith("aas_et/"):
            on_token_acquired(email, raw_token)
            return {"success": True, "master_token": state.master_token, "step": "success"}

        try:
            from gpsoauth import exchange_token

            res = await asyncio.to_thread(exchange_token, email, raw_token, "android-701ab861a7be")
            if isinstance(res, dict) and "Token" in res:
                master_token = str(res["Token"])
                on_token_acquired(email, master_token)
                return {"success": True, "master_token": master_token, "step": "success"}
            err_msg = res.get("Error", "Unknown") if isinstance(res, dict) else "Unknown"
            state.last_error = "Google token exchange failed"
            _LOGGER.warning("Google token exchange rejected: %s", err_msg)
            state.record_interaction("login", "Token exchange rejected by Google")
            raise HTTPException(status_code=400, detail="Google rejected token exchange. Please verify your token.")
        except HTTPException:
            raise
        except Exception as err:
            _LOGGER.exception("Unexpected error exchanging token: %s", err)
            state.last_error = "Internal error during token exchange"
            state.record_interaction("login", "Internal token exchange exception")
            raise HTTPException(status_code=500, detail="An internal error occurred during token exchange.") from err

    if password:
        browser_service._last_password = password
        try:
            from gpsoauth import perform_master_login

            res = await asyncio.to_thread(perform_master_login, email, password, "android-701ab861a7be")
            if isinstance(res, dict) and "Token" in res:
                master_token = str(res["Token"])
                on_token_acquired(email, master_token)
                return {"success": True, "master_token": master_token, "step": "success"}
        except Exception as err:
            _LOGGER.debug("Direct master login fast-path skipped/failed, falling back to browser 2FA: %s", err)

        await browser_service.start_auth_flow(email, password)
        return {
            "success": False,
            "requires_2fa": True,
            "step": browser_service.auth_step,
            "message": "Automated 2FA login started in background browser",
        }

    raise HTTPException(status_code=400, detail="Please provide either a password or a token")


@router.get("/api/auth/status")
@router.get("/api/v1/auth/status")
async def get_auth_status() -> dict[str, Any]:
    """Return live progress of ongoing Google login / 2FA challenge."""
    return {
        "in_progress": browser_service.auth_in_progress,
        "step": browser_service.auth_step,
        "error": browser_service.auth_error,
        "two_factor": browser_service.two_factor_data,
        "interactive_needed": browser_service.interactive_needed,
        "interactive_reason": browser_service.interactive_reason,
        "is_logged_in": bool(state.master_token),
        "email": state.email,
        "master_token": state.master_token,
    }


@router.post("/api/auth/2fa")
@router.post("/api/v1/auth/2fa")
async def post_auth_2fa(req: TwoFactorRequest) -> dict[str, Any]:
    """Submit SMS/TOTP 2FA verification code to active Chromium auth session."""
    if not browser_service.auth_in_progress:
        raise HTTPException(status_code=400, detail="No active authentication in progress")
    res = await browser_service.submit_2fa_code(req.code)
    return {"success": res, "step": browser_service.auth_step}


@router.post("/api/auth/cancel")
@router.post("/api/v1/auth/cancel")
async def post_auth_cancel() -> dict[str, Any]:
    """Cancel an ongoing background authentication flow."""
    await browser_service.cancel_auth()
    return {"success": True}


@router.post("/api/token/verify")
@router.post("/api/v1/token/verify")
async def post_verify_token(req: VerifyTokenRequest | None = None) -> dict[str, Any]:
    """Verify that the active or provided Master Token is accepted by Google."""
    email = (req.email if req and req.email else state.email) or ""
    token = "".join(((req.master_token if req and req.master_token else state.master_token) or "").split())
    if not email or not token:
        raise HTTPException(status_code=400, detail="No active email or Master Token to verify.")

    valid, message = await asyncio.to_thread(_verify_token_sync, email, token)
    state.record_interaction("status", "Token verified" if valid else "Token verification failed")
    return {"valid": valid, "message": message}


@router.get("/api/debug/chromium-log")
@router.get("/api/v1/debug/chromium-log")
async def get_chromium_log() -> dict[str, Any]:
    """Return last 100 lines of Chromium stderr log for diagnosis."""
    log_path = os.path.join(DATA_DIR, "chromium_stderr.log")
    if not os.path.exists(log_path):
        return {"lines": [], "message": "No Chromium log file yet"}
    try:
        with open(log_path, encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        return {"lines": lines[-100:], "total_lines": len(lines)}
    except Exception as err:
        _LOGGER.warning("Could not read Chromium stderr log: %s", err)
        return {"error": "Failed to read Chromium log file"}


@router.get("/api/v1/session")
@router.get("/api/session")
async def get_session() -> dict[str, Any]:
    """Return active session credentials and add-on metadata for Home Assistant."""
    state.record_interaction("session", "Session polled by Home Assistant")
    validation = validate_findmy_bundle(
        state.email,
        state.master_token,
        state.findmy_shared_key,
        state.findmy_adm_token,
        state.findmy_owner_key,
    )
    return {
        "email": state.email,
        "master_token": state.master_token,
        "is_logged_in": bool(state.master_token),
        "status": state.status,
        "last_error": state.last_error,
        "requests_count": state.requests_count,
        "last_sync_time": state.last_sync_time,
        "addon_version": get_addon_version(),
        "addon_slug": get_addon_slug(),
        "addon_hostname": get_addon_hostname(),
        "integration_version": get_integration_version(),
        "has_shared_key": validation["checks"]["shared_key_valid"],
        "has_findmy_ready": validation["ready_for_import"],
    }


@router.get("/api/v1/status")
@router.get("/api/status")
async def get_status() -> dict[str, Any]:
    """Return full status and telemetry counters."""
    validation = validate_findmy_bundle(
        state.email,
        state.master_token,
        state.findmy_shared_key,
        state.findmy_adm_token,
        state.findmy_owner_key,
    )
    return {
        "status": state.status,
        "email": state.email,
        "master_token": state.master_token,
        "is_logged_in": bool(state.master_token),
        "last_error": state.last_error,
        "requests_count": state.requests_count,
        "last_sync_time": state.last_sync_time,
        "request_counts_by_type": state.request_counts_by_type,
        "last_interaction_type": state.last_interaction_type,
        "last_interaction_details": state.last_interaction_details,
        "addon_version": get_addon_version(),
        "addon_slug": get_addon_slug(),
        "addon_hostname": get_addon_hostname(),
        "integration_version": get_integration_version(),
        "has_shared_key": validation["checks"]["shared_key_valid"],
        "has_findmy_ready": validation["ready_for_import"],
        "interactive_needed": browser_service.interactive_needed,
        "interactive_reason": browser_service.interactive_reason,
    }


@router.post("/api/v1/logout")
@router.post("/api/logout")
async def post_logout() -> dict[str, Any]:
    """Clear stored credentials and session file."""
    state.clear()
    state.record_interaction("logout", "Session cleared by user")
    return {"success": True, "message": "Session successfully cleared"}
