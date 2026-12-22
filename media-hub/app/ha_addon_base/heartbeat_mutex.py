"""Universal heartbeat-based file mutex with automatic stale lock reclamation."""

from __future__ import annotations

import json
import logging
import os
import time
from pathlib import Path
from typing import Any, Self

_LOGGER = logging.getLogger(__name__)

DEFAULT_STALE_SECONDS = 300.0


class HeartbeatMutex:
    """Cross-process file lock with heartbeat freshness checks and stale auto-reclaim."""

    def __init__(
        self,
        lock_path: str | Path,
        *,
        stale_seconds: float = DEFAULT_STALE_SECONDS,
        owner: str = "addon",
    ) -> None:
        self.lock_path = Path(lock_path)
        self.stale_seconds = float(stale_seconds)
        self.owner = owner
        self._held_run_id: str | None = None

    def get_active_lock(self, *, now: float | None = None) -> dict[str, Any] | None:
        """Return active lock metadata if fresh, or reclaim stale/corrupted lock files."""
        if not self.lock_path.is_file():
            return None
        try:
            content = self.lock_path.read_text(encoding="utf-8").strip()
            if not content:
                self.lock_path.unlink(missing_ok=True)
                return None
            data = json.loads(content)
            if not isinstance(data, dict):
                self.lock_path.unlink(missing_ok=True)
                return None
        except (OSError, ValueError) as exc:
            _LOGGER.warning("Corrupted lock file %s cleared: %s", self.lock_path, exc)
            try:
                self.lock_path.unlink(missing_ok=True)
            except OSError as unlink_exc:
                _LOGGER.debug("Failed removing corrupted lock %s: %s", self.lock_path, unlink_exc)
            return None

        ts = time.time() if now is None else now
        updated_at = float(data.get("updated_at") or data.get("started_at") or 0.0)
        age = ts - updated_at
        if age > self.stale_seconds:
            _LOGGER.warning(
                "Stale lock %s detected (age=%ds > %ds); reclaiming run_id=%s",
                self.lock_path,
                int(age),
                int(self.stale_seconds),
                data.get("run_id"),
            )
            try:
                self.lock_path.unlink(missing_ok=True)
            except OSError as unlink_exc:
                _LOGGER.debug("Failed reclaiming stale lock %s: %s", self.lock_path, unlink_exc)
            return None
        return data

    def acquire(
        self,
        *,
        source: str = "manual",
        run_id: str | None = None,
        metadata: dict[str, Any] | None = None,
        now: float | None = None,
    ) -> tuple[bool, dict[str, Any] | None]:
        """Attempt to acquire the lock. Returns ``(acquired, lock_data)``."""
        ts = time.time() if now is None else now
        active = self.get_active_lock(now=ts)
        if active is not None:
            return False, active

        rid = run_id or f"run-{int(ts * 1000)}-{os.getpid()}"
        payload: dict[str, Any] = {
            "run_id": rid,
            "source": source,
            "owner": self.owner,
            "pid": os.getpid(),
            "started_at": ts,
            "updated_at": ts,
        }
        if metadata:
            payload["metadata"] = dict(metadata)

        try:
            self.lock_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.lock_path.with_suffix(self.lock_path.suffix + ".tmp")
            tmp.write_text(json.dumps(payload, indent=2), encoding="utf-8")
            tmp.replace(self.lock_path)
            self._held_run_id = rid
            return True, payload
        except OSError as exc:
            _LOGGER.error("Failed to acquire lock %s: %s", self.lock_path, exc)
            return False, {"error": str(exc)}

    def heartbeat(self, *, now: float | None = None) -> bool:
        """Refresh the ``updated_at`` heartbeat timestamp on an existing lock."""
        if not self.lock_path.is_file():
            return False
        ts = time.time() if now is None else now
        try:
            data = json.loads(self.lock_path.read_text(encoding="utf-8"))
            if not isinstance(data, dict):
                return False
            data["updated_at"] = ts
            tmp = self.lock_path.with_suffix(self.lock_path.suffix + ".tmp")
            tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
            tmp.replace(self.lock_path)
            return True
        except (OSError, ValueError) as exc:
            _LOGGER.warning("Failed to update heartbeat on %s: %s", self.lock_path, exc)
            return False

    def release(self) -> bool:
        """Release the lock file safely."""
        try:
            self.lock_path.unlink(missing_ok=True)
            self._held_run_id = None
            return True
        except OSError as exc:
            _LOGGER.error("Failed to release lock %s: %s", self.lock_path, exc)
            return False

    def __enter__(self) -> Self:
        ok, active = self.acquire()
        if not ok:
            raise RuntimeError(f"Lock already held at {self.lock_path}: {active}")
        return self

    def __exit__(self, _exc_type: object, _exc: object, _tb: object) -> None:
        self.release()
