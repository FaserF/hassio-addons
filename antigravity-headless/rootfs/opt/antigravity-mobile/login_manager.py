"""Async PTY manager for Google OAuth sign-in via `agy acp --login`."""

from __future__ import annotations

import asyncio
import logging
import os
import pty
import re
import shlex
import shutil
import subprocess
from collections.abc import Awaitable, Callable
from typing import Any

logger = logging.getLogger("antigravity.login")

ANSI_RE = re.compile(r"\x1b\[[0-9;?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\r")
OAUTH_URL_RE = re.compile(
    r"https://(?:accounts\.google\.com/o/oauth2/[^\s\"'<>]+|[^\s\"'<>]*oauth[^\s\"'<>]+)",
    re.IGNORECASE,
)


def Path_basename(cmd: str) -> str:
    return os.path.basename(cmd)


BroadcastFn = Callable[[dict[str, Any]], Awaitable[None]]
SuccessFn = Callable[[], Awaitable[None]]


class LoginManager:
    """Drives `agy acp --login` inside a PTY so mobile users can sign in natively."""

    def __init__(
        self,
        command: list[str] | None = None,
        env: dict[str, str] | None = None,
    ) -> None:
        self.command = command or self._default_command()
        self.env = env
        self._proc: subprocess.Popen[bytes] | None = None
        self._master_fd: int | None = None
        self._read_task: asyncio.Task[None] | None = None
        self._lock = asyncio.Lock()

        self.active: bool = False
        self.status: str = "idle"  # idle | starting | awaiting_code | verifying | success | error
        self.url: str = ""
        self.error: str = ""
        self._output_buffer: str = ""
        self._url_ready = asyncio.Event()
        self._exit_event = asyncio.Event()
        self._exit_code: int | None = None

    @staticmethod
    def _default_command() -> list[str]:
        raw = os.environ.get("AGY_LOGIN_CMD", "").strip()
        if raw:
            return shlex.split(raw)
        if shutil.which("agy-auth"):
            return ["agy-auth", "login", "--no-browser"]
        return ["agy", "acp", "--login"]

    @staticmethod
    def _build_command(
        base_cmd: list[str],
        *,
        alias: str | None = None,
        gcp: bool = False,
        project: str | None = None,
        region: str | None = None,
    ) -> list[str]:
        cmd = list(base_cmd)
        if cmd and Path_basename(cmd[0]) == "agy-auth":
            if alias:
                cmd.extend(["--alias", alias])
            if gcp and project:
                cmd.extend(["--gcp", "--project", project])
                if region:
                    cmd.extend(["--region", region])
        return cmd

    def snapshot(self) -> dict[str, Any]:
        return {
            "active": self.active,
            "status": self.status,
            "url": self.url,
            "error": self.error,
        }

    async def start(
        self,
        broadcast: BroadcastFn,
        *,
        alias: str | None = None,
        gcp: bool = False,
        project: str | None = None,
        region: str | None = None,
    ) -> dict[str, Any]:
        """Start `agy-auth login --no-browser` (with `agy acp --login` fallback)."""
        async with self._lock:
            await self._cleanup()
            self.active = True
            self.status = "starting"
            self.url = ""
            self.error = ""
            self._output_buffer = ""
            self._url_ready = asyncio.Event()
            self._exit_event = asyncio.Event()
            self._exit_code = None

            await broadcast({"type": "login_update", "login": self.snapshot()})

            master_fd, slave_fd = pty.openpty()
            proc_env = os.environ.copy()
            proc_env.setdefault("TERM", "dumb")
            # Prevent CLI from trying to auto-open a non-existent container browser
            proc_env["BROWSER"] = "true"
            proc_env.setdefault("AGY_AUTH_NO_UPDATE_CHECK", "1")
            if self.env:
                proc_env.update(self.env)

            cmd = self._build_command(self.command, alias=alias, gcp=gcp, project=project, region=region)
            try:
                self._proc = subprocess.Popen(
                    cmd,
                    stdin=slave_fd,
                    stdout=slave_fd,
                    stderr=slave_fd,
                    env=proc_env,
                    close_fds=True,
                )
            except FileNotFoundError:
                fallback = ["agy", "acp", "--login"]
                if cmd == fallback:
                    os.close(master_fd)
                    os.close(slave_fd)
                    self.active = False
                    self.status = "error"
                    self.error = f"Antigravity CLI not found ({cmd[0]})."
                    await broadcast({"type": "login_update", "login": self.snapshot()})
                    return self.snapshot()
                try:
                    logger.warning("Login command %s not found; falling back to agy acp --login", cmd[0])
                    self._proc = subprocess.Popen(
                        fallback,
                        stdin=slave_fd,
                        stdout=slave_fd,
                        stderr=slave_fd,
                        env=proc_env,
                        close_fds=True,
                    )
                except FileNotFoundError:
                    os.close(master_fd)
                    os.close(slave_fd)
                    self.active = False
                    self.status = "error"
                    self.error = "Neither agy-auth nor agy CLI found."
                    await broadcast({"type": "login_update", "login": self.snapshot()})
                    return self.snapshot()
            finally:
                try:
                    os.close(slave_fd)
                except OSError:
                    pass

            self._master_fd = master_fd
            self._read_task = asyncio.create_task(self._pump_pty(broadcast), name="agy-login-pty")

        # Wait up to 15s for the OAuth URL to appear (or process to exit early)
        wait_url = asyncio.create_task(self._url_ready.wait())
        wait_exit = asyncio.create_task(self._exit_event.wait())
        done, pending = await asyncio.wait(
            {wait_url, wait_exit},
            timeout=15.0,
            return_when=asyncio.FIRST_COMPLETED,
        )
        for t in pending:
            t.cancel()

        if not self.url and self.status == "starting":
            if self._exit_event.is_set() and self._exit_code == 0:
                self.active = False
                self.status = "success"
            else:
                cleaned = self._clean_output(self._output_buffer).strip()
                self.active = False
                self.status = "error"
                self.error = cleaned[-400:] if cleaned else "Timed out waiting for Google OAuth URL."
                await self._cleanup()
            await broadcast({"type": "login_update", "login": self.snapshot()})

        return self.snapshot()

    async def submit_code(
        self,
        code: str,
        broadcast: BroadcastFn,
        on_success: SuccessFn | None = None,
    ) -> dict[str, Any]:
        """Submit the pasted OAuth code or callback URL to the running login PTY."""
        trimmed = (code or "").strip().splitlines()[0].strip() if (code or "").strip() else ""
        if not trimmed or len(trimmed) > 4096:
            self.error = "Paste the authorization code or callback URL first."
            await broadcast({"type": "login_update", "login": self.snapshot()})
            return self.snapshot()

        if self._master_fd is None or not self._proc or self._proc.poll() is not None:
            self.active = False
            self.status = "error"
            self.error = "Sign-in session expired. Tap Start Sign-In again."
            await broadcast({"type": "login_update", "login": self.snapshot()})
            return self.snapshot()

        self.status = "verifying"
        self.error = ""
        await broadcast({"type": "login_update", "login": self.snapshot()})

        try:
            os.write(self._master_fd, (trimmed + "\n").encode("utf-8"))
        except OSError as exc:
            self.active = False
            self.status = "error"
            self.error = f"Failed to send code: {exc}"
            await self._cleanup()
            await broadcast({"type": "login_update", "login": self.snapshot()})
            return self.snapshot()

        try:
            await asyncio.wait_for(self._exit_event.wait(), timeout=25.0)
        except TimeoutError:
            self.active = False
            self.status = "error"
            self.error = "Timed out verifying the authorization code. Please try signing in again."
            await self._cleanup()
            await broadcast({"type": "login_update", "login": self.snapshot()})
            return self.snapshot()

        if self._exit_code == 0:
            self.active = False
            self.status = "success"
            self.url = ""
            self.error = ""
            await self._cleanup()
            await broadcast({"type": "login_update", "login": self.snapshot()})
            if on_success:
                await on_success()
        else:
            cleaned = self._clean_output(self._output_buffer).strip()
            lines = [ln.strip() for ln in cleaned.splitlines() if ln.strip()]
            err_tail = lines[-1] if lines else f"Sign-in failed (exit code {self._exit_code})."
            self.active = False
            self.status = "error"
            self.error = err_tail[:400]
            await self._cleanup()
            await broadcast({"type": "login_update", "login": self.snapshot()})

        return self.snapshot()

    async def cancel(self, broadcast: BroadcastFn | None = None) -> None:
        async with self._lock:
            await self._cleanup()
            self.active = False
            self.status = "idle"
            self.url = ""
            self.error = ""
        if broadcast:
            await broadcast({"type": "login_update", "login": self.snapshot()})

    async def _pump_pty(self, broadcast: BroadcastFn) -> None:
        loop = asyncio.get_running_loop()
        fd = self._master_fd
        proc = self._proc
        if fd is None or proc is None:
            return

        def _read_chunk() -> bytes:
            try:
                return os.read(fd, 4096)
            except OSError:
                return b""

        try:
            while True:
                chunk = await loop.run_in_executor(None, _read_chunk)
                if not chunk:
                    break
                text = chunk.decode("utf-8", errors="replace")
                self._output_buffer = (self._output_buffer + text)[-65536:]

                if not self.url:
                    cleaned = self._clean_output(self._output_buffer)
                    # Wait until a newline follows the URL so we never capture a partial chunk
                    m = OAUTH_URL_RE.search(cleaned)
                    if m and "\n" in cleaned[m.end() :]:
                        self.url = m.group(0).strip()
                        self.status = "awaiting_code"
                        self._url_ready.set()
                        await broadcast({"type": "login_update", "login": self.snapshot()})
        except asyncio.CancelledError:
            return
        finally:
            if proc.poll() is None:
                try:
                    self._exit_code = await loop.run_in_executor(None, proc.wait)
                except Exception:
                    self._exit_code = -1
            else:
                self._exit_code = proc.returncode
            self._exit_event.set()

    @staticmethod
    def _clean_output(raw: str) -> str:
        return ANSI_RE.sub("", raw)

    async def _cleanup(self) -> None:
        if self._read_task and not self._read_task.done():
            self._read_task.cancel()
        self._read_task = None

        if self._proc:
            proc = self._proc
            self._proc = None
            if proc.poll() is None:
                try:
                    proc.terminate()
                    proc.wait(timeout=2)
                except Exception:
                    try:
                        proc.kill()
                    except Exception:
                        pass

        if self._master_fd is not None:
            fd = self._master_fd
            self._master_fd = None
            try:
                os.close(fd)
            except OSError:
                pass
