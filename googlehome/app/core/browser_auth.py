"""Headless Chromium CDP automation for Google EmbeddedSetup, 2FA, and interactive live browser."""

import asyncio
import logging
import os
import subprocess
import time
from collections.abc import Callable
from typing import Any

from .browser_unlock import SharedKeyUnlockMixin
from .cdp import CDPClient
from .constants import ALLOWED_BROWSER_TARGETS, CDP_PORT, DATA_DIR, USER_AGENT

_LOGGER = logging.getLogger("googlehome-addon.browser")


class GoogleHomeBrowserService(SharedKeyUnlockMixin):
    """Automates Chromium for Google EmbeddedSetup, 2FA, and interactive fallback."""

    def __init__(self) -> None:
        self.cdp = CDPClient(CDP_PORT)
        self.proc: subprocess.Popen[bytes] | None = None
        self.auth_in_progress: bool = False
        self.auth_step: str = "idle"
        self.auth_error: str | None = None
        self.extraction_in_progress: bool = False
        self.extraction_step: str = "idle"
        self.extraction_error: str | None = None
        self.interactive_needed: bool = False
        self.interactive_reason: str | None = None
        self.two_factor_data: dict[str, Any] = {}
        self._auth_task: asyncio.Task[None] | None = None
        self._unlock_task: asyncio.Task[str | None] | None = None
        self._target_email: str | None = None
        self._last_password: str | None = None
        self._on_success_callback: Callable[[str, str], None] | None = None
        self._on_shared_key_callback: Callable[[str, str], None] | None = None
        self._log_file: Any = None

    def set_on_success_callback(self, cb: Callable[[str, str], None]) -> None:
        """Register callback invoked when a Google Master Token is captured."""
        self._on_success_callback = cb

    def set_on_shared_key_callback(self, cb: Callable[[str, str], None]) -> None:
        """Register callback invoked when a Find My E2EE shared_key is captured."""
        self._on_shared_key_callback = cb

    async def start_chromium(self) -> None:
        """Launch headless Chromium with remote debugging if not already running."""
        if self.proc is not None and self.proc.poll() is None:
            return

        os.makedirs(DATA_DIR, exist_ok=True)
        user_data_dir = os.path.join(DATA_DIR, "chromium_profile")
        os.makedirs(user_data_dir, exist_ok=True)

        chromium_bin = "/usr/bin/chromium-browser"
        if not os.path.exists(chromium_bin):
            chromium_bin = "/usr/bin/chromium"
        if not os.path.exists(chromium_bin):
            chromium_bin = "chromium"

        log_path = os.path.join(DATA_DIR, "chromium_stderr.log")
        if self._log_file:
            try:
                self._log_file.close()
            except Exception as err:
                _LOGGER.debug("Ignoring previous log file close error: %s", err)
        self._log_file = open(log_path, "w", encoding="utf-8")

        cmd = [
            chromium_bin,
            "--headless",
            "--window-size=420,760",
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
            "--disable-translate",
            "--metrics-recording-only",
            "--mute-audio",
            "--no-first-run",
            "--safebrowsing-disable-auto-update",
            "--disable-blink-features=AutomationControlled",
            f"--user-agent={USER_AGENT}",
            "about:blank",
        ]

        try:
            _LOGGER.info("Launching headless Chromium via CDP (%s)...", chromium_bin)
            self.proc = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=self._log_file)
            ready = await self.cdp.wait_for_ready(timeout=20.0)
            if ready:
                _LOGGER.info("Chromium CDP ready on port %d", CDP_PORT)
            else:
                _LOGGER.warning("Chromium CDP was not ready within 20s – check %s", log_path)
        except Exception as err:
            _LOGGER.warning("Could not start Chromium process: %s", err)

    async def start_auth_flow(self, email: str, password: str) -> None:
        """Start the automated login sequence on accounts.google.com/EmbeddedSetup."""
        if self._auth_task and not self._auth_task.done():
            self._auth_task.cancel()

        self.auth_in_progress = True
        self.auth_step = "starting"
        self.auth_error = None
        self.interactive_needed = False
        self.interactive_reason = None
        self.two_factor_data = {}
        self._target_email = email.strip()
        self._last_password = password.strip()

        await self.start_chromium()
        self._auth_task = asyncio.create_task(self._run_auth_sequence(self._target_email, self._last_password))

    async def open_allowed_target(
        self,
        target: str,
        *,
        email: str | None = None,
        master_token: str | None = None,
    ) -> str:
        """Open a strictly allowlisted Google flow in headless Chromium for interactive completion."""
        if target not in ALLOWED_BROWSER_TARGETS:
            raise ValueError(f"Unsupported browser target '{target}'")

        await self.start_chromium()
        if target == "findmy_unlock":
            await self.start_interactive_unlock(
                email=email or self._target_email or "",
                master_token=master_token,
                password=self._last_password,
            )
            return "findmy_unlock"

        if self._auth_task and not self._auth_task.done():
            return "google_login"

        self.auth_in_progress = True
        self.auth_step = "interactive_required"
        self.auth_error = None
        self.interactive_needed = True
        self.interactive_reason = "Sign in using the Interactive Live Browser."
        if email:
            self._target_email = email.strip()
        await self.cdp.send_cmd("Network.enable", {})
        await self.cdp.send_cmd("Runtime.enable", {})
        await self.cdp.send_cmd("Page.enable", {})
        await self.cdp.send_cmd("Network.setUserAgentOverride", {"userAgent": USER_AGENT})
        await self.cdp.send_cmd(
            "Page.navigate",
            {"url": "https://accounts.google.com/EmbeddedSetup?source=android"},
            timeout=30.0,
        )
        await asyncio.sleep(1.5)
        await self.cdp.reconnect_to_active_page()
        self._auth_task = asyncio.create_task(self._monitor_auth_loop(self._target_email or ""))
        return "google_login"

    async def submit_2fa_code(self, code: str) -> bool:
        """Submit 2FA verification code (SMS or TOTP)."""
        clean_code = code.strip().replace("'", "").replace("\\", "")
        _LOGGER.info("Submitting 2FA code...")
        script = f"""
        (() => {{
            const inputs = document.querySelectorAll(
                'input[type="tel"], input[type="text"], input[name="Pin"], #idvPin, #totpPin, '
                + 'input[name="totpPin"], input[autocomplete="one-time-code"]'
            );
            for (const input of inputs) {{
                if (input && input.offsetParent !== null) {{
                    input.focus();
                    const ns = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    ns.call(input, '{clean_code}');
                    input.dispatchEvent(new Event('input', {{ bubbles: true }}));
                    input.dispatchEvent(new Event('change', {{ bubbles: true }}));
                    break;
                }}
            }}
            const btns = document.querySelectorAll('button, div[role="button"], input[type="submit"]');
            for (const b of btns) {{
                const text = (b.innerText || b.value || '').toLowerCase();
                if (text.includes('next') || text.includes('weiter') || text.includes('submit')
                    || text.includes('verify') || text.includes('bestätigen') || text.includes('senden')) {{
                    b.click();
                    return true;
                }}
            }}
            return false;
        }})();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        return bool(isinstance(res, dict) and res.get("value"))

    async def cancel_auth(self) -> None:
        """Cancel ongoing authentication flow."""
        if self._auth_task and not self._auth_task.done():
            self._auth_task.cancel()
        self.auth_in_progress = False
        self.auth_step = "idle"
        self.auth_error = "Authentication cancelled"
        self.interactive_needed = False
        self.interactive_reason = None
        await self.cdp.send_cmd("Page.navigate", {"url": "about:blank"})

    async def _run_auth_sequence(self, email: str, password: str) -> None:
        """Run Google EmbeddedSetup login sequence and hand off to cookie monitor loop."""
        try:
            await self.cdp.send_cmd("Network.enable", {})
            await self.cdp.send_cmd("Runtime.enable", {})
            await self.cdp.send_cmd("Page.enable", {})
            self.auth_step = "navigating"
            await self.cdp.send_cmd("Network.setUserAgentOverride", {"userAgent": USER_AGENT})
            await self.cdp.send_cmd(
                "Page.navigate",
                {"url": "https://accounts.google.com/EmbeddedSetup?source=android"},
                timeout=30.0,
            )
            await asyncio.sleep(2.0)
            await self.cdp.reconnect_to_active_page()
            await self.cdp.send_cmd("Network.enable", {})
            await self.cdp.send_cmd("Runtime.enable", {})

            for _ in range(40):
                rs = await self.cdp.send_cmd(
                    "Runtime.evaluate",
                    {"expression": "document.readyState", "returnByValue": True},
                    timeout=5.0,
                )
                if isinstance(rs, dict) and rs.get("value") == "complete":
                    break
                await asyncio.sleep(0.5)
            await asyncio.sleep(2.0)

            self.auth_step = "filling_email"
            if not await self._fill_email_field(email):
                self.auth_step = "interactive_required"
                self.interactive_needed = True
                self.interactive_reason = (
                    "Could not auto-fill email (CAPTCHA or custom prompt). Use the Interactive Live Browser."
                )
                await self._monitor_auth_loop(email)
                return

            await self._click_selector_list(
                ["#identifierNext button", "#identifierNext", 'button[jsname="LgbsSe"]', 'button[type="submit"]']
            )
            await asyncio.sleep(3.5)

            email_err = await self._check_page_error()
            if email_err:
                self.auth_step = "error"
                self.auth_error = f"Google rejected email: {email_err}"
                self.auth_in_progress = False
                return

            self.auth_step = "filling_password"
            filled_pwd = False
            for _ in range(20):
                if await self._fill_and_submit_password(password):
                    filled_pwd = True
                    break
                await asyncio.sleep(0.5)

            if not filled_pwd:
                self.auth_step = "interactive_required"
                self.interactive_needed = True
                self.interactive_reason = "Google presented a CAPTCHA or non-password challenge. Complete sign-in in the Interactive Live Browser."
                await self._monitor_auth_loop(email)
                return

            await asyncio.sleep(3.5)
            pwd_err = await self._check_page_error()
            if pwd_err:
                err_lower = pwd_err.lower()
                benign_2fa = any(
                    k in err_lower
                    for k in (
                        "verify",
                        "bestätigen",
                        "identity",
                        "identität",
                        "challenge",
                        "2-step",
                        "2-schritt",
                        "two-step",
                        "code",
                        "phone",
                        "telefon",
                        "security",
                        "sicherheit",
                        "device",
                        "gerät",
                    )
                )
                if not benign_2fa:
                    self.auth_step = "error"
                    self.auth_error = f"Google rejected password: {pwd_err}"
                    self.auth_in_progress = False
                    return

            await self._monitor_auth_loop(email)
        except asyncio.CancelledError:
            self.auth_in_progress = False
            self.auth_step = "idle"
            self.interactive_needed = False
        except Exception as err:
            _LOGGER.exception("Error in Google Auth Sequence: %s", err)
            self.auth_step = "error"
            self.auth_error = "Authentication sequence failed"
            self.auth_in_progress = False

    async def _monitor_auth_loop(self, email: str) -> None:
        """Monitor EmbeddedSetup redirects, terms screens, 2FA prompts, and oauth_token cookie."""
        deadline = time.monotonic() + 240
        while time.monotonic() < deadline:
            url_now = await self.cdp.send_cmd(
                "Runtime.evaluate", {"expression": "window.location.href", "returnByValue": True}
            )
            current_url = str(url_now.get("value") or "") if isinstance(url_now, dict) else ""

            oauth_token = await self._extract_oauth_cookie()
            if oauth_token:
                self.auth_step = "exchanging"
                self.interactive_needed = False
                self.interactive_reason = None
                effective_email = email or self._target_email or ""
                await self._complete_token_exchange(effective_email, oauth_token)
                return

            if await self._click_continue_next() or await self._click_accept_terms():
                await asyncio.sleep(2.0)
                continue

            challenge = await self._detect_2fa_challenge()
            if challenge:
                ctype = challenge.get("type")
                self.two_factor_data = challenge
                if ctype == "prompt":
                    self.auth_step = "2fa_prompt"
                elif ctype in ("sms", "totp", "code"):
                    self.auth_step = "2fa_code"
                elif ctype == "captcha":
                    self.auth_step = "interactive_required"
                    self.interactive_needed = True
                    self.interactive_reason = "CAPTCHA or interactive challenge detected. Use Live Browser."
                else:
                    self.auth_step = "2fa_general"
            elif "challenge" in current_url and self.auth_step not in ("2fa_prompt", "2fa_code"):
                self.auth_step = "interactive_required"
                self.interactive_needed = True
                self.interactive_reason = "Google security verification active. Use Live Browser if needed."

            await asyncio.sleep(1.5)

        self.auth_step = "error"
        self.auth_error = "Authentication timed out after 4 minutes"
        self.auth_in_progress = False
        self.interactive_needed = False

    async def _fill_email_field(self, email: str) -> bool:
        """Fill email input on EmbeddedSetup page."""
        safe_email = email.replace("\\", "\\\\").replace("'", "\\'")
        script = f"""
        (() => {{
            const selectors = [
                'input[type="email"]', '#identifierId', 'input[name="identifier"]',
                'input[name="email"]', 'input[autocomplete="username"]', 'input[autocomplete="email"]'
            ];
            for (const sel of selectors) {{
                const el = document.querySelector(sel);
                if (el && el.offsetParent !== null) {{
                    el.focus();
                    const ns = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    ns.call(el, '{safe_email}');
                    el.dispatchEvent(new Event('input', {{ bubbles: true }}));
                    el.dispatchEvent(new Event('change', {{ bubbles: true }}));
                    return true;
                }}
            }}
            return false;
        }})();
        """
        for _ in range(25):
            res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
            if isinstance(res, dict) and res.get("value") is True:
                return True
            await asyncio.sleep(0.5)
        return False

    async def _click_selector_list(self, selectors: list[str]) -> bool:
        """Click the first visible button matching one of selectors."""
        sel_json = ", ".join(f"'{s}'" for s in selectors)
        script = f"""
        (() => {{
            for (const sel of [{sel_json}]) {{
                const btn = document.querySelector(sel);
                if (btn && btn.offsetParent !== null) {{ btn.click(); return true; }}
            }}
            const form = document.querySelector('form');
            if (form) {{ form.submit(); return true; }}
            return false;
        }})();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        return bool(isinstance(res, dict) and res.get("value"))

    async def _click_continue_next(self) -> str | None:
        script = r"""
        (() => {
            const avoid = ['cancel', 'ablehnen', 'disagree', 'deny', 'back', 'zurück', 'nein', 'no'];
            const accept = ['weiter', 'next', 'continue', 'fortfahren', 'bestätigen', 'confirm'];
            for (const el of document.querySelectorAll('button, div[role="button"], a[role="button"]')) {
                const text = (el.innerText || el.textContent || '').toLowerCase().trim();
                if (!text || text.length > 60 || avoid.some(k => text.includes(k))) continue;
                if (accept.some(k => text.includes(k)) && el.offsetParent !== null) {
                    el.click(); return text.substring(0, 30);
                }
            }
            return null;
        })();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        val = res.get("value") if isinstance(res, dict) else None
        return val if isinstance(val, str) and val else None

    async def _click_accept_terms(self) -> str | None:
        script = r"""
        (() => {
            const avoid = ['cancel', 'ablehnen', 'disagree', 'deny', 'back', 'zurück', 'nein', 'no'];
            const accept = ['accept', 'agree', 'zustimmen', 'ich stimme zu', 'i agree', 'akzeptieren', 'got it'];
            for (const el of document.querySelectorAll('button, div[role="button"], a[role="button"]')) {
                const text = (el.innerText || el.textContent || '').toLowerCase().trim();
                if (!text || text.length > 80 || avoid.some(k => text.includes(k))) continue;
                if (accept.some(k => text.includes(k)) && el.offsetParent !== null) {
                    el.click(); return text.substring(0, 30);
                }
            }
            return null;
        })();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        val = res.get("value") if isinstance(res, dict) else None
        return val if isinstance(val, str) and val else None

    async def _fill_and_submit_password(self, password: str) -> bool:
        """Fill password field and click submit on Google authentication or challenge screens."""
        safe_password = password.replace("\\", "\\\\").replace("'", "\\'")
        fill_script = f"""
        (() => {{
            for (const sel of ['input[type="password"]', 'input[name="Passwd"]', 'input[autocomplete="current-password"]']) {{
                const el = document.querySelector(sel);
                if (el && el.offsetParent !== null) {{
                    el.focus();
                    const ns = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                    ns.call(el, '{safe_password}');
                    el.dispatchEvent(new Event('input', {{ bubbles: true }}));
                    el.dispatchEvent(new Event('change', {{ bubbles: true }}));
                    return true;
                }}
            }}
            return false;
        }})();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": fill_script, "returnByValue": True})
        if not (isinstance(res, dict) and res.get("value") is True):
            return False
        await asyncio.sleep(0.4)
        await self._click_selector_list(
            ["#passwordNext button", "#passwordNext", 'button[jsname="LgbsSe"]', 'button[type="submit"]']
        )
        return True

    async def _check_page_error(self) -> str | None:
        script = r"""
        (() => {
            const err = document.querySelector('div[aria-live="assertive"], div[jsname="B1fBne"], span[jsslot]');
            return err && err.innerText && err.innerText.trim().length > 3 ? err.innerText.trim() : null;
        })();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        val = res.get("value") if isinstance(res, dict) else None
        if isinstance(val, str) and len(val.strip()) > 3:
            lower = val.strip().lower()
            fps = ("welcome", "willkommen", "google", "sign in", "anmelden", "continue", "weiter", "next", "loading")
            if any(fp == lower or lower.startswith(fp + "\n") for fp in fps):
                return None
            return val.strip()
        return None

    async def _detect_2fa_challenge(self) -> dict[str, Any] | None:
        script = r"""
        (() => {
            const bodyText = document.body ? document.body.innerText : '';
            const lower = bodyText.toLowerCase();
            if (document.querySelector('iframe[src*="recaptcha"], img[src*="captcha"]') || lower.includes('captcha')) {
                return { type: 'captcha', title: 'CAPTCHA Verification', text: bodyText.substring(0, 300) };
            }
            const numberEl = document.querySelector('div[data-challengeinfo], div[jsname="r4nke"], span[jsname="V67aGc"], div.hK3Xcf');
            if (numberEl && numberEl.innerText && /^\d{1,3}$/.test(numberEl.innerText.trim())) {
                return { type: 'prompt', number: numberEl.innerText.trim(), text: bodyText.substring(0, 300) };
            }
            const match = bodyText.match(/(?:tippe|tap|number|zahl|select)\s*(?:auf|on)?\s*[:\s]*(\d{1,3})/i);
            if (match) return { type: 'prompt', number: match[1], text: bodyText.substring(0, 300) };
            const smsInput = document.querySelector('input[type="tel"], input[name="Pin"], #idvPin');
            if (smsInput && smsInput.offsetParent !== null) {
                return { type: 'sms', title: 'SMS Verification', text: bodyText.substring(0, 300) };
            }
            const totpInput = document.querySelector('#totpPin, input[name="totpPin"], input[autocomplete="one-time-code"]');
            if (totpInput && totpInput.offsetParent !== null) {
                return { type: 'totp', title: 'Authenticator App', text: bodyText.substring(0, 300) };
            }
            if (location.href.includes('challenge') || lower.includes("verify it's you") || lower.includes("identität bestätigen")) {
                return { type: 'general', title: 'Google Security Verification', text: bodyText.substring(0, 300) };
            }
            return null;
        })();
        """
        res = await self.cdp.send_cmd("Runtime.evaluate", {"expression": script, "returnByValue": True})
        val = res.get("value") if isinstance(res, dict) else None
        return val if isinstance(val, dict) else None

    async def _extract_oauth_cookie(self) -> str | None:
        res = await self.cdp.send_cmd(
            "Network.getCookies", {"urls": ["https://accounts.google.com", "https://google.com"]}
        )
        if isinstance(res, dict) and isinstance(res.get("cookies"), list):
            for cookie in res["cookies"]:
                if cookie.get("name") == "oauth_token":
                    val = str(cookie.get("value") or "")
                    if val.startswith("oauth2_4/") or len(val) > 20:
                        return val
        return None

    async def _complete_token_exchange(self, email: str, oauth_token: str) -> None:
        try:
            from gpsoauth import exchange_token

            res = await asyncio.to_thread(exchange_token, email, oauth_token, "android-701ab861a7be")
            if "Token" in res:
                master_token = str(res["Token"])
                if self._on_success_callback:
                    self._on_success_callback(email, master_token)
                self.auth_step = "success"
                self.auth_in_progress = False
                self.interactive_needed = False
                _LOGGER.info("Master Token successfully generated for %s", email)
                await self.start_interactive_unlock(
                    email=email, master_token=master_token, password=self._last_password, poll_seconds=60.0
                )
            else:
                self.auth_step = "error"
                self.auth_error = f"Google token exchange error: {res.get('Error', 'ExchangeFailed')}"
                self.auth_in_progress = False
        except Exception as err:
            _LOGGER.exception("Token exchange failed: %s", err)
            self.auth_step = "error"
            self.auth_error = "Token exchange failed"
            self.auth_in_progress = False


browser_service = GoogleHomeBrowserService()
