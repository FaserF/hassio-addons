"""Synchronous sandboxed QuickJS extension worker (with Node VM Atomics dev fallback)."""

from __future__ import annotations

import json
import logging
import socket
import subprocess
import tempfile
import threading
import time
from pathlib import Path
from typing import Any

from .host_bindings import ExtensionHostContext
from .manifest import NormalizedManifest

try:
    import quickjs  # type: ignore[import-not-found]
except ImportError:
    quickjs = None

_LOGGER = logging.getLogger("media_hub.sandbox")
PRELUDE_PATH = Path(__file__).with_name("prelude.js")

_NODE_RUNNER_JS = r"""
const fs = require('fs');
const net = require('net');
const vm = require('vm');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');

if (isMainThread) {
  const [preludePath, mainPath, rpcPortStr] = process.argv.slice(2);
  const sab = new SharedArrayBuffer(4 + 2 * 1024 * 1024);
  const ctrl = new Int32Array(sab, 0, 1);
  const dataBytes = new Uint8Array(sab, 4);

  const worker = new Worker(__filename, {
    workerData: { preludePath, mainPath, sab }
  });

  const sock = net.createConnection({ host: '127.0.0.1', port: Number(rpcPortStr) });
  let buf = '';
  let pendingCall = false;

  sock.on('data', (chunk) => {
    buf += chunk.toString('utf8');
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx);
      buf = buf.slice(idx + 1);
      if (!line) continue;
      if (pendingCall) {
        pendingCall = false;
        const encoded = Buffer.from(line, 'utf8');
        const lenView = new Int32Array(sab, 4, 1);
        lenView[0] = encoded.length;
        encoded.copy(Buffer.from(sab, 8));
        Atomics.store(ctrl, 0, 1);
        Atomics.notify(ctrl, 0, 1);
      } else {
        const msg = JSON.parse(line);
        worker.postMessage(msg);
      }
    }
  });

  worker.on('message', (msg) => {
    if (msg.type === 'rpc') {
      pendingCall = true;
      sock.write(JSON.stringify(msg) + '\n');
    } else if (msg.type === 'reply') {
      sock.write(JSON.stringify(msg) + '\n');
    } else if (msg.type === 'ready') {
      sock.write(JSON.stringify({ type: 'ready', ok: msg.ok, error: msg.error || null }) + '\n');
    }
  });
  worker.on('exit', (code) => process.exit(code));
} else {
  const { preludePath, mainPath, sab } = workerData;
  const ctrl = new Int32Array(sab, 0, 1);
  const lenView = new Int32Array(sab, 4, 1);
  const sandbox = vm.createContext({
    __reveraHostRpc: (op, payloadJson) => {
      Atomics.store(ctrl, 0, 0);
      parentPort.postMessage({ type: 'rpc', op, payloadJson });
      Atomics.wait(ctrl, 0, 0);
      const byteLen = lenView[0];
      return Buffer.from(sab, 8, byteLen).toString('utf8');
    }
  });
  sandbox.globalThis = sandbox;
  try {
    vm.runInContext(fs.readFileSync(preludePath, 'utf8'), sandbox, { filename: 'prelude.js' });
    vm.runInContext(fs.readFileSync(mainPath, 'utf8'), sandbox, { filename: 'main.js' });
    parentPort.postMessage({ type: 'ready', ok: true });
  } catch (err) {
    parentPort.postMessage({ type: 'ready', ok: false, error: String(err && err.message || err) });
  }
  parentPort.on('message', (msg) => {
    try {
      if (msg.type === 'invoke') {
        const out = sandbox.__reveraInvokeHook(msg.hook, JSON.stringify(msg.arg === undefined ? null : msg.arg));
        parentPort.postMessage({ type: 'reply', id: msg.id, ok: true, data: JSON.parse(out) });
      } else if (msg.type === 'event') {
        const out = sandbox.__reveraEmitEvent(msg.event, JSON.stringify(msg.payload === undefined ? null : msg.payload));
        parentPort.postMessage({ type: 'reply', id: msg.id, ok: true, data: JSON.parse(out) });
      } else if (msg.type === 'has_hook') {
        const has = Boolean(sandbox.__reveraHasHook(msg.hook));
        parentPort.postMessage({ type: 'reply', id: msg.id, ok: true, data: { has } });
      }
    } catch (err) {
      parentPort.postMessage({ type: 'reply', id: msg.id, ok: false, error: String(err && err.message || err) });
    }
  });
}
"""


class ExtensionSandboxError(RuntimeError):
    """Raised when an extension script fails to load or throws during execution."""


class _QuickJSRuntime:
    """In-process native QuickJS synchronous worker."""

    def __init__(self, script_path: Path, host: ExtensionHostContext) -> None:
        assert quickjs is not None
        self._host = host
        self._lock = threading.Lock()
        self._ctx = quickjs.Context()
        self._ctx.set_memory_limit(32 * 1024 * 1024)
        self._ctx.add_callable("__reveraHostRpc", self._rpc)
        self._ctx.eval(PRELUDE_PATH.read_text(encoding="utf-8"))
        self._ctx.eval(script_path.read_text(encoding="utf-8"))

    def _rpc(self, op: str, payload_json: str) -> str:
        try:
            args = json.loads(payload_json) if payload_json else {}
            value = self._host.handle_rpc(op, args if isinstance(args, dict) else {})
            return json.dumps({"value": value})
        except Exception as exc:  # noqa: BLE001
            return json.dumps({"error": str(exc)})

    def has_hook(self, hook: str) -> bool:
        with self._lock:
            return bool(self._ctx.eval(f"globalThis.__reveraHasHook({json.dumps(hook)})"))

    def invoke_hook(self, hook: str, arg: Any, timeout_s: float = 15.0) -> tuple[bool, Any]:
        with self._lock:
            arg_json = json.dumps(arg) if arg is not None else "null"
            raw = self._ctx.eval(
                f"globalThis.__reveraInvokeHook({json.dumps(hook)}, {json.dumps(arg_json)})"
            )
            parsed = json.loads(str(raw))
            if parsed.get("missing"):
                return False, None
            return True, parsed.get("result")

    def emit_event(self, event: str, payload: Any, timeout_s: float = 3.0) -> int:
        with self._lock:
            payload_json = json.dumps(payload) if payload is not None else "null"
            raw = self._ctx.eval(
                f"globalThis.__reveraEmitEvent({json.dumps(event)}, {json.dumps(payload_json)})"
            )
            return int(json.loads(str(raw)).get("called", 0))

    def close(self) -> None:
        return None


class _NodeSyncRuntime:
    """Dev-host fallback running synchronous JS via Node worker_threads + Atomics.wait."""

    def __init__(self, script_path: Path, host: ExtensionHostContext) -> None:
        self._host = host
        self._lock = threading.Lock()
        self._req_id = 0
        self._tmp_runner = Path(tempfile.gettempdir()) / "revera_node_sync_runner.js"
        self._tmp_runner.write_text(_NODE_RUNNER_JS, encoding="utf-8")

        srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        srv.bind(("127.0.0.1", 0))
        srv.listen(1)
        port = srv.getsockname()[1]

        self._proc = subprocess.Popen(  # noqa: S603
            ["node", str(self._tmp_runner), str(PRELUDE_PATH), str(script_path), str(port)],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
        )
        srv.settimeout(10.0)
        self._conn, _ = srv.accept()
        srv.close()
        self._rfile = self._conn.makefile("r", encoding="utf-8")
        ready = self._pump_until("ready")
        if not ready.get("ok"):
            self.close()
            raise ExtensionSandboxError(ready.get("error") or "Extension script load failed")

    def _pump_until(self, expected_type: str, req_id: int | None = None) -> dict[str, Any]:
        while True:
            line = self._rfile.readline()
            if not line:
                raise ExtensionSandboxError("Extension worker terminated unexpectedly")
            msg = json.loads(line)
            if msg.get("type") == "rpc":
                try:
                    args = json.loads(msg.get("payloadJson") or "{}")
                    val = self._host.handle_rpc(msg["op"], args if isinstance(args, dict) else {})
                    resp = json.dumps({"value": val})
                except Exception as exc:  # noqa: BLE001
                    resp = json.dumps({"error": str(exc)})
                self._conn.sendall((resp + "\n").encode("utf-8"))
                continue
            if msg.get("type") == expected_type and (req_id is None or msg.get("id") == req_id):
                return msg

    def _request(self, payload: dict[str, Any], timeout_s: float) -> dict[str, Any]:
        with self._lock:
            self._conn.settimeout(timeout_s)
            self._req_id += 1
            rid = self._req_id
            payload["id"] = rid
            self._conn.sendall((json.dumps(payload) + "\n").encode("utf-8"))
            reply = self._pump_until("reply", rid)
            if not reply.get("ok"):
                raise ExtensionSandboxError(reply.get("error") or "Hook execution error")
            return reply["data"]

    def has_hook(self, hook: str) -> bool:
        return bool(self._request({"type": "has_hook", "hook": hook}, 3.0).get("has"))

    def invoke_hook(self, hook: str, arg: Any, timeout_s: float = 15.0) -> tuple[bool, Any]:
        data = self._request({"type": "invoke", "hook": hook, "arg": arg}, timeout_s)
        if data.get("missing"):
            return False, None
        return True, data.get("result")

    def emit_event(self, event: str, payload: Any, timeout_s: float = 3.0) -> int:
        data = self._request({"type": "event", "event": event, "payload": payload}, timeout_s)
        return int(data.get("called", 0))

    def close(self) -> None:
        try:
            self._conn.close()
        except OSError:
            pass
        if self._proc.poll() is None:
            self._proc.terminate()
            try:
                self._proc.wait(timeout=2)
            except subprocess.TimeoutExpired:
                self._proc.kill()


class ExtensionRuntime:
    """High-level extension runtime wrapping QuickJS with outcome tracking & health state."""

    def __init__(self, manifest: NormalizedManifest, script_path: Path, host: ExtensionHostContext) -> None:
        self.manifest = manifest
        self.script_path = script_path
        self.host = host
        self.failure_streak = 0
        self.cooldown_until = 0.0
        self.live = True
        self.live_detail = ""
        self.engine_name = "quickjs" if quickjs is not None else "node-sync-fallback"

        try:
            self._backend: Any = (
                _QuickJSRuntime(script_path, host) if quickjs is not None else _NodeSyncRuntime(script_path, host)
            )
        except Exception as exc:
            raise ExtensionSandboxError(f"Failed to load {manifest.id}: {exc}") from exc

    def has_hook(self, hook: str) -> bool:
        return self._backend.has_hook(hook)

    def call_hook(self, hook: str, arg: Any = None, timeout_s: float = 15.0) -> dict[str, Any]:
        """Execute a synchronous extension hook and classify outcomes per API.md §3."""
        now = time.monotonic()
        if hook in ("audio-source", "download-source") and now < self.cooldown_until:
            return {"outcome": "cooldown", "result": None}
        try:
            present, result = self._backend.invoke_hook(hook, arg, timeout_s=timeout_s)
            if not present:
                return {"outcome": "missing", "result": None}
            if isinstance(result, dict) and isinstance(result.get("outcome"), str):
                out_kind = result["outcome"]
                if out_kind == "rate-limited":
                    retry_ms = max(30_000, min(900_000, int(result.get("retryAfterMs") or 60_000)))
                    self.cooldown_until = now + retry_ms / 1000.0
                elif out_kind == "server-down":
                    retry_ms = max(30_000, min(900_000, int(result.get("retryAfterMs") or 300_000)))
                    self.cooldown_until = now + retry_ms / 1000.0
                return {"outcome": out_kind, "result": result}
            self.failure_streak = 0
            return {"outcome": "found" if result is not None else "not-found", "result": result}
        except Exception as exc:  # noqa: BLE001
            self.failure_streak += 1
            _LOGGER.warning("Extension %s hook %s failed: %s", self.manifest.id, hook, exc)
            return {"outcome": "bug", "error": str(exc), "result": None}

    def emit_event(self, event: str, payload: Any) -> int:
        if event not in self.host.subscribed_events:
            return 0
        try:
            return self._backend.emit_event(event, payload, timeout_s=3.0)
        except Exception as exc:  # noqa: BLE001
            _LOGGER.warning("Extension %s event %s failed: %s", self.manifest.id, event, exc)
            return 0

    def probe_status(self) -> dict[str, Any]:
        if not self.has_hook("status"):
            self.live = True
            self.live_detail = ""
            return {"live": True}
        res = self.call_hook("status", None, timeout_s=5.0).get("result")
        if isinstance(res, dict) and isinstance(res.get("live"), bool):
            self.live = res["live"]
            self.live_detail = str(res.get("detail") or "")[:120]
            return {"live": self.live, "detail": self.live_detail}
        return {"live": self.live, "detail": self.live_detail}

    def close(self) -> None:
        self._backend.close()
