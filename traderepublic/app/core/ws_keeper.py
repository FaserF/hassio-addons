"""Persistent WebSocket connection keeper for Trade Republic.

Maintains a single long-lived authenticated WebSocket connection to
wss://api.traderepublic.com with lightweight subscriptions.
"""

import asyncio
import contextlib
import inspect
import json
import logging
import ssl
import time
from collections.abc import Callable
from typing import Any

import websockets

from .constants import USER_AGENT
from .webhook import TRWebhookDispatcher
from .ws_handlers import (
    handle_message,
    handle_sub_error,
    periodic_refresh_loop,
    sync_categories,
)
from .ws_parsers import (
    AUTH_EXPIRED_MSG as _AUTH_EXPIRED_MSG,
)
from .ws_parsers import (
    CAT_TYPE_MAP as _CAT_TYPE_MAP,
)
from .ws_parsers import (
    DATA_REFRESH_INTERVAL as _DATA_REFRESH_INTERVAL,
)
from .ws_parsers import (
    HANDSHAKE_PAYLOAD as _HANDSHAKE_PAYLOAD,
)
from .ws_parsers import (
    RECONNECT_DELAY_MAX as _RECONNECT_DELAY_MAX,
)
from .ws_parsers import (
    RECONNECT_DELAY_MIN as _RECONNECT_DELAY_MIN,
)
from .ws_parsers import (
    TR_WS_URL as _TR_WS_URL,
)
from .ws_parsers import (
    default_exchanges,
    extract_instrument_exchanges,
    recalculate_portfolio,
)
from .ws_parsers import (
    default_latest_data as _default_latest_data,
)
from .ws_parsers import (
    is_http_401 as _is_http_401,
)
from .ws_parsers import (
    parse_price as _parse_price,
)

__all__ = [
    "TRWebSocketKeeper",
    "_AUTH_EXPIRED_MSG",
    "_CAT_TYPE_MAP",
    "_DATA_REFRESH_INTERVAL",
    "_HANDSHAKE_PAYLOAD",
    "_RECONNECT_DELAY_MAX",
    "_RECONNECT_DELAY_MIN",
    "_TR_WS_URL",
    "_default_latest_data",
    "_is_http_401",
    "_parse_price",
]

_LOGGER = logging.getLogger(__name__)


class TRWebSocketKeeper:
    """Keeps a single persistent, authenticated WebSocket connection to TR."""

    def __init__(
        self,
        token_factory: Callable[[], str | None],
        on_data_callback: Callable[[dict[str, Any]], None] | None = None,
        on_auth_lost_callback: Callable[..., Any] | None = None,
        on_token_refresh: Callable[[], Any] | None = None,
    ) -> None:
        self._token_factory = token_factory
        self._on_data_callback = on_data_callback
        self._on_auth_lost_callback = on_auth_lost_callback
        self._on_token_refresh = on_token_refresh
        self._ws: Any | None = None
        self._task: asyncio.Task | None = None
        self._connected_event = asyncio.Event()
        self.is_authenticated: bool = False
        self.last_error: str | None = None
        self._running: bool = False
        self._reconnect_delay: float = _RECONNECT_DELAY_MIN
        self.latest_data: dict[str, Any] = _default_latest_data()
        self.last_data_update_time: float | None = None
        self.active_categories: set[str] = {"portfolio", "cash", "savings", "card", "timeline"}
        self._subscribed_categories: dict[str, int] = {}
        self._portfolio_payload: dict[str, Any] = {}
        self._prices: dict[str, float] = {}
        self._ticker_subs: dict[int, dict[str, Any]] = {}
        self._instrument_subs: dict[int, dict[str, Any]] = {}
        self._ticker_fallbacks: dict[str, list[str]] = {}
        self._subscribed_isins: set[str] = set()
        self._sub_map: dict[int, str] = {}
        self._sub_counter: int = 10
        self._generation: int = 0
        self.webhook: TRWebhookDispatcher = TRWebhookDispatcher()

    @property
    def is_connecting(self) -> bool:
        """True while keeper is actively connecting with a token and no auth error yet."""
        return bool(self._running and not self.is_authenticated and self.last_error is None and self._token_factory())

    def start(self) -> None:
        """Start the keeper loop as a background task."""
        if self._task and not self._task.done():
            return
        self._running = True
        self._task = asyncio.create_task(self._run_loop(), name="tr-ws-keeper")

    def stop(self, shutdown: bool = False) -> None:
        """Stop the keeper and close the connection."""
        self._generation += 1
        self._running = False
        self.is_authenticated = False
        self._connected_event.clear()
        if self._task and not self._task.done():
            self._task.cancel()
        if self._ws:
            old_ws = self._ws
            self._ws = None
            with contextlib.suppress(RuntimeError):
                asyncio.get_running_loop().create_task(self._close_ws_instance(old_ws))
        if shutdown:
            with contextlib.suppress(RuntimeError):
                asyncio.get_running_loop().create_task(self.webhook.close())

    def update_token(self, token: str) -> None:
        """Provide a new token and reconnect cleanly."""
        self._generation += 1
        self.last_error = None
        self.is_authenticated = False
        self._connected_event.clear()
        self._running = True
        if self._task and not self._task.done():
            self._task.cancel()
        if self._ws:
            old_ws = self._ws
            self._ws = None
            with contextlib.suppress(RuntimeError):
                asyncio.get_running_loop().create_task(self._close_ws_instance(old_ws))
        self._task = asyncio.create_task(self._run_loop(), name="tr-ws-keeper")

    async def wait_until_connected(self, timeout: float = 8.0) -> bool:
        """Wait up to timeout seconds until authenticated or aborted."""
        if self.is_authenticated:
            return True
        deadline = time.monotonic() + timeout
        while self._running and not self.is_authenticated:
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                return False
            try:
                await asyncio.wait_for(self._connected_event.wait(), timeout=min(remaining, 0.25))
            except TimeoutError:
                continue
        return self.is_authenticated

    async def sync_categories(self, categories: set[str]) -> None:
        """Dynamically add or remove subscriptions based on requested active categories."""
        await sync_categories(self, categories)

    def _next_sub_id(self) -> int:
        sub_id = self._sub_counter
        self._sub_counter += 1
        return sub_id

    @staticmethod
    async def _close_ws_instance(ws: Any) -> None:
        with contextlib.suppress(Exception):
            if ws:
                await ws.close()

    async def _close_ws(self) -> None:
        await self._close_ws_instance(self._ws)

    async def _abort_on_auth_loss(self, reason: str) -> None:
        """Mark session expired, stop reconnect loop, and notify owner once."""
        self.is_authenticated = False
        self.last_error = reason
        self._running = False
        self._connected_event.clear()
        await self._close_ws()
        self._ws = None
        if self._on_auth_lost_callback and callable(self._on_auth_lost_callback):
            try:
                sig = inspect.signature(self._on_auth_lost_callback)
                kinds = (
                    inspect.Parameter.POSITIONAL_ONLY,
                    inspect.Parameter.POSITIONAL_OR_KEYWORD,
                    inspect.Parameter.VAR_POSITIONAL,
                )
                accepts_arg = any(p.kind in kinds for p in sig.parameters.values())
                res = self._on_auth_lost_callback(reason) if accepts_arg else self._on_auth_lost_callback()
                if inspect.isawaitable(res):
                    await res
            except Exception as cb_exc:  # noqa: BLE001
                _LOGGER.debug("WS Keeper: auth lost callback error: %s", cb_exc)

    async def _try_rotate_token(self) -> bool:
        """Invoke browser token refresh callback if provided."""
        if not self._on_token_refresh or not callable(self._on_token_refresh):
            return False
        try:
            if await self._on_token_refresh():
                _LOGGER.info("WS Keeper: recovered fresh valid session token from Chromium! Reconnecting...")
                self._reconnect_delay = _RECONNECT_DELAY_MIN
                return True
        except Exception as rot_exc:  # noqa: BLE001
            _LOGGER.debug("Chromium token recovery failed: %s", rot_exc)
        return False

    async def _connect(self) -> bool:
        """Open WebSocket, perform TR handshake and subscribe to live data streams."""
        rotation_attempted = False
        attempt = 0
        while attempt < 3 and self._running:
            token = self._token_factory()
            if not token:
                _LOGGER.debug("WS Keeper: no token available, skipping connect")
                return False
            clean = token.strip().strip('"').strip("'")
            if clean.lower().startswith("bearer "):
                clean = clean[7:].strip()
            headers = {
                "User-Agent": USER_AGENT,
                "Origin": "https://app.traderepublic.com",
                "Authorization": f"Bearer {clean}",
                "Cookie": f"tr_session={clean}; tr_session_id={clean}; sessionToken={clean}",
            }
            try:
                self._ws = await websockets.connect(
                    _TR_WS_URL,
                    ssl=ssl.create_default_context(),
                    additional_headers=headers,
                    ping_interval=20,
                    ping_timeout=20,
                    close_timeout=5,
                )
            except Exception as first_exc:
                if _is_http_401(first_exc):
                    _LOGGER.warning("WS Keeper: connection error: %s", first_exc)
                    if not rotation_attempted:
                        rotation_attempted = True
                        _LOGGER.info("WS Keeper: 401 Unauthorized — attempting single browser session rotation")
                        if await self._try_rotate_token():
                            continue
                    await self._abort_on_auth_loss(_AUTH_EXPIRED_MSG)
                    return False
                attempt += 1
                if attempt < 3:
                    await asyncio.sleep(2 ** (attempt - 1))
                    continue
                _LOGGER.warning("WS Keeper: connection error: %s", first_exc)
                return False
            if not self._ws:
                return False
            handshake = {**_HANDSHAKE_PAYLOAD, "token": clean}
            try:
                async with asyncio.timeout(10):
                    await self._ws.send("connect 26 " + json.dumps(handshake))
                    resp = await self._ws.recv()
                    _LOGGER.info("WS Keeper: handshake response: %s", resp)
                    resp_str = str(resp)
                    resp_lower = resp_str.lower()
                    is_auth_err = resp_str.startswith("26 E") or any(
                        k in resp_lower for k in ("401", "error", "unauth", "invalid")
                    )
                    is_ok = (
                        bool(resp)
                        and not is_auth_err
                        and ("connected" in resp_lower or "success" in resp_lower or resp_str.startswith("26 A"))
                    )
                    if not is_ok:
                        await self._close_ws()
                        self._ws = None
                        if is_auth_err:
                            if not rotation_attempted:
                                rotation_attempted = True
                                _LOGGER.info("WS Keeper: handshake rejected (401) — attempting single browser rotation")
                                if await self._try_rotate_token():
                                    continue
                            _LOGGER.warning("WS Keeper: TR rejected handshake — token invalid")
                            await self._abort_on_auth_loss(_AUTH_EXPIRED_MSG)
                            return False
                        _LOGGER.debug("WS Keeper: unexpected handshake response: %s", resp)
                        return False
                self._sub_map, self._subscribed_categories = {}, {}
                self._ticker_subs, self._instrument_subs = {}, {}
                self._ticker_fallbacks, self._subscribed_isins, self._portfolio_payload = {}, set(), {}
                effective = (
                    set(self.active_categories)
                    | {"portfolio", "cash"}
                    | ({"timeline"} if self.webhook.enabled else set())
                )
                self.active_categories = effective
                for cat in effective:
                    if cat in _CAT_TYPE_MAP:
                        sub_id = self._next_sub_id()
                        self._subscribed_categories[cat], self._sub_map[sub_id] = sub_id, cat
                        await self._ws.send(f'sub {sub_id} {{"type":"{_CAT_TYPE_MAP[cat]}"}}')
                _LOGGER.info("WS Keeper: initial active subscriptions registered (%s)", sorted(effective))
                self.is_authenticated, self.last_error, self._reconnect_delay = True, None, _RECONNECT_DELAY_MIN
                self._connected_event.set()
                _LOGGER.info("WS Keeper: authenticated and connected to Trade Republic")
                return True
            except Exception as exc:
                _LOGGER.debug("WS Keeper: handshake/sub failed: %s", exc)
                await self._close_ws()
                self._ws = None
                attempt += 1
                if attempt < 3:
                    await asyncio.sleep(2 ** (attempt - 1))
                    continue
                return False
        return False

    @staticmethod
    def _default_exchanges(pos: dict[str, Any]) -> list[str]:
        return default_exchanges(pos)

    async def _subscribe_instrument(self, pos: dict[str, Any]) -> None:
        isin = str(pos.get("isin", ""))
        if not isin or not self._ws:
            return
        sub_id = self._next_sub_id()
        self._instrument_subs[sub_id] = pos
        await self._ws.send(f'sub {sub_id} {{"type":"instrument","id":"{isin}"}}')
        _LOGGER.debug("WS Keeper: querying instrument metadata for %s (sub %s)", isin, sub_id)

    async def _subscribe_ticker(self, pos: dict[str, Any], exchange: str, fallbacks: list[str] | None = None) -> None:
        isin = str(pos.get("isin", ""))
        if not isin or not self._ws:
            return
        if fallbacks is not None:
            self._ticker_fallbacks[isin] = list(fallbacks)
        ticker_id = f"{isin}.{exchange}"
        sub_id = self._next_sub_id()
        self._ticker_subs[sub_id] = pos
        await self._ws.send(f'sub {sub_id} {{"type":"ticker","id":"{ticker_id}"}}')
        _LOGGER.debug("WS Keeper: subscribed ticker %s (sub %s)", ticker_id, sub_id)

    def _recalculate_portfolio(self) -> None:
        """Recalculate portfolio metrics from latest in-memory payload & ticker prices."""
        self.last_data_update_time = recalculate_portfolio(self._portfolio_payload, self._prices, self.latest_data)

    def _extract_instrument_exchanges(self, payload: Any, pos: dict[str, Any]) -> list[str]:
        return extract_instrument_exchanges(payload, pos)

    async def _handle_sub_error(self, sub_id: int) -> None:
        await handle_sub_error(self, sub_id)

    async def _handle_message(self, raw_msg: str) -> None:
        """Parse incoming WebSocket messages and update latest_data in-memory."""
        await handle_message(self, raw_msg)

    async def _periodic_refresh_loop(self) -> None:
        """Periodically re-request active category subscriptions (every 5 min)."""
        await periodic_refresh_loop(self)

    async def _receive_loop(self) -> None:
        while self._ws is not None:
            try:
                if msg := await self._ws.recv():
                    await self._handle_message(str(msg))
            except Exception as exc:
                _LOGGER.debug("WS Keeper: recv ended/disconnected: %s", exc)
                return

    async def _run_loop(self) -> None:
        """Main reconnect loop — keeps connection alive until stopped or auth lost."""
        my_gen = self._generation
        while self._running and self._generation == my_gen:
            if not self._token_factory():
                _LOGGER.debug("WS Keeper: waiting for token...")
                await asyncio.sleep(10)
                continue

            if not await self._connect():
                if not self._running or self._generation != my_gen:
                    _LOGGER.debug("WS Keeper: stopped (auth rejected or superseded). Awaiting re-login.")
                    return
                delay = min(self._reconnect_delay, _RECONNECT_DELAY_MAX)
                _LOGGER.debug("WS Keeper: reconnecting in %.0f s", delay)
                self._reconnect_delay = min(self._reconnect_delay * 1.5, _RECONNECT_DELAY_MAX)
                await asyncio.sleep(delay)
                continue

            refresh_task = asyncio.create_task(self._periodic_refresh_loop())
            try:
                await self._receive_loop()
            finally:
                refresh_task.cancel()
                if self._generation == my_gen:
                    await self._close_ws()
                    self._ws = None
                    self.is_authenticated = False
                    self._connected_event.clear()

            if self._running and self._generation == my_gen:
                if self.last_error and "401" in self.last_error:
                    _LOGGER.warning("WS Keeper: auth lost during session — stopping. Awaiting re-login.")
                    self._running = False
                    return
                _LOGGER.info("WS Keeper: connection closed, reconnecting in %.0f s", self._reconnect_delay)
                await asyncio.sleep(self._reconnect_delay)
                self._reconnect_delay = min(self._reconnect_delay * 1.5, _RECONNECT_DELAY_MAX)
