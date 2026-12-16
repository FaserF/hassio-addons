"""Native Home Assistant ha-omniroute prompt pre-filter (auto/smart)."""

from __future__ import annotations

import logging
import os
import re
from typing import Any

import aiohttp

logger = logging.getLogger("antigravity.prefilter")

_LEADING_CMD_RE = re.compile(r"^\s*((?:/[a-zA-Z0-9_-]+(?:\s+|$))+)(.*)$", re.DOTALL)

_SYSTEM_NEW_CHAT = (
    "You are a prompt optimizer for an autonomous software engineering agent (Antigravity). "
    "Rewrite the user's raw thoughts (any language) into a concise, token-efficient, professional English prompt. "
    "Rules: preserve all technical requirements, file paths, constraints, and intent; "
    "enforce clean coding standards (concise, typed, tested, <=600 lines/file); "
    "remove filler words to minimize tokens; output ONLY the final prompt text without markdown fences or commentary."
)

_SYSTEM_COMPRESS = (
    "You are a token-efficiency prompt compressor for an ongoing engineering chat. "
    "Rewrite the user's follow-up prompt to be shorter and clearer in English (or preserve exact technical terms) "
    "while keeping the semantic meaning, scope, and all details 100% identical. "
    "Do NOT add new requirements or change intent. Output ONLY the compressed prompt text."
)


def split_leading_commands(prompt: str) -> tuple[str, str]:
    """Separate leading slash commands (e.g. '/plan /grill-me') from the prompt body."""
    raw = (prompt or "").strip()
    if not raw.startswith("/"):
        return "", raw
    match = _LEADING_CMD_RE.match(raw)
    if not match:
        return "", raw
    cmds = " ".join(match.group(1).split())
    body = match.group(2).strip()
    return cmds, body


def _extract_service_text(payload: Any) -> str:
    """Extract generated text from HA /api/services/omniroute/execute_ai_task?return_response."""
    if not isinstance(payload, dict):
        return ""
    sr = payload.get("service_response")
    if isinstance(sr, dict):
        for key in ("response", "text", "result", "content", "output"):
            val = sr.get(key)
            if isinstance(val, str) and val.strip():
                return val.strip()
    for key in ("response", "text", "result", "content"):
        val = payload.get(key)
        if isinstance(val, str) and val.strip():
            return val.strip()
    return ""


async def check_omniroute_available(http_client: aiohttp.ClientSession) -> bool:
    """Check whether ha-omniroute's execute_ai_task service is registered in Home Assistant."""
    token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    if not token:
        return False
    url = "http://supervisor/core/api/services"
    try:
        async with http_client.get(
            url,
            headers={"Authorization": f"Bearer {token}"},
            timeout=aiohttp.ClientTimeout(total=5),
        ) as resp:
            if resp.status != 200:
                return False
            services = await resp.json()
            if isinstance(services, list):
                for entry in services:
                    if isinstance(entry, dict) and entry.get("domain") == "omniroute":
                        svc_map = entry.get("services") or {}
                        if "execute_ai_task" in svc_map:
                            return True
    except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
        logger.debug("OmniRoute availability check failed: %s", exc)
    return False


async def prefilter_prompt(
    http_client: aiohttp.ClientSession,
    prompt: str,
    *,
    mode: str = "new_chat",
    model: str = "auto/smart",
    repo_path: str = "",
) -> dict[str, Any]:
    """Optimize or compress a prompt via native ha-omniroute (omniroute.execute_ai_task)."""
    original = (prompt or "").strip()
    if not original:
        return {"ok": True, "optimized": "", "original": "", "applied": False, "mode": mode, "model": model}

    cmds, body = split_leading_commands(original)
    if not body:
        # Pure slash command (e.g. "/compact") — pass through untouched
        return {"ok": True, "optimized": original, "original": original, "applied": False, "mode": mode, "model": model}

    token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
    if not token:
        return {
            "ok": False,
            "optimized": original,
            "original": original,
            "applied": False,
            "mode": mode,
            "model": model,
            "error": "supervisor_token_missing",
        }

    is_new = mode != "compress"
    system_prompt = _SYSTEM_NEW_CHAT if is_new else _SYSTEM_COMPRESS
    user_payload = f"Target repo: {repo_path}\nRaw prompt:\n{body}" if (is_new and repo_path) else body

    url = "http://supervisor/core/api/services/omniroute/execute_ai_task?return_response"
    req_body = {
        "prompt": user_payload,
        "model": model or "auto/smart",
        "temperature": 0.1,
        "max_tokens": 1024,
        "system_prompt": system_prompt,
    }
    try:
        async with http_client.post(
            url,
            json=req_body,
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
            timeout=aiohttp.ClientTimeout(total=20),
        ) as resp:
            if resp.status != 200:
                err_txt = await resp.text()
                logger.warning("ha-omniroute prefilter HTTP %s: %s", resp.status, err_txt[:200])
                return {
                    "ok": False,
                    "optimized": original,
                    "original": original,
                    "applied": False,
                    "mode": mode,
                    "model": model,
                    "error": f"http_{resp.status}",
                }
            data = await resp.json()
            optimized_body = _extract_service_text(data)
            if not optimized_body:
                return {
                    "ok": False,
                    "optimized": original,
                    "original": original,
                    "applied": False,
                    "mode": mode,
                    "model": model,
                    "error": "empty_response",
                }
            final_prompt = f"{cmds} {optimized_body}".strip() if cmds else optimized_body
            return {
                "ok": True,
                "optimized": final_prompt,
                "original": original,
                "applied": final_prompt != original,
                "mode": mode,
                "model": model,
                "commands": cmds.split() if cmds else [],
            }
    except (aiohttp.ClientError, TimeoutError, ValueError) as exc:
        logger.warning("ha-omniroute prefilter failed: %s", exc)
        return {
            "ok": False,
            "optimized": original,
            "original": original,
            "applied": False,
            "mode": mode,
            "model": model,
            "error": str(exc),
        }
