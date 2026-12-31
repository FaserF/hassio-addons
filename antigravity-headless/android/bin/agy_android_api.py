"""Lightweight socket-activatable :7681 HTTP API & LAN mDNS helper for Android nodes."""

from __future__ import annotations

import hmac
import json
import logging
import os
import platform
import shutil
import socket
import subprocess
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any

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


CONFIG_ENV = Path(os.environ.get("AGY_CONFIG_ENV", "/etc/agy-headless/config.env"))
SETTINGS_JSON = Path.home() / ".gemini" / "antigravity-cli" / "settings.json"


def load_config_map() -> dict[str, str]:
    env: dict[str, str] = {}
    try:
        if CONFIG_ENV.is_file():
            for line in CONFIG_ENV.read_text(encoding="utf-8", errors="ignore").splitlines():
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env[k.strip()] = v.strip().strip('"').strip("'")
    except OSError as exc:
        logging.getLogger(__name__).debug("Could not read %s: %s", CONFIG_ENV, exc)
    env.update(os.environ)
    return env


def upsert_config_env(updates: dict[str, str]) -> None:
    existing: dict[str, str] = {}
    if CONFIG_ENV.is_file():
        for line in CONFIG_ENV.read_text(encoding="utf-8", errors="ignore").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            existing[k.strip()] = v.strip().strip('"').strip("'")
    for k, v in updates.items():
        existing[str(k)] = str(v)
    CONFIG_ENV.parent.mkdir(parents=True, exist_ok=True)
    tmp = CONFIG_ENV.with_suffix(".tmp")
    tmp.write_text("\n".join(f'{k}="{v}"' for k, v in sorted(existing.items())) + "\n", encoding="utf-8")
    try:
        os.chmod(tmp, 0o600)
    except OSError as exc:
        logging.getLogger(__name__).debug("Could not chmod %s: %s", tmp, exc)
    tmp.replace(CONFIG_ENV)


def resolve_name(env: dict[str, str]) -> str:
    try:
        from ha_addon_base.node_naming import resolve_remote_name

        return resolve_remote_name(
            remote_name=env.get("AGY_REMOTE_NAME", ""),
            node=env.get("AGY_NODE_ID") or env.get("AGY_NODE", ""),
            runtime_target=env.get("AGY_RUNTIME_TARGET", "android17_debian"),
        )
    except ImportError:
        return env.get("AGY_REMOTE_NAME") or "Pixel Android"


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


def _read_agy_settings() -> dict[str, Any]:
    if not SETTINGS_JSON.is_file():
        return {}
    try:
        data = json.loads(SETTINGS_JSON.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, ValueError):
        return {}


def _write_agy_settings(patch: dict[str, Any]) -> dict[str, Any]:
    cur = _read_agy_settings()
    cur.update(patch)
    SETTINGS_JSON.parent.mkdir(parents=True, exist_ok=True)
    tmp = SETTINGS_JSON.with_suffix(".tmp")
    tmp.write_text(json.dumps(cur, indent=2) + "\n", encoding="utf-8")
    tmp.replace(SETTINGS_JSON)
    return cur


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


def _run_agy_auth(args: list[str], timeout: int = 30) -> dict[str, Any]:
    binary = shutil.which("agy-auth")
    if not binary:
        return {"ok": False, "error": "agy_auth_not_found"}
    env = os.environ.copy()
    env.setdefault("AGY_AUTH_HOME", str(Path(os.environ.get("AGY_ETC_DIR", "/etc/agy-headless")) / "agy-auth"))
    env.setdefault("AGY_AUTH_NO_UPDATE_CHECK", "1")
    try:
        proc = subprocess.run(
            [binary, *args, "--json"],
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            timeout=timeout,
            check=False,
        )
        payload = json.loads((proc.stdout or "{}").strip() or "{}")
        if isinstance(payload, dict) and isinstance(payload.get("error"), dict):
            return {
                "ok": False,
                "error": str(payload["error"].get("message") or "agy-auth failed"),
                "error_code": payload["error"].get("code"),
            }
        if proc.returncode != 0:
            return {"ok": False, "error": (proc.stderr or proc.stdout or f"exit {proc.returncode}").strip()[:300]}
        data = payload.get("data") if isinstance(payload, dict) else {}
        return {"ok": True, **(data if isinstance(data, dict) else {})}
    except (OSError, subprocess.TimeoutExpired, json.JSONDecodeError) as exc:
        return {"ok": False, "error": str(exc)}


def _build_android_accounts_payload() -> dict[str, Any]:
    listed = _run_agy_auth(["list"])
    if not listed.get("ok"):
        return {
            "ok": True,
            "tos_status": "ok",
            "accounts": [],
            "account_quotas": {},
            "agy_auth": {"available": bool(shutil.which("agy-auth"))},
        }
    accounts_raw = listed.get("accounts") or []
    account_quotas: dict[str, dict[str, Any]] = {}
    emails: list[str] = []
    active_email: str | None = None
    for item in accounts_raw:
        if not isinstance(item, dict) or not item.get("email"):
            continue
        em = str(item["email"]).strip()
        emails.append(em)
        if item.get("active"):
            active_email = em
        usage = item.get("usage") if isinstance(item.get("usage"), dict) else {}
        five_h = usage.get("five_hour") if isinstance(usage.get("five_hour"), dict) else {}
        weekly = usage.get("weekly") if isinstance(usage.get("weekly"), dict) else {}
        account_quotas[em] = {
            "email": em,
            "account_id": item.get("id"),
            "alias": item.get("alias"),
            "auth_method": item.get("auth_method"),
            "plan": item.get("plan"),
            "gemini_5h_pct": five_h.get("remaining_percent"),
            "gemini_weekly_pct": weekly.get("remaining_percent"),
            "gemini_reset": five_h.get("resets_at"),
            "gemini_weekly_reset": weekly.get("resets_at"),
            "tos_healthy": True,
            "tos_status": "ok",
        }
    st = _run_agy_auth(["status"], timeout=10)
    return {
        "ok": True,
        "tos_status": "ok",
        "active_account": active_email,
        "accounts": emails,
        "account_quotas": account_quotas,
        "agy_auth": {
            "available": True,
            "slot": st.get("slot") if st.get("ok") else None,
            "session_flag": st.get("session_flag") if st.get("ok") else None,
        },
    }


def serve_api(install_root: Path, workspace_dir: Path, host: str = "0.0.0.0", port: int = 7681) -> int:
    mdns_proc = start_mdns_advertisement(port=port)

    class _Handler(BaseHTTPRequestHandler):
        def _send_json(self, payload: dict[str, Any], code: int = 200) -> None:
            raw = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
            self.end_headers()
            self.wfile.write(raw)

        def _read_json(self) -> dict[str, Any]:
            length = int(self.headers.get("Content-Length") or "0")
            if length <= 0:
                return {}
            try:
                data = json.loads(self.rfile.read(length).decode("utf-8"))
                return data if isinstance(data, dict) else {}
            except ValueError:
                return {}

        def _is_authorized(self) -> bool:
            env = load_config_map()
            expected = str(env.get("AGY_API_TOKEN") or os.environ.get("AGY_API_TOKEN") or "").strip()
            if not expected:
                return True
            auth_hdr = str(self.headers.get("Authorization") or "").strip()
            token = auth_hdr[7:].strip() if auth_hdr.lower().startswith("bearer ") else ""
            return bool(token) and hmac.compare_digest(token, expected)

        def do_GET(self) -> None:
            path = self.path.split("?", 1)[0]
            if path in ("/health", "/api/health"):
                st = build_status_payload(install_root, workspace_dir)
                st["status"] = "healthy"
                self._send_json(st)
                return
            if path in ("/status", "/api/status"):
                self._send_json(build_status_payload(install_root, workspace_dir))
                return
            if path == "/api/settings":
                env = load_config_map()
                self._send_json(
                    {
                        "ok": True,
                        "remote_name": resolve_name(env),
                        "settings": {
                            "agy_settings": _read_agy_settings(),
                            "addon_options": {
                                "cluster_enabled": env.get("AGY_CLUSTER_ENABLED", "false").lower()
                                in ("1", "true", "yes"),
                                "power_save_on_battery": env.get("AGY_POWER_SAVE_ON_BATTERY", "true").lower()
                                in ("1", "true", "yes"),
                                "idle_timeout_battery_sec": int(env.get("AGY_IDLE_TIMEOUT_BATTERY_SEC", "300")),
                                "default_workspace_repo": env.get("AGY_DEFAULT_WORKSPACE_REPO", ""),
                            },
                            "mcp_servers": [],
                            "plugins": [],
                        },
                    }
                )
                return
            if path in ("/accounts/quotas", "/api/accounts/quotas"):
                self._send_json(_build_android_accounts_payload())
                return
            if path in ("/os-updates", "/api/os-updates"):
                self._send_json({"ok": True, **load_cached_os_updates()})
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
            path = self.path.split("?", 1)[0]
            if not self._is_authorized():
                self._send_json({"ok": False, "error": "unauthorized"}, 401)
                return
            body = self._read_json()
            if path in ("/update-cli", "/api/update-cli"):
                res = update_cli(auto_install=True)
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            if path in ("/update-headless", "/api/update-headless", "/update"):
                res = update_headless(install_root, apply=True)
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            if path in ("/switch", "/api/accounts/switch"):
                target = str(body.get("account") or body.get("email") or "").strip()
                if not target:
                    self._send_json({"ok": False, "error": "missing_email"}, 400)
                    return
                res = _run_agy_auth(["switch", target, "--target=cli"])
                self._send_json(res, 200 if res.get("ok") else 400)
                return
            if path == "/api/accounts/rotate":
                args = ["rotate", "--target=cli"]
                if body.get("force"):
                    args.append("--force")
                res = _run_agy_auth(args)
                self._send_json(res, 200 if res.get("ok") else 400)
                return
            if path in ("/os-updates/check", "/api/os-updates/check"):
                res = check_os_updates(force=True)
                self._send_json({"ok": bool(res.get("ok", True)), **res})
                return
            if path in ("/os-updates/install", "/api/os-updates/install"):
                res = install_os_updates()
                self._send_json(res, 200 if res.get("ok") else 500)
                return
            if path == "/api/node/rename":
                new_name = " ".join(str(body.get("remote_name") or body.get("name") or "").strip().split())
                if not new_name:
                    self._send_json({"ok": False, "error": "missing_remote_name"}, 400)
                    return
                upsert_config_env({"AGY_REMOTE_NAME": new_name})
                os.environ["AGY_REMOTE_NAME"] = new_name
                self._send_json({"ok": True, "remote_name": new_name})
                return
            if path == "/api/settings":
                updates = body.get("updates") if isinstance(body.get("updates"), dict) else body
                env_patch: dict[str, str] = {}
                if updates.get("remote_name"):
                    new_name = " ".join(str(updates["remote_name"]).strip().split())
                    env_patch["AGY_REMOTE_NAME"] = new_name
                    os.environ["AGY_REMOTE_NAME"] = new_name
                opts = updates.get("addon_options") if isinstance(updates.get("addon_options"), dict) else {}
                if "cluster_enabled" in opts:
                    env_patch["AGY_CLUSTER_ENABLED"] = "true" if opts["cluster_enabled"] else "false"
                if "power_save_on_battery" in opts:
                    env_patch["AGY_POWER_SAVE_ON_BATTERY"] = "true" if opts["power_save_on_battery"] else "false"
                if "idle_timeout_battery_sec" in opts:
                    env_patch["AGY_IDLE_TIMEOUT_BATTERY_SEC"] = str(int(opts["idle_timeout_battery_sec"]))
                if env_patch:
                    upsert_config_env(env_patch)
                agy_patch = updates.get("agy_settings") if isinstance(updates.get("agy_settings"), dict) else None
                saved_agy = _write_agy_settings(agy_patch) if agy_patch else _read_agy_settings()
                self._send_json({"ok": True, "settings": {"agy_settings": saved_agy, "env_updated": list(env_patch)}})
                return
            self._send_json({"ok": False, "error": "not_found"}, 404)

        def log_message(self, format: str, *args: Any) -> None:
            pass

    class _ReusableHTTPServer(HTTPServer):
        allow_reuse_address = True

    listen_fds = int(os.environ.get("LISTEN_FDS") or "0")
    try:
        if listen_fds >= 1:
            httpd = _ReusableHTTPServer((host, port), _Handler, bind_and_activate=False)
            httpd.socket = socket.fromfd(3, socket.AF_INET, socket.SOCK_STREAM)
            httpd.serve_forever()
        else:
            _ReusableHTTPServer((host, port), _Handler).serve_forever()
    finally:
        if mdns_proc is not None:
            mdns_proc.terminate()
    return 0
