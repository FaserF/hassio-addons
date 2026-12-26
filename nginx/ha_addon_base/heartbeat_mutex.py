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
        self._last_wall: float | None = None
        self._last_mono: float | None = None

    def _detect_clock_jump(self, wall_now: float, mono_now: float) -> float:
        """Detect hypervisor suspend/Doze wall-clock shifts via monotonic delta."""
        if self._last_wall is None or self._last_mono is None:
            self._last_wall = wall_now
            self._last_mono = mono_now
            return 0.0
        wall_delta = wall_now - self._last_wall
        mono_delta = mono_now - self._last_mono
        self._last_wall = wall_now
        self._last_mono = mono_now
        jump = wall_delta - mono_delta
        if abs(jump) > 5.0:
            _LOGGER.warning(
                "Wall-clock jump detected (jump=%.1fs, wall_delta=%.1fs, mono_delta=%.1fs)",
                jump,
                wall_delta,
                mono_delta,
            )
        return jump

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
        mono_now = time.monotonic()
        self._detect_clock_jump(ts, mono_now)
        updated_mono = data.get("updated_mono")
        if updated_mono is not None and now is None:
            age = max(0.0, mono_now - float(updated_mono))
        else:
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

        mono_now = time.monotonic()
        self._last_wall = ts
        self._last_mono = mono_now
        rid = run_id or f"run-{int(ts * 1000)}-{os.getpid()}"
        payload: dict[str, Any] = {
            "run_id": rid,
            "source": source,
            "owner": self.owner,
            "pid": os.getpid(),
            "started_at": ts,
            "updated_at": ts,
            "updated_mono": mono_now,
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
            data["updated_mono"] = time.monotonic()
            tmp = self.lock_path.with_suffix(self.lock_path.suffix + ".tmp")
            tmp.write_text(json.dumps(data, indent=2), encoding="utf-8")
            tmp.replace(self.lock_path)
            return True
        except (OSError, ValueError) as exc:
            _LOGGER.warning("Failed to update heartbeat on %s: %s", self.lock_path, exc)
            return False

    def release(self, *, reason: str = "normal") -> bool:
        """Release the lock file safely with an optional release reason."""
        try:
            if reason != "normal":
                _LOGGER.info("Releasing lock %s (reason=%s)", self.lock_path, reason)
            self.lock_path.unlink(missing_ok=True)
            self._held_run_id = None
            return True
        except OSError as exc:
            _LOGGER.error("Failed to release lock %s: %s", self.lock_path, exc)
            return False


def release_all_locks(
    lock_dir: str | Path = "/run/agy/locks",
    *,
    reason: str = "sleeping_idle",
    owner: str | None = None,
) -> int:
    """Gracefully release all lock files in ``lock_dir`` before idle VM shutdown."""
    base = Path(lock_dir)
    if not base.is_dir():
        return 0
    released = 0
    for lock_file in sorted(base.glob("*.lock")):
        try:
            if owner is not None:
                raw = json.loads(lock_file.read_text(encoding="utf-8"))
                if isinstance(raw, dict) and raw.get("owner") not in (None, owner):
                    continue
            _LOGGER.info("Releasing lock %s (reason=%s)", lock_file, reason)
            lock_file.unlink(missing_ok=True)
            released += 1
        except (OSError, ValueError) as exc:
            _LOGGER.warning("Failed releasing lock %s: %s", lock_file, exc)
    return released

    def __enter__(self) -> Self:
        ok, active = self.acquire()
        if not ok:
            raise RuntimeError(f"Lock already held at {self.lock_path}: {active}")
        return self

    def __exit__(self, _exc_type: object, _exc: object, _tb: object) -> None:
        self.release()
