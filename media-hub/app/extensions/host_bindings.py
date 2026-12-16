"""Synchronous permission-gated host bindings for Revera/MySpoti QuickJS extensions."""

from __future__ import annotations

import base64
import hashlib
import hmac
import ipaddress
import json
import logging
import subprocess
import time
from collections import deque
from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

import httpx

from .manifest import NormalizedManifest

_LOGGER = logging.getLogger("media_hub.host_bindings")

SUPPORTED_FEATURES = [
    "audio.manifest",
    "audio.expires",
    "audio.quality",
    "audio.ahead",
    "audio.transform",
    "download.transform",
    "http.all",
    "status",
    "results",
    "settings.section",
    "sources.race",
    "util.sleep",
    "lyrics.romanize",
]

MAX_STORAGE_BYTES = 512 * 1024
MAX_HTTP_BODY_BYTES = 5 * 1024 * 1024
MAX_HTTP_RPM = 120


def _is_private_ip_or_local_host(host: str) -> bool:
    h = host.strip().rstrip(".").lower()
    if not h or h in ("localhost",) or h.endswith((".localhost", ".local", ".internal", ".lan", ".home.arpa")):
        return True
    try:
        ip = ipaddress.ip_address(h.strip("[]"))
        return ip.is_private or ip.is_loopback or ip.is_link_local or ip.is_multicast or ip.is_reserved
    except ValueError:
        return False


def _host_allowed(host: str, scheme: str, allowed_hosts: list[str]) -> bool:
    h = host.strip().lower()
    if _is_private_ip_or_local_host(h):
        return False
    for pattern in allowed_hosts:
        if pattern == "*":
            return scheme == "https"
        if pattern.startswith("*."):
            base = pattern[2:]
            if (h == base or h.endswith(f".{base}")) and scheme == "https":
                return True
        elif h == pattern and scheme in ("http", "https"):
            return True
    return False


class ExtensionHostContext:
    """Per-extension permission-gated RPC handler invoked synchronously from JS."""

    def __init__(
        self,
        manifest: NormalizedManifest,
        *,
        storage_path: Path,
        settings_values: dict[str, Any] | None = None,
        locale: str = "en",
        cdp_bridge: Any = None,
        audio_controller: Any = None,
        spotify_dispatcher: Callable[[str, str, list[Any]], Any] | None = None,
        player_controller: Any = None,
        race_executor: Callable[[str, Any, list[str]], Any] | None = None,
        local_cli_bridge_enabled: bool = False,
        allowed_cli_commands: list[str] | None = None,
    ) -> None:
        self.manifest = manifest
        self.storage_path = storage_path
        self.settings_values = settings_values or {}
        self.locale = locale
        self.cdp_bridge = cdp_bridge
        self.audio_controller = audio_controller
        self.spotify_dispatcher = spotify_dispatcher
        self.player_controller = player_controller
        self.race_executor = race_executor
        self.local_cli_bridge_enabled = local_cli_bridge_enabled
        self.allowed_cli_commands = set(allowed_cli_commands or [])
        self.http_timestamps: deque[float] = deque()
        self.notifications: list[str] = []
        self.logs: list[dict[str, str]] = []
        self.subscribed_events: set[str] = set()
        self.ui_refresh_requests: list[str] = []
        self.page_messages: list[Any] = []
        self.auth_requests: list[dict[str, Any]] = []

    def _require_action(self, action: str, api_label: str) -> None:
        if action not in self.manifest.actions:
            raise PermissionError(f"{action} is not in this extension's manifest (actions) [{api_label}]")

    def _read_storage(self) -> dict[str, Any]:
        if not self.storage_path.is_file():
            return {}
        try:
            raw = json.loads(self.storage_path.read_text(encoding="utf-8"))
            return raw if isinstance(raw, dict) else {}
        except (OSError, ValueError):
            return {}

    def _write_storage(self, data: dict[str, Any]) -> None:
        encoded = json.dumps(data).encode("utf-8")
        if len(encoded) > MAX_STORAGE_BYTES:
            raise ValueError("storage full (512 KB)")
        self.storage_path.parent.mkdir(parents=True, exist_ok=True)
        self.storage_path.write_bytes(encoded)

    def _do_http(self, req: dict[str, Any]) -> dict[str, Any]:
        self._require_action("network", "myspoti.http")
        now = time.monotonic()
        while self.http_timestamps and now - self.http_timestamps[0] > 60.0:
            self.http_timestamps.popleft()
        if len(self.http_timestamps) >= MAX_HTTP_RPM:
            raise RuntimeError("http: more than 120 requests in a minute")

        url = str(req.get("url") or "").strip()
        parsed = urlparse(url)
        host = parsed.hostname or ""
        if parsed.scheme not in ("http", "https") or not _host_allowed(
            host, parsed.scheme, self.manifest.allowed_hosts()
        ):
            raise PermissionError(f"http: host refused ({host or url})")

        method = str(req.get("method") or "GET").upper()
        if method not in ("GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"):
            raise ValueError(f"http: unsupported method {method}")

        raw_headers = req.get("headers") or {}
        headers: dict[str, str] = {"User-Agent": f"Myspoti-Extension/1 ({self.manifest.id})"}
        if isinstance(raw_headers, dict):
            for k, v in raw_headers.items():
                kl = str(k).lower()
                if kl not in ("host", "content-length", "connection", "cookie", "transfer-encoding"):
                    headers[str(k)] = str(v)

        body = req.get("body")
        content: bytes | str | None = None
        if body is not None:
            if isinstance(body, (dict, list)):
                content = json.dumps(body)
                headers.setdefault("Content-Type", "application/json")
            else:
                content = str(body)

        timeout_s = max(1.0, min(20.0, float(req.get("timeout", 15000)) / 1000.0))
        self.http_timestamps.append(now)
        try:
            with httpx.Client(follow_redirects=False, timeout=timeout_s) as client:
                resp = client.request(method, url, headers=headers, content=content)
        except httpx.HTTPError as exc:
            raise RuntimeError(f"http: {exc}") from exc

        raw_bytes = resp.content[:MAX_HTTP_BODY_BYTES]
        text = raw_bytes.decode("utf-8", errors="replace")
        resp_headers: dict[str, str] = {}
        for k, v in resp.headers.multi_items():
            kl = k.lower()
            resp_headers[kl] = f"{resp_headers[kl]}, {v}" if kl in resp_headers else v

        return {
            "status": resp.status_code,
            "headers": resp_headers,
            "body": text,
            "ok": 200 <= resp.status_code < 300,
        }

    def handle_rpc(self, op: str, args: dict[str, Any]) -> Any:
        """Dispatch synchronous host RPC call from QuickJS."""
        if op == "meta":
            return {
                "extension": {
                    "id": self.manifest.id,
                    "name": self.manifest.name,
                    "version": self.manifest.version,
                }
            }
        if op == "locale":
            return self.locale
        if op == "features":
            feats = list(SUPPORTED_FEATURES)
            if "attest" in self.manifest.actions:
                feats.append("attest")
            return feats
        if op == "subscribe":
            ev = str(args.get("event") or "")
            if ev in ("track", "playback", "queue"):
                self._require_action("playback.events", f"on({ev})")
            elif ev == "auth":
                self._require_action("webview.auth", "on(auth)")
            elif ev == "online":
                self._require_action("network", "on(online)")
            elif ev == "setting":
                self._require_action("settings.page", "on(setting)")
            self.subscribed_events.add(ev)
            return True
        if op == "http.request":
            return self._do_http(args)
        if op == "http.all":
            reqs = args.get("requests") or []
            if len(reqs) > 4:
                raise ValueError("http.all: at most 4 requests at once")
            with ThreadPoolExecutor(max_workers=max(1, len(reqs))) as pool:
                futs = [pool.submit(self._do_http, r) for r in reqs]
                out = []
                for f in futs:
                    try:
                        out.append(f.result())
                    except Exception as exc:  # noqa: BLE001
                        out.append({"error": str(exc)})
                return out
        if op == "storage.get":
            self._require_action("storage", "storage.get")
            return self._read_storage().get(str(args.get("key")))
        if op == "storage.set":
            self._require_action("storage", "storage.set")
            data = self._read_storage()
            data[str(args.get("key"))] = args.get("value")
            self._write_storage(data)
            return True
        if op == "storage.remove":
            self._require_action("storage", "storage.remove")
            data = self._read_storage()
            data.pop(str(args.get("key")), None)
            self._write_storage(data)
            return True
        if op == "settings.get":
            key = str(args.get("key") or "")
            if key in self.settings_values:
                return self.settings_values[key]
            for s in self.manifest.settings:
                if s.get("key") == key and s.get("type") != "button":
                    return s.get("default")
            return None
        if op == "util.b64e":
            return base64.b64encode(str(args.get("text") or "").encode("utf-8")).decode("ascii")
        if op == "util.b64d":
            return base64.b64decode(str(args.get("text") or "").encode("ascii"), validate=True).decode("utf-8")
        if op == "util.hash":
            alg = str(args.get("alg") or "sha256")
            raw = str(args.get("text") or "").encode("utf-8")
            return hashlib.new(alg, raw).hexdigest()
        if op == "util.hmac":
            key_b = str(args.get("key") or "").encode("utf-8")
            msg_b = str(args.get("text") or "").encode("utf-8")
            return hmac.new(key_b, msg_b, hashlib.sha256).hexdigest()
        if op == "util.sleep":
            ms = int(args.get("ms", 0))
            if ms < 0:
                raise ValueError("sleep ms must be >= 0")
            time.sleep(min(ms, 2000) / 1000.0)
            return None
        if op == "notify":
            self._require_action("notify", "myspoti.notify")
            self.notifications.append(str(args.get("text") or "")[:200])
            return True
        if op == "log":
            self.logs.append({"level": str(args.get("level") or "info"), "text": str(args.get("text") or "")[:2000]})
            self.logs = self.logs[-200:]
            return True
        if op == "ui.refresh":
            self.ui_refresh_requests.append(str(args.get("place") or ""))
            return True
        if op == "page.post":
            self._require_action("webview.page", "page.post")
            self.page_messages.append(args.get("data"))
            return True
        if op == "auth.open":
            self._require_action("webview.auth", "auth.open")
            req_id = f"auth_{len(self.auth_requests) + 1}"
            self.auth_requests.append({"id": req_id, **args})
            return req_id
        if op == "work.whenOnline":
            self._require_action("network", "work.whenOnline")
            return True
        if op == "sources.race":
            if self.race_executor is None:
                return None
            return self.race_executor(str(args.get("hook")), args.get("query"), list(args.get("lanes") or []))
        if op == "player.current":
            self._require_action("playback.events", "player.current")
            return self.player_controller.current() if self.player_controller else None
        if op == "player.cmd":
            self._require_action("playback.control", f"player.{args.get('cmd')}")
            return self.player_controller.command(str(args.get("cmd")), args) if self.player_controller else False
        if op == "spotify":
            area = str(args.get("area") or "")
            method = str(args.get("method") or "")
            if self.spotify_dispatcher is None:
                raise RuntimeError(f"spotify.{area}.{method}: no Spotify backend active")
            return self.spotify_dispatcher(area, method, list(args.get("args") or []))
        if op.startswith("cdp."):
            self._require_action("spotify.cdp", op)
            if self.cdp_bridge is None:
                raise RuntimeError(f"{op}: CDP browser host unavailable")
            return self.cdp_bridge.sync_call(op[4:], args)
        if op.startswith("audio."):
            self._require_action("spotify.cdp", op)
            if self.audio_controller is None:
                return {"muted": False}
            if op == "audio.setMute":
                return self.audio_controller.set_muted(bool(args.get("muted")))
            return self.audio_controller.status()
        if op == "cliBridge.exec":
            self._require_action("cli.bridge", op)
            if not self.local_cli_bridge_enabled:
                raise PermissionError("Local CLI bridge is disabled in add-on options")
            cmd = str(args.get("command") or "").strip()
            if cmd not in self.allowed_cli_commands:
                raise PermissionError(f"CLI command {cmd!r} is not in allowed_cli_commands")
            cli_args = [str(a) for a in (args.get("args") or [])[:16]]
            proc = subprocess.run([cmd, *cli_args], capture_output=True, text=True, timeout=15, check=False)  # noqa: S603
            return {"returncode": proc.returncode, "stdout": proc.stdout[:100000], "stderr": proc.stderr[:8000]}
        raise ValueError(f"Unknown host RPC op: {op}")
