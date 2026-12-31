"""Helpers for workspace cwd resolution, prompt compaction, and verified resume spawning."""

from __future__ import annotations

import asyncio
import json
import logging
import os
import re
import subprocess
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlparse

logger = logging.getLogger("antigravity.switch_resume_spawn")


def resolve_workspace_cwd(raw_uris: Any) -> str | None:
    """Resolve the first existing local directory from workspace_uris."""
    candidates: list[str] = []
    if isinstance(raw_uris, list):
        candidates = [str(x) for x in raw_uris if x]
    elif isinstance(raw_uris, str):
        s = raw_uris.strip()
        if s.startswith("["):
            try:
                parsed = json.loads(s)
                if isinstance(parsed, list):
                    candidates = [str(x) for x in parsed if x]
            except json.JSONDecodeError:
                candidates = []
        elif s:
            candidates = [p.strip() for p in re.split(r"[,;\s]+", s) if p.strip()]
    for uri in candidates:
        path_str = unquote(urlparse(uri).path) if uri.startswith("file://") else uri
        if not path_str:
            continue
        p = Path(path_str)
        try:
            if p.is_dir():
                return str(p)
        except OSError:
            continue
    return None


def read_log_tail(log_path: Path | None, max_chars: int = 240) -> str:
    if not log_path or not log_path.is_file():
        return ""
    try:
        data = log_path.read_text(encoding="utf-8", errors="replace").strip()
        return data[-max_chars:].replace("\n", " | ")
    except OSError as exc:
        logger.debug("Could not read resume log %s: %s", log_path, exc)
        return ""


def build_resume_prompt(
    base_prompt: str,
    hint: str | None,
    *,
    model_family: str | None = None,
    model_override: str | None = None,
) -> str:
    clean_hint = str(hint or "").strip().replace("\n", " ")[:120]
    text = f"{base_prompt} (Task: {clean_hint})" if clean_hint else base_prompt
    fam = str(model_family or os.environ.get("AGY_ACTIVE_MODEL_FAMILY") or "").strip().lower()
    mdl = str(
        model_override if model_override is not None else os.environ.get("AGY_ACTIVE_MODEL_OVERRIDE") or ""
    ).strip()
    if fam == "claude" and mdl:
        text = f"[Model policy: use {mdl} (Claude fallback)] {text}"
    return text


def resume_log_dir(cli_data_dir: Path) -> Path:
    base = os.environ.get("AGY_DATA_DIR")
    return (Path(base) / "logs") if base else (cli_data_dir / "logs")


def _read_new_log_since(log_path: Path | None, offset: int, max_chars: int = 2048) -> str:
    if not log_path or not log_path.is_file():
        return ""
    try:
        with log_path.open("rb") as fh:
            fh.seek(max(0, offset))
            return fh.read(max_chars).decode("utf-8", errors="replace")
    except OSError as exc:
        logger.debug("Could not read new resume log slice %s: %s", log_path, exc)
        return ""


def _prepare_log_path(sid: str, log_dir: Path | None) -> Path | None:
    if log_dir is None:
        return None
    safe_sid = re.sub(r"[^A-Za-z0-9._-]+", "_", sid)[:64]
    try:
        log_dir.mkdir(parents=True, exist_ok=True)
        return log_dir / f"resume-{safe_sid}.log"
    except OSError as exc:
        logger.debug("Could not prepare resume log dir %s: %s", log_dir, exc)
        return None


def _is_turbo_mode_enabled() -> bool:
    mode = os.environ.get("AGY_DEFAULT_MODE", "turbo").strip().lower()
    allow = os.environ.get("AGY_ALLOW_TURBO", "true").strip().lower() not in {"0", "false", "no", "off"}
    return mode == "turbo" and allow


def spawn_and_verify_resume(
    agy_bin: str,
    sid: str,
    prompt: str,
    *,
    cwd: str | None = None,
    log_dir: Path | None = None,
    verify_wait_sec: float = 3.0,
    retries: int = 1,
    popen_fn: Any = None,
    reject_detector: Any = None,
    model_override: str | None = None,
) -> tuple[bool, dict[str, Any] | None]:
    """Spawn agy --resume with cwd and log capture, verify startup, and retry once on transient failure."""
    log_path = _prepare_log_path(sid, log_dir)
    eff_cwd = cwd if cwd and Path(cwd).is_dir() else None
    launcher = popen_fn or subprocess.Popen
    last_err: dict[str, Any] | None = None
    attempts = max(1, retries + 1)
    for attempt in range(attempts):
        fh = None
        pre_size = log_path.stat().st_size if (log_path and log_path.is_file()) else 0
        try:
            if log_path is not None:
                fh = log_path.open("a", encoding="utf-8")
                fh.write(f"\n--- resume attempt {attempt + 1} at {datetime.now(tz=UTC).isoformat()} ---\n")
                fh.flush()
            popen_kwargs: dict[str, Any] = {
                "start_new_session": True,
                "stdout": fh if fh is not None else subprocess.DEVNULL,
                "stderr": fh if fh is not None else subprocess.DEVNULL,
                "stdin": subprocess.DEVNULL,
            }
            if eff_cwd:
                popen_kwargs["cwd"] = eff_cwd
            # Never pass --disable-slash-commands so /compact prompts remain executable.
            eff_model = str(
                model_override if model_override is not None else os.environ.get("AGY_ACTIVE_MODEL_OVERRIDE") or ""
            ).strip()
            cmd = [agy_bin]
            if _is_turbo_mode_enabled():
                cmd.append("--dangerously-skip-permissions")
            cmd.extend(["--resume", sid])
            if eff_model:
                cmd.extend(["--model", eff_model])
            cmd.extend(["-p", prompt])
            proc = launcher(cmd, **popen_kwargs)
            rc: Any = None
            if verify_wait_sec > 0:
                try:
                    rc = proc.wait(timeout=verify_wait_sec)
                except subprocess.TimeoutExpired:
                    rc = None
            else:
                rc = proc.poll()
            if callable(reject_detector):
                slice_txt = _read_new_log_since(log_path, pre_size)
                if reject_detector(rc if isinstance(rc, int) else None, slice_txt):
                    return False, {
                        "session_id": sid,
                        "reason": "compact_rejected",
                        "exit_code": rc if isinstance(rc, int) else None,
                        "log_tail": slice_txt[-240:].replace("\n", " | "),
                    }
            if isinstance(rc, int) and rc != 0:
                tail = read_log_tail(log_path)
                last_err = {"session_id": sid, "reason": "exit_nonzero", "exit_code": rc, "log_tail": tail}
                logger.warning(
                    "Resume exited with code %s for %s (attempt %d/%d): %s",
                    rc,
                    sid,
                    attempt + 1,
                    attempts,
                    tail,
                )
                continue
            return True, None
        except (OSError, subprocess.SubprocessError) as exc:
            last_err = {
                "session_id": sid,
                "reason": str(exc)[:120],
                "exit_code": None,
                "log_tail": read_log_tail(log_path),
            }
            logger.warning("Failed spawning resume for session %s (attempt %d/%d): %s", sid, attempt + 1, attempts, exc)
        finally:
            if fh is not None:
                try:
                    fh.close()
                except OSError as exc:
                    logger.debug("Closing resume log handle failed: %s", exc)
    return False, last_err


def spawn_resume_with_compact_fallback(
    agy_bin: str,
    sid: str,
    prompt: str,
    *,
    compact_prompt: str | None = None,
    cwd: str | None = None,
    log_dir: Path | None = None,
    verify_wait_sec: float = 3.0,
    retries: int = 1,
    popen_fn: Any = None,
) -> tuple[bool, dict[str, Any] | None, dict[str, bool]]:
    """Try /compact resume when compact_prompt is set; auto-fall back to plain prompt if rejected."""
    if compact_prompt:
        from switch_compact import is_compact_rejected

        ok, err = spawn_and_verify_resume(
            agy_bin,
            sid,
            compact_prompt,
            cwd=cwd,
            log_dir=log_dir,
            verify_wait_sec=verify_wait_sec,
            retries=0,
            popen_fn=popen_fn,
            reject_detector=is_compact_rejected,
        )
        if ok:
            return True, None, {"compacted": True, "compact_fallback": False}
        if err and err.get("reason") == "compact_rejected":
            logger.warning("/compact rejected for %s in print mode; falling back to plain resume", sid)
            fb_ok, fb_err = spawn_and_verify_resume(
                agy_bin,
                sid,
                prompt,
                cwd=cwd,
                log_dir=log_dir,
                verify_wait_sec=verify_wait_sec,
                retries=retries,
                popen_fn=popen_fn,
            )
            return fb_ok, fb_err, {"compacted": False, "compact_fallback": True}
        return False, err, {"compacted": False, "compact_fallback": False}
    ok, err = spawn_and_verify_resume(
        agy_bin,
        sid,
        prompt,
        cwd=cwd,
        log_dir=log_dir,
        verify_wait_sec=verify_wait_sec,
        retries=retries,
        popen_fn=popen_fn,
    )
    return ok, err, {"compacted": False, "compact_fallback": False}


async def wait_post_switch_ready(
    target_email: str,
    acp_client: Any,
    *,
    had_acp_connected: bool,
    timeout_sec: float = 10.0,
) -> None:
    """Wait briefly until post-switch OAuth token file and ACP connection settle."""
    if not had_acp_connected and not os.environ.get("AGY_OAUTH_FILE"):
        return
    deadline = time.monotonic() + timeout_sec
    oauth_path = Path(os.environ["AGY_OAUTH_FILE"]) if os.environ.get("AGY_OAUTH_FILE") else None
    while time.monotonic() < deadline:
        acp_ok = (not had_acp_connected) or bool(getattr(acp_client, "connected", False))
        oauth_ok = True
        if oauth_path is not None and oauth_path.is_file():
            try:
                from token_inspector import extract_account_email

                raw = json.loads(oauth_path.read_text(encoding="utf-8"))
                cur = extract_account_email(raw) if isinstance(raw, dict) else ""
                oauth_ok = (not cur) or cur.lower() == target_email.lower()
            except (OSError, ValueError):
                oauth_ok = True
        if acp_ok and oauth_ok:
            return
        await asyncio.sleep(0.25)
