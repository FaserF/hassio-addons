"""WebSocket constants and payload parsers for Trade Republic."""

from __future__ import annotations

import contextlib
import time
from typing import Any

TR_WS_URL = "wss://api.traderepublic.com"
HANDSHAKE_PAYLOAD = {"locale": "de", "platformId": "web", "appVersion": "4.120.0", "osVersion": "10.0.0"}
CAT_TYPE_MAP = {
    "portfolio": "compactPortfolioByType",
    "cash": "cash",
    "savings": "savingsPlans",
    "card": "card",
    "timeline": "timeline",
}
DATA_REFRESH_INTERVAL = 300
RECONNECT_DELAY_MIN = 5.0
RECONNECT_DELAY_MAX = 120.0
AUTH_EXPIRED_MSG = "Session expired or rejected by Trade Republic (HTTP 401). Please re-authenticate."


def is_http_401(exc: Exception) -> bool:
    """Return True if exception represents an HTTP 401 authentication failure."""
    if "401" in str(exc) or getattr(exc, "status_code", None) == 401:
        return True
    resp = getattr(exc, "response", None)
    return getattr(resp, "status_code", None) == 401


def parse_price(val: Any) -> float | None:
    """Extract float price from a scalar value or TR price dictionary."""
    if isinstance(val, (int, float)):
        return float(val)
    if isinstance(val, dict) and val.get("price") is not None:
        with contextlib.suppress(ValueError, TypeError):
            return float(val["price"])
    return None


def default_latest_data() -> dict[str, Any]:
    """Return initial empty snapshot structure for portfolio and account metrics."""
    return {
        "net_value": 0.0,
        "available_cash": 0.0,
        "invested_capital": 0.0,
        "invested_stocks_etfs": 0.0,
        "invested_crypto": 0.0,
        "value_stocks_etfs": 0.0,
        "value_crypto": 0.0,
        "total_profit": 0.0,
        "total_profit_percent": 0.0,
        "exemption_total": 1000.00,
        "exemption_used": 0.00,
        "savings_plans_count": 0,
        "holdings": [],
        "card_status": "INACTIVE",
        "card_saveback_earned": 0.0,
        "card_saveback_limit": 0.0,
        "recent_transactions": [],
        "interest_rate": 2.25,
        "accrued_interest_daily": 0.0,
        "accrued_interest_monthly_est": 0.0,
    }


def default_exchanges(pos: dict[str, Any]) -> list[str]:
    """Return ordered fallback exchange identifiers for a portfolio position."""
    isin = str(pos.get("isin", ""))
    is_crypto = str(pos.get("instrumentType", "")).lower() == "crypto" or isin.startswith("XF")
    return ["BHS", "B2C", "LSX"] if is_crypto else ["LSX", "TDG", "XET"]


def extract_instrument_exchanges(payload: Any, pos: dict[str, Any]) -> list[str]:
    """Extract unique exchange candidates from an instrument payload plus defaults."""
    extracted: list[str] = []
    if isinstance(payload, dict):
        for ex in payload.get("exchangeIds") or []:
            if isinstance(ex, str) and ex:
                extracted.append(ex)
        for ex_obj in payload.get("exchanges") or []:
            if isinstance(ex_obj, str) and ex_obj:
                extracted.append(ex_obj)
            elif isinstance(ex_obj, dict) and (
                ex_id := ex_obj.get("slug") or ex_obj.get("id") or ex_obj.get("exchangeId")
            ):
                extracted.append(str(ex_id))
    return list(dict.fromkeys(extracted + default_exchanges(pos)))


def recalculate_portfolio(
    portfolio_payload: dict[str, Any],
    prices: dict[str, float],
    latest_data: dict[str, Any],
) -> float:
    """Recalculate portfolio metrics in-place and return the update timestamp."""
    updated_at = time.time()
    positions = [pos for cat in portfolio_payload.get("categories", []) for pos in cat.get("positions", [])]
    invested_capital = securities_value = 0.0
    invested_stocks_etfs = invested_crypto = value_stocks_etfs = value_crypto = 0.0
    holdings = []

    for pos in positions:
        isin = pos.get("isin")
        is_crypto = str(pos.get("instrumentType", "")).lower() == "crypto" or bool(
            isin and str(isin).startswith("XF")
        )
        try:
            net_size, average_buy_in = float(pos.get("netSize", 0.0)), float(pos.get("averageBuyIn", 0.0))
        except (ValueError, TypeError):
            continue

        pos_invested = net_size * average_buy_in
        invested_capital += pos_invested
        if is_crypto:
            invested_crypto += pos_invested
        else:
            invested_stocks_etfs += pos_invested

        raw_net = pos.get("netValue") or pos.get("value") or pos.get("marketValue") or pos.get("currentValue")
        raw_pnl = (
            pos.get("unrealisedProfit")
            or pos.get("unrealisedPnl")
            or pos.get("unrealizedProfit")
            or pos.get("profit")
        )
        if raw_net is not None:
            pos_value = float(raw_net)
        elif raw_pnl is not None:
            pos_value = pos_invested + float(raw_pnl)
        else:
            pos_value = net_size * prices.get(isin, average_buy_in)

        securities_value += pos_value
        if is_crypto:
            value_crypto += pos_value
        else:
            value_stocks_etfs += pos_value
        holdings.append(
            {
                "isin": isin,
                "name": pos.get("name", isin),
                "value": pos_value,
                "type": "crypto" if is_crypto else "stock_etf",
            }
        )

    available_cash = float(latest_data.get("available_cash", 0.0))
    total_profit = securities_value - invested_capital
    latest_data.update(
        {
            "invested_capital": invested_capital,
            "invested_stocks_etfs": invested_stocks_etfs,
            "invested_crypto": invested_crypto,
            "value_stocks_etfs": value_stocks_etfs,
            "value_crypto": value_crypto,
            "net_value": securities_value + available_cash,
            "total_profit": total_profit,
            "total_profit_percent": (total_profit / invested_capital * 100) if invested_capital > 0 else 0.0,
            "holdings": holdings,
        }
    )
    active_rate = float(latest_data.get("api_interest_rate") or 2.25)
    rate_factor = active_rate / 100.0 if active_rate > 1.0 else active_rate
    latest_data["interest_rate"] = round(rate_factor * 100.0, 4)
    latest_data["accrued_interest_daily"] = available_cash * (rate_factor / 365.0)
    latest_data["accrued_interest_monthly_est"] = available_cash * (rate_factor / 12.0)
    return updated_at


def apply_cash_payload(payload: Any, latest_data: dict[str, Any]) -> bool:
    """Apply cash subscription payload to latest_data; return True if updated."""
    target = payload[0] if isinstance(payload, list) and payload else payload
    if not isinstance(target, dict):
        return False
    latest_data["available_cash"] = float(target.get("amount") or target.get("availableCash") or 0.0)
    for key, field in (
        ("api_interest_rate", target.get("interestRate") or target.get("rate") or target.get("interest")),
        (
            "exemption_total",
            target.get("availableTaxExemption")
            or target.get("taxExemptionTotal")
            or target.get("taxExemption")
            or target.get("exemptionTotal"),
        ),
        (
            "exemption_used",
            target.get("usedTaxExemption") or target.get("taxExemptionUsed") or target.get("exemptionUsed"),
        ),
    ):
        if field is not None:
            with contextlib.suppress(ValueError, TypeError):
                latest_data[key] = float(field)
    return True


def apply_savings_payload(payload: Any, latest_data: dict[str, Any]) -> None:
    """Apply savings plans payload count to latest_data."""
    count = len(payload) if isinstance(payload, list) else 0
    if isinstance(payload, dict):
        plans = payload.get("savingsPlans") or payload.get("items") or payload.get("data") or []
        count = len(plans) if isinstance(plans, list) else int(payload.get("count", 0))
    latest_data["savings_plans_count"] = count


def apply_card_payload(payload: Any, latest_data: dict[str, Any]) -> None:
    """Apply card payload fields to latest_data."""
    latest_data["card_status"] = payload.get("status", "INACTIVE")
    latest_data["card_saveback_earned"] = float(payload.get("savebackEarned") or 0.0)
    latest_data["card_saveback_limit"] = float(payload.get("savebackLimit") or 0.0)


def parse_timeline_items(payload: Any) -> tuple[list[dict[str, Any]], list[Any]]:
    """Convert raw timeline payload into normalized transaction records and raw items."""
    items = payload.get("items", [])
    txs = [
        {
            "id": str(item.get("id") or f"{item.get('title')}_{item.get('timestamp')}"),
            "title": item.get("title"),
            "subtitle": item.get("subtitle"),
            "amount": (
                float(amt.get("value") or 0.0)
                if isinstance(amt := item.get("amount"), dict)
                else (float(amt) if isinstance(amt, (int, float)) else 0.0)
            ),
            "timestamp": item.get("timestamp"),
        }
        for item in items
    ]
    return txs, items


def extract_ticker_price(payload: Any) -> float | None:
    """Pick the best available price from a ticker payload dictionary."""
    if not isinstance(payload, dict):
        return None
    return next(
        (p for k in ("last", "bid", "ask", "price") if (p := parse_price(payload.get(k))) is not None),
        None,
    )
