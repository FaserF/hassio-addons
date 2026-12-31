"""Socket-activatable :7681 HTTP API & LAN mDNS helper for Android nodes with FastAPI parity."""

from __future__ import annotations

import hmac
import json
import os
import platform
import shutil
import socket
import subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlsplit

from agy_android_accounts import (
    build_accounts_payload as _build_android_accounts_payload,
)
from agy_android_accounts import (
    handle_accounts_get,
    handle_accounts_post,
)
from agy_android_ops import (
    build_settings_payload,
    handle_ops_get,
    handle_ops_post,
)
from agy_android_sessions import (
    handle_sessions_delete,
    handle_sessions_get,
    handle_sessions_patch,
    handle_sessions_post,
)
from agy_android_store import (
    CONFIG_ENV,
    SETTINGS_JSON,
    load_config_map,
    resolve_name,
    upsert_config_env,
)
from agy_android_store import (
    run_agy_auth as _run_agy_auth,
)
from agy_android_updater import detect_cli_version, update_cli, update_headless

try:
    from os_updater import (
        check_os_updates,
        get_cached_os_updates_summary,
        install_os_updates,
        load_cached_os_updates,
    )
except ImportError:

    def _os_upd_unavailable() -> dict[str, Any]:
        return {
            "ok": False,
            "error": "os_updater_unavailable",
            "pending_count": 0,
            "installed_version": "Up to date",
            "latest_version": "Up to date",
            "updates": [],
        }

    def check_os_updates(*, force: bool = False) -> dict[str, Any]:
        return _os_upd_unavailable()

    def get_cached_os_updates_summary() -> dict[str, Any]:
        return _os_upd_unavailable()

    def install_os_updates() -> dict[str, Any]:
        return _os_upd_unavailable()

    def load_cached_os_updates() -> dict[str, Any]:
        return _os_upd_unavailable()


__all__ = [
    "CONFIG_ENV",
    "SETTINGS_JSON",
    "_build_android_accounts_payload",
    "_run_agy_auth",
    "build_status_payload",
    "create_handler",
    "discover_ha_on_lan",
    "load_config_map",
    "resolve_name",
    "serve_api",
    "start_mdns_advertisement",
    "upsert_config_env",
]


def _read_battery_info() -> dict[str, Any]:
    if not shutil.which("agy-phone"):
        return {}
    try:
        res = subprocess.run(
            ["agy-phone", "info", "--json"],
            capture_output=True,
            text=True,
            timeout=4,
            check=False,
        )
        if res.returncode == 0 and res.stdout.strip():
            data = json.loads(res.stdout)
            return data if isinstance(data, dict) else {}
    except (OSError, subprocess.SubprocessError, ValueError):
        return {}
    return {}


def start_mdns_advertisement(port: int = 7681) -> subprocess.Popen[bytes] | None:
    """Publish `_agy-headless._tcp.local.` via avahi-publish-service when available."""
    if not shutil.which("avahi-publish-service"):
        return None
    env = load_config_map()
    remote_name = resolve_name(env)
    node_id = env.get("AGY_NODE_ID") or env.get("AGY_NODE") or "pixel"
    install_root = Path(env.get("AGY_INSTALL_ROOT", "/opt/agy-headless"))
    ver_file = install_root / "current" / "VERSION"
    version = ver_file.read_text(encoding="utf-8").strip() if ver_file.is_file() else "1.5.0"
    cluster_en = "true" if env.get("AGY_CLUSTER_ENABLED", "false").lower() in ("1", "true", "yes") else "false"
    cmd = [
        "avahi-publish-service",
        remote_name,
        "_agy-headless._tcp",
        str(port),
        f"node={node_id}",
        f"remote_name={remote_name}",
        "runtime=android17_debian",
        f"version={version}",
        f"cluster_default={cluster_en}",
    ]
    try:
        return subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except OSError:
        return None


def discover_ha_on_lan(timeout: float = 4.0) -> str | None:
    """Discover a Home Assistant server URL on the local LAN via mDNS (zero hardcoded IPs)."""
    if not shutil.which("avahi-browse"):
        return None
    try:
        res = subprocess.run(
            ["avahi-browse", "-r", "-t", "-p", "_home-assistant._tcp"],
            capture_output=True,
            text=True,
            timeout=timeout,
            check=False,
        )
        if res.returncode != 0:
            return None
        for line in res.stdout.splitlines():
            if not line.startswith("="):
                continue
            parts = line.split(";")
            if len(parts) >= 9 and parts[7] and parts[8]:
                host, port = parts[7], parts[8]
                return f"http://{host}:{port}"
    except (OSError, subprocess.SubprocessError, ValueError):
        return None
    return None


def build_status_payload(install_root: Path, workspace_dir: Path) -> dict[str, Any]:
    env = load_config_map()
    ver_file = install_root / "current" / "VERSION"
    ver = ver_file.read_text(encoding="utf-8").strip() if ver_file.is_file() else "1.5.0"
    bat = _read_battery_info()
    cluster_enabled = env.get("AGY_CLUSTER_ENABLED", "false").lower() in ("1", "true", "yes")
    repos = (
        sum(1 for p in workspace_dir.iterdir() if p.is_dir() and (p / ".git").exists()) if workspace_dir.is_dir() else 0
    )
    return {
        "ok": True,
        "status": "online",
        "reachable": True,
        "running": False,
        "node": env.get("AGY_NODE_ID") or env.get("AGY_NODE") or "pixel",
        "remote_name": resolve_name(env),
        "runtime": "android17_debian",
        "arch": "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64",
        "version": ver,
        "cli_version": detect_cli_version(),
        "workspace": str(workspace_dir),
        "repos_count": repos,
        "cluster_enabled": cluster_enabled,
        "battery_pct": bat.get("battery_pct"),
        "charging": bat.get("charging"),
        "temp_c": bat.get("temp_c"),
        "power_profile": "normal" if bat.get("charging") else "power_save",
        "tos_status": "ok",
        "tos_healthy": True,
        "os_updates": get_cached_os_updates_summary(),
    }


def create_handler(install_root: Path, workspace_dir: Path) -> type[BaseHTTPRequestHandler]:
    class _Handler(BaseHTTPRequestHandler):
        def _send_json(self, payload: dict[str, Any], code: int = 200) -> None:
            raw = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _send_sse_ready(self) -> None:
            body = b'data: {"type":"ready","watcher":false}\n\n'
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def _read_json(self) -> tuple[bool, dict[str, Any]]:
            length = int(self.headers.get("Content-Length") or "0")
            if length <= 0:
                return True, {}
            try:
                data = json.loads(self.rfile.read(length).decode("utf-8"))
                return True, data if isinstance(data, dict) else {}
            except ValueError:
                return False, {}

        def _is_authorized(self) -> bool:
            env = load_config_map()
            expected = str(env.get("AGY_API_TOKEN") or os.environ.get("AGY_API_TOKEN") or "").strip()
            if not expected:
                return True
            auth_hdr = str(self.headers.get("Authorization") or "").strip()
            token = auth_hdr[7:].strip() if auth_hdr.lower().startswith("bearer ") else ""
            return bool(token) and hmac.compare_digest(token, expected)

        def do_GET(self) -> None:
            parts = urlsplit(self.path)
            path = parts.path
            query = parse_qs(parts.query)
            if path in ("/health", "/api/health"):
                st = build_status_payload(install_root, workspace_dir)
                st["status"] = "healthy"
                self._send_json(st)
                return
            is_sensitive = path.startswith(("/api/", "/accounts/", "/.well-known/")) or path in (
                "/status",
                "/os-updates",
            )
            if is_sensitive and not self._is_authorized():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            if path in ("/status", "/api/status"):
                self._send_json(build_status_payload(install_root, workspace_dir))
                return
            if path == "/api/settings":
                self._send_json(build_settings_payload())
                return
            if path in ("/os-updates", "/api/os-updates"):
                self._send_json({"ok": True, **load_cached_os_updates()})
                return
            if path == "/api/events/stream":
                self._send_sse_ready()
                return
            for handler in (
                handle_accounts_get(path, query, auth_fn=_run_agy_auth),
                handle_sessions_get(path, query),
                handle_ops_get(path),
            ):
                if handler is not None:
                    self._send_json(handler[1], handler[0])
                    return
            if path.startswith("/api/") or path.startswith("/.well-known/"):
                self._send_json({"ok": False, "error": "not_found"}, 404)
                return
            st = build_status_payload(install_root, workspace_dir)
            html = (
                f"<h1>Antigravity Headless (Android 17 AVF)</h1>"
                f"<p>Node: {st['remote_name']} | Version: {st['version']} | CLI: {st['cli_version']}</p>"
            ).encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(html)

        def do_POST(self) -> None:
            path = urlsplit(self.path).path
            if not self._is_authorized():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            valid, body = self._read_json()
            if not valid:
                self._send_json({"ok": False, "error": "invalid_json"}, 400)
                return
            if path in ("/update-cli", "/api/update-cli"):
                res = update_cli(auto_install=True)
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            if path in ("/update-headless", "/api/update-headless", "/update"):
                res = update_headless(install_root, apply=True)
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            if path in ("/os-updates/check", "/api/os-updates/check"):
                res = check_os_updates(force=True)
                self._send_json({"ok": bool(res.get("ok", True)), **res})
                return
            if path in ("/os-updates/install", "/api/os-updates/install"):
                res = install_os_updates()
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            for handler in (
                handle_accounts_post(path, body, auth_fn=_run_agy_auth),
                handle_sessions_post(path, body),
                handle_ops_post(path, body, auth_fn=_run_agy_auth),
            ):
                if handler is not None:
                    self._send_json(handler[1], handler[0])
                    return
            self._send_json({"ok": False, "error": "not_found"}, 404)

        def do_PATCH(self) -> None:
            path = urlsplit(self.path).path
            if not self._is_authorized():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            valid, body = self._read_json()
            if not valid:
                self._send_json({"ok": False, "error": "invalid_json"}, 400)
                return
            res = handle_sessions_patch(path, body)
            if res is not None:
                self._send_json(res[1], res[0])
                return
            self._send_json({"ok": False, "error": "not_found"}, 404)

        def do_DELETE(self) -> None:
            parts = urlsplit(self.path)
            if not self._is_authorized():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            res = handle_sessions_delete(parts.path, parse_qs(parts.query))
            if res is not None:
                self._send_json(res[1], res[0])
                return
            self._send_json({"ok": False, "error": "not_found"}, 404)

        def log_message(self, format: str, *args: Any) -> None:
            return

    return _Handler


def serve_api(install_root: Path, workspace_dir: Path, host: str = "0.0.0.0", port: int = 7681) -> int:
    mdns_proc = start_mdns_advertisement(port=port)
    handler_cls = create_handler(install_root, workspace_dir)

    class _ReusableHTTPServer(HTTPServer):
        allow_reuse_address = True

    listen_fds = int(os.environ.get("LISTEN_FDS") or "0")
    try:
        if listen_fds >= 1:
            httpd = _ReusableHTTPServer((host, port), handler_cls, bind_and_activate=False)
            httpd.socket = socket.fromfd(3, socket.AF_INET, socket.SOCK_STREAM)
            httpd.serve_forever()
        else:
            _ReusableHTTPServer((host, port), handler_cls).serve_forever()
    finally:
        if mdns_proc is not None:
            mdns_proc.terminate()
    return 0
