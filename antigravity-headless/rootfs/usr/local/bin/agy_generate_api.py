#!/usr/bin/env python3
"""Ephemeral /api/generate, conversation compact & orphan pruning helpers (inspired by morhimi/ha-antigravity-app)."""

from __future__ import annotations

import json
import logging
import os
import shutil
import sqlite3
import subprocess
import threading
import urllib.request
import uuid
from pathlib import Path
from typing import Any

LOG = logging.getLogger("agy-generate-api")


def _parse_cli_json_output(raw: str) -> dict[str, Any]:
    """Strip any leading CLI banner/warning noise before the JSON object."""
    text = (raw or "").strip()
    if not text:
        return {}
    idx = text.find("{")
    if idx > 0:
        text = text[idx:]
    try:
        parsed = json.loads(text)
        return parsed if isinstance(parsed, dict) else {}
    except json.JSONDecodeError:
        return {"response": raw.strip()}


def prune_orphaned_summaries(cli_data_dir: Path) -> dict[str, int]:
    """Remove orphaned rows in conversation_summaries.db and annotations/ without backing .db files."""
    conv_dir = cli_data_dir / "conversations"
    valid_ids = {p.stem for p in conv_dir.glob("*.db")} if conv_dir.is_dir() else set()
    removed_rows = 0
    removed_ann = 0

    db_path = cli_data_dir / "conversation_summaries.db"
    if db_path.is_file():
        try:
            with sqlite3.connect(str(db_path), timeout=5) as conn:
                tables = [r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()]
                for tbl in tables:
                    cols = [c[1] for c in conn.execute(f"PRAGMA table_info({tbl})").fetchall()]
                    id_col = "conversation_id" if "conversation_id" in cols else ("id" if "id" in cols else None)
                    if not id_col:
                        continue
                    rows = conn.execute(f"SELECT {id_col} FROM {tbl}").fetchall()
                    stale = [r[0] for r in rows if r[0] and str(r[0]) not in valid_ids]
                    for sid in stale:
                        conn.execute(f"DELETE FROM {tbl} WHERE {id_col} = ?", (sid,))
                        removed_rows += 1
                conn.commit()
        except sqlite3.Error as exc:
            LOG.debug("Orphan DB prune skipped: %s", exc)

    ann_dir = cli_data_dir / "annotations"
    if ann_dir.is_dir():
        for fp in ann_dir.glob("*.pbtxt"):
            if fp.stem not in valid_ids:
                fp.unlink(missing_ok=True)
                removed_ann += 1

    return {"removed_summary_rows": removed_rows, "removed_annotations": removed_ann}


def _cleanup_ephemeral(cli_data_dir: Path, conv_id: str) -> None:
    if not conv_id:
        return
    if shutil.which("agy"):
        subprocess.run(
            ["agy", "conversations", "clean", "--yes", conv_id], capture_output=True, timeout=20, check=False
        )
    conv_dir = cli_data_dir / "conversations"
    for ext in (".db", ".db-wal", ".db-shm"):
        (conv_dir / f"{conv_id}{ext}").unlink(missing_ok=True)
    brain_dir = cli_data_dir / "brain" / conv_id
    if brain_dir.is_dir():
        shutil.rmtree(brain_dir, ignore_errors=True)
    (cli_data_dir / "annotations" / f"{conv_id}.pbtxt").unlink(missing_ok=True)


def run_generate(body: dict[str, Any], cli_data_dir: Path) -> tuple[int, dict[str, Any]]:
    """Run `agy --print --output-format json` synchronously or async with HA event callback."""
    prompt = str(body.get("prompt") or "").strip()
    if not prompt:
        return 400, {"error": "missing_prompt", "detail": "Field 'prompt' is required."}
    if not shutil.which("agy"):
        return 503, {"error": "cli_unavailable", "detail": "agy binary not found."}

    files = [str(f).strip() for f in (body.get("files") or []) if str(f).strip()]
    model = str(body.get("model") or "").strip()
    effort = str(body.get("effort") or "").strip()
    conv_id = str(body.get("conversation_id") or "").strip()
    import re as _re

    _safe_arg = _re.compile(r"^[A-Za-z0-9._:/-]+$")
    if model and not _safe_arg.match(model):
        return 400, {"error": "invalid_model", "detail": "Invalid model identifier."}
    if effort and not _safe_arg.match(effort):
        return 400, {"error": "invalid_effort", "detail": "Invalid effort value."}
    if conv_id and not _safe_arg.match(conv_id):
        return 400, {"error": "invalid_conversation_id", "detail": "Invalid conversation_id."}
    json_schema = body.get("json_schema")
    ephemeral = bool(body.get("ephemeral", not bool(conv_id)))
    disable_slash = bool(body.get("disable_slash_commands", True))
    timeout_s = max(10, min(600, int(body.get("timeout") or 120)))
    is_async = bool(body.get("async", False))
    event_type = str(body.get("event_type") or "antigravity_generate_completed").strip()
    request_id = str(body.get("request_id") or uuid.uuid4().hex[:12]).strip()

    full_prompt = prompt
    if files:
        file_list = "\n".join(f"- {f}" for f in files)
        full_prompt = f"Analyze the following attached file(s) directly using native vision/file reading:\n{file_list}\n\n{prompt}"

    cmd = ["agy", "--output-format", "json", "--print-timeout", f"{timeout_s}s"]
    if disable_slash:
        cmd.append("--disable-slash-commands")
    if model:
        cmd.extend(["--model", model])
    if effort:
        cmd.extend(["--effort", effort])
    if conv_id:
        cmd.extend(["--conversation", conv_id])
    if json_schema:
        schema_str = json.dumps(json_schema) if isinstance(json_schema, dict) else str(json_schema)
        cmd.extend(["--json-schema", schema_str])
    if any(f.startswith("/media") for f in files):
        cmd.extend(["--add-dir", "/media"])
    cmd.append(f"--print={full_prompt}")

    raw_cwd = str(body.get("cwd") or "").strip()
    run_cwd = raw_cwd if (raw_cwd and Path(raw_cwd).is_dir()) else None

    def _exec() -> tuple[int, dict[str, Any]]:
        try:
            res = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=timeout_s + 15,
                cwd=run_cwd,
                check=False,
            )
        except subprocess.TimeoutExpired:
            return 504, {"error": "timeout", "detail": f"Generation exceeded {timeout_s}s"}
        parsed = _parse_cli_json_output(res.stdout)
        err_txt = (res.stderr or "").strip()
        if "not found" in err_txt.lower() and conv_id:
            return 404, {"error": "conversation_not_found", "detail": err_txt}
        out_cid = str(parsed.get("conversation_id") or conv_id or "").strip()
        if ephemeral and out_cid:
            _cleanup_ephemeral(cli_data_dir, out_cid)
        resp_text = parsed.get("response")
        if resp_text in (None, ""):
            resp_text = parsed.get("result") or parsed.get("text") or ""
        resp_obj: dict[str, Any] = {
            "ok": res.returncode == 0,
            "response": resp_text,
            "conversation_id": None if ephemeral else (out_cid or None),
            "usage": parsed.get("usage", {}),
            "request_id": request_id,
        }
        if json_schema and isinstance(parsed.get("response"), str):
            try:
                resp_obj["structured"] = json.loads(parsed["response"])
            except json.JSONDecodeError:
                pass
        if res.returncode != 0:
            resp_obj["error"] = err_txt or parsed.get("status") or "generate_failed"
            return 500, resp_obj
        return 200, resp_obj

    if is_async:

        def _bg() -> None:
            code, payload = _exec()
            sup = os.environ.get("SUPERVISOR_TOKEN", "").strip()
            if sup and event_type:
                ev_payload = json.dumps({"status": code, "metadata": body.get("metadata") or {}, **payload}).encode(
                    "utf-8"
                )
                req = urllib.request.Request(
                    f"http://supervisor/core/api/events/{event_type}",
                    data=ev_payload,
                    headers={"Authorization": f"Bearer {sup}", "Content-Type": "application/json"},
                    method="POST",
                )
                try:
                    urllib.request.urlopen(req, timeout=8).close()
                except Exception as exc:  # noqa: BLE001
                    LOG.debug("Failed firing HA async generate event: %s", exc)

        threading.Thread(target=_bg, daemon=True, name=f"agy-gen-{request_id}").start()
        return 202, {"ok": True, "accepted": True, "request_id": request_id, "event_type": event_type}

    return _exec()


def sync_companion_mcp(payload: dict[str, Any], gemini_dir: Path) -> dict[str, Any]:
    """Update mcp_config.json with ha-mcphub and Paseo Add-on settings without clobbering user entries."""
    cfg_path = gemini_dir / "config" / "mcp_config.json"
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    data: dict[str, Any] = {}
    if cfg_path.is_file():
        try:
            loaded = json.loads(cfg_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                data = loaded
        except (OSError, json.JSONDecodeError):
            data = {}
    servers = data.setdefault("mcpServers", {})
    updated: list[str] = []

    for key, suffix in (("mcphub", "/mcp"), ("paseo", "/mcp")):
        item = payload.get(key)
        if not isinstance(item, dict):
            continue
        enabled = bool(item.get("enabled", False))
        url = str(item.get("url") or "").strip().rstrip("/")
        api_key = str(item.get("api_key") or "").strip()
        if not enabled or not url:
            if key in servers:
                servers.pop(key, None)
                updated.append(f"-{key}")
            continue
        entry: dict[str, Any] = {
            "disabled": False,
            "serverUrl": url if url.endswith(suffix) else f"{url}{suffix}",
        }
        if api_key:
            entry["headers"] = {"Authorization": f"Bearer {api_key}"}
        servers[key] = entry
        updated.append(key)

    tmp = cfg_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    os.chmod(tmp, 0o600)
    os.replace(tmp, cfg_path)
    return {"ok": True, "updated": updated, "servers": sorted(servers.keys())}
