#!/usr/bin/env python3
"""Lightweight HTTP status & control server for Antigravity Headless (HA add-on & standalone Docker)."""

from __future__ import annotations

import json
import logging
import os
import platform
import re
import shutil
import subprocess
import tarfile
import tempfile
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any

from agy_generate_api import prune_orphaned_summaries, run_generate, sync_companion_mcp
from agy_quota_probe import (
    detect_cli_tos_error,
    extract_context_metrics,
    extract_quota_buckets,
    parse_cli_version,
    parse_iso_ts,
    probe_oauth_cloudcode,
    reconcile_family_accounts,
)
from agy_watchdog import (
    get_resume_state,
    inspect_unfinished_tasks,
    is_auto_resume_enabled,
    resume_conversation,
    set_auto_resume_enabled,
    start_watchdog,
)
from cluster_sync import (
    authorize_cluster_request,
    get_cluster_snapshot,
    import_accounts_map,
    record_peer_snapshot,
    save_peers,
    select_best_account,
    sync_accounts_from_peers,
    sync_with_peers,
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


def _install_latest_cli() -> tuple[bool, str | None]:
    """Download and atomically install latest Antigravity CLI from official manifest."""
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    manifest_url = f"https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests/linux_{arch}.json"
    try:
        req = urllib.request.Request(manifest_url, headers={"User-Agent": "agy-status-server"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            manifest = json.loads(resp.read().decode("utf-8", errors="replace"))
        dl_url = str(manifest.get("url") or "").strip()
        if not dl_url:
            return False, "Missing download URL in manifest"
        with tempfile.TemporaryDirectory(prefix="agy_upd_") as tmpdir:
            tgz_path = Path(tmpdir) / "agy.tar.gz"
            dl_req = urllib.request.Request(dl_url, headers={"User-Agent": "agy-status-server"})
            with urllib.request.urlopen(dl_req, timeout=90) as dl_resp:
                tgz_path.write_bytes(dl_resp.read())
            ext_dir = Path(tmpdir) / "ext"
            ext_dir.mkdir(parents=True, exist_ok=True)
            with tarfile.open(tgz_path, "r:gz") as tf:
                tf.extractall(ext_dir, filter="data")
            candidates = [
                p
                for p in ext_dir.rglob("*")
                if p.is_file() and (p.name == "agy" or p.name.startswith(("cli", "antigravity")))
            ]
            if not candidates:
                return False, "CLI binary not found in archive"
            existing = shutil.which("agy")
            target = Path(existing) if existing else Path("/usr/local/bin/agy")
            target.parent.mkdir(parents=True, exist_ok=True)
            staged = target.with_name(f"{target.name}.tmp")
            shutil.copy2(candidates[0], staged)
            os.chmod(staged, 0o755)
            os.replace(staged, target)
        return True, None
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)


def _cli_version() -> str | None:
    try:
        res = subprocess.run(["agy", "--version"], capture_output=True, text=True, timeout=5, check=False)
        if res.returncode == 0 and res.stdout.strip():
            return parse_cli_version(res.stdout)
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
    return parse_iso_ts(ts_str) or 0.0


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


def _run_json_cmd(
    cmd: list[str],
    timeout: int,
    env: dict[str, str] | None = None,
    cwd: str | None = None,
) -> dict[str, Any] | None:
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, env=env, cwd=cwd, check=False)
        if res.returncode == 0 and res.stdout.strip():
            parsed = json.loads(res.stdout)
            return parsed if isinstance(parsed, dict) else None
    except (OSError, subprocess.SubprocessError, json.JSONDecodeError) as exc:
        LOG.debug("Command %s failed: %s", cmd[0], exc)
    return None


def _run_context_tui(include_quota: bool) -> dict[str, Any] | None:
    """Run blx10/AGY-Context-Plugin in JSON mode (100% local SQLite + optional agy usage --json)."""
    rt = _js_runtime()
    if not rt or not CONTEXT_TUI_ENTRY.is_file():
        return None
    cmd = [rt, str(CONTEXT_TUI_ENTRY), "--json", "--no-auto-update"]
    if not include_quota:
        cmd.append("--no-quota")
    env = {**os.environ, "AGY_CONTEXT_NO_AUTO_UPDATE": "1", "NO_COLOR": "1"}
    work_dir = os.environ.get("AGY_WORK_DIR", "/homeassistant")
    cwd = work_dir if Path(work_dir).is_dir() else None
    return _run_json_cmd(cmd, 20, env=env, cwd=cwd)


def _run_agy_usage_json(home_dir: Path | None = None) -> dict[str, Any] | None:
    """Query official `agy usage --json` CLI, isolating AGY_* paths when probing non-active accounts."""
    if not shutil.which("agy"):
        return None
    if home_dir is None:
        env = None
    else:
        gdir = home_dir / ".gemini"
        cdir = gdir / "antigravity-cli"
        env = {
            **os.environ,
            "HOME": str(home_dir),
            "XDG_CONFIG_HOME": str(home_dir),
            "XDG_CACHE_HOME": str(home_dir),
            "AGY_GEMINI_DIR": str(gdir),
            "AGY_CLI_DATA_DIR": str(cdir),
            "AGY_OAUTH_FILE": str(cdir / "antigravity-oauth-token"),
            "AGY_ACCOUNTS_DIR": str(cdir / "accounts"),
        }
    try:
        res = subprocess.run(
            ["agy", "usage", "--json"], capture_output=True, text=True, timeout=15, env=env, check=False
        )
        parsed: dict[str, Any] = {}
        if res.stdout and res.stdout.strip().startswith("{"):
            try:
                raw = json.loads(res.stdout)
                if isinstance(raw, dict):
                    parsed = raw
            except json.JSONDecodeError:
                pass
        cli_err = detect_cli_tos_error(res.returncode, res.stdout or "", res.stderr or "")
        if cli_err:
            parsed.update(cli_err)
        if parsed:
            return parsed
    except (OSError, subprocess.SubprocessError) as exc:
        LOG.debug("Command agy usage failed: %s", exc)
    return None


def _extract_quota_buckets(payload: dict[str, Any]) -> dict[str, Any]:
    """Normalize quota buckets from context-tui snapshot or agy usage --json."""
    return extract_quota_buckets(payload)


def _sync_active_account_file(payload: dict[str, Any]) -> None:
    """Persist active OAuth payload into ACCOUNTS_DIR/<email>.json if missing."""
    email = str(payload.get("id_token_email") or "").strip()
    if not email:
        return
    try:
        ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
        fp = ACCOUNTS_DIR / f"{email}.json"
        if not fp.exists():
            fp.write_text(json.dumps(payload), encoding="utf-8")
            os.chmod(fp, 0o600)
    except OSError as exc:
        LOG.debug("Account backup sync skipped for %s: %s", email, exc)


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
        raw_oauth = json.loads(account_file.read_text(encoding="utf-8"))
        with tempfile.TemporaryDirectory(prefix="agy_probe_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(json.dumps(raw_oauth), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            usage = _run_agy_usage_json(home_dir=Path(tmp_home))
            buckets = _extract_quota_buckets(usage or {}) if usage else {}
            if isinstance(usage, dict):
                for k in ("tos_healthy", "tos_status", "eligible", "quota_exhausted", "family_group"):
                    if k in usage and usage[k] is not None:
                        buckets.setdefault(k, usage[k])
            if not buckets or "subscription" not in buckets or buckets.get("gemini_rem") is None:
                cc_data = probe_oauth_cloudcode(
                    raw_oauth if isinstance(raw_oauth, dict) else {}, cli_ver=_cli_version()
                )
                for k, v in cc_data.items():
                    if k not in buckets or buckets[k] is None:
                        buckets[k] = v
            result.update(buckets)
            if isinstance(result.get("gemini_rem"), (int, float)) and result["gemini_rem"] <= 0.05:
                result["quota_exhausted"] = True
                result["eligible"] = False
            if not bool(result.get("tos_healthy", True)):
                result["eligible"] = False
            is_neg = result.get("gemini_rem") is None and bool(result.get("tos_healthy", True))
            acct_cache.write_text(
                json.dumps({"email": email, "ts": now, "negative": is_neg, "data": result}),
                encoding="utf-8",
            )
    except Exception as exc:
        LOG.debug("Isolated probe failed for %s: %s", email, exc)
    return result


_BG_PROBE_LOCK = threading.Lock()
_BG_PROBE_ACTIVE = False


def _read_account_cache(email: str) -> dict[str, Any] | None:
    import hashlib

    key = hashlib.sha256(email.encode("utf-8")).hexdigest()[:12]
    acct_cache = Path(f"/tmp/.agy_quota_cache_{key}.json")
    if not acct_cache.exists():
        return None
    try:
        cached = json.loads(acct_cache.read_text(encoding="utf-8"))
        ttl = NEGATIVE_TTL if cached.get("negative") else PROBE_TTL
        if time.time() - float(cached.get("ts") or 0) < ttl and isinstance(cached.get("data"), dict):
            return cached["data"]
    except (OSError, json.JSONDecodeError):
        pass
    return None


def _trigger_background_probes(targets: list[tuple[Path, str]]) -> None:
    global _BG_PROBE_ACTIVE
    if not targets:
        return
    with _BG_PROBE_LOCK:
        if _BG_PROBE_ACTIVE:
            return
        _BG_PROBE_ACTIVE = True

    def _run() -> None:
        global _BG_PROBE_ACTIVE
        try:
            with ThreadPoolExecutor(max_workers=4) as pool:
                list(pool.map(lambda item: _probe_account_isolated(item[0], item[1], force=True), targets))
        finally:
            with _BG_PROBE_LOCK:
                _BG_PROBE_ACTIVE = False

    threading.Thread(target=_run, daemon=True, name="agy-quota-probe").start()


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
            "gemini_weekly_rem": active_quota.get("gemini_weekly_rem"),
            "claude_rem": active_quota.get("claude_rem"),
            "claude_weekly_rem": active_quota.get("claude_weekly_rem"),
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
        targets: list[tuple[Path, str]] = []
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            try:
                data = json.loads(fp.read_text(encoding="utf-8"))
                em = str(data.get("id_token_email") or fp.stem).strip()
            except (OSError, json.JSONDecodeError):
                continue
            if not em or em == active_email:
                continue
            targets.append((fp, em))

        if force and targets:
            with ThreadPoolExecutor(max_workers=4) as pool:
                probed = list(pool.map(lambda item: _probe_account_isolated(item[0], item[1], force=True), targets))
            for (_, em), info in zip(targets, probed):
                account_quotas[em] = info
        else:
            stale: list[tuple[Path, str]] = []
            for fp, em in targets:
                cached = _read_account_cache(em)
                if cached is not None:
                    account_quotas[em] = cached
                else:
                    stale.append((fp, em))
                    account_quotas[em] = {
                        "email": em,
                        "tos_status": "ok",
                        "tos_healthy": True,
                        "quota_exhausted": False,
                        "eligible": True,
                        "probing": True,
                        "last_checked": 0,
                    }
            if stale:
                _trigger_background_probes(stale)

    family_groups = reconcile_family_accounts(account_quotas)
    if active_email and active_email in account_quotas:
        act_info = account_quotas[active_email]
        for k in (
            "tos_healthy",
            "tos_status",
            "tos_source_account",
            "quota_exhausted",
            "family_group",
            "family_members",
            "gemini_rem",
            "claude_rem",
            "gemini_weekly_rem",
            "claude_weekly_rem",
            "gemini_reset",
            "claude_reset",
            "gemini_weekly_reset",
            "claude_weekly_reset",
        ):
            if act_info.get(k) is not None:
                active_quota[k] = act_info[k]

    healthy_accounts = sum(1 for info in account_quotas.values() if info.get("eligible", True))
    return {
        **active_quota,
        "accounts": accounts,
        "accounts_count": len(accounts),
        "account_quotas": account_quotas,
        "family_groups": family_groups,
        "healthy_accounts": healthy_accounts,
    }


def _probe_quota_cached(force: bool = False) -> dict[str, Any]:
    payload = _read_oauth_payload()
    email = str(payload.get("id_token_email") or "").strip() or None
    now_iso = datetime.now(tz=UTC).isoformat()
    if not email:
        return {
            "active_account": None,
            "subscription": None,
            "tos_status": "unauthenticated",
            "tos_healthy": True,
            "quota_exhausted": False,
            "last_probe": now_iso,
            **extract_context_metrics(_run_context_tui(include_quota=False)),
        }

    _sync_active_account_file(payload)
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

    if cached_data is not None and cached_data.get("gemini_rem") is not None:
        local_ctx = extract_context_metrics(_run_context_tui(include_quota=False))
        result = {**cached_data, **local_ctx}
    else:
        snap = _run_context_tui(include_quota=True)
        result = {
            "active_account": email,
            "tos_status": "ok",
            "tos_healthy": True,
            "quota_exhausted": False,
            "last_probe": now_iso,
            **extract_context_metrics(snap),
        }
        buckets = _extract_quota_buckets(snap or {})
        if buckets.get("gemini_rem") is None or buckets.get("tos_healthy") is None:
            usage = _run_agy_usage_json()
            if usage:
                for k, v in _extract_quota_buckets(usage).items():
                    if k not in buckets or buckets[k] is None:
                        buckets[k] = v
                for k in ("tos_healthy", "tos_status", "quota_exhausted", "family_group"):
                    if usage.get(k) is not None and (k not in buckets or buckets[k] is None):
                        buckets[k] = usage[k]
        if buckets.get("gemini_rem") is None or "subscription" not in buckets:
            cc_data = probe_oauth_cloudcode(payload, cli_ver=_cli_version())
            for k, v in cc_data.items():
                if k not in buckets or buckets[k] is None:
                    buckets[k] = v
        result.update(buckets)
        negative = result.get("gemini_rem") is None
        if not negative or cached_data is None:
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
    if not result.get("last_probe"):
        result["last_probe"] = now_iso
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
        try:
            import sys as _sys

            if "/opt/antigravity-mobile" not in _sys.path:
                _sys.path.insert(0, "/opt/antigravity-mobile")
            from runtime_api import handle_runtime_get  # type: ignore[import-not-found]
            from runtime_store import get_runtime_store  # type: ignore[import-not-found]

            _rstore = get_runtime_store()
            health["active_threads_count"] = _rstore.active_threads_count()
            health["scheduled_routines_count"] = _rstore.scheduled_routines_count()
            health["last_diagnosis"] = _rstore.latest_diagnosis()
        except Exception:
            _rstore = None
            handle_runtime_get = None  # type: ignore[assignment]
        if path == "/health":
            self._send_json(200, health)
            return
        if path == "/status":
            self._send_json(200, {**health, **_probe_all_accounts_quota(force=force)})
            return
        if (
            _rstore is not None
            and handle_runtime_get is not None
            and path in ("/threads", "/routines", "/checkpoints", "/diagnostics/latest")
        ):
            st, payload = handle_runtime_get(_rstore, path)
            self._send_json(st, payload)
            return
        if path == "/accounts/quotas":
            self._send_json(200, {**health, **_probe_all_accounts_quota(force=force)})
            return
        if path == "/cluster/state":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            all_q = _probe_all_accounts_quota(force=False)
            local_state = {
                "busy": bool(agents_running > 0),
                "agents_running": agents_running,
                "authenticated": authenticated,
                "active_account": all_q.get("active_account"),
                "account_quotas": all_q.get("account_quotas", {}),
            }
            self._send_json(200, get_cluster_snapshot(local_state))
            return
        if path == "/cluster/accounts-sync":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            from cluster_sync import export_local_accounts

            self._send_json(200, {"ok": True, "accounts": export_local_accounts(ACCOUNTS_DIR)})
            return
        if path == "/cluster/select":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            all_q = _probe_all_accounts_quota(force=False)
            rec = select_best_account(
                all_q.get("accounts", []),
                all_q.get("account_quotas", {}),
                current_account=all_q.get("active_account"),
            )
            self._send_json(200, {"ok": True, **rec})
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
            ok, err = _install_latest_cli()
            ver = _cli_version()
            LOG.info("CLI update ok=%s version=%s err=%s", ok, ver, err)
            payload: dict[str, Any] = {"ok": ok, "version": ver}
            if err:
                payload["error"] = err
            self._send_json(200 if ok else 500, payload)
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
        if path in ("/threads", "/routines", "/checkpoints", "/maintenance/cleanup"):
            try:
                import asyncio as _asyncio
                import sys as _sys

                if "/opt/antigravity-mobile" not in _sys.path:
                    _sys.path.insert(0, "/opt/antigravity-mobile")
                from runtime_api import handle_runtime_post  # type: ignore[import-not-found]
                from runtime_store import get_runtime_store  # type: ignore[import-not-found]

                _rstore = get_runtime_store()
                body = self._read_json_body() or {}
                st, payload = _asyncio.run(handle_runtime_post(_rstore, path, body))
                self._send_json(st, payload)
                return
            except Exception as exc:
                self._send_json(500, {"error": str(exc)})
                return
        if path == "/cluster/sync":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            body = self._read_json_body() or {}
            if body:
                record_peer_snapshot(body)
            _, agents_running, _ = _agent_activity()
            oauth = _read_oauth_payload()
            all_q = _probe_all_accounts_quota(force=False)
            local_state = {
                "node_id": os.environ.get("AGY_NODE") or "ha-addon",
                "busy": bool(agents_running > 0),
                "agents_running": agents_running,
                "authenticated": bool(str(oauth.get("id_token_email") or "").strip()),
                "active_account": all_q.get("active_account"),
                "account_quotas": all_q.get("account_quotas", {}),
            }
            if body.get("trigger_peers"):
                local_state["sync_results"] = sync_with_peers(local_state)
                local_state["accounts_sync"] = sync_accounts_from_peers(ACCOUNTS_DIR)
            self._send_json(200, local_state)
            return
        if path == "/cluster/accounts-sync":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            body = self._read_json_body() or {}
            if isinstance(body.get("accounts"), dict):
                imported = import_accounts_map(ACCOUNTS_DIR, body["accounts"])
                self._send_json(200, {"ok": True, "imported": imported})
                return
            self._send_json(200, sync_accounts_from_peers(ACCOUNTS_DIR))
            return
        if path == "/cluster/peers":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            body = self._read_json_body() or {}
            peers = save_peers(body.get("peers") or [])
            self._send_json(
                200, {"ok": True, "peers": [{"id": p["id"], "name": p["name"], "url": p["url"]} for p in peers]}
            )
            return
        if path == "/cluster/release":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            _, agents_running, _ = _agent_activity()
            if agents_running > 0:
                self._send_json(409, {"ok": False, "error": "node_busy", "agents_running": agents_running})
                return
            all_q = _probe_all_accounts_quota(force=False)
            rec = select_best_account(
                all_q.get("accounts", []),
                all_q.get("account_quotas", {}),
                current_account=None,
            )
            nxt = rec.get("recommended")
            if nxt and nxt != all_q.get("active_account"):
                fp = ACCOUNTS_DIR / f"{nxt}.json"
                if fp.is_file():
                    OAUTH_FILE.write_text(fp.read_text(encoding="utf-8"), encoding="utf-8")
                    os.chmod(OAUTH_FILE, 0o600)
                    CACHE_FILE.unlink(missing_ok=True)
                    _respawn_agy_tmux()
                    self._send_json(200, {"ok": True, "switched_to": nxt})
                    return
            self._send_json(200, {"ok": True, "switched_to": all_q.get("active_account"), "unchanged": True})
            return
        if path == "/cluster/integrations-sync":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            body = self._read_json_body() or {}
            gemini_dir = Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini"))
            res = sync_companion_mcp(body, gemini_dir)
            self._send_json(200, res)
            return
        if path == "/api/generate":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            parsed_body = self._read_json_body()
            if parsed_body is None:
                self._send_json(400, {"error": "invalid_json", "detail": "Request body must be valid JSON."})
                return
            code, res = run_generate(parsed_body, CLI_DATA_DIR)
            self._send_json(code, res)
            return
        if path == "/api/conversations/compact":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            c_res = subprocess.run(
                ["agy", "conversations", "compact", "--yes"], capture_output=True, text=True, timeout=60, check=False
            )
            self._send_json(
                200 if c_res.returncode == 0 else 500,
                {"ok": c_res.returncode == 0, "output": (c_res.stdout or c_res.stderr or "").strip()},
            )
            return
        if path == "/api/cleanup-orphans":
            if not authorize_cluster_request(self.headers):
                self._send_json(401, {"error": "unauthorized"})
                return
            self._send_json(200, {"ok": True, **prune_orphaned_summaries(CLI_DATA_DIR)})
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
    prune_orphaned_summaries(CLI_DATA_DIR)
    start_watchdog(
        CLI_DATA_DIR,
        agent_activity_fn=_agent_activity,
        is_authenticated_fn=lambda: bool(str(_read_oauth_payload().get("id_token_email") or "").strip()),
        is_rate_limited_fn=_detect_local_quota_exhaustion,
    )
    LOG.info("Listening on 0.0.0.0:%s (runtime=%s, log_level=%s)", PORT, RUNTIME_MODE, _RAW_LVL)
    ThreadingHTTPServer(("0.0.0.0", PORT), Handler).serve_forever()
