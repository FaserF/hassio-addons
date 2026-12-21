#!/usr/bin/env python3
"""Lightweight authenticated Dev Control API & cron scheduler for HA Test Instance."""

from __future__ import annotations

import asyncio
import datetime as dt
import hmac
import io
import os
import re
import shutil
import signal
import subprocess
import sys
import tarfile
import tempfile
import time
from pathlib import Path

from aiohttp import ClientSession, ClientTimeout, web

_HERE = str(Path(__file__).resolve().parent)
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)

from dev_flow_verify import verify_flows, verify_flows_batch  # noqa: E402
from dev_verify import (  # noqa: E402
    DeployLock,
    backup_integration,
    rollback_integration,
    run_check_config,
    verify_integration,
)

ALLOWED_REPO_RE = re.compile(r"^FaserF/[A-Za-z0-9._-]+$")
ALLOWED_DOMAIN_RE = re.compile(r"^[a-z0-9_]+$")
ALLOWED_REF_RE = re.compile(r"^[A-Za-z0-9._/-]+$")

CONFIG_DIR = Path(os.getenv("HA_DEV_CONFIG_DIR", "/data/homeassistant"))
SYNC_SCRIPT = Path("/usr/local/lib/ha-dev/sync_from_prod.py")
HASS_PID_FILE = Path("/run/hass.pid")
LAST_SYNC_FILE = Path("/data/.last_sync")
SYNC_PENDING_FILE = Path("/run/sync.pending")
_LAST_ACTIVITY_TS: float = time.time()
_LAST_NET_BYTES: int | None = None
_IDLE_NET_DELTA_THRESHOLD = 4096  # ignore tiny TCP keepalives/ACKs (< 4 KB/min)


def touch_activity() -> None:
    global _LAST_ACTIVITY_TS
    _LAST_ACTIVITY_TS = time.time()


def _read_total_net_bytes(proc_net_dev: Path = Path("/proc/net/dev")) -> int | None:
    """Return sum of RX+TX bytes across non-loopback interfaces."""
    if not proc_net_dev.is_file():
        return None
    total = 0
    try:
        for line in proc_net_dev.read_text(encoding="utf-8").splitlines()[2:]:
            if ":" not in line:
                continue
            iface, stats = line.split(":", 1)
            if iface.strip() == "lo":
                continue
            parts = stats.split()
            if len(parts) >= 9:
                total += int(parts[0]) + int(parts[8])
        return total
    except (OSError, ValueError):
        return None


def has_meaningful_traffic(
    prev_bytes: int | None,
    curr_bytes: int | None,
    threshold: int = _IDLE_NET_DELTA_THRESHOLD,
) -> bool:
    """Return True if byte delta exceeds idle TCP keepalive/ACK noise."""
    if prev_bytes is None or curr_bytes is None:
        return False
    return (curr_bytes - prev_bytes) >= threshold


def has_active_ha_connections(port: int = 8123) -> bool:
    """Return True if /proc/net/tcp{,6} shows established sockets on local port."""
    hex_port = f":{port:04X}"
    for proc_file in (Path("/proc/net/tcp"), Path("/proc/net/tcp6")):
        if not proc_file.is_file():
            continue
        try:
            for line in proc_file.read_text(encoding="utf-8").splitlines()[1:]:
                parts = line.split()
                if len(parts) >= 4 and parts[1].endswith(hex_port) and parts[3] == "01":
                    return True
        except OSError:
            continue
    return False


async def _stop_self_via_supervisor() -> bool:
    token = os.getenv("SUPERVISOR_TOKEN", "")
    if not token:
        print("WARNING: SUPERVISOR_TOKEN missing; cannot auto-stop self", flush=True)
        return False
    try:
        async with ClientSession(timeout=ClientTimeout(total=15)) as session:
            async with session.post(
                "http://supervisor/addons/self/stop",
                headers={"Authorization": f"Bearer {token}"},
            ) as resp:
                print(f"INFO: Supervisor self-stop status={resp.status}", flush=True)
                return resp.status < 300
    except Exception as exc:
        print(f"WARNING: Failed to call Supervisor self-stop: {exc}", flush=True)
        return False


def _check_auth(request: web.Request, expected_token: str) -> bool:
    if not expected_token:
        return False
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        return False
    provided = auth[len("Bearer ") :].strip()
    return hmac.compare_digest(provided, expected_token)


def _restart_hass() -> bool:
    if not HASS_PID_FILE.is_file():
        return False
    try:
        pid = int(HASS_PID_FILE.read_text(encoding="utf-8").strip())
        os.kill(pid, signal.SIGTERM)
        return True
    except (OSError, ValueError) as exc:
        print(f"WARNING: Could not signal hass for restart: {exc}", flush=True)
        return False


def _run_sync() -> tuple[int, str]:
    result = subprocess.run(
        [sys.executable, str(SYNC_SCRIPT), "--sync"],
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode == 0:
        LAST_SYNC_FILE.write_text(
            dt.datetime.now(dt.UTC).isoformat(),
            encoding="utf-8",
        )
    return result.returncode, (result.stdout + result.stderr).strip()


def _cron_field_matches(field: str, value: int) -> bool:
    if field == "*":
        return True
    for part in field.split(","):
        part = part.strip()
        if part.startswith("*/"):
            step = int(part[2:])
            if step > 0 and value % step == 0:
                return True
        elif "-" in part:
            start_s, end_s = part.split("-", 1)
            if int(start_s) <= value <= int(end_s):
                return True
        elif part.isdigit() and int(part) == value:
            return True
    return False


def cron_matches(expr: str, now: dt.datetime) -> bool:
    """Return True if a 5-field cron expression matches the given datetime."""
    fields = expr.split()
    if len(fields) != 5:
        return False
    minute, hour, day, month, weekday = fields
    # Python weekday: Mon=0..Sun=6; cron: Sun=0/7, Mon=1..Sat=6
    cron_dow = (now.weekday() + 1) % 7
    try:
        return (
            _cron_field_matches(minute, now.minute)
            and _cron_field_matches(hour, now.hour)
            and _cron_field_matches(day, now.day)
            and _cron_field_matches(month, now.month)
            and _cron_field_matches(weekday, cron_dow)
        )
    except ValueError:
        return False


def _extract_integration(tar_bytes: bytes, domain: str, dest_dir: Path) -> bool:
    """Extract custom_components/<domain> from a GitHub tarball into dest_dir."""
    marker = f"/custom_components/{domain}/"
    with tempfile.TemporaryDirectory() as tmpdir:
        tmp_path = Path(tmpdir)
        with tarfile.open(fileobj=io.BytesIO(tar_bytes), mode="r:gz") as tf:
            members = [m for m in tf.getmembers() if marker in m.name and ".." not in m.name]
            if not members:
                return False
            for member in members:
                rel = member.name.split(marker, 1)[1]
                if not rel:
                    continue
                target = (tmp_path / rel).resolve()
                if not str(target).startswith(str(tmp_path.resolve())):
                    continue
                if member.isdir():
                    target.mkdir(parents=True, exist_ok=True)
                elif member.isfile():
                    target.parent.mkdir(parents=True, exist_ok=True)
                    src = tf.extractfile(member)
                    if src is not None:
                        target.write_bytes(src.read())
        dest_dir.parent.mkdir(parents=True, exist_ok=True)
        if dest_dir.exists():
            shutil.rmtree(dest_dir)
        shutil.copytree(tmp_path, dest_dir)
    return True


def create_app(control_token: str | None = None) -> web.Application:
    token = control_token if control_token is not None else os.getenv("DEV_CONTROL_TOKEN", "")
    ha_core_url = os.getenv("HA_CORE_URL", "http://127.0.0.1:8123")
    deploy_lock = DeployLock(default_ttl=600)
    app = web.Application()

    async def health(_: web.Request) -> web.Response:
        last_sync = LAST_SYNC_FILE.read_text(encoding="utf-8").strip() if LAST_SYNC_FILE.is_file() else ""
        idle_min = int(os.getenv("IDLE_TIMEOUT_MINUTES", "0"))
        lock_info = deploy_lock.status()
        return web.json_response(
            {
                "status": "ok",
                "ha_version": os.getenv("HA_VERSION", "unknown"),
                "last_sync": last_sync,
                "sync_mode": os.getenv("SYNC_MODE", "off"),
                "database_type": os.getenv("DATABASE_TYPE", "sqlite"),
                "idle_timeout_minutes": idle_min,
                "idle_seconds": round(max(0.0, time.time() - _LAST_ACTIVITY_TS), 1),
                **lock_info,
            }
        )

    async def lock_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        try:
            body = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid json"}, status=400)
        owner = str(body.get("owner", "")).strip()
        if not owner:
            return web.json_response({"error": "missing owner"}, status=400)
        ok, payload = deploy_lock.acquire(owner, body.get("ttl_seconds"))
        if not ok:
            return web.json_response(
                payload,
                status=409,
                headers={"Retry-After": str(payload.get("retry_after", 10))},
            )
        return web.json_response(payload)

    async def unlock_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        try:
            body = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid json"}, status=400)
        owner = str(body.get("owner", "")).strip()
        force = bool(body.get("force", False))
        ok, payload = deploy_lock.release(owner, force=force)
        return web.json_response(payload, status=200 if ok else 409)

    async def activity_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        return web.json_response({"ok": True})

    async def stop_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        ok = await _stop_self_via_supervisor()
        return web.json_response({"ok": ok}, status=200 if ok else 500)

    async def sync_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        # Schedule atomic stop-before-sync so hass never flushes stale .storage/ over rsynced files
        SYNC_PENDING_FILE.parent.mkdir(parents=True, exist_ok=True)
        SYNC_PENDING_FILE.write_text("1", encoding="utf-8")
        restarted = _restart_hass()
        return web.json_response({"ok": True, "scheduled_sync": True, "restarted": restarted})

    async def deploy_integration(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        lock_owner = request.headers.get("X-Lock-Owner", "").strip()
        allowed, retry_after, holder = deploy_lock.check_owner(lock_owner)
        if not allowed:
            return web.json_response(
                {"error": "locked", "owner": holder, "retry_after": retry_after},
                status=409,
                headers={"Retry-After": str(retry_after)},
            )
        try:
            body = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid json"}, status=400)
        repo = str(body.get("repo", "")).strip()
        ref = str(body.get("ref", "main")).strip()
        domain = str(body.get("domain", "")).strip()
        if not ALLOWED_REPO_RE.match(repo):
            return web.json_response({"error": "repo not allowlisted"}, status=400)
        if not ALLOWED_DOMAIN_RE.match(domain):
            return web.json_response({"error": "invalid domain"}, status=400)
        if not ALLOWED_REF_RE.match(ref):
            return web.json_response({"error": "invalid ref"}, status=400)

        gh_token = request.headers.get("X-GitHub-Token", "").strip()
        if gh_token:
            url = f"https://api.github.com/repos/{repo}/tarball/{ref}"
            dl_headers = {
                "Authorization": f"Bearer {gh_token}",
                "Accept": "application/vnd.github+json",
                "User-Agent": "ha-dev-control/1.3",
            }
        else:
            url = f"https://github.com/{repo}/archive/{ref}.tar.gz"
            dl_headers = {"User-Agent": "ha-dev-control/1.3"}

        timeout = ClientTimeout(total=60)
        async with ClientSession(timeout=timeout) as session:
            async with session.get(url, headers=dl_headers) as resp:
                if resp.status != 200:
                    return web.json_response({"error": f"failed to download tarball ({resp.status})"}, status=502)
                tar_bytes = await resp.read()

        backed_up = await asyncio.to_thread(backup_integration, CONFIG_DIR, domain)
        dest = CONFIG_DIR / "custom_components" / domain
        extracted = await asyncio.to_thread(_extract_integration, tar_bytes, domain, dest)
        if not extracted:
            return web.json_response({"error": f"custom_components/{domain} not found in archive"}, status=404)
        restarted = _restart_hass()
        return web.json_response(
            {
                "ok": True,
                "repo": repo,
                "ref": ref,
                "domain": domain,
                "backed_up": backed_up,
                "restarted": restarted,
            }
        )

    async def rollback_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        try:
            body = await request.json()
        except ValueError:
            return web.json_response({"error": "invalid json"}, status=400)
        domain = str(body.get("domain", "")).strip()
        if not ALLOWED_DOMAIN_RE.match(domain):
            return web.json_response({"error": "invalid domain"}, status=400)
        result = await asyncio.to_thread(rollback_integration, CONFIG_DIR, domain)
        restarted = _restart_hass()
        return web.json_response({"ok": True, "domain": domain, "restarted": restarted, **result})

    async def verify_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        domain = request.query.get("domain", "").strip()
        if not ALLOWED_DOMAIN_RE.match(domain):
            return web.json_response({"error": "invalid domain"}, status=400)
        ha_tok = request.headers.get("X-HA-Token", "").strip() or os.getenv("HA_CORE_TOKEN", "")
        report = await verify_integration(CONFIG_DIR, domain, ha_core_url, ha_tok)
        return web.json_response(report)

    async def check_config_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        result = await asyncio.to_thread(run_check_config, CONFIG_DIR)
        return web.json_response(result)

    async def restart_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        restarted = _restart_hass()
        return web.json_response({"ok": restarted, "restarted": restarted})

    async def verify_flows_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        ha_tok = request.headers.get("X-HA-Token", "").strip() or os.getenv("HA_CORE_TOKEN", "")
        test_opts = request.query.get("test_options", "true").lower() != "false"
        domains_q = request.query.get("domains", "").strip()
        if domains_q:
            if domains_q == "all":
                cc_dir = CONFIG_DIR / "custom_components"
                dom_list = (
                    sorted(
                        p.name
                        for p in cc_dir.iterdir()
                        if p.is_dir() and (p / "manifest.json").is_file()
                    )
                    if cc_dir.is_dir()
                    else []
                )
            else:
                dom_list = [d.strip() for d in domains_q.split(",") if ALLOWED_DOMAIN_RE.match(d.strip())]
            report = await verify_flows_batch(
                CONFIG_DIR, dom_list, ha_core_url, ha_tok, test_options=test_opts
            )
            return web.json_response(report)
        domain = request.query.get("domain", "").strip()
        if not ALLOWED_DOMAIN_RE.match(domain):
            return web.json_response({"error": "invalid domain"}, status=400)
        report = await verify_flows(
            CONFIG_DIR, domain, ha_core_url, ha_tok, test_options=test_opts
        )
        return web.json_response(report)

    async def logs_handler(request: web.Request) -> web.Response:
        if not _check_auth(request, token):
            return web.json_response({"error": "unauthorized"}, status=401)
        touch_activity()
        try:
            max_lines = max(1, min(1000, int(request.query.get("lines", "150"))))
        except ValueError:
            max_lines = 150
        level = request.query.get("level", "ALL").upper()
        log_file = CONFIG_DIR / "home-assistant.log"
        if not log_file.is_file():
            return web.json_response({"lines": []})
        raw_lines = log_file.read_text(encoding="utf-8", errors="replace").splitlines()
        if level in {"ERROR", "WARNING", "CRITICAL"}:
            raw_lines = [line for line in raw_lines if f" {level} " in line or line.startswith("Traceback")]
        return web.json_response({"lines": raw_lines[-max_lines:]})

    app.router.add_get("/health", health)
    app.router.add_post("/activity", activity_handler)
    app.router.add_post("/stop", stop_handler)
    app.router.add_post("/sync", sync_handler)
    app.router.add_post("/lock", lock_handler)
    app.router.add_post("/unlock", unlock_handler)
    app.router.add_post("/deploy-integration", deploy_integration)
    app.router.add_post("/rollback-integration", rollback_handler)
    app.router.add_get("/verify-integration", verify_handler)
    app.router.add_get("/verify-flows", verify_flows_handler)
    app.router.add_post("/restart", restart_handler)
    app.router.add_post("/check-config", check_config_handler)
    app.router.add_get("/logs", logs_handler)
    return app


async def _idle_watchdog_loop(timeout_minutes: int) -> None:
    global _LAST_NET_BYTES
    print(
        f"INFO: Idle auto-stop watchdog enabled ({timeout_minutes}m, min_delta={_IDLE_NET_DELTA_THRESHOLD}B/min)",
        flush=True,
    )
    _LAST_NET_BYTES = _read_total_net_bytes()
    while True:
        await asyncio.sleep(60)
        curr_bytes = _read_total_net_bytes()
        if has_meaningful_traffic(_LAST_NET_BYTES, curr_bytes):
            touch_activity()
        _LAST_NET_BYTES = curr_bytes
        idle_seconds = time.time() - _LAST_ACTIVITY_TS
        if idle_seconds >= timeout_minutes * 60:
            print(f"INFO: Idle for {idle_seconds:.0f}s (>= {timeout_minutes}m); stopping add-on", flush=True)
            await _stop_self_via_supervisor()
            return


async def _scheduler_loop() -> None:
    schedule = os.getenv("SYNC_SCHEDULE", "0 3 * * *")
    last_minute = ""
    while True:
        await asyncio.sleep(30)
        now = dt.datetime.now()
        key = now.strftime("%Y-%m-%d %H:%M")
        if key == last_minute:
            continue
        if cron_matches(schedule, now):
            last_minute = key
            print(f"INFO: Scheduling atomic prod->dev sync ({schedule})", flush=True)
            SYNC_PENDING_FILE.parent.mkdir(parents=True, exist_ok=True)
            SYNC_PENDING_FILE.write_text("1", encoding="utf-8")
            _restart_hass()


async def _run_server() -> None:
    touch_activity()
    enable_api = os.getenv("ENABLE_DEV_CONTROL_API", "false").lower() == "true"
    sync_mode = os.getenv("SYNC_MODE", "off").lower()
    idle_minutes = int(os.getenv("IDLE_TIMEOUT_MINUTES", "0"))
    if enable_api:
        app = create_app()
        runner = web.AppRunner(app)
        await runner.setup()
        port = int(os.getenv("DEV_CONTROL_PORT", "8125"))
        site = web.TCPSite(runner, "0.0.0.0", port)
        await site.start()
        print(f"INFO: Dev Control API listening on port {port}", flush=True)
    tasks: list[asyncio.Task[None]] = []
    if sync_mode == "scheduled":
        tasks.append(asyncio.create_task(_scheduler_loop()))
    if idle_minutes > 0:
        tasks.append(asyncio.create_task(_idle_watchdog_loop(idle_minutes)))
    if tasks:
        await asyncio.gather(*tasks)
    else:
        while True:
            await asyncio.sleep(3600)


if __name__ == "__main__":
    asyncio.run(_run_server())
