import asyncio
import contextlib
import logging
import os
import subprocess
import time
from typing import Any

from browser_auth_flow import (
    build_chromium_cmd,
    get_qr_code,
    poll_for_app_approval,
    poll_for_qr_approval,
    start_login,
    submit_2fa,
)
from browser_auth_flow import (
    normalize_phone as _normalize_phone,
)
from core.auth import AuthHelper
from core.cdp import CDPClient
from core.constants import (
    CDP_PORT,
    CHROME_FULL_VERSION,
    CHROME_MAJOR_VERSION,
    DATA_DIR,
    KEEP_ALIVE_INTERVAL,
    TR_DEVICE_MODEL,
    USER_AGENT,
)
from core.session_manager import SessionManager
from core.verifier import verify_tr_token
from core.ws_keeper import TRWebSocketKeeper

__all__ = ["TradeRepublicBrowserService", "_normalize_phone", "browser_service"]

_LOGGER = logging.getLogger(__name__)
_AUTH_EXPIRED_MSG = "Session expired or rejected by Trade Republic (HTTP 401). Please re-authenticate."


class TradeRepublicBrowserService:
    """Orchestrates Chromium, Session Persistence, Authentication, and 24/7 Keepalive."""

    def __init__(self) -> None:
        self.cdp = CDPClient(CDP_PORT)
        self.session_manager = SessionManager()
        self.auth_helper = AuthHelper(self.cdp)

        self.proc: subprocess.Popen | None = None
        self._is_logged_in_override: bool | None = None
        self.session_token: str | None = None
        self.phone_number: str | None = None
        self.status_message: str = "App started. Ready for login."
        self.last_sync_time: float | None = None
        self.last_error: str | None = None
        self.client_requests_count: int = 0
        self.token_verified_at: float | None = None
        self.last_login_time: float | None = None
        self.last_token_update_time: float | None = None
        self.last_logout_time: float | None = None
        self.last_logout_reason: str | None = None
        self.last_session_duration: float | None = None
        self.last_interaction_type: str = "None"
        self.last_interaction_details: str = "No interactions yet"
        self.request_counts_by_type: dict[str, int] = {"data": 0, "session": 0, "refresh": 0, "status": 0}

        self._lock = asyncio.Lock()
        self._keepalive_task: asyncio.Task | None = None
        self._approval_poll_task: asyncio.Task | None = None
        self._qr_poll_task: asyncio.Task | None = None
        self._qr_polling_active: bool = False
        self.login_started_at: float | None = None
        self._last_invalidated_token: str | None = None
        self.renderer_healthy: bool = False
        self._last_restart_ts: float = 0.0

        self._ws_keeper = TRWebSocketKeeper(
            token_factory=lambda: self.session_token,
            on_auth_lost_callback=self._on_ws_auth_lost,
            on_token_refresh=self._on_ws_token_refresh,
        )

    @property
    def is_logged_in(self) -> bool:
        """Dynamic login status driven by persistent keeper."""
        if self._is_logged_in_override is not None:
            return self._is_logged_in_override
        return bool(getattr(self, "_ws_keeper", None) and self._ws_keeper.is_authenticated)

    @is_logged_in.setter
    def is_logged_in(self, value: bool) -> None:
        self._is_logged_in_override = value

    @property
    def is_login_in_progress(self) -> bool:
        """True while an interactive login/2FA flow is active."""
        return bool(self.login_started_at and not self.is_logged_in and (time.time() - self.login_started_at) < 120)

    def _build_chromium_cmd(self, start_url: str = "about:blank") -> list[str]:
        return build_chromium_cmd(start_url)

    async def _init_cdp_session(self) -> None:
        """Enable required CDP domains, consistent Chrome UA metadata, and anti-automation shim."""
        await self.cdp.send_cmd("Page.enable")
        await self.cdp.send_cmd("Network.enable")
        await self.cdp.send_cmd(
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
        )
        await self.cdp.send_cmd(
            "Page.addScriptToEvaluateOnNewDocument",
            {"source": "Object.defineProperty(navigator, 'webdriver', {get: () => undefined})"},
        )

    async def restart_chromium(self, reason: str) -> bool:
        """Restart headless Chromium cleanly and verify renderer responsiveness."""
        _LOGGER.warning("Restarting headless Chromium (%s)...", reason)
        self._last_restart_ts = time.monotonic()
        if self.proc is not None:
            with contextlib.suppress(Exception):
                self.proc.terminate()
                self.proc.wait(timeout=3)
            if self.proc.poll() is None:
                with contextlib.suppress(Exception):
                    self.proc.kill()
                    self.proc.wait(timeout=2)
        await self.cdp.close()
        self.proc = subprocess.Popen(
            self._build_chromium_cmd("about:blank"), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
        )
        if not await self.cdp.wait_for_ready(timeout=45.0):
            _LOGGER.warning("Chromium CDP not ready after restart within 45s")
            self.renderer_healthy = False
            return False
        with contextlib.suppress(Exception):
            await self._init_cdp_session()
        if self.session_token:
            with contextlib.suppress(Exception):
                await self.auth_helper.inject_session_cookies(self.session_token)
        self.renderer_healthy = await self.cdp.is_renderer_alive(timeout=5.0)
        return self.renderer_healthy

    async def ensure_browser_healthy(self) -> bool:
        """Ensure Chromium process and page renderer are responsive; recover automatically."""
        if self.proc is None or self.proc.poll() is not None:
            if self.proc is not None and self._last_restart_ts and (time.monotonic() - self._last_restart_ts) < 60.0:
                _LOGGER.warning(
                    "Skipping Chromium restart (process exit code %s; backoff active %.0fs remaining)",
                    self.proc.poll(),
                    60.0 - (time.monotonic() - self._last_restart_ts),
                )
                self.renderer_healthy = False
                return False
            exit_info = f"exit code {self.proc.poll()}" if self.proc is not None else "not running"
            return await self.restart_chromium(f"process {exit_info}")
        if await self.cdp.is_renderer_alive(timeout=5.0):
            self.renderer_healthy = True
            return True
        _LOGGER.warning("Chromium renderer unresponsive; recreating page target...")
        if await self.cdp.recreate_page_target():
            with contextlib.suppress(Exception):
                await self._init_cdp_session()
            if await self.cdp.is_renderer_alive(timeout=5.0):
                self.renderer_healthy = True
                return True
        if self._last_restart_ts and (time.monotonic() - self._last_restart_ts) < 300.0:
            _LOGGER.warning(
                "Skipping Chromium restart (renderer unresponsive; cooldown active %.0fs remaining)",
                300.0 - (time.monotonic() - self._last_restart_ts),
            )
            self.renderer_healthy = False
            return False
        return await self.restart_chromium("renderer unresponsive")

    async def start(self) -> None:
        """Start headless Chromium with remote debugging port."""
        try:
            os.makedirs(DATA_DIR, exist_ok=True)
            _LOGGER.info("Launching headless Chromium via CDP...")
            self.proc = subprocess.Popen(
                self._build_chromium_cmd("about:blank"), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
            )
            if not await self.cdp.wait_for_ready(timeout=45.0):
                _LOGGER.warning("Chromium CDP not ready within 45s — proceeding anyway")
                self.renderer_healthy = False
            else:
                try:
                    await self._init_cdp_session()
                except Exception as cdp_init_err:  # noqa: BLE001
                    _LOGGER.debug("Could not run initial CDP setup: %s", cdp_init_err)
                self.renderer_healthy = await self.cdp.is_renderer_alive(timeout=5.0)

            await self._load_saved_session()
            self._ws_keeper.start()
            self._keepalive_task = asyncio.create_task(self._keepalive_loop())
            asyncio.create_task(self._startup_validation())
        except Exception as e:
            _LOGGER.error("Failed to start browser process: %s", e)
            self.renderer_healthy = False
            self.status_message = f"Error starting browser: {e}"

    async def _on_ws_auth_lost(self, reason: str = "") -> None:
        """Handle permanent auth loss (HTTP 401) from WS keeper without retry loops."""
        if not self.last_logout_time:
            logout_now = time.time()
            dur = (logout_now - self.last_login_time) if self.last_login_time else None
            self.last_logout_time = logout_now
            self.last_session_duration = dur
            self.last_logout_reason = reason or _AUTH_EXPIRED_MSG
            self.session_manager.record_logout(
                self.last_logout_reason, self.last_session_duration, logout_time=self.last_logout_time
            )
        self.is_logged_in = False
        self.status_message = "Session token expired. Please re-authenticate."
        self.last_error = reason or self.last_logout_reason or _AUTH_EXPIRED_MSG

    async def _startup_validation(self) -> None:
        """Confirm keeper authenticated after startup or mark expired cleanly."""
        await asyncio.sleep(20)
        if self._ws_keeper.is_authenticated:
            self._is_logged_in_override = None
            self.last_error = None
            self.status_message = "Everything is connected and running normally."
            return

        if (
            self._ws_keeper.last_error
            and "401" in self._ws_keeper.last_error
            and self._is_logged_in_override is not False
        ):
            _LOGGER.info("Startup validation: keeper reported 401 — attempting single browser rotation...")
            rotated = await self._on_ws_token_refresh()
            if rotated:
                _LOGGER.info("Startup validation: successfully rotated token via browser!")
                self._ws_keeper.update_token(rotated)
                self._is_logged_in_override = None
                self.last_error = None
                self.status_message = "Everything is connected and running normally."
                return
            _LOGGER.warning("Startup validation: saved session token rejected by TR (401) — marking expired")
            await self._on_ws_auth_lost(self._ws_keeper.last_error)

    async def verify_token_validity(self, token: str) -> bool:
        """Check token validity via the keeper's persistent connection state."""
        if not token or not self._ws_keeper.is_authenticated:
            return False
        self.token_verified_at = time.time()
        return True

    async def _load_saved_session(self) -> None:
        data = self.session_manager.load()
        if not data:
            return
        self.session_token = data.get("session_token")
        self.phone_number = data.get("phone_number")
        if updated_at := data.get("updated_at"):
            self.last_token_update_time = float(updated_at)
            self.last_login_time = data.get("last_login_time", float(updated_at))
        self.last_logout_time = data.get("last_logout_time")
        self.last_logout_reason = data.get("last_logout_reason")
        self.last_session_duration = data.get("last_session_duration")
        if self.session_token:
            await self.auth_helper.inject_session_cookies(self.session_token)
            self.status_message = "Validating Trade Republic connection..."
            self.last_error = None
            _LOGGER.info("Loaded session token from disk — keeper will verify connection shortly")

    async def save_session(
        self, token: str, phone: str | None = None, is_new_login: bool = False, notify_keeper: bool = True
    ) -> None:
        if not token:
            _LOGGER.warning("Attempted to save empty session token")
            return
        clean_tok = token.strip().strip('"').strip("'")
        self.session_token = clean_tok
        if phone:
            self.phone_number = phone
        self._is_logged_in_override = None
        self.last_token_update_time = time.time()
        if is_new_login or not self.last_login_time:
            self.last_login_time = time.time()
            self._last_invalidated_token = None
        self.last_logout_time = None
        self.last_logout_reason = None
        self.last_session_duration = None
        self.status_message = "Everything is connected and running normally. Re-login is only required if your session expires or if you experience connection issues."
        self.last_error = None
        self.session_manager.save(
            clean_tok,
            self.phone_number,
            login_time=self.last_login_time,
            logout_time=None,
            logout_reason=None,
            duration_seconds=None,
        )
        await self.auth_helper.inject_session_cookies(clean_tok)
        if notify_keeper:
            self._ws_keeper.update_token(clean_tok)

    def _cancel_poll_tasks(self, exclude_current: bool = True) -> None:
        current_task = asyncio.current_task() if exclude_current else None
        for attr in ("_approval_poll_task", "_qr_poll_task"):
            task = getattr(self, attr, None)
            if task and not task.done() and task is not current_task:
                task.cancel()
            if task is not current_task:
                setattr(self, attr, None)
        self._qr_polling_active = False

    async def _finalize_login(self, token: str, source: str) -> None:
        """Persist verified login idempotently and wait briefly for WS keeper handshake."""
        clean_tok = token.strip().strip('"').strip("'")
        if self.is_logged_in and self.session_token == clean_tok:
            _LOGGER.debug("Login already finalized; skipping duplicate finalize from %s", source)
            return
        self.login_started_at = None
        self._cancel_poll_tasks(exclude_current=True)
        await self.save_session(clean_tok, is_new_login=True, notify_keeper=True)
        await self._ws_keeper.wait_until_connected(timeout=6.0)
        _LOGGER.info("Login finalized via %s (ws_authenticated=%s)", source, self._ws_keeper.is_authenticated)

    async def _navigate_and_extract_token(self) -> str | None:
        """Navigate Chromium to TR web app and extract any rotated token."""
        if not self.cdp or not self.session_token:
            return None
        existing_token = await self.auth_helper.extract_token_from_cookies()
        if not existing_token:
            await self.auth_helper.inject_session_cookies(self.session_token)
        await self.cdp.send_cmd("Page.navigate", {"url": "https://app.traderepublic.com"})
        await asyncio.sleep(4)
        for _ in range(3):
            await self.cdp.send_cmd(
                "Runtime.evaluate",
                {
                    "expression": "window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('mousemove'));"
                },
            )
            await asyncio.sleep(3)
            new_token = await self.auth_helper.extract_token_from_cookies(exclude_token=self.session_token)
            if new_token and new_token != self.session_token and await verify_tr_token(new_token):
                return new_token
        return None

    async def _on_ws_token_refresh(self) -> str | None:
        """Attempt immediate browser navigation and token extraction when WS gets 401."""
        if not self.cdp or self.is_login_in_progress or not self.session_token:
            return None
        try:
            async with asyncio.timeout(25):
                async with self._lock:
                    _LOGGER.info("Browser Service: rotating token via Chromium on WS 401...")
                    new_token = await self._navigate_and_extract_token()
                    if new_token:
                        _LOGGER.info("Browser Service: successfully extracted and verified rotated token")
                        await self.save_session(new_token, notify_keeper=False)
                        return new_token
        except Exception as e:
            _LOGGER.debug("Browser Service: token rotation error: %s", e)
        return None

    async def start_login(self, phone: str, pin: str) -> dict[str, Any]:
        """Navigate and input credentials via CDP + trigger push/SMS."""
        return await start_login(self, phone, pin)

    async def get_qr_code(self, force_refresh: bool = False) -> dict[str, Any]:
        """Navigate to login, ensure QR challenge is present and extract it."""
        return await get_qr_code(self, force_refresh=force_refresh)

    async def _poll_for_qr_approval(self) -> None:
        await poll_for_qr_approval(self)

    async def _poll_for_app_approval(self) -> None:
        await poll_for_app_approval(self)

    async def submit_2fa(self, code: str) -> dict[str, Any]:
        """Submit 2FA code or check In-App approval via CDP."""
        return await submit_2fa(self, code)

    async def refresh_session(self) -> str | None:
        """Sync keeper auth state or attempt a single Chromium rotation if auth failed."""
        async with self._lock:
            try:
                if self._ws_keeper.is_authenticated:
                    self.is_logged_in = True
                    self.token_verified_at = time.time()
                    self.last_error = None
                    self.status_message = "Everything is connected and running normally. Session renewed."
                    return self.session_token

                if not self.session_token or self._is_logged_in_override is False or not self._ws_keeper._running:
                    return None

                _LOGGER.debug("WS Keeper not authenticated — actively rotating session in Chromium...")
                try:
                    if browser_token := await self._navigate_and_extract_token():
                        _LOGGER.info("Extracted and verified new token from Chromium cookies, updating session")
                        await self.save_session(browser_token, notify_keeper=True)
                        return browser_token
                except Exception as rot_e:
                    _LOGGER.debug("Active rotation in refresh_session failed: %s", rot_e)

                if self._ws_keeper.last_error and "401" in self._ws_keeper.last_error:
                    await self._on_ws_auth_lost(self._ws_keeper.last_error)
                    return None
                return self.session_token
            except Exception as e:
                _LOGGER.debug("Session refresh attempt info: %s", e)
            return self.session_token

    async def _keepalive_loop(self) -> None:
        """Chromium watchdog and keeper state sync loop."""
        while True:
            await asyncio.sleep(KEEP_ALIVE_INTERVAL)
            try:
                if not self._lock.locked() and not self.is_login_in_progress:
                    async with self._lock:
                        await self.ensure_browser_healthy()

                if (
                    not self.session_token
                    or self._is_logged_in_override is False
                    or not self._ws_keeper._running
                    or self.is_login_in_progress
                ):
                    _LOGGER.debug("Keepalive: no active session — skipping TR network activity")
                    continue

                token_age = time.time() - (self.last_token_update_time or self.last_login_time or 0)
                needs_refresh = ((not self._ws_keeper.is_authenticated) and self.last_login_time is not None) or (
                    token_age > 210
                )

                if needs_refresh and not self._lock.locked():
                    async with self._lock:
                        try:
                            _LOGGER.debug("Keepalive: refreshing web session via Chromium (age: %ss)", int(token_age))
                            if new_token := await self._navigate_and_extract_token():
                                _LOGGER.info(
                                    "Keepalive: renewed session token from Chromium (length: %s)", len(new_token)
                                )
                                await self.save_session(new_token, notify_keeper=not self._ws_keeper.is_authenticated)
                            else:
                                self.last_token_update_time = time.time()
                        except Exception as renew_err:  # noqa: BLE001
                            _LOGGER.debug("Keepalive token rotation attempt: %s", renew_err)

                await self.refresh_session()
            except asyncio.CancelledError:
                break
            except Exception as e:
                _LOGGER.debug("Keepalive error: %s", e)

    async def close(self) -> None:
        """Shut down keeper, tasks, CDP HTTP session, and Chromium process cleanly."""
        self._ws_keeper.stop(shutdown=True)
        self._cancel_poll_tasks(exclude_current=False)
        if self._keepalive_task:
            self._keepalive_task.cancel()
        await self.cdp.close()
        if self.proc:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=3)
            except Exception as exc:  # noqa: BLE001
                _LOGGER.debug("Chromium did not terminate cleanly, killing process: %s", exc)
                self.proc.kill()


browser_service = TradeRepublicBrowserService()
