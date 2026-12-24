"""FastAPI bridge for yuhuan-dev/antigravity-usage-monitor (local-first telemetry & sessions)."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import shutil
import time
from pathlib import Path
from typing import Any

import aiohttp
from cache_monitor import collect_cache_snapshot
from cli_history import compute_cli_usage_stats, list_sessions
from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse, JSONResponse
from insights_collector import collect_insights, render_insights_html

logger = logging.getLogger("antigravity.routers.usage")

router = APIRouter(prefix="/api/usage", tags=["usage"])

UM_URL = os.environ.get("AGY_USAGE_MONITOR_URL", "http://127.0.0.1:7683").rstrip("/")
UM_DIR = Path(os.environ.get("AGY_USAGE_MONITOR_DIR", "/usr/local/share/antigravity/usage-monitor"))
_USAGE_CACHE_TTL = 60.0
_USAGE_CACHE_TS = 0.0
_USAGE_CACHE_VAL: dict[str, Any] | None = None
_USAGE_REFRESH_TASK: asyncio.Task[None] | None = None


_PRESET_LABELS_EN = {
    "今日": "Today",
    "近 5 小时": "Last 5 hours",
    "近 24 小时": "Last 24 hours",
    "本周": "This week",
    "近 7 天": "Last 7 days",
    "近 14 天": "Last 14 days",
    "近 30 天": "Last 30 days",
    "当前周期": "Current cycle",
    "全部时间": "All time",
}


def _clean_preset_label(raw_label: Any) -> str:
    txt = str(raw_label or "").strip()
    return _PRESET_LABELS_EN.get(txt, txt)


def _normalize_period_bucket(raw: Any) -> dict[str, Any]:
    """Flatten usage-monitor period buckets (camelCase / nested account/session) to compact snake_case."""
    if not isinstance(raw, dict):
        return {}
    acct = raw.get("account") if isinstance(raw.get("account"), dict) else {}
    sess = raw.get("session") if isinstance(raw.get("session"), dict) else {}

    def _pick(*keys: str, default: Any = 0) -> Any:
        for src in (raw, acct, sess):
            for k in keys:
                val = src.get(k)
                if val is not None:
                    return val
        return default

    return {
        "label": _clean_preset_label(raw.get("label")),
        "total_tokens": int(_pick("total_tokens", "totalTokens", "tokens", default=0) or 0),
        "input_tokens": int(_pick("input_tokens", "inputTokens", default=0) or 0),
        "output_tokens": int(_pick("output_tokens", "outputTokens", default=0) or 0),
        "cached_tokens": int(
            _pick("cached_tokens", "cachedTokens", "cacheReadTokens", "cachedInputTokens", default=0) or 0
        ),
        "cost_usd": round(float(_pick("cost_usd", "costUsd", "cost", default=0.0) or 0.0), 4),
        "requests": int(_pick("requests", "calls", "requestCount", default=0) or 0),
        "sessions": int(_pick("sessions", "conversationsCount", "conversations", "sessionCount", default=0) or 0),
    }


def _normalize_subagent_stats(raw: Any) -> dict[str, Any]:
    """Return compact dict summary of subagent/source stats (no bloated nested arrays)."""
    items = (
        raw.items()
        if isinstance(raw, dict)
        else (
            ((str(x.get("name") or x.get("source") or f"item_{i}"), x) for i, x in enumerate(raw))
            if isinstance(raw, list)
            else ()
        )
    )
    out: dict[str, Any] = {}
    for key, val in items:
        if isinstance(val, dict):
            out[str(key)] = {
                "calls": int(val.get("calls") or 0),
                "total_tokens": int(val.get("totalTokens") or val.get("total_tokens") or 0),
                "cost_usd": round(float(val.get("costUsd") or val.get("cost_usd") or 0.0), 4),
            }
    return out


def _cli_usage_script() -> Path:
    return UM_DIR / "sidecars" / "panel" / "cli-usage.mjs"


async def _fetch_um_json(hc: aiohttp.ClientSession, path: str) -> dict[str, Any] | None:
    try:
        async with hc.get(f"{UM_URL}{path}", timeout=aiohttp.ClientTimeout(total=3)) as resp:
            if resp.status == 200:
                data = await resp.json(content_type=None)
                if isinstance(data, dict):
                    return data
    except Exception as exc:
        logger.debug("usage-monitor HTTP %s failed: %s", path, exc)
    return None


async def _run_cli_usage_json() -> dict[str, Any] | None:
    script = _cli_usage_script()
    node_bin = shutil.which("node")
    if not node_bin or not script.is_file():
        return None
    try:
        proc = await asyncio.create_subprocess_exec(
            node_bin,
            str(script),
            "--json",
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE,
        )
        stdout, _ = await asyncio.wait_for(proc.communicate(), timeout=5.0)
        if proc.returncode == 0 and stdout:
            data = json.loads(stdout.decode("utf-8", errors="replace"))
            return data if isinstance(data, dict) else None
    except Exception as exc:
        logger.debug("cli-usage.mjs fallback failed: %s", exc)
    return None


def normalize_usage_summary(raw: dict[str, Any] | None) -> dict[str, Any]:
    """Normalize antigravity-usage-monitor payload into a stable HA + Web UI schema."""
    if not raw:
        return {
            "available": False,
            "tps": None,
            "ttft_ms": None,
            "cache_hit_rate_pct": None,
            "context_usage_pct": None,
            "today_tokens": 0,
            "today_cost_usd": 0.0,
            "usage_7d": {},
            "usage_30d": {},
            "top_models": [],
            "top_projects": [],
            "subagent_stats": {},
            "active_session_tokens": 0,
        }

    perf = raw.get("performance") or raw.get("speed") or {}
    consumption = raw.get("consumption") or {}
    presets = consumption.get("presets") or {}
    active_conv = raw.get("activeConversation") or {}
    today_raw = raw.get("today") or presets.get("today") or presets.get("day") or {}
    today = (
        today_raw.get("account")
        if isinstance(today_raw.get("account"), dict)
        else (today_raw if isinstance(today_raw, dict) else {})
    )
    cons_acct = consumption.get("account") if isinstance(consumption.get("account"), dict) else {}
    ctx = raw.get("context") or active_conv.get("context") or {}

    raw_models = raw.get("models") or raw.get("top_models") or raw.get("modelBreakdown") or []
    if isinstance(raw_models, dict):
        raw_models = [{"name": k, **(v if isinstance(v, dict) else {"totalTokens": v})} for k, v in raw_models.items()]
    norm_models: list[dict[str, Any]] = []
    for m in raw_models if isinstance(raw_models, list) else []:
        if not isinstance(m, dict):
            continue
        norm_models.append(
            {
                "name": m.get("name") or m.get("label") or m.get("model") or m.get("shortName") or "unknown",
                "calls": int(m.get("calls") or m.get("turns") or 0),
                "total_tokens": int(m.get("totalTokens") or m.get("total_tokens") or 0),
                "cost_usd": round(float(m.get("costUsd") or m.get("cost_usd") or 0.0), 4),
                "cache_hit_pct": m.get("cacheHitPct") if m.get("cacheHitPct") is not None else m.get("cache_hit_pct"),
            }
        )

    # Compute weighted TPS / TTFT / cache hit from modelBreakdown when top-level perf is absent
    total_model_calls = sum(int(m.get("calls") or 0) for m in norm_models)
    weighted_tps_num = sum(
        float(m["avgTokPerSec"]) * int(m.get("calls") or 0)
        for m in norm_models
        if isinstance(m.get("avgTokPerSec"), (int, float))
    )
    weighted_tps_den = sum(
        int(m.get("calls") or 0) for m in norm_models if isinstance(m.get("avgTokPerSec"), (int, float))
    )
    weighted_ttft_num = sum(
        float(m["avgTtftSec"]) * 1000.0 * int(m.get("calls") or 0)
        for m in norm_models
        if isinstance(m.get("avgTtftSec"), (int, float))
    )
    weighted_ttft_den = sum(
        int(m.get("calls") or 0) for m in norm_models if isinstance(m.get("avgTtftSec"), (int, float))
    )
    fallback_tps = round(weighted_tps_num / weighted_tps_den, 1) if weighted_tps_den > 0 else None
    fallback_ttft = round(weighted_ttft_num / weighted_ttft_den, 0) if weighted_ttft_den > 0 else None
    fallback_cache = (
        cons_acct.get("cacheHitPct")
        if cons_acct.get("cacheHitPct") is not None
        else (
            round(
                sum(
                    float(m["cacheHitPct"]) * int(m.get("calls") or 0)
                    for m in norm_models
                    if isinstance(m.get("cacheHitPct"), (int, float))
                )
                / total_model_calls,
                1,
            )
            if total_model_calls > 0 and any(isinstance(m.get("cacheHitPct"), (int, float)) for m in norm_models)
            else None
        )
    )

    tps = (
        perf.get("tps")
        if perf.get("tps") is not None
        else (
            active_conv.get("tps")
            if active_conv.get("tps") is not None
            else (raw.get("tps") if raw.get("tps") is not None else fallback_tps)
        )
    )
    ttft = (
        perf.get("ttftMs")
        if perf.get("ttftMs") is not None
        else (
            active_conv.get("ttftMs")
            if active_conv.get("ttftMs") is not None
            else (raw.get("ttft_ms") if raw.get("ttft_ms") is not None else fallback_ttft)
        )
    )
    cache_hit = (
        perf.get("cacheHitRate")
        if perf.get("cacheHitRate") is not None
        else (
            active_conv.get("cacheHitRate")
            if active_conv.get("cacheHitRate") is not None
            else (raw.get("cache_hit_rate_pct") if raw.get("cache_hit_rate_pct") is not None else fallback_cache)
        )
    )
    ctx_pct = (
        ctx.get("percent")
        if ctx.get("percent") is not None
        else (
            active_conv.get("contextPercent")
            if active_conv.get("contextPercent") is not None
            else raw.get("context_usage_pct")
        )
    )
    projects_raw = raw.get("projects") or raw.get("top_projects") or consumption.get("topWorkspaces") or []
    projects: list[dict[str, Any]] = []
    for p in projects_raw if isinstance(projects_raw, list) else []:
        if not isinstance(p, dict):
            continue
        projects.append(
            {
                "name": p.get("name") or p.get("project") or p.get("workspace") or p.get("label") or "CLI Project",
                "calls": int(p.get("calls") or p.get("count") or 0),
                "sessions": int(p.get("sessionCount") or p.get("sessions") or 0),
                "total_tokens": int(p.get("totalTokens") or p.get("total_tokens") or 0),
                "cost_usd": round(float(p.get("costUsd") or p.get("cost_usd") or 0.0), 4),
            }
        )

    u7d = _normalize_period_bucket(
        raw.get("last7d") or raw.get("usage_7d") or presets.get("7d") or presets.get("week") or {}
    )
    u30d = _normalize_period_bucket(
        raw.get("last30d") or raw.get("usage_30d") or presets.get("30d") or presets.get("month") or {}
    )
    return {
        "available": True,
        "tps": tps,
        "ttft_ms": ttft,
        "cache_hit_rate_pct": cache_hit,
        "context_usage_pct": ctx_pct,
        "today_tokens": int(today.get("totalTokens") or today.get("tokens") or raw.get("today_tokens") or 0),
        "today_cost_usd": round(
            float(today.get("costUsd") or today.get("cost") or raw.get("today_cost_usd") or 0.0), 4
        ),
        "cost_30d_usd": round(float(u30d.get("cost_usd") or raw.get("cost_30d_usd") or 0.0), 4),
        "usage_7d": u7d,
        "usage_30d": u30d,
        "top_models": norm_models[:5],
        "top_projects": projects[:5],
        "subagent_stats": _normalize_subagent_stats(
            raw.get("subagents") or raw.get("subagent_stats") or consumption.get("sourcesBreakdown") or {}
        ),
        "active_session_tokens": int(
            ctx.get("totalTokens") or active_conv.get("totalTokens") or raw.get("active_session_tokens") or 0
        ),
    }


async def collect_usage_summary(hc: aiohttp.ClientSession) -> dict[str, Any]:
    """Fetch usage summary from internal usage-monitor daemon or cli-usage.mjs + local cache monitor."""
    raw = (
        await _fetch_um_json(hc, "/api/telemetry")
        or await _fetch_um_json(hc, "/api/summary")
        or await _run_cli_usage_json()
    )
    summary = normalize_usage_summary(raw)
    cm = await asyncio.to_thread(collect_cache_snapshot)
    if cm.get("available"):
        if summary.get("cache_hit_rate_pct") is None and cm.get("cache_hit_rate_pct") is not None:
            summary["cache_hit_rate_pct"] = cm["cache_hit_rate_pct"]
        if summary.get("context_usage_pct") is None and cm.get("context_usage_pct") is not None:
            summary["context_usage_pct"] = cm["context_usage_pct"]
        if not summary.get("active_session_tokens") and cm.get("context_tokens_used"):
            summary["active_session_tokens"] = cm["context_tokens_used"]
        summary["available"] = True
    summary["prompt_cache_hit_pct"] = summary.get("cache_hit_rate_pct")
    summary["cache_freshness"] = cm.get("cache_freshness", "unknown")
    summary["cache_ttl_remaining_sec"] = cm.get("cache_ttl_remaining_sec")
    summary["session_cache_hit_pct"] = cm.get("session_cache_hit_pct")
    summary["warm_cache_avg_pct"] = cm.get("warm_cache_avg_pct")
    summary["cached_tokens"] = cm.get("cached_tokens", 0)
    summary["fresh_tokens"] = cm.get("fresh_tokens", 0)
    summary["context_tokens_used"] = cm.get("context_tokens_used", 0)
    summary["context_limit"] = cm.get("context_limit", 0)
    summary["last_step_delta"] = cm.get("last_step_delta", 0)
    summary["compaction_count"] = cm.get("compaction_count", 0)
    summary["compaction_detected"] = bool(cm.get("compaction_detected", False))
    summary["largest_tool_bytes"] = cm.get("largest_tool_bytes", 0)
    summary["cache_monitor"] = cm
    ins = await asyncio.to_thread(collect_insights)
    if ins.get("available"):
        totals = ins.get("totals") or {}
        if not summary.get("top_models") and ins.get("models"):
            summary["top_models"] = list(ins["models"])[:10]
        if summary.get("cache_hit_rate_pct") is None and ins.get("cache_hit_pct"):
            summary["cache_hit_rate_pct"] = ins["cache_hit_pct"]
            summary["prompt_cache_hit_pct"] = ins["cache_hit_pct"]
        summary["total_sessions"] = int(totals.get("sessions") or 0)
        summary["days_active"] = int(ins.get("days_active") or 0)
        summary["longest_streak_days"] = int(ins.get("longest_streak_days") or 0)
        summary["tool_calls_total"] = int(totals.get("tool_calls") or 0)
        summary["errors_total"] = int(totals.get("errors") or 0)
        summary["output_tokens"] = int(totals.get("output_tokens") or 0)
        summary["available"] = True
    cli_stats = await asyncio.to_thread(compute_cli_usage_stats)
    if cli_stats.get("available"):
        summary["total_conversations"] = int(cli_stats.get("total_conversations") or 0)
        summary["empty_conversations"] = int(cli_stats.get("empty_conversations") or 0)
        summary["total_steps"] = int(cli_stats.get("total_steps") or 0)
        summary["total_projects"] = int(cli_stats.get("total_projects") or 0)
        summary["total_sessions"] = max(
            int(summary.get("total_sessions") or 0),
            int(cli_stats.get("total_sessions") or 0),
        )
        summary["days_active"] = max(
            int(summary.get("days_active") or 0),
            int(cli_stats.get("days_active") or 0),
        )
        summary["longest_streak_days"] = max(
            int(summary.get("longest_streak_days") or 0),
            int(cli_stats.get("longest_streak_days") or 0),
        )
        if not summary.get("top_projects") and cli_stats.get("top_projects"):
            summary["top_projects"] = list(cli_stats["top_projects"])[:10]
        if cli_stats.get("daily_activity"):
            summary["daily_activity"] = cli_stats["daily_activity"]
        summary["available"] = True
    summary["data_source"] = (
        "usage_monitor"
        if raw
        else "cli_db+transcripts"
        if (cli_stats.get("available") or ins.get("available"))
        else "cache_monitor"
        if cm.get("available")
        else "none"
    )
    return summary


async def get_cached_usage_summary(
    hc: aiohttp.ClientSession,
    *,
    ttl_seconds: float = _USAGE_CACHE_TTL,
) -> dict[str, Any]:
    """Return cached usage summary immediately (<5ms) and refresh asynchronously when stale."""
    global _USAGE_CACHE_TS, _USAGE_CACHE_VAL, _USAGE_REFRESH_TASK
    now = time.monotonic()
    is_fresh = _USAGE_CACHE_VAL is not None and (now - _USAGE_CACHE_TS) < max(5.0, ttl_seconds)
    if not is_fresh and (_USAGE_REFRESH_TASK is None or _USAGE_REFRESH_TASK.done()):

        async def _refresh() -> None:
            global _USAGE_CACHE_TS, _USAGE_CACHE_VAL
            try:
                fresh = await asyncio.wait_for(collect_usage_summary(hc), timeout=15.0)
                if isinstance(fresh, dict):
                    _USAGE_CACHE_VAL = fresh
                    _USAGE_CACHE_TS = time.monotonic()
            except Exception as exc:
                logger.debug("Background usage summary refresh failed: %s", exc)

        _USAGE_REFRESH_TASK = asyncio.create_task(_refresh())
    if _USAGE_CACHE_VAL is not None:
        return _USAGE_CACHE_VAL
    return {
        "available": False,
        "tps": None,
        "ttft_ms": None,
        "cache_hit_rate_pct": None,
        "prompt_cache_hit_pct": None,
        "context_usage_pct": None,
        "context_tokens_used": 0,
        "context_limit": 0,
        "today_tokens": 0,
        "today_cost_usd": 0.0,
        "usage_7d": {},
        "usage_30d": {},
        "top_models": [],
        "top_projects": [],
        "subagent_stats": {},
        "active_session_tokens": 0,
        "data_source": "warming",
    }


@router.get("/insights")
async def usage_insights(force: int = 0) -> dict[str, Any]:
    data = await asyncio.to_thread(collect_insights, force=bool(force))
    return {"ok": True, **data}


@router.get("/insights/report", response_class=HTMLResponse)
async def usage_insights_report(force: int = 0) -> HTMLResponse:
    stats = await asyncio.to_thread(collect_insights, force=bool(force))
    return HTMLResponse(render_insights_html(stats))


@router.get("/cache-monitor")
async def usage_cache_monitor() -> dict[str, Any]:
    data = await asyncio.to_thread(collect_cache_snapshot)
    return {"ok": True, **data}


@router.get("/summary")
async def usage_summary(request: Request) -> dict[str, Any]:
    data = await collect_usage_summary(request.app.state.http_client)
    return {"ok": True, **data}


@router.get("/sessions")
async def usage_sessions(request: Request) -> dict[str, Any]:
    data = await _fetch_um_json(request.app.state.http_client, "/api/sessions/list")
    if data is not None:
        return {"ok": True, "sessions": data.get("sessions", data.get("items", []))}
    cli_data = await asyncio.to_thread(list_sessions, include_empty=False, limit=100)
    return {"ok": True, "sessions": cli_data.get("sessions", []), "source": "cli_db"}


@router.post("/sessions/migrate")
async def usage_sessions_migrate(request: Request) -> JSONResponse:
    hc: aiohttp.ClientSession = request.app.state.http_client
    body = await request.json()
    try:
        async with hc.post(
            f"{UM_URL}/api/session-migration/migrate",
            json=body,
            timeout=aiohttp.ClientTimeout(total=15),
        ) as resp:
            data = await resp.json(content_type=None)
            return JSONResponse(data if isinstance(data, dict) else {"ok": resp.status < 400}, status_code=resp.status)
    except Exception as exc:
        return JSONResponse({"ok": False, "error": str(exc)}, status_code=502)


@router.get("/heatmap")
async def usage_heatmap(request: Request) -> dict[str, Any]:
    data = await _fetch_um_json(request.app.state.http_client, "/api/telemetry")
    consumption = (data or {}).get("consumption") or {}
    return {
        "ok": data is not None,
        "trendSeries": consumption.get("trendSeries", []),
        "monthlySeries": consumption.get("monthlySeries", []),
    }


@router.get("/export")
async def usage_export(request: Request, format: str = "json") -> JSONResponse:
    summary = await collect_usage_summary(request.app.state.http_client)
    return JSONResponse({"ok": True, "format": format, "data": summary})


@router.get("/accounts/overview")
async def usage_accounts_overview(
    provider: str = "all",
    status: str = "all",
    node: str = "",
    q: str = "",
    sort: str = "priority",
    events_limit: int = 30,
) -> JSONResponse:
    """Return filterable central account health/quota overview with switch & re-auth events (0 API calls)."""
    from account_events import build_accounts_overview
    from quota_service import get_cached_accounts_snapshot

    snap = await asyncio.to_thread(get_cached_accounts_snapshot)
    items = list((snap.get("account_quotas") or {}).values())
    overview = await asyncio.to_thread(
        build_accounts_overview,
        items,
        provider=provider,
        status_filter=status,
        node_filter=node,
        search=q,
        sort_by=sort,
        events_limit=events_limit,
    )
    overview["active_account"] = snap.get("active_account")
    overview["last_probe"] = snap.get("last_probe")
    return JSONResponse(overview)
