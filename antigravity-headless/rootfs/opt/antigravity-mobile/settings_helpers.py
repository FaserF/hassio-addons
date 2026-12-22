"""Validation, parsing, and filesystem helpers for SettingsManager."""

from __future__ import annotations

import json
import logging
import os
import re
import shlex
from collections.abc import Awaitable, Callable
from pathlib import Path
from typing import Any
from urllib.parse import urlsplit

logger = logging.getLogger("antigravity.settings")

_BEARER_TOKEN_RE = re.compile(r"(?i)(Bearer\s+)[^\s\"']+")
_ANSI_RE = re.compile(r"\x1b\[[0-9;?]*[A-Za-z]")
_NAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_.-]{0,63}$")
_RULE_RE = re.compile(r"^[a-z_]{2,40}\(.{0,900}\)$")
_ENV_RE = re.compile(r"^[A-Za-z_][A-Za-z0-9_]{0,63}=.{0,2000}$")
_HEADER_RE = re.compile(r"^[A-Za-z0-9-]{1,64}:\s?.{1,4000}$")
_SCHEME_RE = re.compile(r"^[A-Za-z0-9 _-]{1,40}$")

MAX_LIST_ITEMS = 500

# Add-on option keys and their types, mirroring config.yaml's schema.
ADDON_OPTION_TYPES: dict[str, Any] = {
    "auto_start_remote_control": bool,
    "auto_resume_tasks": bool,
    "working_directory": str,
    "execution_mode": ("default", "accept-edits", "auto", "turbo", "plan"),
    "allow_turbo_mode": bool,
    "enable_safety_hooks": bool,
    "auto_backup_before_edit": bool,
    "enable_ha_mcp": bool,
    "ha_mcp_url": str,
    "ha_mcp_token": str,
    "enable_terminal_tab": bool,
    "gemini_api_key": str,
}

# Security boundaries that must be opted into from Home Assistant's App Configuration tab.
HA_ONLY_ADDON_OPTIONS = {"allow_turbo_mode", "enable_terminal_tab"}

CONVERSATION_AGES = {"7d", "30d", "90d", "180d"}

Runner = Callable[[list[str], float], Awaitable[tuple[int, str, str]]]
HttpPoster = Callable[[str, dict[str, Any] | None], Awaitable[tuple[int, Any]]]


class SettingsError(ValueError):
    """A settings change was rejected (bad input or a failed CLI/Supervisor call)."""


def _clean_output(text: str) -> str:
    text = _ANSI_RE.sub("", text or "")
    return _BEARER_TOKEN_RE.sub(r"\1[REDACTED]", text).strip()


def _mask_url(url: str) -> str:
    """Show scheme, host and path, hiding query strings and long secret-looking path parts."""
    try:
        parts = urlsplit(url)
    except ValueError:
        return url
    if not parts.scheme or not parts.netloc:
        return url
    segments = []
    for seg in parts.path.split("/"):
        if len(seg) >= 20 and re.fullmatch(r"[A-Za-z0-9_\-]+", seg):
            segments.append("…")
        else:
            segments.append(seg)
    return f"{parts.scheme}://{parts.netloc}{'/'.join(segments)}"


def _validate_path_list(value: Any, field: str) -> list[str]:
    if not isinstance(value, list) or len(value) > MAX_LIST_ITEMS:
        raise SettingsError(f"{field} must be a list")
    out: list[str] = []
    for item in value:
        if not isinstance(item, str):
            raise SettingsError(f"{field} entries must be text")
        item = item.strip()
        if not item:
            continue
        if not item.startswith("/") or "\x00" in item or len(item) > 4096:
            raise SettingsError(f"{field}: '{item}' must be an absolute path")
        if item not in out:
            out.append(item)
    return out


def _validate_rules(value: Any) -> list[str]:
    if not isinstance(value, list) or len(value) > MAX_LIST_ITEMS:
        raise SettingsError("permissions.allow must be a list")
    out: list[str] = []
    for item in value:
        if not isinstance(item, str):
            raise SettingsError("Allow rules must be text")
        item = item.strip()
        if not item:
            continue
        if not _RULE_RE.match(item):
            raise SettingsError(f"'{item}' is not a rule. Use tool(pattern), e.g. command(ha core check).")
        if item not in out:
            out.append(item)
    return out


def _parse_table(text: str) -> list[dict[str, str]]:
    """Parse a CLI table whose columns are separated by two or more spaces."""
    lines = [ln for ln in _clean_output(text).splitlines() if ln.strip()]
    if not lines:
        return []
    header_idx = next((i for i, ln in enumerate(lines) if re.match(r"^\s*NAME\s{2,}", ln)), None)
    if header_idx is None:
        return []
    headers = [h.strip().lower() for h in re.split(r"\s{2,}", lines[header_idx].strip())]
    rows: list[dict[str, str]] = []
    for ln in lines[header_idx + 1 :]:
        cells = re.split(r"\s{2,}", ln.strip(), maxsplit=len(headers) - 1)
        if len(cells) < 2:
            continue
        rows.append({headers[i]: cells[i] for i in range(min(len(headers), len(cells)))})
    return rows


def _skill_description(skill_md: Path) -> str:
    try:
        text = skill_md.read_text(encoding="utf-8", errors="replace")[:4000]
    except OSError:
        return ""
    m = re.match(r"^---\s*\n(.*?)\n---", text, re.S)
    if not m:
        return ""
    for line in m.group(1).splitlines():
        if line.lower().startswith("description:"):
            return line.split(":", 1)[1].strip().strip("\"'")[:300]
    return ""


def write_json_atomic(path: Path, data: dict[str, Any]) -> None:
    """Atomically write JSON dict with 0o600 permissions."""
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(path.suffix + ".tmp")
    payload = json.dumps(data, indent=2) + "\n"
    fd = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(payload)
    except BaseException:
        tmp.unlink(missing_ok=True)
        raise
    os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def apply_agy_settings_patch(data: dict[str, Any], patch: dict[str, Any]) -> None:
    """Validate and apply an allowed patch dict to raw agy settings.json data."""
    for key, value in patch.items():
        if key == "model":
            if not isinstance(value, str) or len(value) > 200:
                raise SettingsError("model must be text")
            if value.strip():
                data["model"] = value.strip()
            else:
                data.pop("model", None)
        elif key in ("effort", "mode"):
            if not isinstance(value, str) or len(value) > 40:
                raise SettingsError(f"{key} must be a short string")
            if value.strip():
                data[key] = value.strip()
            else:
                data.pop(key, None)
        elif key in ("disableTelemetry", "autoCompact"):
            if not isinstance(value, bool):
                raise SettingsError(f"{key} must be true or false")
            data[key] = value
        elif key == "disallowedTools":
            if not isinstance(value, list) or not all(isinstance(x, str) for x in value):
                raise SettingsError("disallowedTools must be a list of tool names")
            data["disallowedTools"] = [x.strip() for x in value if x.strip()]
        elif key == "runningLightSpeed":
            if value in ("", None, False):
                data.pop("runningLightSpeed", None)
            elif value in ("fast", True):
                data["runningLightSpeed"] = "fast"
            else:
                raise SettingsError("runningLightSpeed can only be 'fast' or off")
        elif key == "allowNonWorkspaceAccess":
            if not isinstance(value, bool):
                raise SettingsError("allowNonWorkspaceAccess must be true or false")
            data["allowNonWorkspaceAccess"] = value
        elif key in ("additionalDirectories", "trustedWorkspaces"):
            data[key] = _validate_path_list(value, key)
        elif key == "permissionsAllow":
            raw_perms = data.get("permissions")
            perms: dict[str, Any] = dict(raw_perms) if isinstance(raw_perms, dict) else {}
            perms["allow"] = _validate_rules(value)
            data["permissions"] = perms
        elif key == "colorScheme":
            if not isinstance(value, str) or not _SCHEME_RE.match(value):
                raise SettingsError("colorScheme must be a short name like 'dark'")
            data["colorScheme"] = value
        elif key == "enableTerminalSandbox":
            raise SettingsError("The terminal sandbox stays off: Home Assistant OS blocks the namespaces it needs.")
        else:
            raise SettingsError(f"Unknown setting: {key}")


def merge_addon_options(current: dict[str, Any], patch: dict[str, Any]) -> dict[str, Any]:
    """Validate and merge a patch into current add-on options."""
    merged = dict(current)
    for key, value in patch.items():
        if key in HA_ONLY_ADDON_OPTIONS:
            raise SettingsError(
                f"{key} can only be changed in Home Assistant: Settings → Apps → Antigravity Mobile → Configuration"
            )
        kind = ADDON_OPTION_TYPES.get(key)
        if kind is None:
            raise SettingsError(f"Unknown add-on option: {key}")
        if kind is bool:
            if not isinstance(value, bool):
                raise SettingsError(f"{key} must be true or false")
        elif kind is str:
            if not isinstance(value, str) or len(value) > 4096:
                raise SettingsError(f"{key} must be text")
            value = value.strip()
            if key == "working_directory" and not value.startswith("/"):
                raise SettingsError("working_directory must be an absolute path")
        elif isinstance(kind, tuple):
            if value not in kind:
                raise SettingsError(f"{key} must be one of: {', '.join(kind)}")
            if key == "execution_mode" and value == "turbo" and not current.get("allow_turbo_mode"):
                raise SettingsError(
                    "execution_mode cannot be set to 'turbo' until allow_turbo_mode is enabled in "
                    "Home Assistant: Settings → Apps → Antigravity Mobile → Configuration"
                )
        merged[key] = value
    return merged


def read_harness_info(config_dir: Path) -> dict[str, Any]:
    """Read bundled skills, rules, and hooks metadata from config_dir."""
    skills: list[dict[str, str]] = []
    skills_dir = config_dir / "skills"
    if skills_dir.is_dir():
        for d in sorted(p for p in skills_dir.iterdir() if p.is_dir()):
            skills.append({"name": d.name, "description": _skill_description(d / "SKILL.md")})
    rules: list[str] = []
    rules_dir = config_dir / "rules"
    if rules_dir.is_dir():
        rules = sorted(p.stem for p in rules_dir.glob("*.md"))
    hooks: list[dict[str, Any]] = []
    hooks_file = config_dir / "hooks.json"
    if hooks_file.is_file():
        try:
            data = json.loads(hooks_file.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            logger.debug("Could not read hooks file %s: %s", hooks_file, exc)
            data = {}
        if isinstance(data, dict):
            for name, events in data.items():
                if not isinstance(events, dict):
                    continue
                evs = []
                for ev, entries in events.items():
                    matcher = ""
                    if isinstance(entries, list) and entries and isinstance(entries[0], dict):
                        matcher = str(entries[0].get("matcher") or "")
                    evs.append({"event": ev, "matcher": matcher})
                hooks.append({"name": str(name), "events": evs})
    return {"skills": skills, "rules": rules, "hooks": hooks}


def build_mcp_add_args(name: str, args: dict[str, Any], *, enable_terminal_tab: Any) -> list[str]:
    """Validate inputs and construct `agy mcp add ...` CLI arguments."""
    target = str(args.get("target") or "").strip()
    if not target:
        raise SettingsError("Enter a command or URL")
    cli: list[str] = ["mcp", "add"]
    for header in args.get("headers") or []:
        header = str(header).strip()
        if header:
            if not _HEADER_RE.match(header):
                raise SettingsError(f"Header '{header}' should look like Name: value")
            cli += ["--header", header]
    for env in args.get("env") or []:
        env = str(env).strip()
        if env:
            if not _ENV_RE.match(env):
                raise SettingsError(f"Environment entry '{env}' should look like KEY=value")
            cli += ["--env", env]
    if target.startswith(("http://", "https://")):
        cli += [name, target]
    else:
        if enable_terminal_tab is False:
            raise SettingsError(
                "Local stdio MCP servers require enable_terminal_tab to be enabled in "
                "Home Assistant: Settings → Apps → Antigravity Mobile → Configuration"
            )
        try:
            parts = shlex.split(target)
        except ValueError as exc:
            raise SettingsError(f"Could not read the command: {exc}") from exc
        cli += [name, "--", *parts]
    return cli
