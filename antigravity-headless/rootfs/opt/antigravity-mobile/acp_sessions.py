"""High-level ACP session listing, creation, loading, renaming, pinning, and deletion."""

from __future__ import annotations

import asyncio
import logging
import os
import time
from pathlib import Path
from typing import Any

from acp_models import _SESSION_ID_RE, SessionState

logger = logging.getLogger("antigravity.acp")


class ACPSessionsMixin:
    """Mixin implementing session CRUD and switching operations."""

    async def ensure_connected(self: Any) -> None:
        if not self.connected or not self._proc or self._proc.returncode is not None:
            await self.start()

    async def list_sessions(self: Any) -> list[dict[str, Any]]:
        await self.ensure_connected()
        merged: dict[str, dict[str, Any]] = {}
        for params in ({}, {"cwd": self.cwd}):
            try:
                res = await self._request("session/list", params, timeout=20.0)
                for item in res.get("sessions") or []:
                    if isinstance(item, dict):
                        sid = str(item.get("sessionId") or item.get("id") or "").strip()
                        if sid and sid not in merged:
                            merged[sid] = item
            except Exception as exc:
                logger.debug("session/list(%s) failed: %s", params, exc)
        if not merged:
            home_dir = Path((self.env or {}).get("HOME") or Path.home())
            conv_dir = home_dir / ".gemini" / "antigravity-cli" / "conversations"
            if conv_dir.is_dir():
                for fp in sorted(conv_dir.iterdir(), key=lambda p: p.stat().st_mtime, reverse=True)[:50]:
                    sid = fp.stem if fp.is_file() else fp.name
                    if _SESSION_ID_RE.match(sid) and sid not in merged:
                        merged[sid] = {"sessionId": sid, "cwd": self.cwd}
        return self._enrich_sessions(list(merged.values()))

    async def pin_session(self: Any, session_id: str, pinned: bool) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        meta = dict(self._session_meta.get(sid) or {})
        if pinned:
            meta["pinned"] = True
        else:
            meta.pop("pinned", None)
        if meta:
            self._session_meta[sid] = meta
        else:
            self._session_meta.pop(sid, None)
        self._save_session_meta()

        sessions = await self.list_sessions()
        await self._broadcast({"type": "sessions_list", "sessions": sessions})
        return sessions

    async def rename_session(self: Any, session_id: str, title: str) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        clean_title = " ".join((title or "").split())[:120]
        meta = dict(self._session_meta.get(sid) or {})
        if clean_title:
            meta["title"] = clean_title
        else:
            meta.pop("title", None)
        if meta:
            self._session_meta[sid] = meta
        else:
            self._session_meta.pop(sid, None)
        self._save_session_meta()

        sessions = await self.list_sessions()
        effective_title = clean_title
        if not effective_title:
            for s in sessions:
                if s.get("sessionId") == sid and s.get("title"):
                    effective_title = str(s["title"])
                    break
        if sid in self._session_states and effective_title:
            self._session_states[sid].title = effective_title
        if sid == self.active_session_id and effective_title:
            self.session_title = effective_title
            await self._broadcast({"type": "session_info", "title": effective_title, "sessionId": sid})
        await self._broadcast({"type": "sessions_list", "sessions": sessions})
        return sessions

    async def new_session(self: Any, mode_id: str | None = None) -> dict[str, Any]:
        async with self._session_lock:
            return await self._new_session_locked(mode_id=mode_id)

    async def _new_session_locked(self: Any, mode_id: str | None = None) -> dict[str, Any]:
        await self.ensure_connected()

        res = await self._request(
            "session/new",
            {"cwd": self.cwd, "mcpServers": []},
            timeout=30.0,
        )
        new_sid = res.get("sessionId")
        if new_sid:
            st = SessionState(session_id=new_sid, title="New Chat")
            self._session_states[new_sid] = st
            self.active_session_id = new_sid
        self.usage = {}
        self.session_title = "New Chat"
        self._apply_session_metadata(res, fallback_session_id=new_sid)
        self._prune_session_states()

        desired_mode = mode_id or self.default_mode
        if desired_mode and desired_mode != self.modes.get("currentModeId"):
            avail = {m.get("id") for m in self.modes.get("availableModes", [])}
            if desired_mode in avail:
                try:
                    await self.set_mode(desired_mode)
                except Exception as exc:
                    logger.warning("Failed to apply default mode %s: %s", desired_mode, exc)

        await self._apply_default_model()

        snap = self.snapshot()
        await self._broadcast({"type": "state_sync", "state": snap})
        return snap

    async def delete_session(self: Any, session_id: str) -> list[dict[str, Any]]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")

        async with self._session_lock:
            await self.ensure_connected()
            deleting_active = sid == self.active_session_id

            if sid in self._running_tasks:
                await self.cancel_turn(session_id=sid)

            if deleting_active or sid in self._running_tasks:
                session_caps = (
                    self.agent_capabilities.get("sessionCapabilities")
                    or self.agent_capabilities.get("session_capabilities")
                    or {}
                )
                if isinstance(session_caps, dict) and "close" in session_caps:
                    try:
                        await self._request("session/close", {"sessionId": sid}, timeout=10.0)
                    except Exception as exc:
                        logger.debug("session/close before delete ignored: %s", exc)

            self._session_states.pop(sid, None)
            self._unread_sessions.discard(sid)
            self._awaiting_input_sessions.discard(sid)
            if sid in self._session_meta:
                self._session_meta.pop(sid, None)
                self._save_session_meta()
            if deleting_active:
                self.active_session_id = None
                self.usage = {}
                self.session_title = "New Chat"

            cmd = [*self._default_clean_command(), sid]
            proc_env = os.environ.copy()
            if self.env:
                proc_env.update(self.env)

            try:
                proc = await asyncio.create_subprocess_exec(
                    *cmd,
                    stdout=asyncio.subprocess.PIPE,
                    stderr=asyncio.subprocess.PIPE,
                    env=proc_env,
                )
                stdout_b, stderr_b = await asyncio.wait_for(proc.communicate(), timeout=30.0)
            except TimeoutError as exc:
                raise RuntimeError("Timed out deleting conversation") from exc
            except FileNotFoundError as exc:
                raise RuntimeError(f"Delete command not found: {cmd[0]}") from exc

            if proc.returncode != 0:
                err_msg = (
                    stderr_b.decode("utf-8", errors="replace").strip()
                    or stdout_b.decode("utf-8", errors="replace").strip()
                    or f"Failed to delete conversation (exit {proc.returncode})"
                )
                if "not found" not in err_msg.lower():
                    raise RuntimeError(err_msg)
                logger.info("Conversation %s already missing from CLI store (%s); cleaning ghost entry.", sid, err_msg)

            self._purge_orphan_session_artifacts(sid)

            res_list = await self._request("session/list", {"cwd": self.cwd}, timeout=20.0)
            raw_sessions = res_list.get("sessions") or []

            if any(s.get("sessionId") == sid for s in raw_sessions) and not self.has_any_running:
                prev_active = self.active_session_id
                prev_title = self.session_title
                await self.restart()
                if prev_active and prev_active != sid:
                    st = SessionState(session_id=prev_active, title=prev_title or "Conversation")
                    self._session_states[prev_active] = st
                    self.active_session_id = prev_active
                    try:
                        self._loading_session_id = prev_active
                        res = await self._request(
                            "session/load",
                            {"sessionId": prev_active, "cwd": self.cwd, "mcpServers": []},
                            timeout=30.0,
                        )
                        self.session_title = prev_title
                        st.title = prev_title
                        self._apply_session_metadata(res, fallback_session_id=prev_active)
                    finally:
                        self._loading_session_id = None
                    await self._broadcast({"type": "state_sync", "state": self.snapshot()})
                res_list = await self._request("session/list", {"cwd": self.cwd}, timeout=20.0)
                raw_sessions = res_list.get("sessions") or []

            if any(s.get("sessionId") == sid for s in raw_sessions):
                self._session_meta[sid] = {"deleted": True}
                self._save_session_meta()
            elif sid in self._session_meta:
                self._session_meta.pop(sid, None)
                self._save_session_meta()

            sessions = self._enrich_sessions(raw_sessions)

            if deleting_active and not self.active_session_id:
                await self._new_session_locked()

            await self._broadcast({"type": "sessions_list", "sessions": sessions})
            return sessions

    async def load_session(self: Any, session_id: str, title: str | None = None) -> dict[str, Any]:
        sid = (session_id or "").strip()
        if not _SESSION_ID_RE.match(sid):
            raise ValueError("Invalid session ID")
        session_id = sid
        async with self._session_lock:
            await self.ensure_connected()
            self._unread_sessions.discard(session_id)

            existing = self._session_states.get(session_id)
            custom_title = self._custom_title(session_id)
            if existing is not None:
                existing.last_accessed = time.time()
                if custom_title:
                    existing.title = custom_title
                elif title and existing.title in ("", "New Chat", "Conversation"):
                    existing.title = title
                self.active_session_id = session_id
                self.session_title = existing.title or title or "Conversation"
                self.usage = existing.usage
                if existing.modes:
                    self.modes = existing.modes
                if existing.models:
                    self.models = existing.models
                if existing.config_options:
                    self.config_options = existing.config_options
                self._prune_session_states()
                snap = self.snapshot()
                await self._broadcast({"type": "state_sync", "state": snap})
                return snap

            st = SessionState(session_id=session_id, title=custom_title or title or "Conversation")
            self._session_states[session_id] = st
            self.active_session_id = session_id
            self.session_title = st.title
            self.usage = {}
            self._loading_session_id = session_id
            try:
                res = await self._request(
                    "session/load",
                    {"sessionId": session_id, "cwd": self.cwd, "mcpServers": []},
                    timeout=90.0,
                )
                self._apply_session_metadata(res, fallback_session_id=session_id)
            except Exception:
                self._session_states.pop(session_id, None)
                raise
            finally:
                self._loading_session_id = None

            self._prune_session_states()
            snap = self.snapshot()
            await self._broadcast({"type": "state_sync", "state": snap})
            return snap
