"""E2EE shared_key extraction for Google Find My Device via CDP."""

import asyncio
import json
import logging
import urllib.parse
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from collections.abc import Callable

    from .cdp import CDPClient

_LOGGER = logging.getLogger("googlehome-addon.unlock")

_VAULT_SHIM_JS = """
(() => {
    if (window.mm && window.__vaultShimInstalled) return;
    window.__vaultShimInstalled = true;
    window.__vaultKeysResult = window.__vaultKeysResult || null;
    window.mm = {
        setVaultSharedKeys: function(str, vaultKeys) {
            window.__vaultKeysResult = { method: 'setVaultSharedKeys', str: str, vaultKeys: vaultKeys };
        },
        closeView: function() {
            if (!window.__vaultKeysResult) {
                window.__vaultKeysResult = { method: 'closeView' };
            }
        }
    };
})();
"""


class SharedKeyUnlockMixin:
    """Mixin implementing headless and interactive E2EE shared_key extraction."""

    if TYPE_CHECKING:
        cdp: CDPClient
        extraction_in_progress: bool
        extraction_step: str
        extraction_error: str | None
        interactive_needed: bool
        interactive_reason: str | None
        _last_password: str | None
        _unlock_task: asyncio.Task[str | None] | None
        _on_shared_key_callback: Callable[[str, str], None] | None

        async def start_chromium(self) -> None: ...
        async def _fill_and_submit_password(self, password: str) -> bool: ...

    async def start_interactive_unlock(
        self,
        email: str,
        master_token: str | None = None,
        password: str | None = None,
        poll_seconds: float = 180.0,
    ) -> asyncio.Task[str | None]:
        """Start shared-key extraction in the background so interactive Live Browser can finish it."""
        if self._unlock_task and not self._unlock_task.done():
            self._unlock_task.cancel()
        self._unlock_task = asyncio.create_task(
            self.attempt_shared_key_extraction(
                email=email,
                master_token=master_token,
                password=password,
                poll_seconds=poll_seconds,
            )
        )
        return self._unlock_task

    async def attempt_shared_key_extraction(
        self,
        email: str,
        master_token: str | None = None,
        password: str | None = None,
        poll_seconds: float = 180.0,
    ) -> str | None:
        """Retrieve the Find My E2EE shared_key using headless Chromium + interactive fallback."""
        from .findmy_service import (
            get_browser_session_url,
            get_security_domain_request_url,
            parse_vault_shared_keys,
        )

        self.extraction_in_progress = True
        self.extraction_step = "init"
        self.extraction_error = None
        self.interactive_needed = False
        self.interactive_reason = None

        last_url = ""
        pwd_attempted = False
        effective_pwd = password or self._last_password

        try:
            await self.start_chromium()
            sec_url = get_security_domain_request_url()
            target_url = sec_url

            if master_token and email:
                self.extraction_step = "signing_in"
                session_url = await asyncio.to_thread(get_browser_session_url, email, master_token, sec_url)
                if session_url:
                    target_url = session_url
                    _LOGGER.info("Signing headless browser in via master token before E2EE unlock")
                else:
                    _LOGGER.warning("Could not bootstrap browser session; trying existing cookies")

            self.extraction_step = "navigating_unlock"
            await self.cdp.send_cmd("Page.enable", {})
            await self.cdp.send_cmd("Page.addScriptToEvaluateOnNewDocument", {"source": _VAULT_SHIM_JS})
            _LOGGER.info("Navigating to Find My E2EE security domain unlock")
            await self.cdp.send_cmd("Page.navigate", {"url": target_url}, timeout=20.0)
            await asyncio.sleep(2.0)
            await self.cdp.reconnect_to_active_page()
            await self.cdp.send_cmd("Page.addScriptToEvaluateOnNewDocument", {"source": _VAULT_SHIM_JS})
            await self.cdp.send_cmd("Runtime.evaluate", {"expression": _VAULT_SHIM_JS, "returnByValue": True})

            self.extraction_step = "waiting_keys"
            reloaded = False
            steps = max(1, int(poll_seconds / 0.5))

            for i in range(steps):
                await asyncio.sleep(0.5)
                res = await self.cdp.send_cmd(
                    "Runtime.evaluate",
                    {
                        "expression": (
                            "JSON.stringify({r: window.__vaultKeysResult || null, u: location.href, "
                            "s: !!window.__vaultShimInstalled})"
                        ),
                        "returnByValue": True,
                    },
                )
                val = res.get("value") if isinstance(res, dict) else None
                if not val or not isinstance(val, str):
                    continue
                try:
                    data: dict[str, Any] = json.loads(val)
                except ValueError as err:
                    _LOGGER.debug("Unparseable unlock poll result: %s", err)
                    continue

                last_url = str(data.get("u") or "")

                if "rejected" in last_url or "challenge" in last_url or "signin" in last_url:
                    pwd_attempted, handled = await self._handle_unlock_challenge(
                        last_url=last_url,
                        pwd_attempted=pwd_attempted,
                        effective_pwd=effective_pwd,
                    )
                    if handled:
                        continue

                if not data.get("s"):
                    await self.cdp.send_cmd("Runtime.evaluate", {"expression": _VAULT_SHIM_JS, "returnByValue": True})

                result = data.get("r")
                if (
                    isinstance(result, dict)
                    and result.get("method") == "setVaultSharedKeys"
                    and result.get("vaultKeys")
                ):
                    shared_key_hex = parse_vault_shared_keys(result["vaultKeys"])
                    if shared_key_hex:
                        _LOGGER.info("Successfully extracted Find My Shared Key for %s", email)
                        self.extraction_step = "success"
                        self.extraction_in_progress = False
                        self.interactive_needed = False
                        self.interactive_reason = None
                        if self._on_shared_key_callback:
                            self._on_shared_key_callback(email, shared_key_hex)
                        return shared_key_hex

                    self.extraction_step = "error"
                    self.extraction_error = "Received vault keys but could not parse a valid 64-char hex shared_key."
                    self.extraction_in_progress = False
                    self.interactive_needed = False
                    return None

                if isinstance(result, dict) and result.get("method") == "closeView":
                    _LOGGER.warning("Unlock page closed without returning vault keys")
                    self.extraction_step = "error"
                    self.extraction_error = "Unlock page closed without returning vault keys."
                    self.extraction_in_progress = False
                    self.interactive_needed = False
                    return None

                if not reloaded and i > 10 and "encryption/unlock" in last_url:
                    reloaded = True
                    await self.cdp.send_cmd("Page.reload", {"ignoreCache": True})

        except asyncio.CancelledError:
            self.extraction_in_progress = False
            self.extraction_step = "idle"
            self.interactive_needed = False
            raise
        except Exception as err:
            _LOGGER.warning("Shared key extraction failed: %s", err)
            self.extraction_step = "error"
            self.extraction_error = f"Extraction error: {err}"
            self.extraction_in_progress = False
            self.interactive_needed = False
            return None

        host_path = urllib.parse.urlsplit(last_url)
        _LOGGER.warning("Shared key extraction timed out at %s%s", host_path.netloc, host_path.path)
        self.extraction_in_progress = False
        self.interactive_needed = False
        if not self.extraction_error:
            self.extraction_step = "timeout"
            self.extraction_error = (
                "Extraction timed out waiting for Google unlock confirmation. "
                "Try using the Interactive Live Browser or manual import."
            )
        return None

    async def _handle_unlock_challenge(
        self,
        *,
        last_url: str,
        pwd_attempted: bool,
        effective_pwd: str | None,
    ) -> tuple[bool, bool]:
        """Auto-fill password if prompted, otherwise mark interactive_required and keep polling."""
        body_res = await self.cdp.send_cmd(
            "Runtime.evaluate",
            {
                "expression": "document.body ? document.body.innerText.replace(/\\s+/g, ' ').substring(0, 250) : ''",
                "returnByValue": True,
            },
        )
        body_snippet = (body_res.get("value") or "").strip() if isinstance(body_res, dict) else ""

        if not pwd_attempted and effective_pwd:
            has_pwd_res = await self.cdp.send_cmd(
                "Runtime.evaluate",
                {
                    "expression": '!!document.querySelector(\'input[type="password"], input[name="Passwd"]\')',
                    "returnByValue": True,
                },
            )
            if isinstance(has_pwd_res, dict) and has_pwd_res.get("value") is True:
                self.extraction_step = "filling_password"
                _LOGGER.info("Google re-auth challenge detected during unlock; auto-filling password...")
                if await self._fill_and_submit_password(effective_pwd):
                    await asyncio.sleep(3.5)
                    await self.cdp.send_cmd("Runtime.evaluate", {"expression": _VAULT_SHIM_JS, "returnByValue": True})
                    self.extraction_step = "waiting_keys"
                    return True, True
                pwd_attempted = True

        self.extraction_step = "interactive_required"
        self.interactive_needed = True
        lower_snippet = body_snippet.lower()
        if "not unlocked" in lower_snippet or "isn't unlocked" in lower_snippet or "nicht entsperrt" in lower_snippet:
            reason = (
                "Google requires screen-lock / verification in the browser or on your Android device: "
                "'Your encrypted data isn't unlocked yet'."
            )
        else:
            reason = (
                "Google requires interactive confirmation (password / 2FA / screen-lock). "
                "Open the Interactive Live Browser below to complete verification."
            )
        self.interactive_reason = reason
        self.extraction_error = reason
        if "rejected" in last_url and not self.interactive_needed:
            return pwd_attempted, False
        return pwd_attempted, False

    async def _attempt_shared_key_extraction(
        self,
        email: str,
        master_token: str | None = None,
        password: str | None = None,
        poll_seconds: float = 180.0,
    ) -> str | None:
        """Backwards-compatible alias for attempt_shared_key_extraction."""
        return await self.attempt_shared_key_extraction(
            email=email,
            master_token=master_token,
            password=password,
            poll_seconds=poll_seconds,
        )
