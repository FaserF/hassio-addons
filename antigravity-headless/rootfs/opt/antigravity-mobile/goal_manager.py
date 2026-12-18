"""Autonomous multi-turn Goal Mode & Auditable Action Log (adapted from BLACKICE)."""

from __future__ import annotations

import json
import logging
import os
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.goals")


class AuditLog:
    """Append-only ring-buffered JSONL audit log for tool, GPU, CLI, and account actions."""

    def __init__(self, path: Path | None = None, max_entries: int = 500) -> None:
        default_dir = Path(os.environ.get("AGY_DATA_DIR", "/data"))
        self.path = path or (default_dir / "action_audit.jsonl")
        self.max_entries = max_entries

    def record(self, action: str, outcome: str = "ok", details: dict[str, Any] | None = None) -> dict[str, Any]:
        entry = {
            "ts": datetime.now(UTC).isoformat(),
            "action": action,
            "outcome": outcome,
            "details": details or {},
        }
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            with self.path.open("a", encoding="utf-8") as fh:
                fh.write(json.dumps(entry) + "\n")
        except OSError as exc:
            logger.debug("Audit write failed: %s", exc)
        return entry

    def recent(self, limit: int = 100) -> list[dict[str, Any]]:
        if not self.path.is_file():
            return []
        try:
            lines = self.path.read_text(encoding="utf-8").splitlines()[-limit:]
            out: list[dict[str, Any]] = []
            for ln in reversed(lines):
                if not ln.strip():
                    continue
                try:
                    item = json.loads(ln)
                    if isinstance(item, dict):
                        out.append(item)
                except ValueError:
                    continue
            return out
        except OSError:
            return []


class GoalManager:
    """Tracks autonomous multi-turn Goals with done-when criteria, turn limits, and stop-at deadlines."""

    def __init__(self, state_path: Path | None = None) -> None:
        default_dir = Path(os.environ.get("AGY_DATA_DIR", "/data"))
        self.state_path = state_path or (default_dir / "goal_state.json")
        self._goal: dict[str, Any] = self._load()

    def _default(self) -> dict[str, Any]:
        return {
            "enabled": False,
            "status": "idle",
            "objective": "",
            "done_when": [],
            "turn_limit": 0,
            "turns_used": 0,
            "stop_at": None,
            "last_progress": "",
            "updated_at": None,
        }

    def _load(self) -> dict[str, Any]:
        if self.state_path.is_file():
            try:
                raw = json.loads(self.state_path.read_text(encoding="utf-8"))
                if isinstance(raw, dict):
                    return {**self._default(), **raw}
            except Exception as exc:
                logger.warning("Failed loading goal state: %s", exc)
        return self._default()

    def _save(self) -> None:
        self._goal["updated_at"] = datetime.now(UTC).isoformat()
        self.state_path.parent.mkdir(parents=True, exist_ok=True)
        self.state_path.write_text(json.dumps(self._goal, indent=2) + "\n", encoding="utf-8")

    def status(self) -> dict[str, Any]:
        return {"ok": True, "goal": dict(self._goal)}

    def start(
        self,
        objective: str,
        done_when: list[str] | None = None,
        turn_limit: int = 0,
        stop_at: str | None = None,
    ) -> dict[str, Any]:
        clean_obj = objective.strip()
        if not clean_obj:
            raise ValueError("Goal objective cannot be empty")
        if turn_limit < 0:
            raise ValueError("turn_limit must be >= 0")
        self._goal = {
            "enabled": True,
            "status": "running",
            "objective": clean_obj,
            "done_when": [str(c).strip() for c in (done_when or []) if str(c).strip()],
            "turn_limit": int(turn_limit),
            "turns_used": 0,
            "stop_at": stop_at.strip() if isinstance(stop_at, str) and stop_at.strip() else None,
            "last_progress": "",
            "updated_at": None,
        }
        self._save()
        return self.status()

    def pause(self, reason: str = "paused") -> dict[str, Any]:
        self._goal["enabled"] = False
        self._goal["status"] = reason
        self._save()
        return self.status()

    def resume(self) -> dict[str, Any]:
        if not self._goal.get("objective"):
            raise ValueError("No saved goal to resume")
        if self.is_deadline_expired():
            raise ValueError("Saved stop_at deadline has passed; update or clear stop_at first")
        self._goal["enabled"] = True
        self._goal["status"] = "running"
        self._goal["turns_used"] = 0
        self._save()
        return self.status()

    def clear(self) -> dict[str, Any]:
        self._goal = self._default()
        self._save()
        return self.status()

    def is_deadline_expired(self, now: float | None = None) -> bool:
        stop_at = self._goal.get("stop_at")
        if not isinstance(stop_at, str) or not stop_at.strip():
            return False
        try:
            dt = datetime.fromisoformat(stop_at.replace("Z", "+00:00"))
            if dt.tzinfo is None:
                dt = dt.replace(tzinfo=UTC)
            return (now if now is not None else time.time()) >= dt.timestamp()
        except ValueError:
            return False

    def record_turn(self, progress: str = "", completed: bool = False) -> dict[str, Any]:
        if not self._goal.get("enabled"):
            return self.status()
        self._goal["turns_used"] = int(self._goal.get("turns_used") or 0) + 1
        if progress:
            self._goal["last_progress"] = progress[:500]
        limit = int(self._goal.get("turn_limit") or 0)
        if completed:
            self._goal["enabled"] = False
            self._goal["status"] = "completed"
        elif self.is_deadline_expired():
            self._goal["enabled"] = False
            self._goal["status"] = "deadline_reached"
        elif limit > 0 and self._goal["turns_used"] >= limit:
            self._goal["enabled"] = False
            self._goal["status"] = "limit_reached"
        self._save()
        return self.status()
