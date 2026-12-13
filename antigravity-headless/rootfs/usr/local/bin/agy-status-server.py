#!/usr/bin/env python3
"""Lightweight HTTP status & control server for Antigravity Headless (HA add-on & standalone Docker)."""

from __future__ import annotations

import json
import os
import platform
import subprocess
import time
import urllib.error
import urllib.request
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

PORT = int(os.environ.get("AGY_STATUS_PORT", "8091"))
OAUTH_FILE = Path(os.environ.get("AGY_OAUTH_FILE", "/root/.gemini/antigravity-cli/antigravity-oauth-token"))
ACCOUNTS_DIR = Path(os.environ.get("AGY_ACCOUNTS_DIR", "/root/.gemini/antigravity-cli/accounts"))
CACHE_FILE = Path(os.environ.get("AGY_STATUS_CACHE_FILE", "/tmp/.agy_local_quota_cache.json"))
PROBE_TTL = max(3600, int(os.environ.get("AGY_PROBE_TTL_SECONDS", "10800")))
NEGATIVE_TTL = max(300, int(os.environ.get("AGY_NEGATIVE_TTL_SECONDS", "1800")))
RUNTIME_MODE = "ha-addon" if os.environ.get("SUPERVISOR_TOKEN") else "standalone-docker"


def _cli_version() -> str | None:
    try:
        res = subprocess.run(["agy", "--version"], capture_output=True, text=True, timeout=5, check=False)
        if res.returncode == 0 and res.stdout.strip():
            return res.stdout.strip().splitlines()[0].split()[0]
    except (OSError, subprocess.SubprocessError):
        pass
    return None


def _mac_address() -> str | None:
    """Return primary non-loopback MAC address from /sys/class/net."""
    net_dir = Path("/sys/class/net")
    if not net_dir.is_dir():
        return None
    for iface in sorted(net_dir.iterdir()):
        if iface.name == "lo" or iface.name.startswith(("veth", "br-", "docker")):
            continue
        addr_file = iface / "address"
        try:
            mac = addr_file.read_text(encoding="utf-8").strip().lower()
            if mac and mac != "00:00:00:00:00:00":
                return mac
        except OSError:
            continue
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
    except (OSError, subprocess.SubprocessError):
        return False, 0, False


def _read_oauth_payload() -> dict[str, Any]:
    try:
        if OAUTH_FILE.exists():
            data = json.loads(OAUTH_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return data
    except (OSError, json.JSONDecodeError):
        pass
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
            except (OSError, json.JSONDecodeError):
                continue
    return accounts


def _parse_iso(ts_str: str) -> float:
    if not ts_str:
        return 0.0
    try:
        return datetime.fromisoformat(ts_str.replace("Z", "+00:00")).timestamp()
    except ValueError:
        return 0.0


def _extract_pool(
    models: dict[str, Any], keys: tuple[str, ...], fallback: str
) -> tuple[float | None, float | None, float | None]:
    matched = [
        models[k]["quotaInfo"]
        for k in keys
        if isinstance(models.get(k), dict) and isinstance(models[k].get("quotaInfo"), dict) and models[k]["quotaInfo"]
    ]
    if not matched:
        matched = [
            v["quotaInfo"]
            for k, v in models.items()
            if fallback in k and isinstance(v, dict) and isinstance(v.get("quotaInfo"), dict) and v["quotaInfo"]
        ]
    if not matched:
        return None, None, None
    worst = min(
        matched, key=lambda q: (float(q.get("remainingFraction") or 0.0), -_parse_iso(str(q.get("resetTime") or "")))
    )
    rem = worst.get("remainingFraction")
    rem_f = float(rem) if rem is not None else None
    reset_ts = _parse_iso(str(worst.get("resetTime") or "")) or None
    weekly_ts = _parse_iso(str(worst.get("weeklyResetTime") or "")) or None
    return rem_f, reset_ts, weekly_ts


def _probe_quota_cached() -> dict[str, Any]:
    payload = _read_oauth_payload()
    email = str(payload.get("id_token_email") or "").strip() or None
    if not email:
        return {
            "active_account": None,
            "tos_status": "unauthenticated",
            "tos_healthy": True,
            "quota_exhausted": False,
        }

    now = time.time()
    try:
        if CACHE_FILE.exists():
            cached = json.loads(CACHE_FILE.read_text(encoding="utf-8"))
            if isinstance(cached, dict) and cached.get("email") == email:
                ttl = NEGATIVE_TTL if cached.get("negative") else PROBE_TTL
                if now - float(cached.get("ts") or 0) < ttl and isinstance(cached.get("data"), dict):
                    return cached["data"]
    except (OSError, json.JSONDecodeError):
        pass

    token = str((payload.get("token") or {}).get("access_token") or "").strip()
    if not token:
        return {"active_account": email, "tos_status": "missing_token", "tos_healthy": True, "quota_exhausted": False}

    ver = _cli_version() or "1.5.30"
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    ua = f"antigravity/{ver} linux/{arch}"

    result: dict[str, Any] = {
        "active_account": email,
        "tos_status": "ok",
        "tos_healthy": True,
        "quota_exhausted": False,
    }
    negative = False
    for base in ("https://daily-cloudcode-pa.googleapis.com", "https://cloudcode-pa.googleapis.com"):
        try:
            req = urllib.request.Request(
                f"{base}/v1internal:fetchAvailableModels",
                data=b"{}",
                headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": ua},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=12) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
            models = data.get("models") if isinstance(data, dict) else None
            if isinstance(models, dict):
                g_rem, g_rst, g_wk = _extract_pool(
                    models,
                    ("gemini-4-hydrogen-sonar", "gemini-3.8-flash-tiered", "gemini-2.5-pro", "gemini-3-flash"),
                    "gemini",
                )
                c_rem, c_rst, c_wk = _extract_pool(
                    models, ("claude-sonnet-4-6", "claude-opus-4-6-thinking", "gpt-oss-120b-medium"), "claude"
                )
                result.update(
                    {
                        "gemini_rem": g_rem,
                        "claude_rem": c_rem,
                        "gemini_reset": g_rst,
                        "claude_reset": c_rst,
                        "gemini_weekly_reset": g_wk,
                        "claude_weekly_reset": c_wk,
                        "quota_exhausted": bool(g_rem is not None and g_rem <= 0.05),
                    }
                )
                break
        except urllib.error.HTTPError as exc:
            negative = True
            if exc.code == 429:
                result.update({"tos_status": "rate_limited", "quota_exhausted": True})
            elif exc.code == 403:
                result.update({"tos_status": "http_403", "tos_healthy": False})
            elif exc.code == 401:
                result.update({"tos_status": "auth_expired", "tos_healthy": True})
            break
        except (OSError, ValueError):
            negative = True
            continue

    try:
        CACHE_FILE.write_text(
            json.dumps({"email": email, "ts": now, "negative": negative, "data": result}), encoding="utf-8"
        )
    except OSError:
        pass
    return result


class Handler(BaseHTTPRequestHandler):
    def _send_json(self, code: int, payload: dict[str, Any]) -> None:
        raw = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        self.wfile.write(raw)

    def log_message(self, format: str, *args: Any) -> None:
        return

    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]
        running, agents_running, rc_active = _agent_activity()
        health = {
            "running": running,
            "agents_running": agents_running,
            "remote_control_active": rc_active,
            "reachable": True,
            "version": _cli_version(),
            "mac_address": _mac_address(),
            "runtime": RUNTIME_MODE,
            "state": "running" if running else "idle",
        }
        if path == "/health":
            self._send_json(200, health)
            return
        if path == "/status":
            accounts = _list_accounts()
            quota = _probe_quota_cached()
            self._send_json(200, {**health, **quota, "accounts": accounts, "accounts_count": len(accounts)})
            return
        self._send_json(404, {"error": "not_found"})

    def do_POST(self) -> None:
        path = self.path.split("?", 1)[0]
        if path == "/restart":
            subprocess.run(["tmux", "respawn-pane", "-k", "-t", "agy", "agy --remote-control"], check=False)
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
            self._send_json(200 if res.returncode == 0 else 500, {"ok": res.returncode == 0, "version": _cli_version()})
            return
        if path == "/switch":
            accounts = _list_accounts()
            requested = ""
            try:
                length = int(self.headers.get("Content-Length") or 0)
                if length > 0:
                    body = json.loads(self.rfile.read(length).decode("utf-8", errors="replace"))
                    if isinstance(body, dict):
                        requested = str(body.get("account") or "").strip()
            except (ValueError, json.JSONDecodeError):
                requested = ""
            if len(accounts) < 2 and not requested:
                self._send_json(400, {"error": "only_one_account", "accounts": accounts})
                return
            current = _read_oauth_payload().get("id_token_email")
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
                        self._send_json(200, {"ok": True, "active_account": nxt})
                        return
                except (OSError, json.JSONDecodeError):
                    continue
            self._send_json(404, {"error": "target_account_file_not_found"})
            return
        if path == "/accounts/login":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                body = json.loads(self.rfile.read(length).decode("utf-8", errors="replace")) if length > 0 else {}
            except (ValueError, json.JSONDecodeError):
                self._send_json(400, {"error": "invalid_json"})
                return
            oauth_raw = body.get("oauth_json") if isinstance(body, dict) else None
            if isinstance(oauth_raw, str):
                try:
                    oauth_raw = json.loads(oauth_raw)
                except json.JSONDecodeError:
                    oauth_raw = None
            if not isinstance(oauth_raw, dict) or not oauth_raw.get("id_token_email"):
                self._send_json(400, {"error": "missing_valid_oauth_json"})
                return
            email = str(oauth_raw["id_token_email"]).strip()
            ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
            (ACCOUNTS_DIR / f"{email}.json").write_text(json.dumps(oauth_raw), encoding="utf-8")
            OAUTH_FILE.parent.mkdir(parents=True, exist_ok=True)
            OAUTH_FILE.write_text(json.dumps(oauth_raw), encoding="utf-8")
            os.chmod(OAUTH_FILE, 0o600)
            CACHE_FILE.unlink(missing_ok=True)
            self._send_json(200, {"ok": True, "active_account": email})
            return
        if path == "/accounts/logout":
            try:
                length = int(self.headers.get("Content-Length") or 0)
                body = json.loads(self.rfile.read(length).decode("utf-8", errors="replace")) if length > 0 else {}
            except (ValueError, json.JSONDecodeError):
                body = {}
            target = str((body or {}).get("account") or "").strip()
            if target:
                fp = ACCOUNTS_DIR / f"{target}.json"
                fp.unlink(missing_ok=True)
            cur = _read_oauth_payload().get("id_token_email")
            if not target or cur == target:
                OAUTH_FILE.unlink(missing_ok=True)
            CACHE_FILE.unlink(missing_ok=True)
            self._send_json(200, {"ok": True, "logged_out": target or cur})
            return
        self._send_json(404, {"error": "not_found"})


if __name__ == "__main__":
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
