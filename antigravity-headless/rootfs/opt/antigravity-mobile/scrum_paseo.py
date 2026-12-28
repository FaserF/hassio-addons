"""Async Paseo MCP Streamable HTTP client (/_internal/mcp/agents -> /mcp/agents)."""

from __future__ import annotations

import json
import logging
import os
from typing import Any

import aiohttp

logger = logging.getLogger("antigravity.scrum_paseo")

MCP_PATHS = ("/_internal/mcp/agents", "/mcp/agents")
KILO_KEYWORDS = ("bug", "debug", "fix", "review", "refactor", "test", "multi-file", "security", "audit", "error")
OPENCODE_KEYWORDS = ("lint", "ruff", "eslint", "typo", "docs", "readme", "changelog", "bump", "renovate", "format")
STALL_TIMEOUT_S = int(os.environ.get("SCRUM_PASEO_STALL_TIMEOUT_S", "900") or "900")
_MODEL_CACHE: dict[tuple[str, str], str] = {}


async def resolve_paseo_provider_model(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    provider: str,
) -> str:
    """Ensure Paseo create_agent receives required provider/model format via list_models."""
    prov = provider.strip()
    if not prov or "/" in prov:
        return prov
    cache_key = (paseo_url.rstrip("/"), prov)
    if cache_key in _MODEL_CACHE:
        return _MODEL_CACHE[cache_key]
    res = await paseo_mcp_call(http_client, paseo_url, paseo_api_key, "list_models", {"provider": prov}, timeout=12)
    models = (res.get("data") or {}).get("models", []) if res.get("ok") and isinstance(res.get("data"), dict) else []
    model_id = next(
        (str(m.get("id")) for m in models if isinstance(m, dict) and m.get("isDefault") and m.get("id")), ""
    )
    if not model_id:
        model_id = next(
            (str(m.get("id")) for m in models if isinstance(m, dict) and "omniroute" in str(m.get("id") or "")), ""
        )
    if not model_id and models and isinstance(models[0], dict):
        model_id = str(models[0].get("id") or "")
    full = f"{prov}/{model_id}" if model_id else prov
    if model_id:
        _MODEL_CACHE[cache_key] = full
    return full


def parse_sse_or_json(raw_text: str) -> dict[str, Any]:
    """Parse an SSE data frame or plain JSON MCP response."""
    for line in raw_text.splitlines():
        if line.startswith("data:"):
            chunk = line[5:].strip()
            if chunk and chunk != "[DONE]":
                try:
                    parsed = json.loads(chunk)
                    if isinstance(parsed, dict):
                        return parsed
                except json.JSONDecodeError:
                    continue
    if not raw_text.strip():
        return {}
    parsed = json.loads(raw_text)
    return parsed if isinstance(parsed, dict) else {"result": parsed}


def _extract_mcp_payload(msg: dict[str, Any]) -> Any:
    result = msg.get("result")
    if isinstance(result, dict):
        content = result.get("content")
        if isinstance(content, list):
            for item in content:
                if isinstance(item, dict) and item.get("type") == "text":
                    txt = str(item.get("text") or "")
                    if "\n\n{" in txt:
                        txt = txt.split("\n\n", 1)[1]
                    elif "\n\n[" in txt:
                        txt = txt.split("\n\n", 1)[1]
                    try:
                        return json.loads(txt)
                    except json.JSONDecodeError:
                        return {"text": txt}
        return result
    return result


def resolve_paseo_credentials(settings: dict[str, Any]) -> tuple[str, str]:
    """Resolve Paseo URL and Bearer token from settings or environment."""
    url = str(settings.get("paseo_url") or os.environ.get("PASEO_URL") or "").strip().rstrip("/")
    key = str(
        settings.get("paseo_api_key")
        or os.environ.get("PASEO_API_KEY")
        or os.environ.get("PASEO_PASSWORD")
        or os.environ.get("PASEO_TOKEN")
        or ""
    ).strip()
    return url, key


def select_paseo_provider(task: dict[str, Any], settings: dict[str, Any] | None = None) -> tuple[str, str]:
    """Pick Paseo (provider, mode): opencode for fast/cheap edits, kilo-acp for multi-step/debug."""
    explicit_prov = str(task.get("paseo_provider") or "").strip()
    explicit_mode = str(task.get("paseo_mode") or "").strip()
    if explicit_prov:
        default_mode = "code" if "kilo" in explicit_prov and "acp" in explicit_prov else "build"
        return explicit_prov, explicit_mode or default_mode
    haystack = f"{task.get('title', '')} {task.get('prompt', '')}".lower()
    source = str(task.get("source") or "").strip().lower()
    if source == "ci_failure" or any(k in haystack for k in OPENCODE_KEYWORDS):
        return str((settings or {}).get("paseo_fast_provider") or "opencode"), explicit_mode or "build"
    if any(k in haystack for k in KILO_KEYWORDS):
        mode = "debug" if "debug" in haystack or "error" in haystack else "code"
        return str((settings or {}).get("paseo_deep_provider") or "kilo-acp"), explicit_mode or mode
    return str((settings or {}).get("paseo_fast_provider") or "opencode"), explicit_mode or "build"


def next_escalation_target(current_provider: str, attempts: int) -> str:
    """Escalate opencode -> kilo-acp -> agy across failures/stalls."""
    prov = current_provider.lower()
    if prov.startswith("opencode") and attempts < 2:
        return "kilo-acp"
    return "agy"


async def paseo_mcp_call(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    tool_name: str,
    arguments: dict[str, Any],
    *,
    timeout: int = 20,
) -> dict[str, Any]:
    """Invoke a Paseo MCP tool over Streamable HTTP."""
    base = paseo_url.rstrip("/")
    if not base:
        return {"ok": False, "error": "paseo_url_missing"}
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    }
    if paseo_api_key:
        headers["Authorization"] = f"Bearer {paseo_api_key}"
    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": tool_name, "arguments": arguments},
    }
    last_err = ""
    for path in MCP_PATHS:
        try:
            async with http_client.post(
                f"{base}{path}",
                json=payload,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=timeout),
            ) as resp:
                raw = await resp.text()
                if resp.status == 404:
                    last_err = f"HTTP 404 on {path}"
                    continue
                if resp.status >= 400:
                    return {"ok": False, "error": f"HTTP {resp.status}: {raw[:200]}"}
                msg = parse_sse_or_json(raw)
                if msg.get("error"):
                    return {"ok": False, "error": f"RPC error: {str(msg['error'])[:240]}"}
                if isinstance(msg.get("result"), dict) and msg["result"].get("isError"):
                    return {"ok": False, "error": str(_extract_mcp_payload(msg))[:240]}
                return {"ok": True, "data": _extract_mcp_payload(msg)}
        except (aiohttp.ClientError, TimeoutError, OSError, ValueError) as exc:
            logger.warning("Paseo MCP %s failed on %s: %s", tool_name, path, exc)
            return {"ok": False, "error": str(exc)[:240]}
    return {"ok": False, "error": last_err or "paseo_mcp_unavailable"}


async def dispatch_to_paseo(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    task: dict[str, Any],
    *,
    settings: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Create a background Paseo agent via MCP create_agent."""
    provider, mode = select_paseo_provider(task, settings)
    resolved_provider = await resolve_paseo_provider_model(http_client, paseo_url, paseo_api_key, provider)
    tid = str(task.get("task_id") or "")
    title = f"[{tid}] {task.get('title', 'Scrum Task')}"[:60]
    labels = {
        "scrum_task_id": tid,
        "source": str(task.get("source") or "manual"),
        "repo": str(task.get("repo_full_name") or ""),
    }
    args: dict[str, Any] = {
        "title": title,
        "provider": resolved_provider,
        "initialPrompt": str(task.get("prompt") or ""),
        "background": True,
        "labels": {k: v for k, v in labels.items() if v},
        "settings": {"modeId": mode},
    }
    res = await paseo_mcp_call(http_client, paseo_url, paseo_api_key, "create_agent", args)
    if (
        not res.get("ok")
        and "is not available" in str(res.get("error") or "").lower()
        and provider.split("/", 1)[0] != "kilo-acp"
    ):
        logger.warning("Paseo provider %s unavailable; falling back to kilo-acp", resolved_provider)
        provider, mode = "kilo-acp", "code"
        resolved_provider = await resolve_paseo_provider_model(http_client, paseo_url, paseo_api_key, provider)
        args["provider"] = resolved_provider
        args["settings"] = {"modeId": mode}
        res = await paseo_mcp_call(http_client, paseo_url, paseo_api_key, "create_agent", args)
    if not res.get("ok"):
        return res
    data = res.get("data")
    sid = ""
    if isinstance(data, dict):
        sid = str(data.get("agentId") or data.get("id") or (data.get("agent") or {}).get("id") or "")
    return {"ok": True, "session_id": sid, "provider": resolved_provider, "mode": mode}


async def poll_paseo_session(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    session_id: str,
) -> dict[str, Any]:
    """Poll a running Paseo agent via MCP get_agent_status."""
    if not session_id:
        return {"ok": False, "state": "unknown"}
    res = await paseo_mcp_call(
        http_client, paseo_url, paseo_api_key, "get_agent_status", {"agentId": session_id}, timeout=12
    )
    if not res.get("ok"):
        return {"ok": False, "state": "unknown", "error": res.get("error", "")}
    data = res.get("data")
    if isinstance(data, dict):
        agent = data.get("agent") if isinstance(data.get("agent"), dict) else data
        raw_state = str(agent.get("status") or agent.get("state") or data.get("status") or "").lower()
        err = str(agent.get("error") or agent.get("lastError") or data.get("error") or "")
        return {"ok": True, "state": raw_state, "error": err, "raw": data}
    return {"ok": False, "state": "unknown"}


async def get_paseo_activity(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    session_id: str,
    *,
    limit: int = 40,
) -> dict[str, Any]:
    """Fetch recent activity/timeline logs for a Paseo agent."""
    return await paseo_mcp_call(
        http_client,
        paseo_url,
        paseo_api_key,
        "get_agent_activity",
        {"agentId": session_id, "limit": limit},
        timeout=15,
    )


async def send_paseo_prompt(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    session_id: str,
    prompt: str,
) -> dict[str, Any]:
    """Send a follow-up prompt to an existing Paseo agent."""
    return await paseo_mcp_call(
        http_client,
        paseo_url,
        paseo_api_key,
        "send_agent_prompt",
        {"agentId": session_id, "prompt": prompt},
        timeout=20,
    )


async def cancel_paseo_agent(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    session_id: str,
) -> dict[str, Any]:
    """Cancel a running Paseo agent."""
    return await paseo_mcp_call(
        http_client, paseo_url, paseo_api_key, "cancel_agent", {"agentId": session_id}, timeout=12
    )


async def list_paseo_permissions(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    agent_id: str = "",
) -> list[dict[str, Any]]:
    """List pending Paseo permission requests, optionally filtered by agent_id."""
    res = await paseo_mcp_call(http_client, paseo_url, paseo_api_key, "list_pending_permissions", {}, timeout=12)
    if not res.get("ok"):
        return []
    data = res.get("data")
    items = (
        data.get("permissions") or data.get("requests") or []
        if isinstance(data, dict)
        else (data if isinstance(data, list) else [])
    )
    if not agent_id:
        return [i for i in items if isinstance(i, dict)]
    return [i for i in items if isinstance(i, dict) and str(i.get("agentId") or i.get("agent_id") or "") == agent_id]


async def respond_paseo_permission(
    http_client: aiohttp.ClientSession,
    paseo_url: str,
    paseo_api_key: str,
    agent_id: str,
    request_id: str,
    *,
    allow: bool,
    message: str = "",
) -> dict[str, Any]:
    """Approve or deny a pending Paseo permission request."""
    response_obj: dict[str, Any] = {"behavior": "allow" if allow else "deny"}
    if not allow and message:
        response_obj["message"] = message[:300]
    return await paseo_mcp_call(
        http_client,
        paseo_url,
        paseo_api_key,
        "respond_to_permission",
        {"agentId": agent_id, "requestId": request_id, "response": response_obj},
        timeout=15,
    )


async def poll_running_paseo_tasks(
    orchestrator: Any,
    settings: dict[str, Any],
    sync_backlog_cb: Any,
) -> bool:
    """Poll active Paseo tasks, detect stalls, and escalate opencode -> kilo-acp -> agy."""
    import time

    paseo_url, paseo_key = resolve_paseo_credentials(settings)
    if not paseo_url:
        return False
    changed, now = False, time.time()
    for task in orchestrator.store.list_tasks(status="running"):
        if task.get("resolved_executor") != "paseo":
            continue
        sid = str(task.get("paseo_session_id") or "").strip()
        if not sid:
            continue
        st = await poll_paseo_session(orchestrator.http_client, paseo_url, paseo_key, sid)
        state = str(st.get("state") or "").lower()
        hb = float(task.get("last_heartbeat_at") or task.get("updated_at") or now)
        if state in ("done", "completed", "succeeded", "idle"):
            upd = orchestrator.store.upsert_task({"task_id": task["task_id"], "status": "done", "error_summary": ""})
            sync_backlog_cb(str(upd.get("repo_path") or ""), str(upd["task_id"]), "done")
            orchestrator._add_handoff(upd, "done", "paseo", f"Paseo agent {sid} completed.")
            await orchestrator._sync_gh_safe(upd)
            changed = True
        elif state in ("running", "working", "thinking", "active"):
            if now - hb > STALL_TIMEOUT_S:
                await cancel_paseo_agent(orchestrator.http_client, paseo_url, paseo_key, sid)
                state = "stalled"
            else:
                orchestrator.store.upsert_task({"task_id": task["task_id"], "last_heartbeat_at": now})
        if state in ("failed", "error", "cancelled", "canceled", "stalled"):
            attempts = int(task.get("paseo_attempts") or 1)
            err = str(st.get("error") or f"paseo_{state}")[:400]
            nxt = next_escalation_target(str(task.get("paseo_provider") or "opencode"), attempts)
            if settings.get("paseo_escalate_on_failure", True) and not bool(task.get("escalated_from_paseo")):
                patch: dict[str, Any] = {"task_id": task["task_id"], "status": "planned", "error_summary": err}
                patch.update(
                    {"escalated_from_paseo": 1, "resolved_executor": "agy"}
                    if nxt == "agy"
                    else {"paseo_provider": nxt, "paseo_mode": "code", "paseo_attempts": attempts}
                )
                upd = orchestrator.store.upsert_task(patch)
                orchestrator._add_handoff(
                    upd, f"escalated_to_{nxt}", "router", f"Paseo {state} ({err}); escalating to {nxt}."
                )
            else:
                upd = orchestrator.store.upsert_task(
                    {"task_id": task["task_id"], "status": "failed", "error_summary": err}
                )
                orchestrator._add_handoff(upd, "failed", "paseo", f"Paseo agent {sid} ended: {err}", blockers=err[:200])
            await orchestrator._sync_gh_safe(upd)
            changed = True
    return changed
