"""Native Python QuotaNap engine (100% .quotanap/handoff.json & config.toml compatible).

Inspired by and schema-compatible with oranmcclintock/quotanap (MIT License).
"""

from __future__ import annotations

import asyncio
import json
import logging
import os
import shlex
import subprocess
import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

try:
    import tomllib  # Python 3.11+
except ImportError:  # pragma: no cover
    tomllib = None  # type: ignore[assignment]

logger = logging.getLogger("antigravity.quotanap")

IPC_SOCKET_PATH = os.environ.get("QUOTANAP_IPC_SOCKET", "/run/quotanap/ipc.sock")
CARBON_MODEL_KEYWORDS = ("carbon", "opus", "pro-high", "ultra", "heavy")


@dataclass
class QuotaNapConfig:
    """Configuration matching .quotanap/config.toml & addon options."""

    enabled: bool = True
    poll_secs: float = 15.0
    min_poll_floor_secs: float = 5.0
    max_backoff_secs: float = 900.0
    yellow_pct: float = 25.0
    static_red_pct: float = 10.0
    red_grace_turns: int = 2
    max_session_weekly_pct: float = 15.0
    max_burn_rate_pct_per_hr: float = 75.0
    carbon_burn_rate_pct_per_hr: float = 45.0
    min_velocity_window_secs: float = 120.0
    max_turn_pct: float = 8.0
    spike_runway_multiplier: float = 2.5
    auto_git_wip: bool = True
    on_checkpoint_cmd: str = ""


@dataclass
class BurnSample:
    ts: float
    remaining_5h: float
    remaining_weekly: float


@dataclass
class QuotaNapState:
    traffic_light: str = "green"  # green | yellow | red | poll_err
    active_account: str = ""
    remaining_5h_pct: float | None = None
    remaining_weekly_pct: float | None = None
    session_weekly_burned_pct: float = 0.0
    burn_rate_pct_per_hr: float = 0.0
    last_turn_delta_pct: float = 0.0
    dynamic_red_floor_pct: float = 10.0
    active_model: str = ""
    is_carbon_model: bool = False
    breaker_reason: str = ""
    red_grace_remaining: int = 2
    warned_yellow: bool = False
    checkpoint_armed: bool = False
    checkpoint_written: bool = False
    poll_errors: int = 0
    last_poll_ts: float = 0.0
    next_poll_ts: float = 0.0
    next_wake_ts: float | None = None
    reset_at_ts: float | None = None
    samples: list[BurnSample] = field(default_factory=list)


def load_quotanap_config(workspace: str | Path, overrides: dict[str, Any] | None = None) -> QuotaNapConfig:
    """Load config with precedence: defaults < .quotanap/config.toml < addon overrides."""
    cfg = QuotaNapConfig()
    toml_path = Path(workspace) / ".quotanap" / "config.toml"
    if tomllib is not None and toml_path.is_file():
        try:
            data = tomllib.loads(toml_path.read_text(encoding="utf-8"))
            for key in (
                "enabled",
                "poll_secs",
                "yellow_pct",
                "static_red_pct",
                "red_grace_turns",
                "max_session_weekly_pct",
                "max_burn_rate_pct_per_hr",
                "carbon_burn_rate_pct_per_hr",
                "min_velocity_window_secs",
                "max_turn_pct",
                "spike_runway_multiplier",
                "auto_git_wip",
                "on_checkpoint_cmd",
            ):
                if key in data:
                    setattr(cfg, key, data[key])
            per_model = data.get("burn_rate_overrides")
            if isinstance(per_model, dict) and "carbon" in per_model:
                cfg.carbon_burn_rate_pct_per_hr = float(per_model["carbon"])
        except (OSError, ValueError, TypeError) as err:
            logger.warning("Invalid .quotanap/config.toml ignored: %s", err)

    if overrides:
        mapping = {
            "quotanap_enabled": "enabled",
            "quotanap_max_session_weekly_pct": "max_session_weekly_pct",
            "quotanap_max_burn_rate_pct_hr": "max_burn_rate_pct_per_hr",
            "quotanap_carbon_burn_rate_pct_hr": "carbon_burn_rate_pct_per_hr",
            "quotanap_max_turn_pct": "max_turn_pct",
            "quotanap_auto_git_wip": "auto_git_wip",
        }
        for src_k, dst_k in mapping.items():
            if src_k in overrides and overrides[src_k] is not None:
                setattr(cfg, dst_k, overrides[src_k])
    return cfg


def compute_ols_burn_rate(samples: list[BurnSample], min_window_secs: float) -> float:
    """Compute rolling OLS burn velocity in %/hr (positive = draining)."""
    if len(samples) < 2:
        return 0.0
    span = samples[-1].ts - samples[0].ts
    if span < min_window_secs:
        return 0.0
    n = float(len(samples))
    t0 = samples[0].ts
    xs = [s.ts - t0 for s in samples]
    ys = [s.remaining_5h for s in samples]
    mean_x = sum(xs) / n
    mean_y = sum(ys) / n
    denom = sum((x - mean_x) ** 2 for x in xs)
    if denom <= 1e-9:
        return 0.0
    slope_per_sec = sum((x - mean_x) * (y - mean_y) for x, y in zip(xs, ys)) / denom
    # Negative slope means remaining quota is dropping -> positive burn rate
    return max(0.0, round(-slope_per_sec * 3600.0, 2))


def read_handoff(workspace: str | Path) -> dict[str, Any] | None:
    """Read .quotanap/handoff.json or legacy handoff.json if present."""
    ws = Path(workspace)
    for candidate in (ws / ".quotanap" / "handoff.json", ws / "handoff.json"):
        if candidate.is_file():
            try:
                data = json.loads(candidate.read_text(encoding="utf-8"))
                if isinstance(data, dict):
                    return data
            except (OSError, json.JSONDecodeError) as err:
                logger.warning("Failed reading %s: %s", candidate, err)
    return None


def write_handoff(workspace: str | Path, payload: dict[str, Any]) -> Path:
    """Atomically write schema-compatible .quotanap/handoff.json."""
    ws = Path(workspace)
    qdir = ws / ".quotanap"
    qdir.mkdir(parents=True, exist_ok=True)
    target = qdir / "handoff.json"
    tmp = qdir / ".handoff.json.tmp"
    normalized = {
        "schema_version": 2,
        "task_id": payload.get("task_id") or f"task-{int(time.time())}",
        "goal": payload.get("goal") or "Resume interrupted Antigravity workflow",
        "current_phase": payload.get("current_phase") or "checkpoint",
        "completed_steps": list(payload.get("completed_steps") or []),
        "working_set": list(payload.get("working_set") or []),
        "next_action": payload.get("next_action") or "Continue from last verified state",
        "blockers": list(payload.get("blockers") or []),
        "completed": bool(payload.get("completed", False)),
        "updated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "reason": payload.get("reason") or "",
    }
    tmp.write_text(json.dumps(normalized, indent=2), encoding="utf-8")
    tmp.replace(target)
    return target


class QuotaNapEngine:
    """Per-workspace QuotaNap supervisor, circuit-breaker evaluator, and IPC server."""

    def __init__(self, workspace: str | Path, overrides: dict[str, Any] | None = None) -> None:
        self.workspace = Path(workspace)
        self.cfg = load_quotanap_config(self.workspace, overrides)
        self.state = QuotaNapState(
            dynamic_red_floor_pct=self.cfg.static_red_pct,
            red_grace_remaining=self.cfg.red_grace_turns,
        )
        self._baseline_weekly: float | None = None
        self._server: asyncio.AbstractServer | None = None
        self._resume_task: asyncio.Task[None] | None = None

    def update_model(self, model_name: str) -> None:
        self.state.active_model = model_name
        low = (model_name or "").lower()
        self.state.is_carbon_model = any(k in low for k in CARBON_MODEL_KEYWORDS)

    def reset_account_baseline(self, account: str = "") -> None:
        """Reset rolling burn/spike state when switching active accounts."""
        self.state.active_account = account.strip().lower()
        self.state.remaining_5h_pct = None
        self.state.remaining_weekly_pct = None
        self.state.samples.clear()
        self._baseline_weekly = None
        self.state.session_weekly_burned_pct = 0.0
        self.state.burn_rate_pct_per_hr = 0.0
        self.state.last_turn_delta_pct = 0.0
        self.state.dynamic_red_floor_pct = self.cfg.static_red_pct
        self.state.warned_yellow = False
        self.state.checkpoint_armed = False
        self.state.checkpoint_written = False
        self.state.red_grace_remaining = self.cfg.red_grace_turns
        self.state.breaker_reason = ""
        self.state.traffic_light = "green"

    def record_quota_sample(
        self,
        *,
        remaining_5h_pct: float | None,
        remaining_weekly_pct: float | None = None,
        account: str | None = None,
        reset_at_ts: float | None = None,
        now: float | None = None,
    ) -> QuotaNapState:
        """Update quota telemetry and evaluate all QuotaNap circuit breakers."""
        ts = now if now is not None else time.time()
        self.state.last_poll_ts = ts
        self.state.poll_errors = 0
        self.state.next_poll_ts = ts + max(self.cfg.min_poll_floor_secs, self.cfg.poll_secs)
        self.state.reset_at_ts = reset_at_ts
        norm_acc = str(account or "").strip().lower()
        if norm_acc:
            if self.state.active_account and norm_acc != self.state.active_account:
                self.reset_account_baseline(norm_acc)
            else:
                self.state.active_account = norm_acc

        if remaining_5h_pct is None:
            return self.state

        rem5 = max(0.0, min(100.0, float(remaining_5h_pct)))
        remw = (
            max(0.0, min(100.0, float(remaining_weekly_pct)))
            if remaining_weekly_pct is not None
            else (self.state.remaining_weekly_pct if self.state.remaining_weekly_pct is not None else 100.0)
        )

        # Detect quota reset (jump upwards >= 15%) -> reset rolling burn state
        if self.state.remaining_5h_pct is not None and rem5 - self.state.remaining_5h_pct >= 15.0:
            self.reset_account_baseline(self.state.active_account)

        if self._baseline_weekly is None:
            self._baseline_weekly = remw
        elif remw > self._baseline_weekly:
            self._baseline_weekly = remw
        self.state.session_weekly_burned_pct = max(0.0, round(self._baseline_weekly - remw, 2))

        if self.state.remaining_5h_pct is not None:
            self.state.last_turn_delta_pct = round(max(0.0, self.state.remaining_5h_pct - rem5), 2)

        self.state.remaining_5h_pct = rem5
        self.state.remaining_weekly_pct = remw
        self.state.samples.append(BurnSample(ts=ts, remaining_5h=rem5, remaining_weekly=remw))
        if len(self.state.samples) > 120:
            self.state.samples = self.state.samples[-120:]

        self.state.burn_rate_pct_per_hr = compute_ols_burn_rate(self.state.samples, self.cfg.min_velocity_window_secs)
        self.state.dynamic_red_floor_pct = round(
            min(
                100.0,
                max(self.cfg.static_red_pct, self.state.last_turn_delta_pct * self.cfg.spike_runway_multiplier),
            ),
            2,
        )

        self._evaluate_traffic_light()
        return self.state

    def record_poll_error(self, now: float | None = None) -> QuotaNapState:
        """Apply exponential backoff without blocking IDE hooks."""
        ts = now if now is not None else time.time()
        self.state.poll_errors += 1
        delay = min(
            self.cfg.max_backoff_secs,
            max(self.cfg.min_poll_floor_secs, self.cfg.poll_secs) * (2 ** (self.state.poll_errors - 1)),
        )
        self.state.next_poll_ts = ts + delay
        if self.state.remaining_5h_pct is None:
            self.state.traffic_light = "poll_err"
            self.state.breaker_reason = "poll_err"
        return self.state

    def _evaluate_traffic_light(self) -> None:
        rem5 = self.state.remaining_5h_pct
        if rem5 is None:
            return
        vel_cap = (
            self.cfg.carbon_burn_rate_pct_per_hr if self.state.is_carbon_model else self.cfg.max_burn_rate_pct_per_hr
        )
        reasons: list[str] = []
        if self.state.checkpoint_armed:
            reasons.append("manual_checkpoint")
        if rem5 <= self.state.dynamic_red_floor_pct:
            reasons.append(f"5h_floor({rem5:.1f}%<={self.state.dynamic_red_floor_pct:.1f}%)")
        if self.state.session_weekly_burned_pct >= self.cfg.max_session_weekly_pct:
            reasons.append(
                f"weekly_cap({self.state.session_weekly_burned_pct:.1f}%>={self.cfg.max_session_weekly_pct:.1f}%)"
            )
        if self.state.burn_rate_pct_per_hr >= vel_cap:
            reasons.append(f"burn_velocity({self.state.burn_rate_pct_per_hr:.1f}%/hr>={vel_cap:.1f}%/hr)")
        if self.state.last_turn_delta_pct >= self.cfg.max_turn_pct:
            reasons.append(f"turn_spike({self.state.last_turn_delta_pct:.1f}%>={self.cfg.max_turn_pct:.1f}%)")

        if reasons:
            self.state.traffic_light = "red"
            self.state.breaker_reason = ", ".join(reasons)
        elif rem5 <= self.cfg.yellow_pct:
            self.state.traffic_light = "yellow"
            self.state.breaker_reason = f"yellow_band({rem5:.1f}%<={self.cfg.yellow_pct:.1f}%)"
        else:
            self.state.traffic_light = "green"
            self.state.breaker_reason = ""

    def evaluate_hook(self, event: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
        """Handle PreInvocation / PostToolUse / PostInvocation / Stop non-blockingly."""
        if not self.cfg.enabled:
            return {}
        if event == "PreInvocation":
            if self.state.traffic_light == "green":
                return {}
            if self.state.traffic_light == "yellow" and not self.state.warned_yellow:
                self.state.warned_yellow = True
                return {
                    "systemMessage": (
                        f"[QuotaNap Yellow] Remaining 5h quota {self.state.remaining_5h_pct:.1f}%. "
                        "Keep steps concise and prepare .quotanap/handoff.json if nearing limit."
                    )
                }
            if self.state.traffic_light == "red" and not self.state.checkpoint_written:
                self.state.red_grace_remaining = max(0, self.state.red_grace_remaining - 1)
                return {
                    "systemMessage": (
                        f"[QuotaNap RED: {self.state.breaker_reason}] "
                        "Checkpoint now: summarize completed_steps, working_set, and next_action into "
                        ".quotanap/handoff.json (completed: false) and stop cleanly."
                    )
                }
        elif event in ("PostInvocation", "Stop") and self.state.traffic_light == "red":
            if not self.state.checkpoint_written and self.state.red_grace_remaining <= 0:
                self.trigger_checkpoint(reason=self.state.breaker_reason or "red_grace_elapsed")
        return {}

    def trigger_checkpoint(
        self,
        *,
        goal: str | None = None,
        current_phase: str = "checkpoint",
        next_action: str = "Resume after quota reset or account rotation",
        reason: str = "manual",
    ) -> dict[str, Any]:
        """Write .quotanap/handoff.json, optionally commit WIP branch, and run hook command."""
        existing = read_handoff(self.workspace) or {}
        task_id = str(existing.get("task_id") or f"task-{int(time.time())}")
        handoff_path = write_handoff(
            self.workspace,
            {
                **existing,
                "task_id": task_id,
                "goal": goal or existing.get("goal") or "Active Antigravity session",
                "current_phase": current_phase,
                "next_action": next_action,
                "completed": False,
                "reason": reason,
            },
        )
        wip_branch = ""
        if self.cfg.auto_git_wip and (self.workspace / ".git").exists():
            wip_branch = self._commit_wip_branch(task_id, reason)
        if self.cfg.on_checkpoint_cmd:
            env = {
                **os.environ,
                "QUOTANAP_HANDOFF_PATH": str(handoff_path),
                "QUOTANAP_REPO_DIR": str(self.workspace),
            }
            try:
                argv = shlex.split(self.cfg.on_checkpoint_cmd)
            except ValueError as err:
                logger.warning("on_checkpoint_cmd could not be parsed: %s", err)
                argv = []
            if argv:
                try:
                    subprocess.Popen(
                        argv,
                        cwd=str(self.workspace),
                        env=env,
                        start_new_session=True,
                    )
                except OSError as err:
                    logger.warning("on_checkpoint_cmd failed: %s", err)
        self.state.checkpoint_written = True
        self.state.checkpoint_armed = False
        return {"handoff_path": str(handoff_path), "wip_branch": wip_branch, "task_id": task_id}

    def _commit_wip_branch(self, task_id: str, reason: str) -> str:
        branch = f"wip/quotanap-{task_id}"
        try:
            subprocess.run(
                ["git", "checkout", "-B", branch], cwd=str(self.workspace), check=False, capture_output=True, timeout=8
            )
            subprocess.run(["git", "add", "-A"], cwd=str(self.workspace), check=False, capture_output=True, timeout=8)
            subprocess.run(
                ["git", "commit", "-m", f"chore(quotanap): wip checkpoint ({reason})", "--no-verify"],
                cwd=str(self.workspace),
                check=False,
                capture_output=True,
                timeout=8,
            )
            return branch
        except (OSError, subprocess.SubprocessError) as err:
            logger.debug("WIP commit skipped: %s", err)
            return ""

    def to_status_dict(self) -> dict[str, Any]:
        """Serialize live QuotaNap telemetry for Add-on UI and ha-agy-headless."""
        now = time.time()
        stale_secs = int(max(0.0, now - self.state.last_poll_ts)) if self.state.last_poll_ts else None
        return {
            "enabled": self.cfg.enabled,
            "traffic_light": self.state.traffic_light,
            "active_account": self.state.active_account,
            "remaining_5h_pct": self.state.remaining_5h_pct,
            "remaining_weekly_pct": self.state.remaining_weekly_pct,
            "session_weekly_burned_pct": self.state.session_weekly_burned_pct,
            "burn_rate_pct_per_hr": self.state.burn_rate_pct_per_hr,
            "last_turn_delta_pct": self.state.last_turn_delta_pct,
            "dynamic_red_floor_pct": self.state.dynamic_red_floor_pct,
            "active_model": self.state.active_model,
            "is_carbon_model": self.state.is_carbon_model,
            "breaker_reason": self.state.breaker_reason,
            "red_grace_remaining": self.state.red_grace_remaining,
            "poll_errors": self.state.poll_errors,
            "stale_seconds": stale_secs,
            "next_wake_ts": self.state.next_wake_ts,
            "reset_at_ts": self.state.reset_at_ts,
            "handoff": read_handoff(self.workspace),
        }

    async def start_ipc_server(self, socket_path: str = IPC_SOCKET_PATH) -> None:
        """Start Unix socket IPC server for non-blocking quotanap-hook calls."""
        sock = Path(socket_path)
        sock.parent.mkdir(parents=True, exist_ok=True)
        if sock.exists():
            sock.unlink()

        async def handle_client(reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
            try:
                raw = await asyncio.wait_for(reader.readline(), timeout=1.0)
                req = json.loads(raw.decode("utf-8")) if raw else {}
                event = str(req.get("event") or "")
                resp = self.evaluate_hook(event, req.get("payload"))
                writer.write((json.dumps(resp) + "\n").encode("utf-8"))
                await writer.drain()
            except (TimeoutError, OSError, ValueError):
                writer.write(b"{}\n")
            finally:
                writer.close()

        self._server = await asyncio.start_unix_server(handle_client, path=str(sock))
        os.chmod(sock, 0o600)

    async def stop_ipc_server(self) -> None:
        if self._server is not None:
            self._server.close()
            await self._server.wait_closed()
            self._server = None
