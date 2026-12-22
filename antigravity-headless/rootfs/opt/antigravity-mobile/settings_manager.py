"""Read and change Antigravity (`agy`) settings and add-on options for the Settings screen.

Three sources are covered:

* ``~/.gemini/antigravity-cli/settings.json`` — agy's own settings file. Only a
  known set of keys can be changed; every other key is preserved as-is.
* ``/data/options.json`` — the Home Assistant add-on options. Changes are sent to
  the Supervisor API (``POST /addons/self/options``) so HA stays the source of truth.
* The ``agy`` CLI — MCP servers, plugins, saved conversations, remote control,
  version/update and sign-out. Every call is an allow-listed argument list; no shell.
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
from collections.abc import Awaitable
from pathlib import Path
from typing import Any

from settings_helpers import (
    _NAME_RE,
    ADDON_OPTION_TYPES,
    CONVERSATION_AGES,
    HA_ONLY_ADDON_OPTIONS,
    MAX_LIST_ITEMS,
    HttpPoster,
    Runner,
    SettingsError,
    _clean_output,
    _mask_url,
    _parse_table,
    _skill_description,
    _validate_path_list,
    _validate_rules,
    apply_agy_settings_patch,
    build_mcp_add_args,
    merge_addon_options,
    read_harness_info,
    write_json_atomic,
)

logger = logging.getLogger("antigravity.settings")

__all__ = [
    "ADDON_OPTION_TYPES",
    "CONVERSATION_AGES",
    "HA_ONLY_ADDON_OPTIONS",
    "MAX_LIST_ITEMS",
    "HttpPoster",
    "Runner",
    "SettingsError",
    "SettingsManager",
    "_clean_output",
    "_mask_url",
    "_parse_table",
    "_skill_description",
    "_validate_path_list",
    "_validate_rules",
]


class SettingsManager:
    """Manages agy CLI settings, HA add-on options, harness info, and CLI actions."""

    def __init__(
        self,
        *,
        home: str | Path | None = None,
        options_path: str | Path = "/data/options.json",
        agy_command: list[str] | None = None,
        env: dict[str, str] | None = None,
        supervisor_url: str = "http://supervisor",
        supervisor_token: str | None = None,
        runner: Runner | None = None,
        http_post: HttpPoster | None = None,
    ) -> None:
        self.home = Path(home) if home is not None else Path(os.environ.get("HOME") or Path.home())
        self.options_path = Path(options_path)
        self.agy_command = list(agy_command) if agy_command else ["agy"]
        self.env = env
        self.supervisor_url = supervisor_url.rstrip("/")
        self.supervisor_token = (
            supervisor_token if supervisor_token is not None else os.environ.get("SUPERVISOR_TOKEN", "").strip()
        )
        self._runner = runner or self._default_runner
        self._http_post = http_post or self._default_http_post
        self._lock = asyncio.Lock()

    @property
    def agy_settings_path(self) -> Path:
        return self.home / ".gemini" / "antigravity-cli" / "settings.json"

    @property
    def config_dir(self) -> Path:
        return self.home / ".gemini" / "config"

    def _read_agy_raw(self) -> dict[str, Any]:
        try:
            data = json.loads(self.agy_settings_path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except FileNotFoundError:
            return {}
        except (OSError, json.JSONDecodeError) as exc:
            raise SettingsError(f"Could not read {self.agy_settings_path}: {exc}") from exc

    def agy_settings(self) -> dict[str, Any]:
        raw = self._read_agy_raw()
        perms = raw.get("permissions") if isinstance(raw.get("permissions"), dict) else {}
        allow = perms.get("allow") if isinstance(perms.get("allow"), list) else []

        def str_list(v: Any) -> list[str]:
            return [str(x) for x in v] if isinstance(v, list) else []

        return {
            "model": str(raw.get("model") or ""),
            "effort": str(raw.get("effort") or ""),
            "mode": str(raw.get("mode") or ""),
            "runningLightSpeed": str(raw.get("runningLightSpeed") or ""),
            "allowNonWorkspaceAccess": bool(raw.get("allowNonWorkspaceAccess", False)),
            "disableTelemetry": bool(raw.get("disableTelemetry", False)),
            "autoCompact": raw.get("autoCompact", True),
            "additionalDirectories": str_list(raw.get("additionalDirectories")),
            "trustedWorkspaces": str_list(raw.get("trustedWorkspaces")),
            "disallowedTools": str_list(raw.get("disallowedTools")),
            "permissionsAllow": [str(x) for x in allow],
            "colorScheme": str(raw.get("colorScheme") or ""),
            "enableTerminalSandbox": raw.get("enableTerminalSandbox", None),
        }

    def update_agy_settings(self, patch: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(patch, dict) or not patch:
            raise SettingsError("Nothing to change")
        data = self._read_agy_raw()
        apply_agy_settings_patch(data, patch)
        self._write_json_atomic(self.agy_settings_path, data)
        return self.agy_settings()

    @staticmethod
    def _write_json_atomic(path: Path, data: dict[str, Any]) -> None:
        write_json_atomic(path, data)

    def _read_options_raw(self) -> dict[str, Any]:
        try:
            data = json.loads(self.options_path.read_text(encoding="utf-8"))
            return data if isinstance(data, dict) else {}
        except FileNotFoundError:
            return {}
        except (OSError, json.JSONDecodeError) as exc:
            logger.warning("Could not read add-on options %s: %s", self.options_path, exc)
            return {}

    def addon_options(self) -> dict[str, Any]:
        raw = self._read_options_raw()
        out: dict[str, Any] = {}
        for key in ADDON_OPTION_TYPES:
            if key == "gemini_api_key":
                out["gemini_api_key_set"] = bool(str(raw.get(key) or "").strip())
            elif key in raw:
                out[key] = raw[key]
        out["available"] = bool(raw) and bool(self.supervisor_token)
        return out

    async def update_addon_options(self, patch: dict[str, Any]) -> dict[str, Any]:
        if not isinstance(patch, dict) or not patch:
            raise SettingsError("Nothing to change")
        if not self.supervisor_token:
            raise SettingsError("Add-on options can only be changed when running inside Home Assistant")
        current = self._read_options_raw()
        merged = merge_addon_options(current, patch)
        status, body = await self._http_post("/addons/self/options", {"options": merged})
        if status != 200:
            msg = body.get("message") if isinstance(body, dict) else None
            raise SettingsError(f"Supervisor refused the change: {msg or status}")
        try:
            self._write_json_atomic(self.options_path, merged)
        except OSError as exc:
            logger.debug("Could not refresh %s locally: %s", self.options_path, exc)
        return self.addon_options()

    async def restart_addon(self) -> None:
        if not self.supervisor_token:
            raise SettingsError("Restarting the add-on needs the Home Assistant Supervisor")
        status, body = await self._http_post("/addons/self/restart", None)
        if status != 200:
            msg = body.get("message") if isinstance(body, dict) else None
            raise SettingsError(f"Supervisor could not restart the add-on: {msg or status}")

    async def _default_http_post(self, path: str, payload: dict[str, Any] | None) -> tuple[int, Any]:
        import aiohttp

        headers = {"Authorization": f"Bearer {self.supervisor_token}"}
        timeout = aiohttp.ClientTimeout(total=30)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.post(f"{self.supervisor_url}{path}", json=payload or {}, headers=headers) as resp:
                try:
                    body = await resp.json(content_type=None)
                except Exception as exc:
                    logger.debug("Supervisor response for %s was not JSON: %s", path, exc)
                    body = {"message": (await resp.text())[:500]}
                return resp.status, body

    def harness(self) -> dict[str, Any]:
        return read_harness_info(self.config_dir)

    async def _default_runner(self, args: list[str], timeout: float) -> tuple[int, str, str]:
        env = os.environ.copy()
        if self.env:
            env.update(self.env)
        try:
            proc = await asyncio.create_subprocess_exec(
                *args,
                stdin=asyncio.subprocess.DEVNULL,
                stdout=asyncio.subprocess.PIPE,
                stderr=asyncio.subprocess.PIPE,
                env=env,
            )
        except FileNotFoundError as exc:
            raise SettingsError(f"agy is not installed ({args[0]} not found)") from exc
        try:
            out_b, err_b = await asyncio.wait_for(proc.communicate(), timeout=timeout)
        except TimeoutError as exc:
            proc.kill()
            await proc.wait()
            raise SettingsError(f"agy {' '.join(args[1:3])} timed out") from exc
        return (
            proc.returncode or 0,
            out_b.decode("utf-8", errors="replace"),
            err_b.decode("utf-8", errors="replace"),
        )

    async def _agy(self, *args: str, timeout: float = 20.0) -> str:
        rc, out, err = await self._runner([*self.agy_command, *args], timeout)
        out_c, err_c = _clean_output(out), _clean_output(err)
        if rc != 0:
            raise SettingsError(err_c or out_c or f"agy {' '.join(args)} failed (exit {rc})")
        return out_c

    async def cli_version(self) -> str:
        out = await self._agy("--version", timeout=10)
        return out.splitlines()[0].strip() if out else ""

    async def mcp_servers(self) -> list[dict[str, Any]]:
        out = await self._agy("mcp", "list")
        servers = []
        for row in _parse_table(out):
            target = row.get("command/url") or row.get("url") or row.get("command") or ""
            kind = row.get("type", "")
            servers.append(
                {
                    "name": row.get("name", ""),
                    "type": kind,
                    "enabled": row.get("status", "").lower() == "enabled",
                    "target": _mask_url(target) if kind == "http" else target,
                }
            )
        return servers

    async def plugins(self) -> list[dict[str, Any]]:
        out = await self._agy("plugin", "list", "--json")
        try:
            data = json.loads(out or "[]")
        except json.JSONDecodeError:
            return []
        if isinstance(data, dict):
            data = data.get("plugins") or []
        items = []
        for p in data if isinstance(data, list) else []:
            if not isinstance(p, dict):
                continue
            enabled = p.get("enabled")
            if enabled is None:
                enabled = not bool(p.get("disabled", False))
            items.append(
                {
                    "name": str(p.get("name") or p.get("id") or ""),
                    "version": str(p.get("version") or ""),
                    "source": str(p.get("source") or p.get("marketplace") or p.get("path") or ""),
                    "description": str(p.get("description") or "")[:300],
                    "enabled": bool(enabled),
                }
            )
        return [p for p in items if p["name"]]

    async def conversations(self) -> dict[str, Any]:
        out = await self._agy("conversations", "list", "--limit", "1")
        m = re.search(r"Saved conversations:\s*(\d+)\s*\(total\s*([^)]+)\)", out)
        if not m:
            return {"count": 0, "size": ""}
        return {"count": int(m.group(1)), "size": m.group(2).strip()}

    async def remote_control(self) -> dict[str, Any]:
        status = ""
        name = ""
        try:
            out = await self._agy("remote-control", "status", timeout=8)
            for line in out.splitlines():
                if line.lower().startswith("daemon status:"):
                    status = line.split(":", 1)[1].strip().lower()
                elif line.lower().startswith("instance name:"):
                    name = re.sub(r"\s*\(.*\)$", "", line.split(":", 1)[1].strip())
        except SettingsError as exc:
            logger.debug("remote-control status unavailable: %s", exc)
        tmux_active = False
        try:
            proc = await asyncio.create_subprocess_exec(
                "tmux",
                "has-session",
                "-t",
                "agy",
                stdout=asyncio.subprocess.DEVNULL,
                stderr=asyncio.subprocess.DEVNULL,
            )
            tmux_active = (await proc.wait()) == 0
        except OSError as exc:
            logger.debug("tmux check unavailable: %s", exc)
        addon_rc = bool(self.addon_options().get("auto_start_remote_control", False))
        active = status == "active" or tmux_active
        return {
            "active": active,
            "configured": addon_rc,
            "status": "active" if active else (status or ("configured" if addon_rc else "inactive")),
            "instance": name or ("tmux:agy" if tmux_active else ""),
        }

    async def run_action(self, action: str, args: dict[str, Any] | None = None) -> str:
        """Run one allow-listed change. Returns a short message for the UI."""
        args = args or {}

        def name_arg() -> str:
            name = str(args.get("name") or "").strip()
            if not _NAME_RE.match(name):
                raise SettingsError("Names can use letters, numbers, dot, dash and underscore")
            return name

        async with self._lock:
            if action in ("mcp_enable", "mcp_disable", "mcp_remove"):
                name = name_arg()
                verb = action.split("_", 1)[1]
                await self._agy("mcp", verb, name)
                return {"enable": f"Enabled {name}", "disable": f"Disabled {name}", "remove": f"Removed {name}"}[verb]

            if action == "mcp_add":
                name = name_arg()
                cli = build_mcp_add_args(
                    name, args, enable_terminal_tab=self._read_options_raw().get("enable_terminal_tab")
                )
                await self._agy(*cli, timeout=30)
                return f"Added {name}"

            if action in ("plugin_enable", "plugin_disable", "plugin_uninstall"):
                name = name_arg()
                verb = action.split("_", 1)[1]
                await self._agy("plugin", verb, name, timeout=60)
                return {"enable": f"Enabled {name}", "disable": f"Disabled {name}", "uninstall": f"Uninstalled {name}"}[
                    verb
                ]

            if action == "plugin_install":
                path = str(args.get("path") or "").strip()
                if not path.startswith("/") or not Path(path).is_dir():
                    raise SettingsError("Enter the absolute path of a plugin folder")
                out = await self._agy("plugin", "install", path, timeout=120)
                return out.splitlines()[-1] if out else "Plugin installed"

            if action == "conversations_compact":
                out = await self._agy("conversations", "compact", "--yes", timeout=300)
                return out.splitlines()[-1] if out else "Compacted idle conversations"

            if action == "conversations_clean":
                age = str(args.get("olderThan") or "")
                if age not in CONVERSATION_AGES:
                    raise SettingsError("Pick how old conversations must be")
                out = await self._agy("conversations", "clean", "--older-than", age, "--yes", timeout=300)
                return out.splitlines()[-1] if out else f"Deleted conversations older than {age}"

            if action in ("remote_start", "remote_stop"):
                verb = action.split("_", 1)[1]
                await self._agy("remote-control", verb, timeout=60)
                return "Remote control started" if verb == "start" else "Remote control stopped"

            if action in ("cli_update", "cli_force_update"):
                from cli_capabilities import invalidate_capabilities_cache

                if action == "cli_force_update":
                    proc = await asyncio.create_subprocess_exec(
                        "bash",
                        "-c",
                        "curl -fsSL https://antigravity.google/cli/install.sh | bash -s -- --dir /usr/local/bin && chmod +x /usr/local/bin/agy",
                        stdout=asyncio.subprocess.PIPE,
                        stderr=asyncio.subprocess.STDOUT,
                        env={**os.environ, **(self.env or {})},
                    )
                    stdout_b, _ = await asyncio.wait_for(proc.communicate(), timeout=300)
                    out = (stdout_b or b"").decode("utf-8", errors="replace").strip()
                    if proc.returncode != 0:
                        raise SettingsError(out.splitlines()[-1] if out else "Force update failed")
                else:
                    out = await self._agy("update", timeout=300)
                invalidate_capabilities_cache()
                return out.splitlines()[-1] if out else "agy is up to date"

            if action == "logout":
                await self._agy("logout", timeout=30)
                return "Signed out"

            if action == "addon_restart":
                await self.restart_addon()
                return "Restarting the add-on"

        raise SettingsError(f"Unknown action: {action}")

    async def snapshot(self) -> dict[str, Any]:
        errors: dict[str, str] = {}

        async def safe(key: str, coro: Awaitable[Any], default: Any) -> Any:
            try:
                return await coro
            except Exception as exc:
                errors[key] = str(exc)[:500]
                return default

        version, mcp, plugins, convs, remote = await asyncio.gather(
            safe("version", self.cli_version(), ""),
            safe("mcp", self.mcp_servers(), []),
            safe("plugins", self.plugins(), []),
            safe("conversations", self.conversations(), {"count": 0, "size": ""}),
            safe("remote", self.remote_control(), {"active": False, "status": "unknown", "instance": ""}),
        )
        try:
            agy = self.agy_settings()
        except SettingsError as exc:
            errors["agy"] = str(exc)
            agy = {}
        active_email = ""
        oauth_file = Path(
            os.environ.get("AGY_OAUTH_FILE", str(self.home / ".gemini" / "antigravity-cli" / "antigravity-oauth-token"))
        )
        if oauth_file.is_file():
            try:
                oauth_data = json.loads(oauth_file.read_text(encoding="utf-8"))
                if isinstance(oauth_data, dict):
                    active_email = str(oauth_data.get("id_token_email") or "").strip()
            except (OSError, json.JSONDecodeError) as exc:
                logger.debug("Could not read active OAuth email from %s: %s", oauth_file, exc)
        return {
            "agy": agy,
            "addon": self.addon_options(),
            "harness": self.harness(),
            "version": version,
            "mcp": mcp,
            "plugins": plugins,
            "conversations": convs,
            "remote": remote,
            "active_account": active_email,
            "changelog_url": "https://antigravity.google/docs/changelog/?tab=cli",
            "errors": errors,
        }
