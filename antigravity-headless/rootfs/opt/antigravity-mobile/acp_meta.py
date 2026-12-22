"""Session metadata persistence, artifacts, CLI info commands, and model defaults."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import shutil
import sqlite3
from pathlib import Path
from typing import Any

import artifacts as _artifacts
from acp_models import (
    _BEARER_TOKEN_RE,
    EFFORT_ALIASES,
    _truncate_str,
    default_base_command,
    match_config_option,
    parse_model_setting,
    resolve_meta_path,
    resolve_settings_path,
)

logger = logging.getLogger("antigravity.acp")


class ACPMetaMixin:
    """Mixin handling metadata persistence, artifacts, orphan cleanup, and CLI info."""

    _resolve_meta_path = staticmethod(resolve_meta_path)
    _resolve_settings_path = staticmethod(resolve_settings_path)
    _parse_model_setting = classmethod(lambda cls, setting: parse_model_setting(setting))
    _match_config_option = staticmethod(match_config_option)
    _default_base_command = staticmethod(default_base_command)

    def _read_default_model_setting(self: Any) -> str:
        try:
            if not self.settings_path.is_file():
                return ""
            data = json.loads(self.settings_path.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                return str(data.get("model") or "").strip()
        except Exception as exc:
            logger.debug("Failed reading default model from %s: %s", self.settings_path, exc)
        return ""

    async def _apply_default_model(self: Any) -> None:
        raw_setting = self._read_default_model_setting()
        if not raw_setting:
            return
        base_model, desired_effort = self._parse_model_setting(raw_setting)
        if not base_model:
            return

        cur_model, matched_model = self._match_config_option(self.config_options, "model", base_model)
        if matched_model is None and desired_effort is None:
            m = re.match(r"^(?P<base>.+?)-(?P<effort>low|medium|high|xhigh)$", base_model, re.IGNORECASE)
            if m:
                alt_base = m.group("base").strip()
                cur_model, matched_model = self._match_config_option(self.config_options, "model", alt_base)
                if matched_model is not None:
                    desired_effort = m.group("effort").lower()

        if matched_model and matched_model != cur_model:
            try:
                await self.set_config_option("model", matched_model)
            except Exception as exc:
                logger.warning("Failed to apply default model %s: %s", matched_model, exc)

        if desired_effort:
            cur_effort, matched_effort = self._match_config_option(
                self.config_options, "thought_level", desired_effort, aliases=EFFORT_ALIASES
            )
            if matched_effort and matched_effort != cur_effort:
                try:
                    await self.set_config_option("thought_level", matched_effort)
                except Exception as exc:
                    logger.warning("Failed to apply default effort %s: %s", matched_effort, exc)

    def _load_session_meta(self: Any) -> dict[str, dict[str, Any]]:
        try:
            if self.meta_path.is_file():
                loaded = json.loads(self.meta_path.read_text(encoding="utf-8"))
                if isinstance(loaded, dict):
                    return {str(k): dict(v) for k, v in loaded.items() if isinstance(v, dict)}
        except Exception as exc:
            logger.warning("Failed reading session metadata %s: %s", self.meta_path, exc)
        return {}

    def _save_session_meta(self: Any) -> None:
        try:
            self.meta_path.parent.mkdir(parents=True, exist_ok=True)
            tmp = self.meta_path.with_suffix(".tmp")
            payload = json.dumps(self._session_meta, indent=2) + "\n"
            fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
            try:
                with os.fdopen(fd, "w", encoding="utf-8") as f:
                    f.write(payload)
            except BaseException:
                tmp.unlink(missing_ok=True)
                raise
            os.chmod(tmp, 0o600)
            os.replace(tmp, self.meta_path)
        except Exception as exc:
            logger.warning("Failed saving session metadata %s: %s", self.meta_path, exc)

    def list_artifacts(self: Any, session_id: str | None = None) -> dict[str, Any]:
        sid = (session_id or self.active_session_id or "").strip()
        return _artifacts.list_artifacts(sid, env=self.env)

    def read_artifact(self: Any, name: str, session_id: str | None = None) -> dict[str, Any]:
        sid = (session_id or self.active_session_id or "").strip()
        return _artifacts.read_artifact(sid, name, env=self.env)

    def resolve_artifact_image(self: Any, session_id: str, name: str) -> tuple[Path, str]:
        return _artifacts.resolve_artifact_image(session_id, name, env=self.env)

    def _custom_title(self: Any, session_id: str | None) -> str | None:
        if not session_id:
            return None
        meta = self._session_meta.get(session_id)
        if not meta:
            return None
        title = str(meta.get("title") or "").strip()
        return title or None

    def _enrich_sessions(self: Any, sessions: list[dict[str, Any]]) -> list[dict[str, Any]]:
        enriched: list[dict[str, Any]] = []
        for s in sessions:
            item = dict(s)
            sid = str(item.get("sessionId") or "")
            meta = self._session_meta.get(sid) or {}
            if meta.get("deleted") is True and sid != self.active_session_id and sid not in self._running_tasks:
                continue
            custom_title = str(meta.get("title") or "").strip()
            if custom_title:
                item["title"] = custom_title
            item["pinned"] = bool(meta.get("pinned", False))
            enriched.append(item)
        enriched.sort(key=lambda s: 0 if s.get("pinned") else 1)
        return enriched

    def _purge_orphan_session_artifacts(self: Any, session_id: str) -> None:
        """Remove leftover brain/annotation/summary-DB entries when the conversation file is gone."""
        home_dir = Path((self.env or {}).get("HOME") or Path.home())
        base = home_dir / ".gemini" / "antigravity-cli"
        conv_dir = base / "conversations"
        if not base.is_dir():
            return
        if (conv_dir / f"{session_id}.db").exists() or (conv_dir / f"{session_id}.pb").exists():
            return

        brain_dir = base / "brain" / session_id
        if brain_dir.is_dir():
            shutil.rmtree(brain_dir, ignore_errors=True)

        ann_dir = base / "annotations"
        if ann_dir.is_dir():
            for p in ann_dir.glob(f"{session_id}*"):
                try:
                    if p.is_dir():
                        shutil.rmtree(p, ignore_errors=True)
                    else:
                        p.unlink(missing_ok=True)
                except Exception as exc:
                    logger.debug("Failed removing orphan annotation %s: %s", p, exc)

        summary_db = base / "conversation_summaries.db"
        if summary_db.is_file():
            try:
                with sqlite3.connect(str(summary_db), timeout=2.0) as con:
                    for sql in (
                        "DELETE FROM conversation_summaries WHERE conversation_id = ?",
                        "DELETE FROM conversations_fts WHERE conversation_id = ?",
                        "DELETE FROM conversation_parents WHERE conversation_id = ? OR parent_id = ?",
                    ):
                        try:
                            params = (session_id, session_id) if sql.count("?") == 2 else (session_id,)
                            con.execute(sql, params)
                        except sqlite3.Error as exc:
                            logger.debug("Orphan summary table cleanup skipped for %s: %s", session_id, exc)
                    con.commit()
            except Exception as exc:
                logger.debug("Orphan summary DB cleanup skipped for %s: %s", session_id, exc)

    def _build_command(self: Any) -> list[str]:
        cmd = list(self._base_command)
        if self._turbo_active and "--dangerously-skip-permissions" not in cmd:
            cmd.append("--dangerously-skip-permissions")
        return cmd

    def _agy_binary(self: Any) -> str:
        return self.command[0] if self.command and os.path.basename(self.command[0]) == "agy" else "agy"

    def _default_clean_command(self: Any) -> list[str]:
        if self.clean_command is not None:
            return list(self.clean_command)
        return [self._agy_binary(), "conversations", "clean", "--yes"]

    async def run_cli_info(self: Any, command_name: str, *, cli_prefix: list[str] | None = None) -> dict[str, Any]:
        """Run an allow-listed read-only `agy` info command and redact bearer tokens."""
        cmd_key = (command_name or "").strip().lower()
        allowed: dict[str, list[str]] = {
            "usage": ["usage", "--json"],
            "mcp": ["mcp", "list"],
            "plugins": ["plugin", "list"],
            "changelog": ["changelog"],
        }
        if cmd_key not in allowed:
            raise ValueError(f"Unsupported CLI info command: {command_name}")

        prefix = list(cli_prefix) if cli_prefix is not None else [self._agy_binary()]
        full_cmd = [*prefix, *allowed[cmd_key]]
        proc_env = os.environ.copy()
        if self.env:
            proc_env.update(self.env)

        try:
            proc = await asyncio.create_subprocess_exec(
                *full_cmd,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=proc_env,
            )
            stdout_b, stderr_b = await asyncio.wait_for(proc.communicate(), timeout=20.0)
        except TimeoutError as exc:
            raise RuntimeError(f"Timed out running /{cmd_key}") from exc
        except FileNotFoundError as exc:
            raise RuntimeError(f"CLI binary not found: {full_cmd[0]}") from exc

        stdout_text = _BEARER_TOKEN_RE.sub(r"\1[REDACTED]", stdout_b.decode("utf-8", errors="replace").strip())
        stderr_text = _BEARER_TOKEN_RE.sub(r"\1[REDACTED]", stderr_b.decode("utf-8", errors="replace").strip())
        if proc.returncode != 0:
            raise RuntimeError(stderr_text or stdout_text or f"/{cmd_key} failed (exit {proc.returncode})")

        data: dict[str, Any] | None = None
        if cmd_key == "usage" and stdout_text.startswith("{"):
            try:
                parsed = json.loads(stdout_text)
                if isinstance(parsed, dict):
                    cmd_obj = parsed.get("command") or {}
                    data = cmd_obj.get("data") if isinstance(cmd_obj, dict) else None
                    if not data and "groups" in parsed:
                        data = parsed
                    if isinstance(parsed.get("response"), str) and parsed["response"].strip():
                        stdout_text = parsed["response"].strip()
            except json.JSONDecodeError:
                data = None

        if len(stdout_text) > 12_000:
            stdout_text = _truncate_str(stdout_text, 12_000)

        return {"command": cmd_key, "data": data, "text": stdout_text}
