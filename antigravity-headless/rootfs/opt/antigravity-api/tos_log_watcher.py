"""Incremental zero-API live watcher for Antigravity CLI ToS violations in cli-*.log."""

from __future__ import annotations

import json
import logging
import os
import re
import tempfile
import threading
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.tos_log_watcher")

_LOCK = threading.Lock()
_EMAIL_RE = re.compile(r"applyAuthResult:\s*email=([^\s,]+)", re.IGNORECASE)
_CASCADE_RE = re.compile(
    r"(?:cascade_id[:=]|conversation title generation for\s+|for\s+)([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
    re.IGNORECASE,
)
_TOS_LINE_RE = re.compile(
    r"(reason=tos_violation|violation\s+of\s+terms\s+of\s+service|"
    r"service\s+has\s+been\s+disabled\s+in\s+this\s+account)",
    re.IGNORECASE,
)


def _bans_path() -> Path:
    return Path(os.environ.get("AGY_TOS_BANS_FILE", "/data/tos_bans.json"))


def _now_iso() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


def load_tos_bans() -> dict[str, dict[str, Any]]:
    """Load permanently confirmed ToS bans keyed by lowercase email."""
    fp = _bans_path()
    if not fp.is_file():
        return {}
    try:
        raw = json.loads(fp.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            return {
                str(k).strip().lower(): dict(v)
                for k, v in raw.items()
                if str(k).strip() and isinstance(v, dict)
            }
    except (OSError, json.JSONDecodeError) as exc:
        logger.debug("Failed loading tos_bans.json: %s", exc)
    return {}


def _save_tos_bans(bans: dict[str, dict[str, Any]]) -> None:
    fp = _bans_path()
    try:
        fp.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
            json.dump(bans, tmp, indent=2, sort_keys=True)
            tmp_path = Path(tmp.name)
        os.chmod(tmp_path, 0o600)
        os.replace(str(tmp_path), str(fp))
    except OSError as exc:
        logger.warning("Failed persisting tos_bans.json: %s", exc)


def record_tos_ban(
    email: str,
    *,
    reason: str = "tos_violation",
    status: str = "tos_violation",
    source_node: str | None = None,
    detected_at: str | None = None,
) -> dict[str, Any]:
    """Persist a confirmed ToS ban (never cleared by usage --json returning 100%)."""
    em = str(email or "").strip().lower()
    if not em:
        return {}
    entry = {
        "email": em,
        "status": status,
        "reason": str(reason or status)[:240],
        "source_node": source_node or os.environ.get("AGY_NODE", "standalone"),
        "detected_at": detected_at or _now_iso(),
        "ts": time.time(),
    }
    with _LOCK:
        bans = load_tos_bans()
        if em not in bans:
            bans[em] = entry
            _save_tos_bans(bans)
            logger.warning("Recorded confirmed ToS ban for %s (%s)", em, entry["reason"])
            return entry
        return bans[em]


def merge_tos_bans(incoming: dict[str, Any] | None) -> int:
    """Union-merge peer ToS bans into local /data/tos_bans.json."""
    if not isinstance(incoming, dict) or not incoming:
        return 0
    added = 0
    with _LOCK:
        bans = load_tos_bans()
        for raw_em, info in incoming.items():
            em = str(raw_em or "").strip().lower()
            if not em or not isinstance(info, dict) or em in bans:
                continue
            bans[em] = {
                "email": em,
                "status": str(info.get("status") or "tos_violation"),
                "reason": str(info.get("reason") or "tos_violation")[:240],
                "source_node": str(info.get("source_node") or "peer"),
                "detected_at": str(info.get("detected_at") or _now_iso()),
                "ts": float(info.get("ts") or time.time()),
            }
            added += 1
        if added:
            _save_tos_bans(bans)
    return added


def clear_tos_ban(email: str) -> bool:
    """Explicitly remove an account from tos_bans.json (manual unban/appeal success only)."""
    em = str(email or "").strip().lower()
    with _LOCK:
        bans = load_tos_bans()
        if em in bans:
            bans.pop(em, None)
            _save_tos_bans(bans)
            return True
    return False


def is_account_banned(email: str | None) -> dict[str, Any] | None:
    """Return ban record if email is permanently marked ToS-banned, else None."""
    em = str(email or "").strip().lower()
    if not em:
        return None
    return load_tos_bans().get(em)


def scan_log_lines(
    lines: list[str],
    *,
    default_email: str | None = None,
) -> list[dict[str, Any]]:
    """Parse CLI log lines and return newly matched ToS violation events."""
    cur_email = str(default_email or "").strip().lower() or None
    last_cascade: str | None = None
    events: list[dict[str, Any]] = []
    seen: set[tuple[str, str | None]] = set()
    for line in lines:
        em_match = _EMAIL_RE.search(line)
        if em_match:
            cur_email = em_match.group(1).strip().lower()
        cid_match = _CASCADE_RE.search(line)
        if cid_match:
            last_cascade = cid_match.group(1).strip()
        if _TOS_LINE_RE.search(line) and cur_email:
            key = (cur_email, last_cascade)
            if key not in seen:
                seen.add(key)
                events.append(
                    {
                        "email": cur_email,
                        "cascade_id": last_cascade,
                        "reason": line.strip()[:240],
                        "status": "tos_violation",
                    }
                )
    return events


class TosLogWatcher:
    """Incremental byte-offset/inode watcher over Antigravity CLI log files."""

    def __init__(self, log_dir: Path | None = None) -> None:
        self._log_dir = log_dir
        self._offsets: dict[str, tuple[int, int]] = {}
        self._last_email: dict[str, str] = {}

    def _resolve_log_dir(self) -> Path:
        if self._log_dir is not None:
            return self._log_dir
        return Path(os.environ.get("AGY_CLI_DATA_DIR", "/root/.gemini/antigravity-cli")) / "log"

    def poll(self, *, active_email: str | None = None, max_files: int = 3) -> list[dict[str, Any]]:
        """Scan new bytes of the latest cli-*.log files and persist confirmed ToS bans."""
        ldir = self._resolve_log_dir()
        if not ldir.is_dir():
            return []
        try:
            files = sorted(ldir.glob("cli-*.log"), key=lambda p: p.stat().st_mtime, reverse=True)[:max_files]
        except OSError:
            return []

        found: list[dict[str, Any]] = []
        for fp in files:
            try:
                st = fp.stat()
                key = str(fp)
                prev_inode, prev_off = self._offsets.get(key, (st.st_ino, 0))
                if st.st_ino != prev_inode or st.st_size < prev_off:
                    prev_off = 0
                if st.st_size == prev_off:
                    continue
                with fp.open("rb") as fh:
                    fh.seek(prev_off)
                    chunk = fh.read(131072)
                    new_off = fh.tell()
                self._offsets[key] = (st.st_ino, new_off)
                lines = chunk.decode("utf-8", errors="replace").splitlines()
                fallback_em = self._last_email.get(key) or active_email
                for line in lines:
                    em_m = _EMAIL_RE.search(line)
                    if em_m:
                        self._last_email[key] = em_m.group(1).strip().lower()
                for ev in scan_log_lines(lines, default_email=fallback_em):
                    record_tos_ban(ev["email"], reason=ev["reason"], status=ev["status"])
                    found.append(ev)
            except OSError as exc:
                logger.debug("ToS log watch skipped %s: %s", fp, exc)
        return found
