import asyncio
import logging
import time
from typing import Any

from .auth_scripts import (
    CODE_PREP_SCRIPT,
    CODE_SUBMIT_BTN_SCRIPT,
    DOCUMENT_COOKIE_TOKEN_SCRIPT,
    LOCAL_STORAGE_TOKEN_SCRIPT,
    LOGIN_ERROR_SCRIPT,
    LOGIN_PREP_SCRIPT,
    PHONE_PREP_SCRIPT,
    PHONE_SELECT_SCRIPT,
    PIN_CHECK_SCRIPT,
    PIN_PREP_SCRIPT,
    POST_LOGIN_STATE_SCRIPT,
    QR_BOX_SCRIPT,
    QR_CANVAS_SCRIPT,
    QR_EXPIRED_CHECK_SCRIPT,
    QR_PREP_SCRIPT,
    SUBMIT_BTN_SCRIPT,
    parse_phone_area_code,
)
from .cdp import CDPClient

_LOGGER = logging.getLogger(__name__)


class AuthHelper:
    """Automates login form submission and 2FA via headless browser and API."""

    def __init__(self, cdp: CDPClient) -> None:
        self.cdp = cdp

    async def get_waf_token(self) -> str | None:
        """Extract AWS WAF token from browser cookies if solved."""
        res = await self.cdp.send_cmd(
            "Network.getCookies",
            {"urls": ["https://app.traderepublic.com", "https://traderepublic.com", "https://api.traderepublic.com"]},
        )
        if res and "cookies" in res:
            for cookie in res["cookies"]:
                if "aws-waf" in cookie.get("name", "").lower():
                    return cookie.get("value")
        return None

    async def inject_session_cookies(self, token: str) -> None:
        """Inject saved session token into Chromium cookies and localStorage to persist authenticated state."""
        if not token:
            return
        clean_tok = token.strip().strip('"').strip("'")
        expires_timestamp = int(time.time()) + (365 * 24 * 60 * 60)

        try:
            for domain in [".traderepublic.com", "app.traderepublic.com"]:
                await self.cdp.send_cmd(
                    "Network.setCookie",
                    {
                        "name": "tr_session",
                        "value": clean_tok,
                        "domain": domain,
                        "path": "/",
                        "secure": True,
                        "httpOnly": False,
                        "sameSite": "None",
                        "expires": expires_timestamp,
                    },
                )

            set_storage_script = f"""
            (() => {{
                try {{
                    document.cookie = 'tr_session={clean_tok}; path=/; domain=.traderepublic.com; secure; SameSite=None; max-age=31536000';
                }} catch(e) {{}}
            }})()
            """
            await self.cdp.send_cmd("Runtime.evaluate", {"expression": set_storage_script})
            _LOGGER.debug("Injected session token into Chromium cookies and storage")
        except Exception as e:
            _LOGGER.debug("Failed to inject cookies into Chromium: %s", e)

    async def extract_token_from_cookies(self, exclude_token: str | None = None) -> str | None:
        """Extract valid JWT session token from Chromium via CDP cookies and storage."""
        excluded = exclude_token.strip().strip('"').strip("'") if exclude_token else None

        for cdp_method, params in [
            (
                "Network.getCookies",
                {
                    "urls": [
                        "https://app.traderepublic.com",
                        "https://traderepublic.com",
                        "https://api.traderepublic.com",
                    ]
                },
            ),
            ("Storage.getCookies", {}),
            ("Network.getAllCookies", {}),
        ]:
            try:
                res = await self.cdp.send_cmd(cdp_method, params)
                if res and "cookies" in res:
                    cookies = res["cookies"]
                    for cookie in cookies:
                        cname = cookie.get("name", "").lower()
                        val = str(cookie.get("value", "")).strip().strip('"').strip("'")
                        if cname == "tr_session" and len(val) > 15 and val != excluded:
                            return val
                    for cookie in cookies:
                        val = str(cookie.get("value", "")).strip().strip('"').strip("'")
                        if val.startswith("eyJ") and len(val) > 40 and val != excluded:
                            return val
                    for cookie in cookies:
                        cname = cookie.get("name", "").lower()
                        val = str(cookie.get("value", "")).strip().strip('"').strip("'")
                        if (
                            any(
                                k in cname
                                for k in ("tr_session", "sessiontoken", "session_token", "auth_token", "tr_refresh")
                            )
                            and len(val) > 15
                            and val != excluded
                        ):
                            return val
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("CDP %s failed while extracting cookies: %s", cdp_method, exc)

        for script in (LOCAL_STORAGE_TOKEN_SCRIPT, DOCUMENT_COOKIE_TOKEN_SCRIPT):
            eval_res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
            if eval_res and isinstance(eval_res, dict):
                val = eval_res.get("result", {}).get("value")
                if val and isinstance(val, str):
                    clean_val = val.strip().strip('"').strip("'")
                    if (clean_val.startswith("eyJ") or len(clean_val) > 20) and clean_val != excluded:
                        return clean_val

        return None

    async def extract_qr_code(self) -> str | None:
        """Extract QR code as base64 data URI or screenshot from Trade Republic login page."""
        try:
            exp_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": QR_EXPIRED_CHECK_SCRIPT, "returnByValue": True}
            )
            exp_val = exp_res and exp_res.get("result", {}).get("value")
            if exp_val and exp_val.get("expired"):
                _LOGGER.info("QR code expired overlay detected — clicking reload icon via CDP...")
                await self.cdp.click_at(exp_val.get("x", 620), exp_val.get("y", 225))
                await asyncio.sleep(1.5)

            prep_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": QR_PREP_SCRIPT, "returnByValue": True}
            )
            action = prep_res and prep_res.get("result", {}).get("value", {}).get("action")
            if action == "clicked_back":
                await asyncio.sleep(1.0)

            canvas_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": QR_CANVAS_SCRIPT, "returnByValue": True}
            )
            canvas_val = canvas_res and canvas_res.get("result", {}).get("value")
            if canvas_val and isinstance(canvas_val, str) and canvas_val.startswith("data:image/png"):
                return canvas_val

            box_res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": QR_BOX_SCRIPT, "returnByValue": True})
            box = box_res and box_res.get("result", {}).get("value")
            if box and isinstance(box, dict) and box.get("width", 0) >= 50:
                pad = 8.0
                clip_params = {
                    "format": "png",
                    "clip": {
                        "x": max(0.0, float(box.get("x", 0)) - pad),
                        "y": max(0.0, float(box.get("y", 0)) - pad),
                        "width": float(box.get("width", 200)) + (pad * 2),
                        "height": float(box.get("height", 200)) + (pad * 2),
                        "scale": 2,
                    },
                }
                shot = await self.cdp.send_cmd("Page.captureScreenshot", clip_params)
                if shot and isinstance(shot, dict) and shot.get("data"):
                    return f"data:image/png;base64,{shot.get('data')}"
        except Exception as e:
            _LOGGER.debug("Failed to extract QR code: %s", e)
        return None

    async def execute_login(self, clean_phone: str, clean_pin: str) -> dict[str, Any]:
        """Navigate to login, enter phone & PIN via trusted CDP events, and trigger push/SMS."""
        await self.cdp.send_cmd("Page.navigate", {"url": "https://app.traderepublic.com/login"})
        await asyncio.sleep(3.5)

        for _ in range(8):
            prep_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": LOGIN_PREP_SCRIPT, "returnByValue": True}
            )
            prep_val = (prep_res or {}).get("result", {}).get("value") or {}
            if prep_val.get("hasPhone") or prep_val.get("hasPin"):
                break
            await asyncio.sleep(0.5)

        area_code, national_phone = parse_phone_area_code(clean_phone)
        if area_code != "+49":
            await self.cdp.send_cmd(
                "Runtime.evaluate",
                {
                    "expression": f"try {{ localStorage.setItem('login_preferred_area_code', '{area_code}'); }} catch(e) {{}}"
                },
            )
            await self.cdp.send_cmd("Page.reload", {})
            await asyncio.sleep(3.0)

        phone_prep = await self.cdp.send_cmd(
            "Runtime.evaluate", {"expression": PHONE_PREP_SCRIPT, "returnByValue": True}
        )
        phone_val = (phone_prep or {}).get("result", {}).get("value") or {}
        _LOGGER.info("CDP Phone prep result: %s", phone_val)
        if phone_val.get("ok"):
            await self.cdp.click_at(phone_val["x"], phone_val["y"])
            await asyncio.sleep(0.15)
            await self.cdp.send_cmd("Runtime.evaluate", {"expression": PHONE_SELECT_SCRIPT})
            await self.cdp.send_cmd(
                "Input.dispatchKeyEvent",
                {"type": "keyDown", "key": "Backspace", "code": "Backspace", "windowsVirtualKeyCode": 8},
            )
            await self.cdp.send_cmd(
                "Input.dispatchKeyEvent",
                {"type": "keyUp", "key": "Backspace", "code": "Backspace", "windowsVirtualKeyCode": 8},
            )
            await self.cdp.insert_text(national_phone)
            await asyncio.sleep(1.0)

            pin_check = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": PIN_CHECK_SCRIPT, "returnByValue": True}
            )
            p_chk = (pin_check or {}).get("result", {}).get("value") or {}
            if not p_chk.get("pinVisible") and p_chk.get("btnX"):
                await self.cdp.click_at(p_chk["btnX"], p_chk["btnY"])
                await asyncio.sleep(1.5)

        pin_box = None
        for _ in range(6):
            pin_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": PIN_PREP_SCRIPT, "returnByValue": True}
            )
            pin_box = (pin_res or {}).get("result", {}).get("value") or {}
            if pin_box.get("ok"):
                break
            await asyncio.sleep(0.5)

        _LOGGER.info("CDP PIN prep result: %s", pin_box)
        if not pin_box or not pin_box.get("ok"):
            err_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": LOGIN_ERROR_SCRIPT, "returnByValue": True}
            )
            err_txt = (err_res or {}).get("result", {}).get("value")
            return {
                "success": False,
                "error": err_txt or "Could not reach PIN entry step on Trade Republic login page.",
            }

        await self.cdp.click_at(pin_box["x"], pin_box["y"])
        await asyncio.sleep(0.15)
        await self.cdp.insert_text(clean_pin)
        await asyncio.sleep(0.5)

        submit_res = await self.cdp.send_cmd(
            "Runtime.evaluate", {"expression": SUBMIT_BTN_SCRIPT, "returnByValue": True}
        )
        sub_val = (submit_res or {}).get("result", {}).get("value") or {}
        if sub_val.get("canClick"):
            await self.cdp.click_at(sub_val["x"], sub_val["y"])

        await asyncio.sleep(3.5)

        state_res = await self.cdp.send_cmd(
            "Runtime.evaluate", {"expression": POST_LOGIN_STATE_SCRIPT, "returnByValue": True}
        )
        st = (state_res or {}).get("result", {}).get("value") or {}
        _LOGGER.info("Post-login DOM state: %s", st)

        if st.get("error"):
            _LOGGER.warning("Trade Republic login error shown in DOM: %s", st["error"])
            return {"success": False, "error": st["error"], "message": st["error"]}
        if st.get("otpForm"):
            return {
                "success": True,
                "step": "2fa_required",
                "flow": "otp",
                "message": "4-digit code sent! Please enter the 4-digit push/SMS code from your Trade Republic app.",
            }
        if st.get("totpForm"):
            return {
                "success": True,
                "step": "2fa_required",
                "flow": "totp",
                "message": "Please enter the 6-digit code from your Authenticator app.",
            }
        return {
            "success": True,
            "step": "2fa_required",
            "flow": "confirmInApp",
            "message": "Push notification sent! Please open your Trade Republic app and tap Confirm.",
        }

    async def submit_2fa_code(self, clean_code: str) -> None:
        """Submit 2FA verification code (4-digit OTP or 6-digit TOTP) via trusted CDP events."""
        if not clean_code:
            return
        code_prep = await self.cdp.send_cmd(
            "Runtime.evaluate", {"expression": CODE_PREP_SCRIPT, "returnByValue": True}
        )
        c_val = (code_prep or {}).get("result", {}).get("value") or {}
        if c_val.get("ok"):
            await self.cdp.click_at(c_val["x"], c_val["y"])
            await asyncio.sleep(0.1)
            await self.cdp.insert_text(clean_code)
            await asyncio.sleep(0.4)
            btn_res = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": CODE_SUBMIT_BTN_SCRIPT, "returnByValue": True}
            )
            b_val = (btn_res or {}).get("result", {}).get("value") or {}
            if b_val.get("ok"):
                await self.cdp.click_at(b_val["x"], b_val["y"])
