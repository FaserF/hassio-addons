"""Non-destructive ConfigFlow & OptionsFlow verifier for HA Dev Test Instance.

CRITICAL SAFETY:
Config entries inside HA Dev are synced from production. This module ONLY initiates
flows (`POST .../flow`) to inspect form/menu/placeholders/sections and IMMEDIATELY
aborts/deletes the flow (`DELETE .../flow/{flow_id}`) without ever submitting data
or mutating any config entry.
"""

from __future__ import annotations

import asyncio
import json
import re
from pathlib import Path
from typing import Any

from aiohttp import ClientSession, ClientTimeout

_PLACEHOLDER_RE = re.compile(r"\{([a-zA-Z0-9_]+)\}")


def _audit_translations(config_dir: Path, domain: str) -> dict[str, Any]:
    """Validate strings.json, translations/en.json, and translations/de.json."""
    comp_dir = config_dir / "custom_components" / domain
    result: dict[str, Any] = {
        "ok": True,
        "files": {},
        "issues": [],
    }
    if not comp_dir.is_dir():
        result["ok"] = False
        result["issues"].append(f"custom_components/{domain} not found")
        return result

    for rel in ("strings.json", "translations/en.json", "translations/de.json"):
        path = comp_dir / rel
        if not path.is_file():
            result["files"][rel] = {"exists": False}
            result["issues"].append(f"missing {rel}")
            result["ok"] = False
            continue
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            result["files"][rel] = {"exists": True, "valid_json": False}
            result["issues"].append(f"invalid JSON in {rel}: {exc}")
            result["ok"] = False
            continue

        user_step = ((data.get("config") or {}).get("step") or {}).get("user") or {}
        title = str(user_step.get("title") or "").strip()
        desc = str(user_step.get("description") or "").strip()
        has_banner = "{start_banner}" in desc or "{external_apis}" in desc
        placeholders = sorted(set(_PLACEHOLDER_RE.findall(desc)))
        result["files"][rel] = {
            "exists": True,
            "valid_json": True,
            "user_title": bool(title),
            "user_description": bool(desc),
            "has_dynamic_banner": has_banner,
            "user_placeholders": placeholders,
        }
        if not title:
            result["issues"].append(f"{rel}: empty config.step.user.title")
            result["ok"] = False
        if not desc:
            result["issues"].append(f"{rel}: empty config.step.user.description")
            result["ok"] = False

    return result


def _find_entry_ids(config_dir: Path, domain: str) -> list[str]:
    """Return enabled config entry IDs for domain from .storage/core.config_entries."""
    storage_file = config_dir / ".storage" / "core.config_entries"
    if not storage_file.is_file():
        return []
    try:
        payload = json.loads(storage_file.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []
    entries = (payload.get("data") or {}).get("entries") or []
    return [
        str(e.get("entry_id"))
        for e in entries
        if isinstance(e, dict)
        and e.get("domain") == domain
        and not e.get("disabled_by")
        and e.get("entry_id")
    ]


def _scan_flow_logs(config_dir: Path, domain: str) -> tuple[list[str], list[str]]:
    """Scan latest HA log section for domain errors/tracebacks and config_entry deprecations."""
    log_file = config_dir / "home-assistant.log"
    if not log_file.is_file():
        return [], []
    lines = log_file.read_text(encoding="utf-8", errors="replace").splitlines()
    start_idx = 0
    for idx, line in enumerate(lines):
        if "Starting Home Assistant" in line:
            start_idx = idx
    markers = (f"custom_components.{domain}", f"/{domain}/")
    errors: list[str] = []
    deprecations: list[str] = []
    in_trace = False
    for line in lines[start_idx:]:
        matched = any(m in line for m in markers)
        if matched and any(lvl in line for lvl in (" ERROR ", " CRITICAL ")):
            errors.append(line[:400])
            in_trace = True
        elif in_trace and (line.startswith(("Traceback", " ", "\t")) or matched):
            errors.append(line[:400])
        else:
            in_trace = False
        if matched and "config_entry" in line and "deprecat" in line.lower():
            deprecations.append(line[:400])
    return errors[-40:], deprecations[-20:]


def _summarize_schema(data_schema: Any) -> dict[str, Any]:
    """Summarize serialized HA voluptuous schema without leaking defaults/secrets."""
    if not isinstance(data_schema, list):
        return {"field_count": 0, "sections": [], "fields": []}
    sections: list[str] = []
    fields: list[str] = []
    for item in data_schema:
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "")
        if item.get("type") == "expandable":
            sections.append(name)
        else:
            fields.append(name)
    return {
        "field_count": len(fields),
        "sections": sections,
        "fields": fields[:40],
    }


async def _abort_flow(session: ClientSession, url: str, headers: dict[str, str]) -> None:
    """Best-effort delete/abort of an opened read-only flow."""
    try:
        async with session.delete(url, headers=headers) as _:
            return
    except Exception:  # noqa: BLE001
        return


async def _probe_config_flow(
    session: ClientSession, base: str, headers: dict[str, str], domain: str
) -> dict[str, Any]:
    """Open ConfigFlow user step read-only, record metadata, then immediately abort."""
    try:
        async with session.post(
            f"{base}/api/config/config_entries/flow",
            headers=headers,
            json={"handler": domain, "show_advanced_options": True},
        ) as resp:
            status = resp.status
            body = await resp.json(content_type=None)
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "error": f"{type(exc).__name__}: {exc}"}

    if not isinstance(body, dict):
        return {"ok": False, "status": status, "error": str(body)[:200]}

    flow_id = body.get("flow_id")
    if flow_id:
        await _abort_flow(
            session, f"{base}/api/config/config_entries/flow/{flow_id}", headers
        )

    flow_type = str(body.get("type") or "")
    placeholders = body.get("description_placeholders") or {}
    schema_info = _summarize_schema(body.get("data_schema"))
    ok = status == 200 and flow_type in ("form", "menu", "abort")
    return {
        "ok": ok,
        "status": status,
        "flow_type": flow_type,
        "step_id": body.get("step_id"),
        "reason": body.get("reason"),
        "menu_options": body.get("menu_options"),
        "placeholders_keys": sorted(placeholders.keys())
        if isinstance(placeholders, dict)
        else [],
        "has_start_banner": bool(
            isinstance(placeholders, dict) and placeholders.get("start_banner")
        ),
        "has_external_apis": bool(
            isinstance(placeholders, dict) and "external_apis" in placeholders
        ),
        **schema_info,
    }


async def _probe_options_flow(
    session: ClientSession, base: str, headers: dict[str, str], entry_id: str
) -> dict[str, Any]:
    """Open OptionsFlow init step read-only, record metadata, then immediately abort."""
    try:
        async with session.post(
            f"{base}/api/config/config_entries/options/flow",
            headers=headers,
            json={"handler": entry_id, "show_advanced_options": True},
        ) as resp:
            status = resp.status
            body = await resp.json(content_type=None)
    except Exception as exc:  # noqa: BLE001
        return {"ok": False, "entry_id": entry_id, "error": f"{type(exc).__name__}: {exc}"}

    if not isinstance(body, dict):
        return {"ok": False, "entry_id": entry_id, "status": status, "error": str(body)[:200]}

    flow_id = body.get("flow_id")
    if flow_id:
        await _abort_flow(
            session, f"{base}/api/config/config_entries/options/flow/{flow_id}", headers
        )

    flow_type = str(body.get("type") or "")
    schema_info = _summarize_schema(body.get("data_schema"))
    ok = status == 200 and flow_type in ("form", "menu")
    return {
        "ok": ok,
        "entry_id": entry_id,
        "status": status,
        "flow_type": flow_type,
        "step_id": body.get("step_id"),
        "menu_options": body.get("menu_options"),
        **schema_info,
    }


async def verify_flows(
    config_dir: Path,
    domain: str,
    ha_core_url: str,
    ha_token: str = "",
    *,
    test_options: bool = True,
) -> dict[str, Any]:
    """Run non-destructive ConfigFlow, OptionsFlow, translation & log checks for one domain."""
    translations = await asyncio.to_thread(_audit_translations, config_dir, domain)
    entry_ids = await asyncio.to_thread(_find_entry_ids, config_dir, domain)
    cfg_result: dict[str, Any] = {"skipped": True, "reason": "no_ha_token"}
    opt_result: dict[str, Any] = {"skipped": True, "reason": "no_ha_token"}

    if ha_token and ha_core_url:
        base = ha_core_url.rstrip("/")
        headers = {"Authorization": f"Bearer {ha_token}"}
        timeout = ClientTimeout(total=20)
        async with ClientSession(timeout=timeout) as session:
            cfg_result = await _probe_config_flow(session, base, headers, domain)
            if test_options and entry_ids:
                opt_result = await _probe_options_flow(
                    session, base, headers, entry_ids[0]
                )
            elif test_options:
                opt_result = {"skipped": True, "reason": "no_enabled_entry"}

    errors, deprecations = await asyncio.to_thread(_scan_flow_logs, config_dir, domain)
    cfg_ok = True if cfg_result.get("skipped") else bool(cfg_result.get("ok"))
    opt_ok = True if opt_result.get("skipped") else bool(opt_result.get("ok"))
    ok = translations["ok"] and cfg_ok and opt_ok and not errors
    return {
        "ok": ok,
        "domain": domain,
        "translations": translations,
        "config_flow": cfg_result,
        "options_flow": opt_result,
        "log_errors": errors,
        "deprecations": deprecations,
    }


async def verify_flows_batch(
    config_dir: Path,
    domains: list[str],
    ha_core_url: str,
    ha_token: str = "",
    *,
    test_options: bool = True,
) -> dict[str, Any]:
    """Run verify_flows across multiple domains (or all installed custom_components)."""
    results = []
    for dom in domains:
        results.append(
            await verify_flows(
                config_dir, dom, ha_core_url, ha_token, test_options=test_options
            )
        )
    passed = sum(1 for r in results if r["ok"])
    return {
        "ok": passed == len(results),
        "total": len(results),
        "passed": passed,
        "failed": len(results) - passed,
        "results": results,
    }
