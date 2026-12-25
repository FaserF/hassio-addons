"""Unified /api/logs and /api/logs/client endpoints matching repo-template log-spec.json."""

from __future__ import annotations

import json
import logging
import sys
import threading
import time
from collections import deque
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse

RING_BUFFER_SIZE = 250
MAX_CLIENT_PAYLOAD_BYTES = 32768
MAX_MESSAGE_CHARS = 4000
MAX_STACK_CHARS = 8000
RATE_LIMIT_EVENTS = 30
RATE_LIMIT_WINDOW_SEC = 60.0

_LOCK = threading.Lock()
_BUFFER: deque[dict[str, Any]] = deque(maxlen=RING_BUFFER_SIZE)
_CLIENT_TS: deque[float] = deque()

router = APIRouter(tags=["logs"])


def _load_suite_logger() -> Any | None:
    suite_scripts = Path("/root/.gemini/config/plugins/faserf-agy-suite/scripts")
    if suite_scripts.is_dir() and str(suite_scripts) not in sys.path:
        sys.path.insert(0, str(suite_scripts))
    try:
        import suite_logger  # type: ignore[import-not-found]

        return suite_logger
    except ImportError:
        return None


class _RingBufferHandler(logging.Handler):
    """Captures redacted backend Python logs into the bounded ring buffer."""

    def emit(self, record: logging.LogRecord) -> None:
        sl = _load_suite_logger()
        msg = self.format(record)[:MAX_MESSAGE_CHARS]
        if sl is not None:
            msg = sl.redact(msg)
        entry = {
            "ts": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
            "level": record.levelname.lower(),
            "origin": "backend",
            "source": record.name[:80],
            "message": msg,
        }
        with _LOCK:
            _BUFFER.append(entry)


def install_backend_ring_buffer() -> None:
    """Attach the ring buffer handler once to the root logger."""
    root = logging.getLogger()
    if any(isinstance(h, _RingBufferHandler) for h in root.handlers):
        return
    handler = _RingBufferHandler()
    handler.setFormatter(logging.Formatter("%(message)s"))
    root.addHandler(handler)


@router.get("/api/logs")
async def get_logs(limit: int = 100, origin: str = "", level: str = "") -> JSONResponse:
    """Return bounded, redacted structured logs (matching log-spec.json)."""
    sl = _load_suite_logger()
    if sl is not None:
        entries = sl.get_recent_logs(limit=limit, origin=origin, level=level)
    else:
        with _LOCK:
            entries = list(_BUFFER)[-max(1, min(limit, RING_BUFFER_SIZE)) :]
        if origin in ("backend", "frontend"):
            entries = [e for e in entries if e.get("origin") == origin]
    return JSONResponse({"ok": True, "logs": entries, "count": len(entries)})


@router.post("/api/logs/client")
async def ingest_client_logs(request: Request) -> JSONResponse:
    """Ingest batched redacted frontend logs (rate-limited, payload-capped)."""
    raw = await request.body()
    if len(raw) > MAX_CLIENT_PAYLOAD_BYTES:
        return JSONResponse({"ok": False, "error": "payload_too_large"}, status_code=413)
    try:
        payload = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError):
        return JSONResponse({"ok": False, "error": "invalid_json"}, status_code=400)
    events = payload.get("events") if isinstance(payload, dict) else payload
    if not isinstance(events, list):
        return JSONResponse({"ok": False, "error": "events_array_required"}, status_code=400)
    sl = _load_suite_logger()
    if sl is not None:
        return JSONResponse(sl.ingest_frontend_events(events))
    now = time.monotonic()
    accepted = 0
    for ev in events[:20]:
        if not isinstance(ev, dict):
            continue
        with _LOCK:
            cutoff = now - RATE_LIMIT_WINDOW_SEC
            while _CLIENT_TS and _CLIENT_TS[0] < cutoff:
                _CLIENT_TS.popleft()
            if len(_CLIENT_TS) >= RATE_LIMIT_EVENTS:
                continue
            _CLIENT_TS.append(now)
            _BUFFER.append(
                {
                    "ts": datetime.now(UTC).isoformat().replace("+00:00", "Z"),
                    "level": str(ev.get("level") or "warning").lower(),
                    "origin": "frontend",
                    "source": str(ev.get("source") or "ui")[:80],
                    "message": str(ev.get("message") or "")[:MAX_MESSAGE_CHARS],
                    "stack": str(ev.get("stack") or "")[:MAX_STACK_CHARS],
                }
            )
            accepted += 1
    return JSONResponse({"ok": True, "accepted": accepted})
