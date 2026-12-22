#!/usr/bin/env python3
"""Helper utilities for the HA Test Instance Dev Control API."""

from __future__ import annotations

import datetime as dt
import io
import shutil
import tarfile
import tempfile
from pathlib import Path

_IDLE_NET_DELTA_THRESHOLD = 4096  # ignore tiny TCP keepalives/ACKs (< 4 KB/min)


def read_total_net_bytes(proc_net_dev: Path = Path("/proc/net/dev")) -> int | None:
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


def extract_integration(tar_bytes: bytes, domain: str, dest_dir: Path) -> bool:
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
