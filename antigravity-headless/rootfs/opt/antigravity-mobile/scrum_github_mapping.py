"""GitHub Projects v2 status, field, and label mapping helpers for AGY Scrum."""

from __future__ import annotations

import hashlib
import os
import subprocess
import time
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
    {
        "github_dependabot_alert",
        "github_code_scanning_alert",
        "github_secret_scanning_alert",
        "gitguardian_secret_alert",
        "dependabot",
        "codeql",
        "secret_scanning",
        "security_alert",
        "sentinel_security",
    }
)
SECURITY_ALERT_PREFIXES = ("gh-alert:", "gg-alert:")


def is_security_alert_task(task: dict[str, Any]) -> bool:
    """Return True when the Scrum card is backed directly by a Security Alert."""
    return str(task.get("source") or "") in SECURITY_ALERT_SOURCES or str(task.get("dedup_key") or "").startswith(
        SECURITY_ALERT_PREFIXES
    )


def _is_scope_error(errors: Any) -> bool:
    t = str(errors).lower()
    return any(tok in t for tok in ("insufficient_scopes", "read:project", "project scope", "forbidden"))


_GH_CLI_TOKEN_CACHE: tuple[float, str] = (0.0, "")
_GH_CLI_TOKEN_TTL_S = 300.0


def _resolve_gh_cli_token() -> str:
    global _GH_CLI_TOKEN_CACHE
    now = time.monotonic()
    if _GH_CLI_TOKEN_CACHE[0] and (now - _GH_CLI_TOKEN_CACHE[0]) < _GH_CLI_TOKEN_TTL_S:
        return _GH_CLI_TOKEN_CACHE[1]
    token = ""
    try:
        res = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True, timeout=2.0, check=False)
        if res.returncode == 0:
            token = res.stdout.strip()
    except (OSError, subprocess.TimeoutExpired):
        token = ""
    _GH_CLI_TOKEN_CACHE = (now, token)
    return token


def _resolve_token(settings: dict[str, Any]) -> str:
    return (
        str(settings.get("github_projects_token") or "").strip()
        or os.environ.get("GITHUB_PROJECTS_TOKEN", "").strip()
        or os.environ.get("GITHUB_TOKEN", "").strip()
        or os.environ.get("GH_TOKEN", "").strip()
        or _resolve_gh_cli_token()
    )


def _config_fingerprint(token: str, settings: dict[str, Any]) -> str:
    token_hash = hashlib.sha256(token.encode("utf-8")).hexdigest()[:12] if token else ""
    owner = str(settings.get("github_projects_owner") or "").strip().lower()
    number = str(int(settings.get("github_projects_number") or 0))
    title = str(settings.get("github_projects_title") or "FaserF Fleet Scrum").strip().lower()
    return f"{token_hash}|{owner}|{number}|{title}"


def _priority_from_labels(labels: list[str]) -> str:
    low = {lbl.lower() for lbl in labels}
    if low & {"p0", "critical", "priority:p0", "priority:critical"}:
        return "P0"
    if low & {"p1", "high", "priority:p1", "priority:high"}:
        return "P1"
    if low & {"p3", "low", "priority:p3", "priority:low"}:
        return "P3"
    return "P2"
