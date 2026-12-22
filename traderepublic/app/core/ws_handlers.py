"""Subscription management and message dispatch helpers for TRWebSocketKeeper."""

from __future__ import annotations

import asyncio
import contextlib
import json
import logging
import time
from typing import TYPE_CHECKING, Any

from .ws_parsers import (
    CAT_TYPE_MAP,
    DATA_REFRESH_INTERVAL,
    apply_card_payload,
    apply_cash_payload,
    apply_savings_payload,
    default_exchanges,
    extract_instrument_exchanges,
    extract_ticker_price,
    parse_timeline_items,
)

if TYPE_CHECKING:
    from .ws_keeper import TRWebSocketKeeper

_LOGGER = logging.getLogger(__name__)


async def sync_categories(keeper: TRWebSocketKeeper, categories: set[str]) -> None:
    """Dynamically add or remove subscriptions based on requested active categories."""
    effective = set(categories) if categories else {"portfolio", "cash"}
    effective.update({"portfolio", "cash"})
    if keeper.webhook.enabled:
        effective.add("timeline")
    keeper.active_categories = effective
    if not keeper._ws or not keeper.is_authenticated:
        return

    for cat in effective:
        if cat not in keeper._subscribed_categories and cat in CAT_TYPE_MAP:
            sub_id = keeper._next_sub_id()
            keeper._subscribed_categories[cat] = sub_id
            keeper._sub_map[sub_id] = cat
            try:
                await keeper._ws.send(f'sub {sub_id} {{"type":"{CAT_TYPE_MAP[cat]}"}}')
                _LOGGER.info("WS Keeper: dynamically subscribed to category '%s' (sub %s)", cat, sub_id)
            except Exception as exc:
                _LOGGER.debug("WS Keeper: dynamic sub '%s' failed: %s", cat, exc)

    protected = {"portfolio", "cash"} | ({"timeline"} if keeper.webhook.enabled else set())
    for cat in list(keeper._subscribed_categories.keys()):
        if cat not in protected and cat not in effective:
            sub_id = keeper._subscribed_categories.pop(cat)
            keeper._sub_map.pop(sub_id, None)
            try:
                await keeper._ws.send(f"unsub {sub_id}")
                _LOGGER.info("WS Keeper: unsubscribed from disabled category '%s' (sub %s)", cat, sub_id)
            except Exception as exc:
                _LOGGER.debug("WS Keeper: dynamic unsub '%s' failed: %s", cat, exc)


async def handle_sub_error(keeper: TRWebSocketKeeper, sub_id: int) -> None:
    """Fall back to next exchange candidate when an instrument or ticker subscription errors."""
    if sub_id in keeper._instrument_subs:
        pos = keeper._instrument_subs.pop(sub_id)
        candidates = default_exchanges(pos)
        await keeper._subscribe_ticker(pos, candidates[0], candidates[1:])
    elif sub_id in keeper._ticker_subs:
        pos = keeper._ticker_subs.pop(sub_id)
        isin = str(pos.get("isin", ""))
        if fallbacks := keeper._ticker_fallbacks.get(isin, []):
            next_ex = fallbacks.pop(0)
            _LOGGER.debug("WS Keeper: ticker fallback for %s -> %s", isin, next_ex)
            await keeper._subscribe_ticker(pos, next_ex)
        else:
            _LOGGER.debug("WS Keeper: all ticker exchange candidates failed for %s", isin)


async def _subscribe_portfolio_positions(keeper: TRWebSocketKeeper, payload: dict[str, Any]) -> None:
    for cat in payload.get("categories", []):
        for pos in cat.get("positions", []):
            isin = pos.get("isin")
            if not isin or isin in keeper._subscribed_isins:
                continue
            keeper._subscribed_isins.add(isin)
            if isinstance(ex_ids := pos.get("exchangeIds"), list) and ex_ids:
                await keeper._subscribe_ticker(pos, str(ex_ids[0]), [str(x) for x in ex_ids[1:]])
            else:
                await keeper._subscribe_instrument(pos)


async def handle_message(keeper: TRWebSocketKeeper, raw_msg: str) -> None:
    """Parse incoming WebSocket messages and update keeper state in-memory."""
    parts = raw_msg.split(" ", 2)
    if len(parts) < 2:
        return
    try:
        sub_id, status = int(parts[0]), parts[1]
    except ValueError:
        return
    if status == "E":
        await handle_sub_error(keeper, sub_id)
        return
    if status != "A":
        return
    try:
        payload = json.loads(parts[2] if len(parts) > 2 else "{}")
    except (ValueError, json.JSONDecodeError, TypeError):
        return

    sub_type = keeper._sub_map.get(sub_id)
    if sub_type == "portfolio":
        keeper._portfolio_payload = payload
        keeper._recalculate_portfolio()
        await _subscribe_portfolio_positions(keeper, payload)
    elif sub_type == "cash":
        if apply_cash_payload(payload, keeper.latest_data):
            keeper._recalculate_portfolio()
    elif sub_type in ("savings", "savingsPlans"):
        apply_savings_payload(payload, keeper.latest_data)
        keeper.last_data_update_time = time.time()
    elif sub_type == "card":
        apply_card_payload(payload, keeper.latest_data)
        keeper.last_data_update_time = time.time()
    elif sub_type == "timeline":
        txs, items = parse_timeline_items(payload)
        keeper.latest_data["recent_transactions"], keeper.latest_data["all_transactions"] = txs[:5], txs
        keeper.last_data_update_time = time.time()
        asyncio.create_task(keeper.webhook.handle_timeline_update(items))
    elif sub_id in keeper._instrument_subs:
        pos = keeper._instrument_subs.pop(sub_id)
        if keeper._ws:
            with contextlib.suppress(Exception):
                await keeper._ws.send(f"unsub {sub_id}")
        candidates = extract_instrument_exchanges(payload, pos)
        await keeper._subscribe_ticker(pos, candidates[0], candidates[1:])
    elif sub_id in keeper._ticker_subs:
        pos = keeper._ticker_subs[sub_id]
        if (isin := pos.get("isin")) and (price := extract_ticker_price(payload)) is not None:
            keeper._prices[isin] = price
            keeper._recalculate_portfolio()
            asyncio.create_task(keeper.webhook.check_price_threshold(isin, str(pos.get("name") or isin), price))


async def periodic_refresh_loop(keeper: TRWebSocketKeeper) -> None:
    """Periodically re-request active category subscriptions (every 5 min)."""
    while keeper._ws is not None and keeper.is_authenticated:
        try:
            await asyncio.sleep(DATA_REFRESH_INTERVAL)
            if not keeper._ws or not keeper.is_authenticated:
                break
            for cat in list(keeper.active_categories):
                if cat in CAT_TYPE_MAP and keeper._ws:
                    sub_id = keeper._next_sub_id()
                    if old_sub := keeper._subscribed_categories.get(cat):
                        keeper._sub_map.pop(old_sub, None)
                        with contextlib.suppress(Exception):
                            await keeper._ws.send(f"unsub {old_sub}")
                    keeper._subscribed_categories[cat] = sub_id
                    keeper._sub_map[sub_id] = cat
                    await keeper._ws.send(f'sub {sub_id} {{"type":"{CAT_TYPE_MAP[cat]}"}}')
                    await asyncio.sleep(0.5)
        except asyncio.CancelledError:
            break
        except Exception as exc:
            _LOGGER.debug("WS Keeper: periodic refresh cycle info: %s", exc)
