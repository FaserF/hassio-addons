"""Smart Paseo vs. AGY router, Swarm Handoff formatter, and GitHub redactor."""

from __future__ import annotations

import logging
import os
import re
from typing import Any

import aiohttp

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


def resolve_paseo_credentials(settings: dict[str, Any]) -> tuple[str, str]:
    """Resolve Paseo URL and API key from Scrum settings or environment."""
    url = str(settings.get("paseo_url") or os.environ.get("PASEO_URL") or "").strip().rstrip("/")
    key = str(settings.get("paseo_api_key") or os.environ.get("PASEO_API_KEY") or "").strip()
    return url, key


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


async def dispatch_to_paseo(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    task: dict[str, Any],
) -> dict[str, Any]:
    """Dispatch a Scrum task to Paseo's HTTP API with graceful error reporting."""
    base = paseo_url.rstrip("/")
    if not base:
        return {"ok": False, "error": "paseo_url_missing"}
    headers = {"Content-Type": "application/json", "Accept": "application/json"}
    if paseo_api_key:
        headers["Authorization"] = f"Bearer {paseo_api_key}"
    payload = {
        "title": f"[{task.get('task_id')}] {task.get('title', 'Scrum Task')}",
        "prompt": str(task.get("prompt") or ""),
        "cwd": str(task.get("repo_path") or ""),
        "metadata": {
            "scrum_task_id": str(task.get("task_id") or ""),
            "source": str(task.get("source") or "manual"),
            "repo_full_name": str(task.get("repo_full_name") or ""),
            "issue_number": task.get("issue_number"),
            "pr_number": task.get("pr_number"),
        },
    }
    try:
        async with http_client.post(
            f"{base}/api/sessions",
            json=payload,
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=20),
        ) as resp:
            raw = await resp.text()
            if resp.status >= 400:
                return {"ok": False, "error": f"HTTP {resp.status}: {raw[:200]}"}
            try:
                data = await resp.json() if raw.strip() else {}
            except Exception:  # noqa: BLE001
                data = {}
            sid = str(
                (data.get("session_id") or data.get("id") or data.get("task_id") or "")
                if isinstance(data, dict)
                else ""
            )
            return {"ok": True, "session_id": sid}
    except (aiohttp.ClientError, TimeoutError, OSError) as exc:
        logger.warning("Paseo dispatch failed for %s: %s", task.get("task_id"), exc)
        return {"ok": False, "error": str(exc)[:240]}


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


async def poll_paseo_session(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    session_id: str,
) -> dict[str, Any]:
    """Poll a running Paseo session for completion/failure status."""
    base = paseo_url.rstrip("/")
    if not base or not session_id:
        return {"ok": False, "state": "unknown"}
    headers = {"Accept": "application/json"}
    if paseo_api_key:
        headers["Authorization"] = f"Bearer {paseo_api_key}"
    try:
        async with http_client.get(
            f"{base}/api/sessions/{session_id}",
            headers=headers,
            timeout=aiohttp.ClientTimeout(total=10),
        ) as resp:
            if resp.status == 404:
                return {"ok": False, "state": "unknown"}
            if resp.status >= 400:
                return {"ok": False, "state": "unknown", "error": f"HTTP {resp.status}"}
            data = await resp.json()
            if isinstance(data, dict):
                raw_state = str(data.get("status") or data.get("state") or "").lower()
                err = str(data.get("error") or data.get("message") or "")
                return {"ok": True, "state": raw_state, "error": err}
    except (aiohttp.ClientError, TimeoutError, OSError) as exc:
        logger.debug("Paseo poll failed for %s: %s", session_id, exc)
    return {"ok": False, "state": "unknown"}
