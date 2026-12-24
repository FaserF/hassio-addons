"""Pure-stdlib Linux/container hardware telemetry probe with short TTL caching."""

from __future__ import annotations

import logging
import os
import shutil
import threading
import time
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.hardware_probe")

_CACHE_LOCK = threading.Lock()
_CACHE_MAP: dict[str, tuple[float, dict[str, Any]]] = {}


def _read_load_1m() -> float | None:
    try:
        return round(float(os.getloadavg()[0]), 2)
    except (OSError, ValueError):
        try:
            parts = Path("/proc/loadavg").read_text(encoding="utf-8").split()
            return round(float(parts[0]), 2) if parts else None
        except (OSError, ValueError) as exc:
            logger.debug("Failed reading load average: %s", exc)
            return None


def _read_meminfo_mb() -> tuple[int | None, int | None, float | None]:
    meminfo = Path("/proc/meminfo")
    if not meminfo.is_file():
        return None, None, None
    values: dict[str, int] = {}
    try:
        for line in meminfo.read_text(encoding="utf-8", errors="ignore").splitlines():
            if ":" not in line:
                continue
            key, rest = line.split(":", 1)
            tok = rest.strip().split()
            if tok and tok[0].isdigit():
                values[key.strip()] = int(tok[0])
    except OSError as exc:
        logger.debug("Failed reading /proc/meminfo: %s", exc)
        return None, None, None
    total_kb = values.get("MemTotal")
    avail_kb = values.get("MemAvailable", values.get("MemFree"))
    if total_kb is None or total_kb <= 0 or avail_kb is None:
        return None, None, None
    total_mb = round(total_kb / 1024)
    free_mb = round(avail_kb / 1024)
    used_pct = round(max(0.0, min(100.0, (1.0 - avail_kb / total_kb) * 100.0)), 1)
    return total_mb, free_mb, used_pct


def _read_disk_gb(work_dir: str) -> tuple[float | None, float | None]:
    target = work_dir if work_dir and Path(work_dir).exists() else "/"
    try:
        usage = shutil.disk_usage(target)
        free_gb = round(usage.free / (1024**3), 2)
        total_gb = round(usage.total / (1024**3), 2)
        return free_gb, total_gb
    except OSError as exc:
        logger.debug("Failed reading disk usage for %s: %s", target, exc)
        return None, None


def _read_battery() -> tuple[int | None, bool | None]:
    ps_root = Path("/sys/class/power_supply")
    if not ps_root.is_dir():
        return None, None
    battery_pct: int | None = None
    on_battery: bool | None = None
    try:
        for dev in sorted(ps_root.iterdir()):
            cap_file = dev / "capacity"
            status_file = dev / "status"
            type_file = dev / "type"
            dev_type = (
                type_file.read_text(encoding="utf-8", errors="ignore").strip().lower() if type_file.is_file() else ""
            )
            if cap_file.is_file() and (not dev_type or dev_type == "battery"):
                raw_cap = cap_file.read_text(encoding="utf-8", errors="ignore").strip()
                if raw_cap.isdigit():
                    battery_pct = max(0, min(100, int(raw_cap)))
                if status_file.is_file():
                    status = status_file.read_text(encoding="utf-8", errors="ignore").strip().lower()
                    if status == "discharging":
                        on_battery = True
                    elif status in ("charging", "full", "not charging"):
                        on_battery = False
                break
    except OSError as exc:
        logger.debug("Failed reading battery telemetry: %s", exc)
    return battery_pct, on_battery


def _read_thermal_c() -> float | None:
    thermal_root = Path("/sys/class/thermal")
    if not thermal_root.is_dir():
        return None
    readings: list[float] = []
    try:
        for zone in sorted(thermal_root.glob("thermal_zone*/temp")):
            raw = zone.read_text(encoding="utf-8", errors="ignore").strip()
            if not raw:
                continue
            val = float(raw)
            temp_c = val / 1000.0 if abs(val) > 200 else val
            if -20.0 <= temp_c <= 150.0:
                readings.append(temp_c)
    except (OSError, ValueError) as exc:
        logger.debug("Failed reading thermal zones: %s", exc)
    return round(max(readings), 1) if readings else None


def collect_hardware_metrics(
    work_dir: str = "/",
    ttl_seconds: float = 10.0,
    force: bool = False,
) -> dict[str, Any]:
    """Collect Linux/container hardware metrics with per-path TTL caching."""
    key = str(work_dir or "/")
    now = time.monotonic()
    if not force and ttl_seconds > 0:
        with _CACHE_LOCK:
            cached = _CACHE_MAP.get(key)
            if cached and (now - cached[0]) < ttl_seconds:
                return dict(cached[1])

    cpu_count = os.cpu_count() or 1
    load_1m = _read_load_1m()
    cpu_load_pct = (
        round(max(0.0, min(100.0, (load_1m / max(1, cpu_count)) * 100.0)), 1)
        if isinstance(load_1m, (int, float))
        else None
    )
    ram_total_mb, ram_free_mb, ram_used_pct = _read_meminfo_mb()
    disk_free_gb, disk_total_gb = _read_disk_gb(key)
    battery_pct, on_battery = _read_battery()
    thermal_c = _read_thermal_c()

    metrics: dict[str, Any] = {
        "cpu_count": cpu_count,
        "load_1m": load_1m,
        "cpu_load_pct": cpu_load_pct,
        "ram_total_mb": ram_total_mb,
        "ram_free_mb": ram_free_mb,
        "ram_used_pct": ram_used_pct,
        "disk_free_gb": disk_free_gb,
        "disk_total_gb": disk_total_gb,
        "battery_pct": battery_pct,
        "on_battery": on_battery,
        "thermal_c": thermal_c,
    }
    with _CACHE_LOCK:
        _CACHE_MAP[key] = (now, dict(metrics))
    return metrics
