#!/usr/bin/env python3
"""Lightweight HTTP status & control server for Antigravity Headless (HA add-on & standalone Docker)."""

from __future__ import annotations

import json
import logging
import os
import re
import shutil
import subprocess
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from agy_watchdog import (
    get_resume_state,
    inspect_unfinished_tasks,
    is_auto_resume_enabled,
    resume_conversation,
    set_auto_resume_enabled,
    start_watchdog,
)

PORT = int(os.environ.get("AGY_STATUS_PORT", "8091"))
TERMINAL_PORT = int(os.environ.get("AGY_TERMINAL_PORT", "7681"))
OAUTH_FILE = Path(os.environ.get("AGY_OAUTH_FILE", "/root/.gemini/antigravity-cli/antigravity-oauth-token"))
ACCOUNTS_DIR = Path(os.environ.get("AGY_ACCOUNTS_DIR", "/root/.gemini/antigravity-cli/accounts"))
CLI_DATA_DIR = Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli"))
CONTEXT_TUI_ENTRY = Path(
    os.environ.get("AGY_CONTEXT_TUI_PATH", "/root/.gemini/config/plugins/context-tui/bin/context-tui.mjs")
)
CACHE_FILE = Path(os.environ.get("AGY_STATUS_CACHE_FILE", "/tmp/.agy_local_quota_cache.json"))
PROBE_TTL = max(1800, int(os.environ.get("AGY_PROBE_TTL_SECONDS", "3600")))
NEGATIVE_TTL = max(300, int(os.environ.get("AGY_NEGATIVE_TTL_SECONDS", "1800")))
LOG_WATCH_WINDOW = max(60, int(os.environ.get("AGY_LOG_WATCH_WINDOW_SECONDS", "900")))
RUNTIME_MODE = "ha-addon" if os.environ.get("SUPERVISOR_TOKEN") else "standalone-docker"

_LEVEL_MAP = {
    "trace": logging.DEBUG,
    "debug": logging.DEBUG,
    "info": logging.INFO,
    "notice": logging.INFO,
    "warning": logging.WARNING,
    "error": logging.ERROR,
    "fatal": logging.CRITICAL,
}
_RAW_LVL = os.environ.get("AGY_LOG_LEVEL", "info").strip().lower()
logging.basicConfig(
    level=_LEVEL_MAP.get(_RAW_LVL, logging.INFO),
    format="[%(asctime)s] [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
LOG = logging.getLogger("agy-status-server")

_EXHAUST_RE = re.compile(
    r"(RESOURCE_EXHAUSTED|HTTP\s*429|429\s+Too\s+Many\s+Requests|quota\s+exceeded|rate[_\s-]?limit[_\s-]?exceeded)",
    re.IGNORECASE,
)


def _cli_version() -> str | None:
    try:
        res = subprocess.run(["agy", "--version"], capture_output=True, text=True, timeout=5, check=False)
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip().splitlines()[0].split()[0]
    except (OSError, subprocess.SubprocessError) as exc:
        LOG.debug("Failed to read agy --version: %s", exc)
    return None


def _mac_address() -> str | None:
    """Return primary non-loopback MAC address from /sys/class/net."""
    net_dir = Path("/sys/class/net")
    if not net_dir.is_dir():
        return None
    for iface in sorted(net_dir.iterdir()):
        if iface.name == "lo" or iface.name.startswith(("veth", "br-", "docker")):
            continue
        try:
            mac = (iface / "address").read_text(encoding="utf-8").strip().lower()
            if mac and mac != "00:00:00:00:00:00":
                return mac
        except OSError as exc:
            LOG.debug("Skipping MAC read on %s: %s", iface.name, exc)
    return None


def _agent_activity() -> tuple[bool, int, bool]:
    """Return (agents_running, agent_count, remote_control_active)."""
    try:
        res = subprocess.run(["ps", "-eo", "comm=,args="], capture_output=True, text=True, timeout=5, check=False)
        if res.returncode != 0:
            return False, 0, False
        agents = 0
        rc_active = False
        for line in res.stdout.splitlines():
            s = line.strip()
            if not s or "<defunct>" in s or "agy-status-server" in s or "agy-attach" in s or "tmux" in s:
                continue
            parts = s.split(None, 1)
            comm = parts[0]
            args = parts[1] if len(parts) > 1 else ""
            if comm == "agy" or args.startswith("agy ") or "/agy " in args:
                if "--remote-control" in args:
                    rc_active = True
                else:
                    agents += 1
        return agents > 0, agents, rc_active
    except (OSError, subprocess.SubprocessError) as exc:
        LOG.debug("Process inspection failed: %s", exc)
        return False, 0, False


def _read_oauth_payload() -> dict[str, Any]:
    try:
        if OAUTH_FILE.exists():
            data = json.loads(OAUTH_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return data
    except (OSError, json.JSONDecodeError) as exc:
        LOG.debug("Failed to read OAuth payload: %s", exc)
    return {}


def _list_accounts() -> list[str]:
    accounts: list[str] = []
    cur = _read_oauth_payload().get("id_token_email")
    if isinstance(cur, str) and cur:
        accounts.append(cur)
    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
                em = data.get("id_token_email") or fp.stem
                if isinstance(em, str) and em and em not in accounts:
                    accounts.append(em)
            except (OSError, json.JSONDecodeError) as exc:
                LOG.debug("Skipping unreadable account file %s: %s", fp.name, exc)
    return accounts


def _parse_iso(ts_str: str) -> float:
    if not ts_str:
        return 0.0
    try:
        return datetime.fromisoformat(ts_str.replace("Z", "+00:00")).timestamp()
    except ValueError:
        return 0.0


def _respawn_agy_tmux() -> None:
    """Restart agy --remote-control in tmux session if present."""
    if shutil.which("tmux") is None:
        return
    has = subprocess.run(["tmux", "has-session", "-t", "agy"], capture_output=True, check=False)
    if has.returncode == 0:
        cmd = "agy --remote-control" if os.environ.get("AUTO_START_REMOTE_CONTROL", "true") == "true" else "bash"
        subprocess.run(["tmux", "respawn-pane", "-k", "-t", "agy", cmd], check=False)


def _detect_local_quota_exhaustion() -> tuple[bool, str | None]:
    """Scan recent local transcripts & tmux pane for 429/RESOURCE_EXHAUSTED (0 API calls)."""
    now = time.time()
    cutoff = now - LOG_WATCH_WINDOW
    try:
        if CLI_DATA_DIR.is_dir():
            candidates = sorted(
                CLI_DATA_DIR.rglob("transcript*.jsonl"),
                key=lambda p: p.stat().st_mtime,
                reverse=True,
            )[:5]
            for fp in candidates:
                st = fp.stat()
                if st.st_mtime < cutoff:
                    continue
                with fp.open("rb") as fh:
                    if st.st_size > 32768:
                        fh.seek(st.st_size - 32768)
                    tail = fh.read().decode("utf-8", errors="replace")
                if _EXHAUST_RE.search(tail):
                    return True, "local_transcript"
    except OSError as exc:
        LOG.debug("Transcript watcher failed: %s", exc)

    if shutil.which("tmux"):
        try:
            res = subprocess.run(
                ["tmux", "capture-pane", "-p", "-t", "agy", "-S", "-60"],
                capture_output=True,
                text=True,
                timeout=3,
                check=False,
            )
            if res.returncode == 0 and _EXHAUST_RE.search(res.stdout or ""):
                return True, "tmux_output"
        except (OSError, subprocess.SubprocessError) as exc:
            LOG.debug("tmux pane watcher failed: %s", exc)
    return False, None


def _js_runtime() -> str | None:
    return shutil.which("bun") or shutil.which("node")


def _run_context_tui(include_quota: bool) -> dict[str, Any] | None:
    """Run blx10/AGY-Context-Plugin in JSON mode (100% local SQLite + optional agy usage --json)."""
    rt = _js_runtime()
    if not rt or not CONTEXT_TUI_ENTRY.is_file():
        return None
    cmd = [rt, str(CONTEXT_TUI_ENTRY), "--json", "--no-auto-update"]
    if not include_quota:
        cmd.append("--no-quota")
    env = {**os.environ, "AGY_CONTEXT_NO_AUTO_UPDATE": "1", "NO_COLOR": "1"}
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=20, env=env, check=False)
        if res.returncode != 0 or not res.stdout.strip():
            LOG.debug("context-tui exited %s: %s", res.returncode, (res.stderr or "")[:200])
            return None
        parsed = json.loads(res.stdout)
        return parsed if isinstance(parsed, dict) else None
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
        LOG.debug("context-tui invocation failed: %s", exc)
        return None


def _run_agy_usage_json(home_dir: Path | None = None) -> dict[str, Any] | None:
    """Fallback to official `agy usage --json` CLI when context-tui has no liveQuota."""
    if not shutil.which("agy"):
        return None
    env = {**os.environ, "HOME": str(home_dir)} if home_dir is not None else None
    try:
        res = subprocess.run(
            ["agy", "usage", "--json"], capture_output=True, text=True, timeout=15, env=env, check=False
        )
        if res.returncode == 0 and res.stdout.strip():
            parsed = json.loads(res.stdout)
            return parsed if isinstance(parsed, dict) else None
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
        LOG.debug("agy usage --json failed: %s", exc)
    return None


def _extract_quota_buckets(payload: dict[str, Any]) -> dict[str, Any]:
    """Normalize quota buckets from context-tui snapshot or agy usage --json."""
    out: dict[str, Any] = {}
    q = payload.get("liveQuota") or payload.get("quota") or payload
    if not isinstance(q, dict):
        return out

    def _pick(group_keys: tuple[str, ...]) -> tuple[float | None, float | None, float | None]:
        for gk in group_keys:
            grp = q.get(gk)
            if not isinstance(grp, dict):
                continue
            five_h = grp.get("fiveHour") or grp.get("5h") or grp
            weekly = grp.get("weekly") or grp.get("7d") or {}
            rem = five_h.get("remainingPct") if isinstance(five_h, dict) else None
            if rem is None and isinstance(five_h, dict):
                rem = five_h.get("remainingFraction")
            rem_f = (float(rem) / 100.0 if float(rem) > 1.0 else float(rem)) if rem is not None else None
            rst = _parse_iso(str((five_h or {}).get("resetTime") or "")) or None
            wk_rst = _parse_iso(str((weekly or {}).get("resetTime") or "")) or None
            return rem_f, rst, wk_rst
        return None, None, None

    g_rem, g_rst, g_wk = _pick(("gemini", "Gemini"))
    c_rem, c_rst, c_wk = _pick(("claude", "3p", "thirdParty", "claudeGpt"))
    if g_rem is not None:
        out.update({"gemini_rem": g_rem, "gemini_reset": g_rst, "gemini_weekly_reset": g_wk})
    if c_rem is not None:
        out.update({"claude_rem": c_rem, "claude_reset": c_rst, "claude_weekly_reset": c_wk})
    if g_rem is not None and g_rem <= 0.05:
        out["quota_exhausted"] = True
    return out


def _extract_context_metrics(snap: dict[str, Any] | None) -> dict[str, Any]:
    """Extract local context, cache, efficiency, burn-rate & cost metrics from AGY-Context-Plugin."""
    if not isinstance(snap, dict):
        return {"context_plugin_available": False}

    ctx = snap.get("context") or snap.get("totals") or {}
    kpis = snap.get("kpis") or {}
    cost = snap.get("cost") or snap.get("billing") or {}
    eta = snap.get("burnRateEta") or snap.get("burnEta") or kpis.get("burnRateEta")

    used = ctx.get("totalTokens") or snap.get("totalTokens") or kpis.get("tokensUsed")
    limit = ctx.get("limit") or snap.get("contextLimit") or kpis.get("contextLimit")
    pct = ctx.get("usagePct") or kpis.get("contextPct")
    if pct is None and isinstance(used, (int, float)) and isinstance(limit, (int, float)) and limit > 0:
        pct = round((float(used) / float(limit)) * 100.0, 1)

    return {
        "context_plugin_available": True,
        "context_usage_pct": round(float(pct), 1) if isinstance(pct, (int, float)) else None,
        "context_tokens_used": int(used) if isinstance(used, (int, float)) else None,
        "context_limit": int(limit) if isinstance(limit, (int, float)) else None,
        "prompt_cache_hit_pct": kpis.get("sessionCacheHitPct") or kpis.get("cacheHitPct"),
        "efficiency_score": kpis.get("efficiencyScore") or snap.get("efficiencyScore"),
        "burn_rate_eta": eta,
        "cost_today_usd": (cost.get("today") or {}).get("usd")
        if isinstance(cost.get("today"), dict)
        else cost.get("todayUsd"),
        "cost_30d_usd": (cost.get("30d") or {}).get("usd")
        if isinstance(cost.get("30d"), dict)
        else cost.get("thirtyDayUsd"),
        "cost_session_quota_pct": kpis.get("sessionQuotaPct"),
        "active_conversations": snap.get("conversationCount"),
        "accounts_usage": snap.get("accounts") if isinstance(snap.get("accounts"), dict) else None,
    }


def _probe_account_isolated(account_file: Path, email: str, force: bool = False) -> dict[str, Any]:
    """Probe quota for a non-active account using an isolated temp HOME directory."""
    import hashlib
    import tempfile

    key = hashlib.sha256(email.encode("utf-8")).hexdigest()[:12]
    acct_cache = Path(f"/tmp/.agy_quota_cache_{key}.json")
    now = time.time()
    if not force and acct_cache.exists():
        try:
            cached = json.loads(acct_cache.read_text(encoding="utf-8"))
            ttl = NEGATIVE_TTL if cached.get("negative") else PROBE_TTL
            if now - float(cached.get("ts") or 0) < ttl and isinstance(cached.get("data"), dict):
                return cached["data"]
        except (OSError, json.JSONDecodeError):
            pass

    result: dict[str, Any] = {
        "email": email,
        "tos_status": "ok",
        "tos_healthy": True,
        "quota_exhausted": False,
        "eligible": True,
        "last_checked": int(now),
    }
    try:
        with tempfile.TemporaryDirectory(prefix="agy_probe_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(account_file.read_text(encoding="utf-8"), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            usage = _run_agy_usage_json(home_dir=Path(tmp_home))
            buckets = _extract_quota_buckets(usage or {}) if usage else {}
            result.update(buckets)
            if isinstance(result.get("gemini_rem"), (int, float)) and result["gemini_rem"] <= 0.05:
                result["quota_exhausted"] = True
                result["eligible"] = False
            acct_cache.write_text(
                json.dumps({"email": email, "ts": now, "negative": not bool(buckets), "data": result}),
                encoding="utf-8",
            )
    except Exception as exc:
        LOG.debug("Isolated probe failed for %s: %s", email, exc)
    return result


def _probe_all_accounts_quota(force: bool = False) -> dict[str, Any]:
    """Return active quota plus per-account quota map for all configured accounts."""
    active_quota = _probe_quota_cached(force=force)
    active_email = active_quota.get("active_account")
    accounts = _list_accounts()
    account_quotas: dict[str, dict[str, Any]] = {}

    if active_email:
        g_rem = active_quota.get("gemini_rem")
        exhausted = bool(active_quota.get("quota_exhausted", False))
        tos_ok = bool(active_quota.get("tos_healthy", True))
        account_quotas[active_email] = {
            "email": active_email,
            "gemini_rem": g_rem,
            "claude_rem": active_quota.get("claude_rem"),
            "gemini_reset": active_quota.get("gemini_reset"),
            "claude_reset": active_quota.get("claude_reset"),
            "gemini_weekly_reset": active_quota.get("gemini_weekly_reset"),
            "claude_weekly_reset": active_quota.get("claude_weekly_reset"),
            "tos_healthy": tos_ok,
            "tos_status": active_quota.get("tos_status", "ok"),
            "quota_exhausted": exhausted,
            "eligible": tos_ok and not exhausted,
            "subscription": active_quota.get("subscription"),
            "last_checked": int(time.time()),
        }

    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
                em = str(data.get("id_token_email") or fp.stem).strip()
            except (OSError, json.JSONDecodeError):
                continue
            if not em or em == active_email:
                continue
            account_quotas[em] = _probe_account_isolated(fp, em, force=force)

    healthy_accounts = sum(1 for info in account_quotas.values() if info.get("eligible", True))
    return {
        **active_quota,
        "accounts": accounts,
        "accounts_count": len(accounts),
        "account_quotas": account_quotas,
        "healthy_accounts": healthy_accounts,
    }


def _probe_quota_cached(force: bool = False) -> dict[str, Any]:
    payload = _read_oauth_payload()
    email = str(payload.get("id_token_email") or "").strip() or None
    if not email:
        return {
            "active_account": None,
            "tos_status": "unauthenticated",
            "tos_healthy": True,
            "quota_exhausted": False,
            **_extract_context_metrics(_run_context_tui(include_quota=False)),
        }

    now = time.time()
    cached_data: dict[str, Any] | None = None
    if not force:
        try:
            if CACHE_FILE.exists():
                cached = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
                if isinstance(cached, dict) and cached.get("email") == email:
                    ttl = NEGATIVE_TTL if cached.get("negative") else PROBE_TTL
                    if now - float(cached.get("ts") or 0) < ttl and isinstance(cached.get("data"), dict):
                        cached_data = cached["data"]
        except (OSError, json.JSONDecodeError) as exc:
            LOG.debug("Quota cache read failed: %s", exc)

    if cached_data is not None:
        local_ctx = _extract_context_metrics(_run_context_tui(include_quota=False))
        result = {**cached_data, **local_ctx}
    else:
        snap = _run_context_tui(include_quota=True)
        result = {
            "active_account": email,
            "tos_status": "ok",
            "tos_healthy": True,
            "quota_exhausted": False,
            **_extract_context_metrics(snap),
        }
        buckets = _extract_quota_buckets(snap or {})
        if not buckets:
            usage = _run_agy_usage_json()
            if usage:
                buckets = _extract_quota_buckets(usage)
        result.update(buckets)
        negative = not bool(buckets)
        try:
            CACHE_FILE.write_text(
                json.dumps({"email": email, "ts": now, "negative": negative, "data": result}),
                encoding="utf-8",
            )
        except OSError as exc:
            LOG.debug("Quota cache write failed: %s", exc)

    local_exhausted, exhaust_src = _detect_local_quota_exhaustion()
    if local_exhausted:
        result["quota_exhausted"] = True
        result["tos_status"] = "rate_limited"
        result["quota_exhausted_source"] = exhaust_src
    return result


class Handler(BaseHTTPRequestHandler):
    """HTTP handler for Antigravity Headless status and control."""

    def _send_json(self, code: int, payload: dict[str, Any]) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        try:
            self.wfile.write(raw)
        except (BrokenPipeError, ConnectionResetError):
            LOG.debug("Client disconnected before response completed")

    def _read_json_body(self) -> dict[str, Any] | None:
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if length <= 0:
                return {}
            body = json.loads(self.rfile.read(length).decode("utf-8", errors="replace"))
            return body if isinstance(body, dict) else None
        except (ValueError, json.JSONDecodeError):
            return None

    def log_message(self, format: str, *args: Any) -> None:
        LOG.debug("%s - %s", self.address_string(), format % args)

    def do_GET(self) -> None:
        path, _, query_str = self.path.partition("?")
        force = "force=1" in query_str or "force=true" in query_str.lower()
        running, agents_running, rc_active = _agent_activity()
        local_exhausted, exhaust_src = _detect_local_quota_exhaustion()
        oauth = _read_oauth_payload()
        authenticated = bool(str(oauth.get("id_token_email") or "").strip())
        tasks_info = inspect_unfinished_tasks(CLI_DATA_DIR)
        resume_info = get_resume_state()
        health: dict[str, Any] = {
            "running": running,
            "agents_running": agents_running,
            "remote_control_active": rc_active,
            "reachable": True,
            "authenticated": authenticated,
            "version": _cli_version(),
            "mac_address": _mac_address(),
            "runtime": RUNTIME_MODE,
            "terminal_port": TERMINAL_PORT,
            "state": "running" if running else "idle",
            "quota_exhausted": local_exhausted,
            **tasks_info,
            **resume_info,
        }
        if local_exhausted:
            health["tos_status"] = "rate_limited"
            health["quota_exhausted_source"] = exhaust_src
        if path == "/health":
            self._send_json(200, health)
            return
        if path == "/status":
            self._send_json(200, {**health, **_probe_all_accounts_quota(force=force)})
            return
        if path == "/accounts/quotas":
            self._send_json(200, {**health, **_probe_all_accounts_quota(force=force)})
            return
        self._send_json(404, {"error": "not_found"})

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/restart":
            _respawn_agy_tmux()
            LOG.info("Restarted agy tmux session")
            self._send_json(200, {"ok": True, "action": "restart"})
            return
        if path in ("/update", "/update-cli"):
            res = subprocess.run(
                [
                    "bash",
                    "-c",
                    "curl -fsSL https://antigravity.google/cli/install.sh | bash -s -- --dir /usr/local/bin && chmod +x /usr/local/bin/agy",
                ],
                capture_output=True,
                text=True,
                timeout=120,
                check=False,
            )
            LOG.info("CLI update exited %s", res.returncode)
            self._send_json(200 if res.returncode == 0 else 500, {"ok": res.returncode == 0, "version": _cli_version()})
            return
        if path == "/switch":
            self._handle_switch()
            return
        if path == "/resume":
            body = self._read_json_body() or {}
            conv_id = str(body.get("conversation_id") or "").strip() or None
            prompt = str(body.get("prompt") or "").strip() or None
            resume_res = resume_conversation(conv_id=conv_id, prompt=prompt, trigger="manual")
            self._send_json(200 if resume_res.get("ok") else 500, resume_res)
            return
        if path == "/config/auto-resume":
            raw_body = self._read_json_body()
            if raw_body is None or "enabled" not in raw_body:
                self._send_json(400, {"error": "invalid_payload", "detail": 'Expected {"enabled": bool}'})
                return
            enabled = set_auto_resume_enabled(bool(raw_body["enabled"]))
            self._send_json(200, {"ok": True, "auto_resume_enabled": enabled})
            return
        if path == "/accounts/login":
            self._handle_login()
            return
        if path == "/accounts/logout":
            self._handle_logout()
            return
        self._send_json(404, {"error": "not_found"})

    def _handle_switch(self) -> None:
        accounts = _list_accounts()
        body = self._read_json_body()
        if body is None:
            self._send_json(400, {"error": "invalid_json", "detail": "Request body must be valid JSON."})
            return
        requested = str(body.get("account") or "").strip()
        if not accounts:
            self._send_json(400, {"error": "no_accounts", "detail": "No Google accounts are configured."})
            return
        if len(accounts) < 2 and not requested:
            self._send_json(
                400, {"error": "only_one_account", "accounts": accounts, "detail": "Only one account is configured."}
            )
            return
        cur_payload = _read_oauth_payload()
        current = str(cur_payload.get("id_token_email") or "").strip()
        if current:
            ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
            backup_fp = ACCOUNTS_DIR / f"{current}.json"
            if not backup_fp.exists():
                backup_fp.write_text(json.dumps(cur_payload), encoding="utf-8")
        nxt = (
            requested
            if requested in accounts
            else (accounts[(accounts.index(current) + 1) % len(accounts)] if current in accounts else accounts[0])
        )
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
                if (data.get("id_token_email") or fp.stem) == nxt:
                    OAUTH_FILE.parent.mkdir(parents=True, exist_ok=True)
                    OAUTH_FILE.write_text(json.dumps(data), encoding="utf-8")
                    os.chmod(OAUTH_FILE, 0o600)
                    CACHE_FILE.unlink(missing_ok=True)
                    auto_resume = body.get("auto_resume")
                    should_resume = is_auto_resume_enabled() if auto_resume is None else bool(auto_resume)
                    resumed_id = None
                    if should_resume:
                        pending = inspect_unfinished_tasks(CLI_DATA_DIR).get("unfinished_task_id")
                        if pending:
                            resume_conversation(pending, trigger="account_switch")
                            resumed_id = pending
                    if not resumed_id:
                        _respawn_agy_tmux()
                    LOG.info("Switched active account -> %s (resumed=%s)", nxt, resumed_id)
                    self._send_json(200, {"ok": True, "active_account": nxt, "resumed_task_id": resumed_id})
                    return
            except (OSError, json.JSONDecodeError) as exc:
                LOG.debug("Failed reading account %s: %s", fp.name, exc)
        self._send_json(404, {"error": "target_account_file_not_found", "detail": f"Account file for {nxt} not found."})

    def _handle_login(self) -> None:
        body = self._read_json_body()
        if body is None:
            self._send_json(400, {"error": "invalid_json", "detail": "Request body must be valid JSON."})
            return
        oauth_raw = body.get("oauth_json")
        if isinstance(oauth_raw, str):
            try:
                oauth_raw = json.loads(oauth_raw)
            except json.JSONDecodeError:
                oauth_raw = None
        if not isinstance(oauth_raw, dict) or not str(oauth_raw.get("id_token_email") or "").strip():
            self._send_json(
                400,
                {
                    "error": "missing_valid_oauth_json",
                    "detail": "OAuth JSON must contain a valid 'id_token_email' field.",
                },
            )
            return
        email = str(oauth_raw["id_token_email"]).strip()
        ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
        (ACCOUNTS_DIR / f"{email}.json").write_text(json.dumps(oauth_raw), encoding="utf-8")
        OAUTH_FILE.parent.mkdir(parents=True, exist_ok=True)
        OAUTH_FILE.write_text(json.dumps(oauth_raw), encoding="utf-8")
        os.chmod(OAUTH_FILE, 0o600)
        CACHE_FILE.unlink(missing_ok=True)
        _respawn_agy_tmux()
        LOG.info("Signed in account %s", email)
        self._send_json(200, {"ok": True, "active_account": email})

    def _handle_logout(self) -> None:
        body = self._read_json_body() or {}
        target = str(body.get("account") or "").strip()
        if target:
            (ACCOUNTS_DIR / f"{target}.json").unlink(missing_ok=True)
        cur = str(_read_oauth_payload().get("id_token_email") or "").strip()
        if not target or cur == target:
            OAUTH_FILE.unlink(missing_ok=True)
        CACHE_FILE.unlink(missing_ok=True)
        _respawn_agy_tmux()
        LOG.info("Logged out account %s", target or cur or "current")
        self._send_json(200, {"ok": True, "logged_out": target or cur})


if __name__ == "__main__":
    start_watchdog(
        CLI_DATA_DIR,
        agent_activity_fn=_agent_activity,
        is_authenticated_fn=lambda: bool(str(_read_oauth_payload().get("id_token_email") or "").strip()),
        is_rate_limited_fn=_detect_local_quota_exhaustion,
    )
    LOG.info("Listening on 0.0.0.0:%s (runtime=%s, log_level=%s)", PORT, RUNTIME_MODE, _RAW_LVL)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
