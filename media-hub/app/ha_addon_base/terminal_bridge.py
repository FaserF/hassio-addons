"""Unified Terminal Adapter for FaserF add-ons (Paseo PTY/WS -> SSH -> VSCode fallback)."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(slots=True)
class TerminalTarget:
    """Normalized terminal backend discovered in Home Assistant Supervisor."""

    kind: str  # "paseo" | "ssh" | "vscode"
    name: str
    host: str
    port: int
    ws_url: str
    slug: str = ""
    available: bool = True


class TerminalBridge:
    """Discover and prioritize terminal backends for embedding and MCP interaction."""

    PRIORITY_ORDER: tuple[str, ...] = ("paseo", "ssh", "vscode")

    def __init__(self, companions: dict[str, dict[str, Any]]) -> None:
        self._companions = companions

    def discover_targets(self) -> list[TerminalTarget]:
        """Return ordered terminal targets from Supervisor companion discovery."""
        targets: list[TerminalTarget] = []

        paseo = self._companions.get("paseo") or self._companions.get("terminal_paseo")
        if isinstance(paseo, dict) and paseo:
            host = str(paseo.get("host") or "local-paseo")
            port = int(paseo.get("port") or 6767)
            targets.append(
                TerminalTarget(
                    kind="paseo",
                    name="Paseo PTY",
                    host=host,
                    port=port,
                    ws_url=f"ws://{host}:{port}/ws/terminal",
                    slug=str(paseo.get("slug") or "paseo"),
                )
            )

        ssh = self._companions.get("terminal_ssh")
        if isinstance(ssh, dict) and ssh:
            host = str(ssh.get("host") or "core-ssh")
            port = int(ssh.get("port") or 7681)
            targets.append(
                TerminalTarget(
                    kind="ssh",
                    name=str(ssh.get("name") or "HA SSH & Web Terminal"),
                    host=host,
                    port=port,
                    ws_url=f"ws://{host}:{port}/ws",
                    slug=str(ssh.get("slug") or "core_ssh"),
                )
            )

        vscode = self._companions.get("terminal_vscode")
        if isinstance(vscode, dict) and vscode:
            host = str(vscode.get("host") or "a0d7b954-vscode")
            port = int(vscode.get("port") or 8080)
            targets.append(
                TerminalTarget(
                    kind="vscode",
                    name=str(vscode.get("name") or "Studio Code Server"),
                    host=host,
                    port=port,
                    ws_url=f"ws://{host}:{port}/",
                    slug=str(vscode.get("slug") or "a0d7b954_vscode"),
                )
            )

        order_idx = {k: i for i, k in enumerate(self.PRIORITY_ORDER)}
        targets.sort(key=lambda t: order_idx.get(t.kind, 99))
        return targets

    def select_primary(self) -> TerminalTarget | None:
        """Return the highest-priority available terminal backend."""
        targets = self.discover_targets()
        return targets[0] if targets else None

    @staticmethod
    def mcp_tool_descriptors() -> list[dict[str, Any]]:
        """Return MCP tool schemas for terminal listing, reading, and command execution."""
        return [
            {
                "name": "terminal_list",
                "description": "List detected Home Assistant terminal backends (Paseo, SSH, VSCode).",
                "inputSchema": {"type": "object", "properties": {}},
            },
            {
                "name": "terminal_exec",
                "description": "Execute a shell command on the active terminal backend.",
                "inputSchema": {
                    "type": "object",
                    "properties": {
                        "command": {"type": "string"},
                        "target": {"type": "string", "enum": ["paseo", "ssh", "vscode"]},
                    },
                    "required": ["command"],
                },
            },
        ]


class LocalTmuxBridge:
    """Native bare-metal tmux PTY helper for Reverse-WS multiplexing (zero containers)."""

    def __init__(self, session_name: str = "agy-main") -> None:
        self.session_name = session_name

    def has_active_session(self) -> bool:
        import shutil
        import subprocess

        if not shutil.which("tmux"):
            return False
        res = subprocess.run(
            ["tmux", "has-session", "-t", self.session_name],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            check=False,
        )
        return res.returncode == 0

    def list_sessions(self) -> list[str]:
        import shutil
        import subprocess

        if not shutil.which("tmux"):
            return []
        res = subprocess.run(
            ["tmux", "list-sessions", "-F", "#{session_name}"],
            capture_output=True,
            text=True,
            check=False,
        )
        if res.returncode != 0:
            return []
        return [line.strip() for line in res.stdout.splitlines() if line.strip()]
