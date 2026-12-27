# SPDX-License-Identifier: MIT
"""Header-driven rate-limit pacing, Retry-After handling, and ban-protection circuit breaker."""

from __future__ import annotations

import logging
import random
import threading
import time
from collections.abc import Mapping
from contextlib import suppress
from dataclasses import dataclass
from email.utils import parsedate_to_datetime

logger = logging.getLogger(__name__)


class CircuitOpenError(RuntimeError):
    """Raised when a host circuit breaker is open to prevent IP/account bans."""

    def __init__(self, host: str, retry_after_s: float) -> None:
        self.host = host
        self.retry_after_s = retry_after_s
        super().__init__(f"Circuit open for {host}; retry after {retry_after_s:.1f}s")


@dataclass
class RateLimitSnapshot:
    """Normalized rate-limit headers extracted from an API response."""

    limit: int | None = None
    remaining: int | None = None
    used: int | None = None
    reset_at: float | None = None
    retry_after_s: float | None = None


def parse_retry_after(raw: str | None, *, now: float | None = None) -> float | None:
    """Parse HTTP Retry-After header (seconds or HTTP-date)."""
    if not raw:
        return None
    text = raw.strip()
    if not text:
        return None
    with suppress(ValueError):
        return max(0.0, float(text))
    try:
        dt = parsedate_to_datetime(text)
        ref = time.time() if now is None else now
        return max(0.0, dt.timestamp() - ref)
    except (TypeError, ValueError, OverflowError):
        return None


def parse_rate_limit_headers(headers: Mapping[str, str]) -> RateLimitSnapshot:
    """Extract standard GitHub/REST rate-limit headers case-insensitively."""
    low = {k.lower(): v for k, v in headers.items()}

    def _to_int(key: str) -> int | None:
        val = low.get(key)
        if val is None:
            return None
        try:
            return int(val.strip())
        except ValueError:
            return None

    def _to_float(key: str) -> float | None:
        val = low.get(key)
        if val is None:
            return None
        try:
            return float(val.strip())
        except ValueError:
            return None

    return RateLimitSnapshot(
        limit=_to_int("x-ratelimit-limit"),
        remaining=_to_int("x-ratelimit-remaining"),
        used=_to_int("x-ratelimit-used"),
        reset_at=_to_float("x-ratelimit-reset"),
        retry_after_s=parse_retry_after(low.get("retry-after")),
    )


class RateLimitGuard:
    """Per-host pacing, quota reserve, and circuit breaker against 403/429 bans."""

    def __init__(
        self,
        *,
        min_interval_s: float = 0.05,
        reserve_remaining: int = 10,
        circuit_threshold: int = 3,
        max_backoff_s: float = 300.0,
    ) -> None:
        self.min_interval_s = min_interval_s
        self.reserve_remaining = reserve_remaining
        self.circuit_threshold = circuit_threshold
        self.max_backoff_s = max_backoff_s
        self._lock = threading.Lock()
        self._last_request: dict[str, float] = {}
        self._blocked_until: dict[str, float] = {}
        self._consecutive_limits: dict[str, int] = {}
        self._snapshots: dict[str, RateLimitSnapshot] = {}

    def check_allowed(self, host: str, *, now: float | None = None) -> float:
        """Return wait seconds before next allowed call, or raise CircuitOpenError."""
        ref = time.time() if now is None else now
        with self._lock:
            blocked_until = self._blocked_until.get(host, 0.0)
            if blocked_until > ref:
                raise CircuitOpenError(host, blocked_until - ref)
            last = self._last_request.get(host, 0.0)
            wait = max(0.0, (last + self.min_interval_s) - ref)
            snap = self._snapshots.get(host)
            if (
                snap
                and snap.remaining is not None
                and snap.remaining <= self.reserve_remaining
            ):
                if snap.reset_at and snap.reset_at > ref:
                    wait = max(wait, min(self.max_backoff_s, snap.reset_at - ref))
            return wait

    def mark_sent(self, host: str, *, now: float | None = None) -> None:
        ref = time.time() if now is None else now
        with self._lock:
            self._last_request[host] = ref

    def record_response(
        self,
        host: str,
        status: int,
        headers: Mapping[str, str],
        *,
        now: float | None = None,
    ) -> float:
        """Update host state from HTTP status + headers; return suggested backoff seconds."""
        ref = time.time() if now is None else now
        snap = parse_rate_limit_headers(headers)
        with self._lock:
            self._snapshots[host] = snap
            if status in (429, 403) and (
                status == 429 or snap.retry_after_s is not None or snap.remaining == 0
            ):
                hits = self._consecutive_limits.get(host, 0) + 1
                self._consecutive_limits[host] = hits
                if snap.retry_after_s is not None:
                    delay = min(self.max_backoff_s, snap.retry_after_s)
                elif snap.reset_at and snap.reset_at > ref:
                    delay = min(self.max_backoff_s, snap.reset_at - ref)
                else:
                    base = min(self.max_backoff_s, (2.0**hits) * 1.5)
                    delay = base + random.uniform(0.0, 0.5)
                if hits >= self.circuit_threshold:
                    self._blocked_until[host] = ref + delay
                    logger.warning(
                        "Rate-limit circuit opened for %s (hits=%d, status=%d, wait=%.1fs)",
                        host,
                        hits,
                        status,
                        delay,
                    )
                return delay
            if 200 <= status < 400:
                self._consecutive_limits[host] = 0
                self._blocked_until.pop(host, None)
            return 0.0

    def snapshot(self, host: str) -> RateLimitSnapshot | None:
        with self._lock:
            return self._snapshots.get(host)
