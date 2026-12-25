"""Typed Python adapter for `@fikrilal/agy-auth` CLI (JSON envelope v1)."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
from pathlib import Path
from typing import Any

from quota_cli_probe import resolve_unpatched_agy_bin

logger = logging.getLogger("antigravity.agy_auth")

DEFAULT_AGY_AUTH_HOME = Path(os.environ.get("AGY_AUTH_HOME", "/data/agy-auth"))
_MIGRATION_MARKER = ".migrated_to_agy_auth"


class AgyAuthError(RuntimeError):
    """Structured error raised when an `agy-auth` command fails."""

    def __init__(
        self,
        message: str,
        *,
        code: str = "agy_auth_error",
        hint: str = "",
        returncode: int = 1,
        candidates: list[dict[str, Any]] | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.hint = hint
        self.returncode = returncode
        self.candidates = candidates or []


def resolve_agy_auth_bin() -> str | None:
    """Return path to `agy-auth` executable if installed."""
    explicit = os.environ.get("AGY_AUTH_BIN", "").strip()
    if explicit and Path(explicit).is_file() and os.access(explicit, os.X_OK):
        return explicit
    return shutil.which("agy-auth")


def build_agy_auth_env(extra: dict[str, str] | None = None) -> dict[str, str]:
    """Build sanitized environment ensuring persistent home and native `agy` binary."""
    env = os.environ.copy()
    home_dir = Path(env.get("AGY_AUTH_HOME", str(DEFAULT_AGY_AUTH_HOME)))
    env["AGY_AUTH_HOME"] = str(home_dir)
    env.setdefault("AGY_AUTH_NO_UPDATE_CHECK", "1")
    if not env.get("AGY_AUTH_AGY_PATH"):
        agy_bin = resolve_unpatched_agy_bin()
        if agy_bin:
            env["AGY_AUTH_AGY_PATH"] = agy_bin
    if extra:
        env.update(extra)
    return env


def is_available() -> bool:
    """Return True if the `agy-auth` CLI binary is available."""
    return resolve_agy_auth_bin() is not None


def _run_json(
    args: list[str],
    *,
    timeout: int = 30,
    extra_env: dict[str, str] | None = None,
) -> dict[str, Any]:
    binary = resolve_agy_auth_bin()
    if not binary:
        raise AgyAuthError("agy-auth binary not found", code="agy_auth_not_found")
    cmd = [binary, *args]
    if "--json" not in cmd:
        cmd.append("--json")
    env = build_agy_auth_env(extra_env)
    home_dir = Path(env["AGY_AUTH_HOME"])
    try:
        home_dir.mkdir(parents=True, exist_ok=True)
        os.chmod(home_dir, 0o700)
    except OSError as exc:
        logger.debug("Could not prepare AGY_AUTH_HOME %s: %s", home_dir, exc)

    try:
        proc = subprocess.run(
            cmd,
            env=env,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
            check=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise AgyAuthError(
            f"agy-auth timed out after {timeout}s",
            code="timeout",
            returncode=124,
        ) from exc
    except OSError as exc:
        raise AgyAuthError(str(exc), code="os_error") from exc

    stdout = (proc.stdout or "").strip()
    stderr = (proc.stderr or "").strip()
    payload: dict[str, Any] | None = None
    if stdout:
        try:
            parsed = json.loads(stdout)
            if isinstance(parsed, dict):
                payload = parsed
        except json.JSONDecodeError as exc:
            logger.debug("Failed parsing agy-auth JSON output for %s: %s", args, exc)

    if payload is not None and isinstance(payload.get("error"), dict):
        err = payload["error"]
        raise AgyAuthError(
            str(err.get("message") or stderr or "agy-auth command failed"),
            code=str(err.get("code") or "agy_auth_error"),
            hint=str(err.get("hint") or ""),
            returncode=proc.returncode or 1,
            candidates=err.get("candidates") if isinstance(err.get("candidates"), list) else None,
        )

    if proc.returncode != 0:
        raise AgyAuthError(
            stderr or stdout or f"agy-auth exited with code {proc.returncode}",
            code="agy_auth_error",
            returncode=proc.returncode,
        )

    if payload is None:
        raise AgyAuthError("agy-auth returned non-JSON output", code="invalid_response")

    data = payload.get("data")
    return data if isinstance(data, dict) else {}


def version() -> str | None:
    """Return installed `agy-auth` version string, or None if unavailable."""
    if not is_available():
        return None
    try:
        data = _run_json(["version"], timeout=10)
        ver = data.get("version")
        return str(ver).strip() if ver else None
    except AgyAuthError as exc:
        logger.debug("agy-auth version lookup failed: %s", exc)
        return None


def status() -> dict[str, Any]:
    """Return `agy-auth status --json` data (storage paths, slot, session_flag)."""
    return _run_json(["status"], timeout=15)


def current() -> dict[str, Any]:
    """Return active account metadata from `agy-auth current --json`."""
    return _run_json(["current"], timeout=15)


def list_accounts(*, no_usage: bool = False, no_sync: bool = False) -> dict[str, Any]:
    """Return stored accounts and optional quota summary from `agy-auth list --json`."""
    args = ["list"]
    if no_usage:
        args.append("--no-usage")
    if no_sync:
        args.append("--no-sync")
    return _run_json(args, timeout=45 if not no_usage else 15)


def usage_all(*, timeout: int = 60) -> dict[str, Any]:
    """Return detailed quota groups across all stored accounts."""
    return _run_json(["usage", "--all"], timeout=timeout)


def switch(query: str, *, target: str = "cli") -> dict[str, Any]:
    """Switch active account by email, alias, row number, account ID, or '-'."""
    return _run_json(["switch", query, f"--target={target}"], timeout=25)


def rotate(*, target: str = "cli", force: bool = False) -> dict[str, Any]:
    """Automatically rotate to an account with remaining 5-hour quota."""
    args = ["rotate", f"--target={target}"]
    if force:
        args.append("--force")
    return _run_json(args, timeout=35)


def remove(queries: list[str], *, logout: bool = False, yes: bool = True) -> dict[str, Any]:
    """Remove stored accounts from `agy-auth`."""
    args = ["remove", *queries]
    if logout:
        args.append("--logout")
    if yes:
        args.append("--yes")
    return _run_json(args, timeout=25)


def set_alias(query: str, alias: str) -> dict[str, Any]:
    """Assign an alias to an account."""
    return _run_json(["alias", "set", query, alias], timeout=15)


def clear_alias(query: str) -> dict[str, Any]:
    """Clear an account's alias."""
    return _run_json(["alias", "clear", query], timeout=15)


def list_aliases() -> dict[str, Any]:
    """List all configured account aliases."""
    return _run_json(["alias", "list"], timeout=15)


def import_path(
    path: Path,
    *,
    alias: str | None = None,
    gcp_project: str | None = None,
    gcp_region: str | None = None,
    activate: bool = False,
) -> dict[str, Any]:
    """Import a credential JSON file or directory into `agy-auth`."""
    args = ["import", str(path)]
    if alias:
        args.extend(["--alias", alias])
    if gcp_project:
        args.extend(["--gcp", "--project", gcp_project])
        if gcp_region:
            args.extend(["--region", gcp_region])
    if activate:
        args.append("--activate")
    return _run_json(args, timeout=45)


def export_accounts(target_dir: Path, queries: list[str] | None = None) -> dict[str, Any]:
    """Export credentials as plaintext JSON to target_dir."""
    args = ["export", "--dir", str(target_dir)]
    if queries:
        args.extend(queries)
    return _run_json(args, timeout=30)


def clean(*, dry_run: bool = False) -> dict[str, Any]:
    """Prune old backups and orphan snapshots."""
    args = ["clean"]
    if dry_run:
        args.append("--dry-run")
    return _run_json(args, timeout=20)


def auto_migrate_legacy_accounts(
    accounts_dir: Path,
    *,
    oauth_file: Path | None = None,
    auth_home: Path | None = None,
) -> dict[str, Any]:
    """One-time migration from legacy plaintext JSON files into `agy-auth`."""
    if not is_available():
        return {"ok": False, "skipped": True, "reason": "agy_auth_not_found"}
    home = auth_home or Path(os.environ.get("AGY_AUTH_HOME", str(DEFAULT_AGY_AUTH_HOME)))
    marker = home / _MIGRATION_MARKER
    if marker.is_file():
        return {"ok": True, "skipped": True, "reason": "already_migrated"}

    imported: list[str] = []
    errors: list[str] = []

    if accounts_dir.is_dir() and any(accounts_dir.glob("*.json")):
        try:
            res = import_path(accounts_dir)
            for item in res.get("imported") or []:
                if isinstance(item, dict) and item.get("email"):
                    imported.append(str(item["email"]))
        except AgyAuthError as exc:
            errors.append(f"accounts_dir: {exc}")

    if oauth_file and oauth_file.is_file():
        try:
            res = import_path(oauth_file, activate=True)
            for item in res.get("imported") or []:
                if isinstance(item, dict) and item.get("email"):
                    em = str(item["email"])
                    if em not in imported:
                        imported.append(em)
        except AgyAuthError as exc:
            logger.debug("Active token import skipped/already present: %s", exc)

    if not errors:
        try:
            home.mkdir(parents=True, exist_ok=True)
            marker.write_text(
                json.dumps({"migrated_accounts": imported}),
                encoding="utf-8",
            )
            os.chmod(marker, 0o600)
        except OSError as exc:
            logger.debug("Could not write migration marker %s: %s", marker, exc)

    return {"ok": not errors, "skipped": False, "imported": imported, "errors": errors}
