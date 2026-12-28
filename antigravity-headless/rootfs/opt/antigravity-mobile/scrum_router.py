"""Smart Paseo vs. AGY router, Swarm Handoff formatter, and GitHub redactor."""

from __future__ import annotations

import logging
import os
import re
from typing import Any

import aiohttp
from scrum_paseo import (
    dispatch_to_paseo,
    poll_paseo_session,
    resolve_paseo_credentials,
    select_paseo_provider,
)

__all__ = [
    "choose_executor",
    "dispatch_to_paseo",
    "format_swarm_handoff",
    "forward_task_to_peer",
    "poll_paseo_session",
    "redact_for_github",
    "resolve_paseo_credentials",
    "resolve_target_node",
    "select_paseo_provider",
]

logger = logging.getLogger("antigravity.scrum_router")

AGY_SKILL_PRESETS = frozenset({"/plan", "/swarm-review", "/fswarm", "/grill-me"})
AGY_KEYWORDS = (
    "architect",
    "refactor",
    "security",
    "migration",
    "multi-file",
    "oauth",
    "database schema",
    "schema migration",
    "vulnerability",
)
PASEO_KEYWORDS = (
    "lint",
    "ruff",
    "eslint",
    "typo",
    "docs",
    "readme",
    "changelog",
    "bump",
    "renovate",
    "chore",
    "ci ",
    "ci-",
    "format",
    "test fix",
    "triage",
    "dependabot",
)

_TOKEN_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr|github_pat)_[A-Za-z0-9_]{12,}\b"),
    re.compile(r"\bsk-(?:proj-|ant-|or-)?[A-Za-z0-9_\-]{12,}\b"),
    re.compile(r"(?i)\bBearer\s+[A-Za-z0-9._\-]{12,}"),
    re.compile(r"\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}\b"),
    re.compile(r"https?://[^\s/]*\.tailnet\.[^\s\"'<>]*", re.IGNORECASE),
)


def redact_for_github(text: str) -> str:
    """Strip tokens, Tailscale IPs, and private tailnet URLs before external GitHub sync."""
    out = str(text or "")
    for pat in _TOKEN_PATTERNS:
        out = pat.sub("[REDACTED]", out)
    return out


def choose_executor(
    task: dict[str, Any],
    settings: dict[str, Any],
    *,
    quotanap_light: str = "green",
    paseo_available: bool = False,
) -> tuple[str, str]:
    """Select 'paseo' (high quota, lighter) or 'agy' (stronger, scarcer) with reason."""
    explicit = str(task.get("executor") or "auto").strip().lower()
    if explicit == "agy":
        return "agy", "explicit_agy"
    if explicit == "paseo":
        return ("paseo", "explicit_paseo") if paseo_available else ("agy", "paseo_unavailable_fallback")

    if bool(task.get("escalated_from_paseo")):
        return "agy", "escalated_from_paseo"

    if not paseo_available or not settings.get("paseo_routing_enabled", True):
        return "agy", "paseo_disabled_or_unavailable"

    prio = str(task.get("priority") or "P2").upper()
    preset = str(task.get("skill_preset") or "").strip().lower()
    source = str(task.get("source") or "manual").strip().lower()
    haystack = f"{task.get('title', '')} {task.get('prompt', '')}".lower()

    if prio in ("P0", "P1"):
        if quotanap_light == "red" and prio == "P1" and not any(k in haystack for k in AGY_KEYWORDS):
            return "paseo", "quotanap_red_offload"
        return "agy", f"priority_{prio.lower()}"
    if preset in AGY_SKILL_PRESETS:
        return "agy", f"skill_preset:{preset}"
    if any(k in haystack for k in AGY_KEYWORDS):
        return "agy", "complexity_keyword"

    if source == "ci_failure":
        return "paseo", "ci_failure_offload"
    if any(k in haystack for k in PASEO_KEYWORDS):
        return "paseo", "lightweight_keyword"
    if quotanap_light in ("yellow", "red"):
        return "paseo", f"quotanap_{quotanap_light}_offload"
    if prio in ("P2", "P3"):
        return "paseo", f"priority_{prio.lower()}_offload"

    return "agy", "default_agy"


def format_swarm_handoff(
    task: dict[str, Any],
    *,
    stage: str,
    agent: str,
    summary: str,
    next_action: str = "",
    blockers: str = "",
    branch_name: str = "",
    pr_url: str = "",
) -> str:
    """Format a structured AGY Swarm / fswarm handoff note with canonical scr_ task ID."""
    tid = str(task.get("task_id") or "")
    lines = [
        f"<!-- agy-scrum-id: {tid} -->",
        f"### Swarm Handoff · `{stage}`",
        f"- **Scrum ID:** `{tid}`",
        f"- **Agent / Executor:** `{agent}`",
    ]
    if task.get("target_node"):
        lines.append(f"- **Node:** `{task['target_node']}`")
    if branch_name or task.get("branch_name"):
        lines.append(f"- **Branch:** `{branch_name or task.get('branch_name')}`")
    if pr_url or task.get("pr_url"):
        lines.append(f"- **PR:** {pr_url or task.get('pr_url')}")
    lines.append(f"- **Summary:** {redact_for_github(summary)[:1200]}")
    if next_action:
        lines.append(f"- **Next Action:** {redact_for_github(next_action)[:400]}")
    if blockers:
        lines.append(f"- **Blockers:** {redact_for_github(blockers)[:400]}")
    return "\n".join(lines)


def resolve_target_node(task: dict[str, Any], local_node: str) -> str:
    """Resolve explicit or inferred fleet node target for a Scrum task."""
    explicit = str(task.get("target_node") or "").strip().lower()
    if explicit and explicit != "auto":
        return explicit
    repo_path = str(task.get("repo_path") or "").strip().lower()
    if repo_path.startswith(("/homeassistant", "/config")):
        return "ha"
    haystack = f"{task.get('title', '')} {task.get('prompt', '')}".lower()
    if any(k in haystack for k in ("docker", "android", "e2e", "multi-repo", "build", "playwright", "gradle")):
        return "dell"
    return local_node


async def forward_task_to_peer(
    http_client: aiohttp.ClientSession,
    task: dict[str, Any],
    target_node: str,
) -> dict[str, Any] | None:
    """Forward a Scrum task to a configured fleet peer with Bearer auth."""
    try:
        from cluster_sync import _load_peers, get_cluster_snapshot

        snap = get_cluster_snapshot({})
        configured = _load_peers() if callable(_load_peers) else []
        peer_cfg = next(
            (
                p
                for p in configured
                if str(p.get("id") or "").lower() == target_node
                or target_node in str(p.get("id") or "").lower()
                or target_node in str(p.get("name") or "").lower()
            ),
            None,
        )
        peer_url = str((peer_cfg or {}).get("url") or "").strip().rstrip("/")
        if not peer_url:
            peers = snap.get("peers") if isinstance(snap, dict) else {}
            if isinstance(peers, dict):
                info = peers.get(target_node) or next(
                    (v for k, v in peers.items() if isinstance(v, dict) and target_node in k.lower()), None
                )
                peer_url = str((info or {}).get("url") or "").strip().rstrip("/")
        if not peer_url:
            return None
        headers: dict[str, str] = {}
        api_token = str((peer_cfg or {}).get("api_token") or os.environ.get("CLUSTER_API_KEY") or "").strip()
        if api_token:
            headers["Authorization"] = f"Bearer {api_token}"
        payload = {**task, "target_node": target_node, "status": "planned"}
        async with http_client.post(
            f"{peer_url}/api/scrum/tasks",
            json=payload,
            headers=headers or None,
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            if resp.status < 300:
                return {"ok": True, "forwarded_to": target_node}
    except Exception as exc:  # noqa: BLE001
        logger.debug("Peer forwarding to %s skipped: %s", target_node, exc)
    return None

