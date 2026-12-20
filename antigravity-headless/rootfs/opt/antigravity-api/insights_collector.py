"""Zero-dependency multi-session Antigravity transcript insights & HTML report generator.

Adapted from nohant/antigravity-insight (MIT License) with TTL caching and zero raw chat text retention.
"""

from __future__ import annotations

import html
import json
import os
import time
from collections import Counter, defaultdict
from datetime import UTC, date, datetime
from pathlib import Path
from typing import Any

from cache_monitor import _candidate_transcript_roots, _int_from, _parse_ts

INSIGHTS_CACHE_TTL_SEC = int(os.environ.get("AGY_INSIGHTS_CACHE_TTL", "300"))
_cache_ts: float = 0.0
_cache_data: dict[str, Any] | None = None


def _fmt_duration(seconds: float) -> str:
    s = max(0, int(round(seconds)))
    if s < 60:
        return f"{s}s"
    m, s = divmod(s, 60)
    if m < 60:
        return f"{m}m {s}s"
    h, m = divmod(m, 60)
    return f"{h}h {m}m"


def _compute_longest_streak(day_strs: set[str]) -> int:
    if not day_strs:
        return 0
    valid: list[date] = []
    for d in day_strs:
        try:
            valid.append(date.fromisoformat(d))
        except ValueError:
            continue
    if not valid:
        return 0
    days = sorted(valid)
    best = cur = 1
    for prev, nxt in zip(days, days[1:], strict=False):
        if (nxt - prev).days == 1:
            cur += 1
            if cur > best:
                best = cur
        else:
            cur = 1
    return best


def _extract_tokens(ev: dict[str, Any]) -> tuple[int, int, int]:
    """Return (fresh_input, cache_read, output) without storing raw content."""
    usage = ev
    for key in ("usage", "token_usage", "tokenUsage", "usageMetadata"):
        cand = ev.get(key)
        if isinstance(cand, dict):
            usage = cand
            break
    cached = _int_from(
        usage,
        "cache_read_tokens",
        "cache_read_input_tokens",
        "cacheReadInputTokens",
        "cached_tokens",
        "cachedTokens",
        "cachedContentTokenCount",
    )
    prompt = _int_from(
        usage,
        "input_tokens",
        "inputTokens",
        "prompt_tokens",
        "promptTokens",
        "promptTokenCount",
    )
    out = _int_from(usage, "output_tokens", "outputTokens", "completion_tokens")
    if "cache_read_tokens" in usage or "cache_read_input_tokens" in usage or "cacheReadInputTokens" in usage:
        fresh = prompt + _int_from(usage, "cache_creation_input_tokens", "cacheCreationInputTokens")
    elif prompt >= cached and cached > 0:
        fresh = prompt - cached
    else:
        fresh = prompt
    return fresh, cached, out


def collect_insights(
    roots: list[Path] | None = None,
    *,
    force: bool = False,
) -> dict[str, Any]:
    """Scan all local transcript.jsonl files read-only and aggregate usage metrics."""
    global _cache_ts, _cache_data
    now = time.monotonic()
    use_cache = roots is None
    if use_cache and not force and _cache_data is not None and (now - _cache_ts) < INSIGHTS_CACHE_TTL_SEC:
        return _cache_data

    files: list[Path] = []
    seen_paths: set[str] = set()
    for root in roots if roots is not None else _candidate_transcript_roots():
        if not root.is_dir():
            continue
        for fp in sorted(root.glob("*/.system_generated/logs/transcript.jsonl")):
            key = str(fp)
            if key not in seen_paths:
                seen_paths.add(key)
                files.append(fp)

    totals = {
        "sessions": 0,
        "steps": 0,
        "user_messages": 0,
        "assistant_turns": 0,
        "tool_calls": 0,
        "errors": 0,
        "input_tokens": 0,
        "cache_read_tokens": 0,
        "output_tokens": 0,
    }
    models: dict[str, dict[str, int]] = defaultdict(
        lambda: {"turns": 0, "input_tokens": 0, "cache_read_tokens": 0, "output_tokens": 0}
    )
    tools: Counter[str] = Counter()
    exit_codes: Counter[str] = Counter()
    active_days: set[str] = set()
    day_events: Counter[str] = Counter()
    hours_utc: Counter[int] = Counter()
    sessions: list[dict[str, Any]] = []
    all_ts: list[float] = []

    for fp in files:
        parts = fp.parts
        conv_id = parts[-4] if len(parts) >= 4 else fp.stem
        s_user = s_asst = s_tools = s_errs = 0
        s_in = s_cache = s_out = 0
        s_ts: list[float] = []
        s_models: Counter[str] = Counter()

        try:
            with fp.open(encoding="utf-8", errors="replace") as fh:
                for raw_line in fh:
                    line = raw_line.strip()
                    if not line:
                        continue
                    try:
                        ev = json.loads(line)
                    except json.JSONDecodeError:
                        continue
                    if not isinstance(ev, dict):
                        continue

                    totals["steps"] += 1
                    ts = _parse_ts(ev.get("created_at") or ev.get("timestamp") or ev.get("ts") or ev.get("time"))
                    if ts is not None:
                        s_ts.append(ts)
                        all_ts.append(ts)
                        dt = datetime.fromtimestamp(ts, UTC)
                        d_str = dt.date().isoformat()
                        active_days.add(d_str)
                        day_events[d_str] += 1
                        hours_utc[dt.hour] += 1

                    etype = str(ev.get("type") or "")
                    if etype == "USER_INPUT":
                        totals["user_messages"] += 1
                        s_user += 1
                    elif etype == "PLANNER_RESPONSE" or (
                        any(k in ev for k in ("input_tokens", "cache_read_tokens", "output_tokens", "usage"))
                        and etype != "USER_INPUT"
                    ):
                        fresh, cached, out = _extract_tokens(ev)
                        if etype == "PLANNER_RESPONSE" or fresh or cached or out:
                            totals["assistant_turns"] += 1
                            s_asst += 1
                            m = str(ev.get("model") or ev.get("model_name") or "unknown").strip() or "unknown"
                            totals["input_tokens"] += fresh
                            totals["cache_read_tokens"] += cached
                            totals["output_tokens"] += out
                            s_in += fresh
                            s_cache += cached
                            s_out += out
                            models[m]["turns"] += 1
                            models[m]["input_tokens"] += fresh
                            models[m]["cache_read_tokens"] += cached
                            models[m]["output_tokens"] += out
                            s_models[m] += 1

                    for tc in ev.get("tool_calls") or []:
                        if isinstance(tc, dict):
                            name = str(tc.get("name") or tc.get("tool") or tc.get("tool_name") or "unknown")
                        else:
                            name = str(tc)
                        tools[name] += 1
                        totals["tool_calls"] += 1
                        s_tools += 1

                    if "exit_code" in ev and ev["exit_code"] is not None:
                        code_str = str(ev["exit_code"])
                        exit_codes[code_str] += 1
                        if code_str != "0":
                            totals["errors"] += 1
                            s_errs += 1
        except OSError:
            continue

        totals["sessions"] += 1
        start_ts = min(s_ts) if s_ts else None
        end_ts = max(s_ts) if s_ts else None
        dur_sec = max(0.0, end_ts - start_ts) if (start_ts is not None and end_ts is not None) else 0.0
        s_prompt = s_in + s_cache
        s_hit = round((s_cache / s_prompt) * 100.0, 1) if s_prompt > 0 else 0.0
        sessions.append(
            {
                "id": conv_id,
                "started_at": datetime.fromtimestamp(start_ts, UTC).isoformat().replace("+00:00", "Z")
                if start_ts is not None
                else None,
                "duration_sec": round(dur_sec, 1),
                "user_messages": s_user,
                "turns": s_asst,
                "tool_calls": s_tools,
                "errors": s_errs,
                "total_tokens": s_in + s_cache + s_out,
                "cache_hit_pct": s_hit,
                "top_model": s_models.most_common(1)[0][0] if s_models else "",
            }
        )

    sessions.sort(key=lambda s: s.get("started_at") or "", reverse=True)
    durations = [float(s["duration_sec"]) for s in sessions if s["duration_sec"] > 0]
    days_active = len(active_days)
    busiest_day, busiest_events = day_events.most_common(1)[0] if day_events else (None, 0)
    total_prompt = totals["input_tokens"] + totals["cache_read_tokens"]
    cache_hit_pct = round((totals["cache_read_tokens"] / total_prompt) * 100.0, 1) if total_prompt > 0 else 0.0

    model_list = sorted(
        (
            {
                "name": name,
                "turns": m["turns"],
                "input_tokens": m["input_tokens"],
                "cache_read_tokens": m["cache_read_tokens"],
                "output_tokens": m["output_tokens"],
                "totalTokens": m["input_tokens"] + m["cache_read_tokens"] + m["output_tokens"],
                "cache_hit_pct": round(
                    (m["cache_read_tokens"] / (m["input_tokens"] + m["cache_read_tokens"])) * 100.0, 1
                )
                if (m["input_tokens"] + m["cache_read_tokens"]) > 0
                else 0.0,
            }
            for name, m in models.items()
        ),
        key=lambda x: x["totalTokens"],
        reverse=True,
    )

    total_tool_calls = totals["tool_calls"]
    top_tools = [
        {
            "name": name,
            "count": count,
            "share_pct": round((count / total_tool_calls) * 100.0, 1) if total_tool_calls > 0 else 0.0,
        }
        for name, count in tools.most_common(12)
    ]

    result: dict[str, Any] = {
        "available": totals["sessions"] > 0,
        "generated_at": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
        "date_range": {
            "start": datetime.fromtimestamp(min(all_ts), UTC).date().isoformat() if all_ts else None,
            "end": datetime.fromtimestamp(max(all_ts), UTC).date().isoformat() if all_ts else None,
        },
        "totals": totals,
        "days_active": days_active,
        "msgs_per_day": round(totals["user_messages"] / days_active, 1) if days_active > 0 else 0.0,
        "longest_streak_days": _compute_longest_streak(active_days),
        "longest_session_sec": round(max(durations), 1) if durations else 0.0,
        "avg_session_sec": round(sum(durations) / len(durations), 1) if durations else 0.0,
        "busiest_day_utc": busiest_day,
        "busiest_day_events": busiest_events,
        "cache_hit_pct": cache_hit_pct,
        "hours_utc": [int(hours_utc.get(h, 0)) for h in range(24)],
        "exit_codes": dict(exit_codes.most_common(10)),
        "models": model_list,
        "top_tools": top_tools,
        "recent_sessions": sessions[:15],
    }

    if use_cache:
        _cache_ts = now
        _cache_data = result
    return result


def render_insights_html(stats: dict[str, Any]) -> str:
    """Render a standalone, HTML-escaped dark-theme usage insights report."""
    esc = html.escape
    t = stats.get("totals") or {}
    dr = stats.get("date_range") or {}
    total_tok = (
        int(t.get("input_tokens") or 0) + int(t.get("cache_read_tokens") or 0) + int(t.get("output_tokens") or 0)
    )

    model_rows = (
        "".join(
            f"<tr><td>{esc(str(m.get('name', 'unknown')))}</td><td>{int(m.get('turns', 0))}</td>"
            f"<td>{int(m.get('input_tokens', 0)):,}</td><td>{int(m.get('cache_read_tokens', 0)):,}</td>"
            f"<td>{int(m.get('output_tokens', 0)):,}</td><td>{float(m.get('cache_hit_pct', 0)):.1f}%</td></tr>"
            for m in (stats.get("models") or [])
        )
        or '<tr><td colspan="6" class="muted">No model usage recorded yet.</td></tr>'
    )

    top_tools = stats.get("top_tools") or []
    max_tool = max((int(x.get("count", 0)) for x in top_tools), default=1) or 1
    tool_bars = (
        "".join(
            f'<div class="bar-row"><span class="bar-lbl">{esc(str(x.get("name", "")))}</span>'
            f'<div class="bar-track"><div class="bar-fill" style="width:{round((int(x.get("count", 0)) / max_tool) * 100)}%"></div></div>'
            f'<span class="bar-val">{int(x.get("count", 0))}</span></div>'
            for x in top_tools
        )
        or '<p class="muted">No tool calls recorded yet.</p>'
    )

    hours = stats.get("hours_utc") or [0] * 24
    max_h = max(hours, default=1) or 1
    hour_bars = "".join(
        f'<div class="h-col" title="{h:02d}:00 UTC — {c} events">'
        f'<div class="h-bar" style="height:{round((c / max_h) * 100)}%"></div><span>{h:02d}</span></div>'
        for h, c in enumerate(hours)
    )

    session_rows = (
        "".join(
            f"<tr><td><code>{esc(str(s.get('id', ''))[:8])}</code></td>"
            f"<td>{esc(str(s.get('started_at') or '—')[:16].replace('T', ' '))}</td>"
            f"<td>{esc(_fmt_duration(float(s.get('duration_sec') or 0)))}</td>"
            f"<td>{int(s.get('turns', 0))}</td><td>{int(s.get('total_tokens', 0)):,}</td>"
            f"<td>{float(s.get('cache_hit_pct', 0)):.1f}%</td><td>{int(s.get('errors', 0))}</td></tr>"
            for s in (stats.get("recent_sessions") or [])
        )
        or '<tr><td colspan="7" class="muted">No sessions found.</td></tr>'
    )

    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Antigravity Usage Insights</title>
<style>
  body {{ margin:0; font-family:system-ui,-apple-system,sans-serif; background:#0d1117; color:#e6edf3; line-height:1.45; }}
  .wrap {{ max-width:980px; margin:0 auto; padding:24px 16px 48px; }}
  h1 {{ margin:0 0 6px; font-size:1.5rem; }}
  h2 {{ margin:0 0 12px; font-size:1.05rem; color:#58a6ff; }}
  .muted {{ color:#8b949e; font-size:.86rem; }}
  .toc {{ display:flex; gap:12px; flex-wrap:wrap; margin:14px 0 18px; }}
  .toc a {{ color:#58a6ff; text-decoration:none; font-size:.86rem; padding:4px 10px; border:1px solid #30363d; border-radius:999px; }}
  .grid {{ display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr)); gap:10px; margin-bottom:16px; }}
  .kpi {{ background:#161b22; border:1px solid #30363d; border-radius:10px; padding:12px; }}
  .kpi .v {{ font-size:1.35rem; font-weight:700; }}
  .kpi .k {{ color:#8b949e; font-size:.74rem; text-transform:uppercase; letter-spacing:.04em; margin-top:2px; }}
  .card {{ background:#161b22; border:1px solid #30363d; border-radius:12px; padding:16px; margin-bottom:14px; }}
  table {{ width:100%; border-collapse:collapse; font-size:.84rem; }}
  th, td {{ text-align:left; padding:6px 8px; border-bottom:1px solid #21262d; }}
  .bar-row {{ display:flex; align-items:center; gap:10px; margin-bottom:6px; font-size:.82rem; }}
  .bar-lbl {{ width:150px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }}
  .bar-track {{ flex:1; height:10px; background:#21262d; border-radius:999px; overflow:hidden; }}
  .bar-fill {{ height:100%; background:#3fb950; border-radius:999px; }}
  .bar-val {{ width:44px; text-align:right; color:#8b949e; }}
  .h-chart {{ display:grid; grid-template-columns:repeat(24,1fr); gap:4px; align-items:end; height:120px; padding-top:8px; }}
  .h-col {{ display:flex; flex-direction:column; align-items:center; height:100%; justify-content:flex-end; font-size:.66rem; color:#8b949e; }}
  .h-bar {{ width:100%; min-height:2px; background:#58a6ff; border-radius:3px 3px 0 0; margin-bottom:4px; }}
</style>
</head>
<body>
<div class="wrap">
  <h1>Antigravity Usage Insights</h1>
  <p class="muted">Generated {esc(str(stats.get("generated_at", "")))} · Range: {esc(str(dr.get("start") or "—"))} → {esc(str(dr.get("end") or "—"))}</p>
  <nav class="toc"><a href="#models">Models</a><a href="#tools">Top Tools</a><a href="#hours">Hourly (UTC)</a><a href="#sessions">Recent Sessions</a></nav>
  <div class="grid">
    <div class="kpi"><div class="v">{int(t.get("sessions", 0))}</div><div class="k">Sessions</div></div>
    <div class="kpi"><div class="v">{int(stats.get("days_active", 0))}</div><div class="k">Days Active</div></div>
    <div class="kpi"><div class="v">{float(stats.get("msgs_per_day", 0)):.1f}</div><div class="k">Msgs / Day</div></div>
    <div class="kpi"><div class="v">{int(stats.get("longest_streak_days", 0))}d</div><div class="k">Longest Streak</div></div>
    <div class="kpi"><div class="v">{esc(_fmt_duration(float(stats.get("avg_session_sec", 0))))}</div><div class="k">Avg Session</div></div>
    <div class="kpi"><div class="v">{total_tok:,}</div><div class="k">Total Tokens</div></div>
    <div class="kpi"><div class="v">{float(stats.get("cache_hit_pct", 0)):.1f}%</div><div class="k">Cache Hit</div></div>
    <div class="kpi"><div class="v">{int(t.get("errors", 0))}</div><div class="k">Non-zero Exits</div></div>
  </div>
  <section class="card" id="models"><h2>Models</h2><table><thead><tr><th>Model</th><th>Turns</th><th>Input</th><th>Cache Read</th><th>Output</th><th>Hit %</th></tr></thead><tbody>{model_rows}</tbody></table></section>
  <section class="card" id="tools"><h2>Top Tools</h2>{tool_bars}</section>
  <section class="card" id="hours"><h2>Activity by Hour (UTC)</h2><div class="h-chart">{hour_bars}</div></section>
  <section class="card" id="sessions"><h2>Recent Sessions</h2><table><thead><tr><th>ID</th><th>Started (UTC)</th><th>Duration</th><th>Turns</th><th>Tokens</th><th>Cache</th><th>Errors</th></tr></thead><tbody>{session_rows}</tbody></table></section>
</div>
</body>
</html>"""
