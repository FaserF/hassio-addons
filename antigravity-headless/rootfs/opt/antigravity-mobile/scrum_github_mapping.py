"""GitHub Projects v2 status, field, and label mapping helpers for AGY Scrum."""

from __future__ import annotations

from typing import Any

SCRUM_TO_PROJECT_STATUS = {
    "backlog": "Backlog",
    "planned": "Planned",
    "queued": "In Progress",
    "running": "In Progress",
    "paused_quota": "Paused / Blocked",
    "failed": "Paused / Blocked",
    "in_review": "In Review",
    "awaiting_release": "In Review",
    "done": "Done",
}
PROJECT_TO_SCRUM_STATUS = {
    "backlog": "backlog",
    "todo": "backlog",
    "planned": "planned",
    "ready": "planned",
    "in progress": "queued",
    "paused / blocked": "paused_quota",
    "blocked": "paused_quota",
    "in review": "in_review",
    "review": "in_review",
    "done": "done",
    "completed": "done",
}
CUSTOM_FIELDS: tuple[tuple[str, str, list[str]], ...] = (
    ("Priority", "SINGLE_SELECT", ["P0", "P1", "P2", "P3"]),
    ("Node", "TEXT", []),
    ("Autonomy Source", "TEXT", []),
    ("Branch / PR", "TEXT", []),
    ("Fixed Version", "TEXT", []),
    ("Scrum ID", "TEXT", []),
)
SECURITY_ALERT_SOURCES = frozenset(
    {"github_dependabot_alert", "github_code_scanning_alert", "github_secret_scanning_alert"}
)


def is_security_alert_task(task: dict[str, Any]) -> bool:
    """Return True when the Scrum card is backed directly by a GitHub Security Alert."""
    return str(task.get("source") or "") in SECURITY_ALERT_SOURCES or str(task.get("dedup_key") or "").startswith(
        "gh-alert:"
    )


def _is_scope_error(errors: Any) -> bool:
    t = str(errors).lower()
    return any(tok in t for tok in ("insufficient_scopes", "read:project", "project scope", "forbidden"))


def _priority_from_labels(labels: list[str]) -> str:
    low = {lbl.lower() for lbl in labels}
    if low & {"p0", "critical", "priority:p0", "priority:critical"}:
        return "P0"
    if low & {"p1", "high", "priority:p1", "priority:high"}:
        return "P1"
    if low & {"p3", "low", "priority:p3", "priority:low"}:
        return "P3"
    return "P2"
