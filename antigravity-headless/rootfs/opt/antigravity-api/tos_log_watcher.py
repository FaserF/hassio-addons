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
_RECHECK_BACKOFF_HOURS = (6.0, 12.0, 24.0)
_EMAIL_RE = re.compile(
    r"(?:applyAuthResult:\s*email=([^\s,]+)|"
    r'Headless auth:\s*authenticated as\s*"([^"]+@[^"]+)"|'
    r'authenticated as\s*"([^"]+@[^"]+)")',
    re.IGNORECASE,
)


def _extract_email(line: str) -> str | None:
    m = _EMAIL_RE.search(line)
    if not m:
        return None
    val = next((g for g in m.groups() if g), "")
    return val.strip().lower() or None


def _sniff_header_email(fp: Path, max_bytes: int = 8192) -> str | None:
    try:
        with fp.open("rb") as fh:
            head = fh.read(max_bytes).decode("utf-8", errors="replace")
    except OSError:
        return None
    for line in head.splitlines():
        em = _extract_email(line)
        if em:
            return em
    return None


_CASCADE_RE = re.compile(
    r"(?:cascade_id[:=]|conversation title generation for\s+|for\s+)"
    r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})",
    re.IGNORECASE,
)
_TOS_LINE_RE = re.compile(
    r"(reason=tos_violation|violation\s+of\s+terms\s+of\s+service|"
    r"service\s+has\s+been\s+disabled\s+in\s+this\s+account)",
    re.IGNORECASE,
)
_GOOGLE_URL_RE = re.compile(r"https://(?:accounts\.google\.com|support\.google\.com)/[^\s\"'<>\\)]+")


def _bans_path() -> Path:
    return Path(os.environ.get("AGY_TOS_BANS_FILE", "/data/tos_bans.json"))


def _watcher_state_path() -> Path:
    return Path(os.environ.get("AGY_TOS_WATCHER_STATE_FILE", "/data/tos_watcher_state.json"))


def _now_iso() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


def _backoff_seconds(recheck_count: int) -> float:
    idx = min(max(0, int(recheck_count)), len(_RECHECK_BACKOFF_HOURS) - 1)
    return _RECHECK_BACKOFF_HOURS[idx] * 3600.0


def _emit_auth_event(email: str, status: str, reason: str, appeal_url: str | None = None) -> None:
    try:
        from account_events import record_account_event

        record_account_event("auth_issue", email=email, status=status, reason=reason, appeal_url=appeal_url)
    except Exception as exc:
        logger.debug("Skipping account_events emit for %s (%s): %s", email, status, exc)


def load_tos_bans() -> dict[str, dict[str, Any]]:
    """Load confirmed ToS bans keyed by lowercase email."""
    fp = _bans_path()
    if not fp.is_file():
        return {}
    try:
        raw = json.loads(fp.read_text(encoding="utf-8"))
        if isinstance(raw, dict):
            return {str(k).strip().lower(): dict(v) for k, v in raw.items() if str(k).strip() and isinstance(v, dict)}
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


def should_recheck_ban(entry: dict[str, Any] | None, now: float | None = None) -> bool:
    """Return True when a ban entry is due for re-check (6h -> 12h -> 24h capped backoff)."""
    if not isinstance(entry, dict) or not entry:
        return False
    cur = time.time() if now is None else float(now)
    nxt = entry.get("next_recheck_ts")
    if isinstance(nxt, (int, float)) and float(nxt) > 0:
        return cur >= float(nxt)
    detected_ts = float(entry.get("ts") or 0.0)
    if detected_ts <= 0:
        return False
    return cur >= detected_ts + _backoff_seconds(int(entry.get("recheck_count") or 0))


def find_due_tos_recheck(now: float | None = None) -> str | None:
    """Return the most overdue banned email (zero API calls), or None if none due."""
    cur = time.time() if now is None else float(now)
    due: list[tuple[float, str]] = []
    for em, entry in load_tos_bans().items():
        if str(entry.get("status") or "").lower() == "family_tos_ban":
            continue
        if should_recheck_ban(entry, cur):
            nxt = float(entry.get("next_recheck_ts") or entry.get("ts") or 0.0)
            due.append((nxt, em))
    if not due:
        return None
    due.sort(key=lambda item: (item[0], item[1]))
    return due[0][1]


def record_ban_recheck_attempt(
    email: str,
    now: float | None = None,
    *,
    appeal_url: str | None = None,
    reason_detail: str | None = None,
) -> dict[str, Any]:
    """Advance recheck_count and schedule next_recheck_ts with 6h -> 12h -> 24h backoff."""
    em = str(email or "").strip().lower()
    if not em:
        return {}
    cur = time.time() if now is None else float(now)
    with _LOCK:
        bans = load_tos_bans()
        entry = bans.get(em)
        if not entry:
            return {}
        new_count = int(entry.get("recheck_count") or 0) + 1
        entry["recheck_count"] = new_count
        entry["last_recheck_ts"] = cur
        entry["next_recheck_ts"] = cur + _backoff_seconds(new_count)
        if appeal_url and str(appeal_url).strip().startswith("https://"):
            entry["appeal_url"] = str(appeal_url).strip()[:512]
        if reason_detail and str(reason_detail).strip():
            entry["reason_detail"] = str(reason_detail).strip()[:240]
        bans[em] = entry
        _save_tos_bans(bans)
        return dict(entry)


def record_tos_ban(
    email: str,
    *,
    reason: str = "tos_violation",
    status: str = "tos_violation",
    source_node: str | None = None,
    detected_at: str | None = None,
    appeal_url: str | None = None,
    reason_detail: str | None = None,
    source_account: str | None = None,
) -> dict[str, Any]:
    """Persist a confirmed ToS ban (never cleared by usage --json returning 100% silently)."""
    em = str(email or "").strip().lower()
    if not em:
        return {}
    now = time.time()
    clean_url = (
        str(appeal_url).strip()[:512] if (appeal_url and str(appeal_url).strip().startswith("https://")) else None
    )
    clean_detail = str(reason_detail).strip()[:240] if (reason_detail and str(reason_detail).strip()) else None
    entry: dict[str, Any] = {
        "email": em,
        "status": status,
        "reason": str(reason or status)[:240],
        "source_node": source_node or os.environ.get("AGY_NODE", "standalone"),
        "detected_at": detected_at or _now_iso(),
        "ts": now,
        "recheck_count": 0,
        "next_recheck_ts": now + _backoff_seconds(0),
        "last_recheck_ts": None,
    }
    if clean_url:
        entry["appeal_url"] = clean_url
    if clean_detail:
        entry["reason_detail"] = clean_detail
    if source_account:
        entry["source_account"] = str(source_account).strip().lower()

    is_new = False
    with _LOCK:
        bans = load_tos_bans()
        if em not in bans:
            bans[em] = entry
            _save_tos_bans(bans)
            logger.warning("Recorded confirmed ToS ban for %s (%s)", em, entry["reason"])
            is_new = True
        else:
            existing = bans[em]
            dirty = False
            if clean_url and not existing.get("appeal_url"):
                existing["appeal_url"] = clean_url
                dirty = True
            if clean_detail and not existing.get("reason_detail"):
                existing["reason_detail"] = clean_detail
                dirty = True
            if dirty:
                bans[em] = existing
                _save_tos_bans(bans)
            entry = dict(existing)
    if is_new:
        _emit_auth_event(em, status, entry["reason"], appeal_url=entry.get("appeal_url"))
    return entry


def merge_tos_bans(incoming: dict[str, Any] | None) -> int:
    """Union-merge peer ToS bans into local /data/tos_bans.json."""
    if not isinstance(incoming, dict) or not incoming:
        return 0
    added = 0
    now = time.time()
    with _LOCK:
        bans = load_tos_bans()
        for raw_em, info in incoming.items():
            em = str(raw_em or "").strip().lower()
            if not em or not isinstance(info, dict) or em in bans:
                continue
            ts = float(info.get("ts") or now)
            rc = int(info.get("recheck_count") or 0)
            entry: dict[str, Any] = {
                "email": em,
                "status": str(info.get("status") or "tos_violation"),
                "reason": str(info.get("reason") or "tos_violation")[:240],
                "source_node": str(info.get("source_node") or "peer"),
                "detected_at": str(info.get("detected_at") or _now_iso()),
                "ts": ts,
                "recheck_count": rc,
                "next_recheck_ts": float(info.get("next_recheck_ts") or (ts + _backoff_seconds(rc))),
                "last_recheck_ts": info.get("last_recheck_ts"),
            }
            url = info.get("appeal_url")
            if isinstance(url, str) and url.strip().startswith("https://"):
                entry["appeal_url"] = url.strip()[:512]
            if isinstance(info.get("reason_detail"), str) and info["reason_detail"].strip():
                entry["reason_detail"] = info["reason_detail"].strip()[:240]
            if isinstance(info.get("source_account"), str) and info["source_account"].strip():
                entry["source_account"] = info["source_account"].strip().lower()
            bans[em] = entry
            added += 1
        if added:
            _save_tos_bans(bans)
    return added


def _family_siblings(email: str) -> set[str]:
    em = email.strip().lower()
    siblings: set[str] = set()
    try:
        from agy_quota_probe import load_family_config

        cfg = load_family_config()
        for members in (cfg.get("groups") or {}).values():
            if not isinstance(members, list):
                continue
            norm = [str(m).strip().lower() for m in members if str(m).strip()]
            if em in norm:
                siblings.update(m for m in norm if m != em)
    except Exception as exc:
        logger.debug("Family sibling lookup skipped for %s: %s", em, exc)
    return siblings


def clear_tos_ban_with_siblings(email: str) -> list[str]:
    """Remove an account and linked family_tos_ban siblings from tos_bans.json and emit unbanned events."""
    em = str(email or "").strip().lower()
    if not em:
        return []
    fam_sibs = _family_siblings(em)
    cleared: list[str] = []
    with _LOCK:
        bans = load_tos_bans()
        if em in bans:
            bans.pop(em, None)
            cleared.append(em)
        for other_em in list(bans.keys()):
            other = bans[other_em]
            src_acc = str(other.get("source_account") or other.get("tos_source_account") or "").strip().lower()
            st = str(other.get("status") or "").strip().lower()
            if src_acc == em or (other_em in fam_sibs and st == "family_tos_ban"):
                bans.pop(other_em, None)
                cleared.append(other_em)
        if cleared:
            _save_tos_bans(bans)
    for cleared_em in cleared:
        _emit_auth_event(cleared_em, "unbanned", "tos_ban_cleared")
    return cleared


def clear_tos_ban(email: str) -> bool:
    """Explicitly remove an account (and linked family_tos_ban siblings) from tos_bans.json."""
    return bool(clear_tos_ban_with_siblings(email))


def is_account_banned(email: str | None) -> dict[str, Any] | None:
    """Return ban record if email is marked ToS-banned, else None."""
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
        found_em = _extract_email(line)
        if found_em:
            cur_email = found_em
        cid_match = _CASCADE_RE.search(line)
        if cid_match:
            last_cascade = cid_match.group(1).strip()
        if _TOS_LINE_RE.search(line) and cur_email:
            key = (cur_email, last_cascade)
            if key not in seen:
                seen.add(key)
                url_match = _GOOGLE_URL_RE.search(line)
                ev: dict[str, Any] = {
                    "email": cur_email,
                    "cascade_id": last_cascade,
                    "reason": line.strip()[:240],
                    "status": "tos_violation",
                }
                if url_match:
                    ev["appeal_url"] = url_match.group(0).rstrip(".,;:")[:512]
                events.append(ev)
    return events


class TosLogWatcher:
    """Incremental byte-offset/inode watcher over Antigravity CLI log files."""

    _MAX_STATE_FILES = 20

    def __init__(self, log_dir: Path | None = None) -> None:
        self._log_dir = log_dir
        self._offsets: dict[str, tuple[int, int]] = {}
        self._last_email: dict[str, str] = {}
        self._load_state()

    def _load_state(self) -> None:
        fp = _watcher_state_path()
        if not fp.is_file():
            return
        try:
            raw = json.loads(fp.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            logger.debug("Failed loading tos_watcher_state.json: %s", exc)
            return
        if not isinstance(raw, dict):
            return
        offsets = raw.get("offsets")
        if isinstance(offsets, dict):
            for k, val in offsets.items():
                if isinstance(val, (list, tuple)) and len(val) == 2:
                    try:
                        self._offsets[str(k)] = (int(val[0]), int(val[1]))
                    except (TypeError, ValueError):
                        continue
        emails = raw.get("last_email")
        if isinstance(emails, dict):
            for k, val in emails.items():
                em = str(val or "").strip().lower()
                if em:
                    self._last_email[str(k)] = em

    def _save_state(self) -> None:
        fp = _watcher_state_path()
        # Keep only the most recent entries so state stays bounded across log rotations.
        keys = list(self._offsets.keys())[-self._MAX_STATE_FILES :]
        payload = {
            "offsets": {k: [self._offsets[k][0], self._offsets[k][1]] for k in keys},
            "last_email": {k: self._last_email[k] for k in keys if k in self._last_email},
        }
        try:
            fp.parent.mkdir(parents=True, exist_ok=True)
            with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
                json.dump(payload, tmp, indent=2, sort_keys=True)
                tmp_path = Path(tmp.name)
            os.chmod(tmp_path, 0o600)
            os.replace(str(tmp_path), str(fp))
        except OSError as exc:
            logger.debug("Failed persisting tos_watcher_state.json: %s", exc)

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
        state_dirty = False
        for idx, fp in enumerate(files):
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
                # Re-insert key so recency pruning retains active log files.
                self._offsets.pop(key, None)
                self._offsets[key] = (st.st_ino, new_off)
                state_dirty = True
                lines = chunk.decode("utf-8", errors="replace").splitlines()
                header_em = self._last_email.get(key) or _sniff_header_email(fp)
                if header_em:
                    self._last_email[key] = header_em
                # Only fall back to current active_email for the newest log file when the file header had no identity.
                fallback_em = self._last_email.get(key) or (active_email if idx == 0 else None)
                for line in lines:
                    found_em = _extract_email(line)
                    if found_em:
                        self._last_email[key] = found_em
                for ev in scan_log_lines(lines, default_email=fallback_em):
                    record_tos_ban(
                        ev["email"],
                        reason=ev["reason"],
                        status=ev["status"],
                        appeal_url=ev.get("appeal_url"),
                    )
                    found.append(ev)
            except OSError as exc:
                logger.debug("ToS log watch skipped %s: %s", fp, exc)
        if state_dirty:
            self._save_state()
        return found
