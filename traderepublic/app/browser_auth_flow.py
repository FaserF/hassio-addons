"""Interactive login, QR code, and 2FA flow helpers for TradeRepublicBrowserService."""

from __future__ import annotations

import asyncio
import logging
import os
import time
from typing import TYPE_CHECKING, Any

from core.constants import (
    CDP_PORT,
    CHROME_FULL_VERSION,
    CHROME_MAJOR_VERSION,
    DATA_DIR,
    TR_DEVICE_MODEL,
    USER_AGENT,
)
from core.verifier import verify_tr_token

if TYPE_CHECKING:
    from browser import TradeRepublicBrowserService

_LOGGER = logging.getLogger(__name__)


def normalize_phone(phone: str) -> str:
    """Normalize phone number into E.164 international format."""
    raw = (phone or "").strip().replace(" ", "").replace("-", "").replace("/", "")
    if raw.startswith("00"):
        return "+" + raw[2:]
    if raw.startswith("+"):
        return raw
    if raw.startswith("0") and len(raw) >= 9:
        return "+49" + raw[1:]
    return "+" + raw


def build_cdp_init_commands() -> list[tuple[str, dict[str, Any]]]:
    """Build CDP session-initialization commands for consistent Chrome/Home Assistant identity."""
    return [
        ("Page.enable", {}),
        ("Network.enable", {}),
        (
            "Emulation.setUserAgentOverride",
            {
                "userAgent": USER_AGENT,
                "acceptLanguage": "de-DE,de;q=0.9,en;q=0.8",
                "platform": "Linux x86_64",
                "userAgentMetadata": {
                    "brands": [
                        {"brand": "Chromium", "version": CHROME_MAJOR_VERSION},
                        {"brand": "Google Chrome", "version": CHROME_MAJOR_VERSION},
                        {"brand": "Not.A/Brand", "version": "99"},
                    ],
                    "fullVersionList": [
                        {"brand": "Chromium", "version": CHROME_FULL_VERSION},
                        {"brand": "Google Chrome", "version": CHROME_FULL_VERSION},
                        {"brand": "Not.A/Brand", "version": "99.0.0.0"},
                    ],
                    "fullVersion": CHROME_FULL_VERSION,
                    "platform": "Linux",
                    "platformVersion": "6.12.0",
                    "architecture": "x86",
                    "model": TR_DEVICE_MODEL,
                    "mobile": False,
                    "bitness": "64",
                },
            },
        ),
        (
            "Page.addScriptToEvaluateOnNewDocument",
            {"source": "Object.defineProperty(navigator, 'webdriver', {get: () => undefined})"},
        ),
    ]


def build_chromium_cmd(start_url: str = "about:blank") -> list[str]:
    """Construct headless Chromium command line arguments with persistent profile."""
    user_data_dir = os.path.join(DATA_DIR, "chromium_profile")
    os.makedirs(user_data_dir, exist_ok=True)
    headless_shell = "/usr/bin/chromium-headless-shell"
    if os.path.exists(headless_shell):
        cmd = [headless_shell]
    else:
        cmd = ["/usr/bin/chromium-browser", "--headless=new"]
    return [
        *cmd,
        f"--remote-debugging-port={CDP_PORT}",
        f"--user-data-dir={user_data_dir}",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--disable-software-rasterizer",
        "--disable-extensions",
        "--disable-background-networking",
        "--disable-default-apps",
        "--disable-sync",
        "--mute-audio",
        "--no-first-run",
        "--disable-blink-features=AutomationControlled",
        f"--user-agent={USER_AGENT}",
        start_url,
    ]


async def start_login(svc: TradeRepublicBrowserService, phone: str, pin: str) -> dict[str, Any]:
    """Navigate and input credentials via CDP + trigger push/SMS."""
    async with svc._lock:
        try:
            clean_phone = normalize_phone(phone)
            digits_only = "".join(filter(str.isdigit, clean_phone))
            if not clean_phone.startswith("+") or not (7 <= len(digits_only) <= 15):
                return {
                    "success": False,
                    "error": "Invalid international phone number. Please include your country code (e.g. +49..., +33..., +34..., +43..., +41..., +31...).",
                }

            clean_pin = (pin or "").strip()
            if not clean_pin.isdigit() or not (4 <= len(clean_pin) <= 6):
                return {"success": False, "error": "Invalid PIN. PIN must be 4 to 6 digits (numbers only)."}

            svc._cancel_poll_tasks(exclude_current=True)
            svc.phone_number = clean_phone
            svc.is_logged_in = False
            svc._last_invalidated_token = svc.session_token
            svc.session_token = None
            svc.login_started_at = time.time()
            svc._ws_keeper.stop(shutdown=False)

            svc.status_message = "Preparing headless browser..."
            if not await svc.ensure_browser_healthy():
                err_msg = "Chromium browser unavailable after recovery attempt."
                svc.status_message = f"Login failed: {err_msg}"
                svc.last_error = err_msg
                svc.login_started_at = None
                return {"success": False, "error": err_msg, "message": svc.status_message}

            try:
                await svc.cdp.send_cmd("Network.clearBrowserCookies", {})
                clear_storage = (
                    "(() => { try { ['sessionToken','tr_session','tr_session_id','auth_token']"
                    ".forEach(k => { localStorage.removeItem(k); sessionStorage.removeItem(k); }); } catch(e) {} })()"
                )
                await svc.cdp.send_cmd("Runtime.evaluate", {"expression": clear_storage})
            except Exception as clear_err:  # noqa: BLE001
                _LOGGER.debug("Could not clear cookies before login: %s", clear_err)

            svc.status_message = "Navigating to Trade Republic login..."
            login_res = await svc.auth_helper.execute_login(clean_phone, clean_pin)
            if not login_res.get("success"):
                err_msg = login_res.get("error") or login_res.get("message") or "Login rejected by Trade Republic."
                svc.status_message = f"Login failed: {err_msg}"
                svc.last_error = err_msg
                svc.login_started_at = None
                return {"success": False, "error": err_msg, "message": svc.status_message}

            svc.status_message = login_res.get("message", "Credentials submitted. Please confirm on smartphone.")
            svc._approval_poll_task = asyncio.create_task(svc._poll_for_app_approval())
            return {
                "success": True,
                "step": "2fa_required",
                "flow": login_res.get("flow", "confirmInApp"),
                "message": svc.status_message,
            }
        except Exception as e:
            _LOGGER.error("Login init error: %s", e)
            return {"success": False, "error": f"Internal browser error: {e}"}


async def get_qr_code(svc: TradeRepublicBrowserService, force_refresh: bool = False) -> dict[str, Any]:
    """Navigate to login, ensure QR challenge is present and extract it."""
    async with svc._lock:
        try:
            if svc.is_logged_in and not force_refresh:
                return {"success": False, "qr_code": None, "is_logged_in": True}
            if svc.is_login_in_progress and not force_refresh:
                return {"success": False, "qr_code": None, "is_logged_in": False, "login_in_progress": True}
            if not svc.is_logged_in:
                svc.last_error = None
                if svc._is_logged_in_override is False:
                    svc._is_logged_in_override = None

            if not await svc.ensure_browser_healthy():
                err_msg = "Chromium browser unavailable after recovery attempt."
                svc.last_error = err_msg
                return {"success": False, "error": err_msg, "qr_code": None}

            url_res = await svc.cdp.send_cmd(
                "Runtime.evaluate", {"expression": "window.location.href", "returnByValue": True}
            )
            current_url = url_res and url_res.get("result", {}).get("value", "")
            if force_refresh or "login" not in str(current_url):
                _LOGGER.info("Navigating to Trade Republic login page for fresh QR code...")
                await svc.cdp.send_cmd("Page.navigate", {"url": "https://app.traderepublic.com/login"})
                await asyncio.sleep(3.0)

            banner_script = (
                "(() => { const b = Array.from(document.querySelectorAll('button')).find(x => x.textContent && "
                "(x.textContent.includes('Accept') || x.textContent.includes('Akzeptieren') || x.textContent.includes('Allow'))); "
                "if (b) b.click(); })()"
            )
            await svc.cdp.send_cmd("Runtime.evaluate", {"expression": banner_script})

            qr_data = await svc.auth_helper.extract_qr_code()
            for _ in range(6):
                if qr_data:
                    break
                await asyncio.sleep(1.5)
                qr_data = await svc.auth_helper.extract_qr_code()
            if qr_data and not svc._qr_polling_active:
                svc._qr_polling_active = True
                svc._qr_poll_task = asyncio.create_task(svc._poll_for_qr_approval())

            return {"success": bool(qr_data), "qr_code": qr_data, "is_logged_in": svc.is_logged_in}
        except Exception as e:
            _LOGGER.debug("Error getting QR code: %s", e)
            return {"success": False, "error": str(e), "qr_code": None}


async def poll_for_qr_approval(svc: TradeRepublicBrowserService) -> None:
    """Poll in background for successful QR code scan without racing submit_2fa."""
    try:
        invalid_tokens = {svc._last_invalidated_token} if svc._last_invalidated_token else set()
        for _ in range(60):
            await asyncio.sleep(3)
            if svc.is_logged_in or svc.is_login_in_progress:
                break
            if svc._lock.locked():
                continue
            async with svc._lock:
                if svc.is_logged_in or svc.is_login_in_progress:
                    break
                token = await svc.auth_helper.extract_token_from_cookies()
                if not token or token in invalid_tokens:
                    continue
                if await verify_tr_token(token):
                    await svc._finalize_login(token, "qr_poller")
                    break
                invalid_tokens.add(token)
    except asyncio.CancelledError:
        return
    except Exception as e:
        _LOGGER.debug("Error in QR approval poller: %s", e)
    finally:
        svc._qr_polling_active = False


async def poll_for_app_approval(svc: TradeRepublicBrowserService) -> None:
    """Poll for session token in background for 120s after credentials submission."""
    try:
        invalid_tokens = {svc._last_invalidated_token} if svc._last_invalidated_token else set()
        for _ in range(40):
            await asyncio.sleep(3)
            if svc.is_logged_in:
                break
            if svc.login_started_at and time.time() - svc.login_started_at > 120:
                _LOGGER.warning("2FA login challenge timed out after 2 minutes")
                svc.status_message = "Login challenge timed out (2 minutes expired). Please start a new login."
                svc.last_error = "Authentication timed out. The 2FA confirmation window has expired."
                break
            if svc._lock.locked():
                continue
            async with svc._lock:
                if svc.is_logged_in:
                    break
                token = await svc.auth_helper.extract_token_from_cookies()
                if not token or token in invalid_tokens:
                    continue
                if await verify_tr_token(token):
                    await svc._finalize_login(token, "app_poller")
                    break
                invalid_tokens.add(token)
    except asyncio.CancelledError:
        return
    except Exception as e:
        _LOGGER.debug("Error in app approval poller: %s", e)


async def submit_2fa(svc: TradeRepublicBrowserService, code: str) -> dict[str, Any]:
    """Submit 2FA code or check In-App approval via CDP."""
    async with svc._lock:
        try:
            if svc.is_logged_in and svc.session_token:
                await svc._ws_keeper.wait_until_connected(timeout=5.0)
                return {
                    "success": True,
                    "session_token": svc.session_token,
                    "message": "Login successful! Session token active.",
                }
            if svc.login_started_at and (time.time() - svc.login_started_at > 120):
                svc.status_message = "Login challenge timed out (2 minutes expired). Please start a new login."
                svc.last_error = "Authentication timed out. The 2FA confirmation window has expired."
                return {
                    "success": False,
                    "error": "Authentication request expired (2 minutes exceeded). Please start a new login.",
                }

            invalid_tokens = {svc._last_invalidated_token} if svc._last_invalidated_token else set()
            clean_code = (code or "").strip()
            if clean_code:
                await svc.auth_helper.submit_2fa_code(clean_code)

            for _ in range(4):
                await asyncio.sleep(1.0)
                token = await svc.auth_helper.extract_token_from_cookies()
                if not token or token in invalid_tokens:
                    continue
                if await verify_tr_token(token):
                    await svc._finalize_login(token, "submit_2fa")
                    return {
                        "success": True,
                        "session_token": token,
                        "message": "Login successful! Session token active.",
                    }
                invalid_tokens.add(token)

            if clean_code:
                return {"success": False, "error": "2FA code submitted. Verification in progress or invalid code."}
            return {
                "success": False,
                "error": "In-App approval not yet confirmed. Please tap Confirm in your Trade Republic smartphone app and retry.",
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
