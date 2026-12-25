"""Persistent preferred-account pinning and auto-return policy for Antigravity Headless."""

from __future__ import annotations

import json
import logging
import os
import tempfile
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.account_policy")

VALID_PIN_MODES: frozenset[str] = frozenset({"off", "auto_return", "strict_pin"})
DEFAULT_MIN_RETURN_5H_PCT = 20.0
DEFAULT_MIN_RETURN_WEEKLY_PCT = 10.0


def policy_path() -> Path:
    """Return path to the private runtime account policy JSON file."""
    return Path(os.environ.get("AGY_ACCOUNT_POLICY_FILE", "/data/account_policy.json"))


def _now_iso() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


def _normalize_mode(raw: str | None, preferred: str) -> str:
    mode = str(raw or "").strip().lower()
    if mode in VALID_PIN_MODES:
        return mode
    return "auto_return" if preferred else "off"


def load_account_policy() -> dict[str, Any]:
    """Load effective account policy from disk with environment variable fallback."""
    env_pref = os.environ.get("AGY_PREFERRED_ACCOUNT", "").strip()
    env_mode = os.environ.get("AGY_ACCOUNT_PIN_MODE", "").strip().lower()
    data: dict[str, Any] = {
        "preferred_account": env_pref,
        "pin_mode": _normalize_mode(env_mode, env_pref),
        "min_return_5h_pct": DEFAULT_MIN_RETURN_5H_PCT,
        "min_return_weekly_pct": DEFAULT_MIN_RETURN_WEEKLY_PCT,
        "updated_at": None,
    }
    fp = policy_path()
    if fp.is_file():
        try:
            loaded = json.loads(fp.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                pref = str(loaded.get("preferred_account") or "").strip()
                data["preferred_account"] = pref
                data["pin_mode"] = _normalize_mode(loaded.get("pin_mode"), pref)
                if isinstance(loaded.get("min_return_5h_pct"), (int, float)):
                    data["min_return_5h_pct"] = float(loaded["min_return_5h_pct"])
                if isinstance(loaded.get("min_return_weekly_pct"), (int, float)):
                    data["min_return_weekly_pct"] = float(loaded["min_return_weekly_pct"])
                data["updated_at"] = loaded.get("updated_at")
        except (OSError, json.JSONDecodeError) as exc:
            logger.warning("Failed reading account policy %s: %s", fp, exc)
    return data


def save_account_policy(
    preferred_account: str,
    pin_mode: str = "auto_return",
    *,
    min_return_5h_pct: float = DEFAULT_MIN_RETURN_5H_PCT,
    min_return_weekly_pct: float = DEFAULT_MIN_RETURN_WEEKLY_PCT,
) -> dict[str, Any]:
    """Atomically persist account pinning policy with restricted permissions."""
    pref = str(preferred_account or "").strip()
    mode = str(pin_mode or "").strip().lower()
    if mode not in VALID_PIN_MODES:
        raise ValueError(f"Invalid pin_mode '{pin_mode}'. Expected one of {sorted(VALID_PIN_MODES)}.")
    if mode != "off" and not pref:
        raise ValueError("preferred_account is required when pin_mode is not 'off'.")
    payload: dict[str, Any] = {
        "preferred_account": pref,
        "pin_mode": mode,
        "min_return_5h_pct": max(1.0, min(100.0, float(min_return_5h_pct))),
        "min_return_weekly_pct": max(1.0, min(100.0, float(min_return_weekly_pct))),
        "updated_at": _now_iso(),
    }
    fp = policy_path()
    fp.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile("w", dir=str(fp.parent), delete=False, encoding="utf-8") as tmp:
        json.dump(payload, tmp, indent=2)
        tmp.write("\n")
        tmp_path = Path(tmp.name)
    try:
        os.chmod(tmp_path, 0o600)
    except OSError as exc:
        logger.debug("chmod skipped on %s: %s", tmp_path, exc)
    os.replace(str(tmp_path), str(fp))
    return payload


def should_block_auto_switch(cur_account: str, policy: dict[str, Any]) -> bool:
    """Return True if strict_pin prevents rotating away from preferred_account."""
    pref = str(policy.get("preferred_account") or "").strip().lower()
    mode = str(policy.get("pin_mode") or "off").strip().lower()
    return bool(mode == "strict_pin" and pref and cur_account.strip().lower() == pref)


def _is_account_healthy_for_return(info: dict[str, Any], policy: dict[str, Any]) -> bool:
    if not isinstance(info, dict):
        return False
    if info.get("tos_healthy") is False or str(info.get("status") or "").lower() == "tos_violation":
        return False
    if bool(info.get("quota_exhausted")):
        return False
    g5 = info.get("gemini_rem")
    gw = info.get("gemini_weekly_rem")
    if not isinstance(g5, (int, float)) or not isinstance(gw, (int, float)):
        return False
    return (
        float(g5) * 100.0 >= float(policy.get("min_return_5h_pct", DEFAULT_MIN_RETURN_5H_PCT))
        and float(gw) * 100.0 >= float(policy.get("min_return_weekly_pct", DEFAULT_MIN_RETURN_WEEKLY_PCT))
    )


def should_return_to_preferred(
    cur_account: str,
    account_quotas: dict[str, dict[str, Any]],
    policy: dict[str, Any],
    *,
    is_busy: bool,
) -> bool:
    """Return True when node is idle on a backup account and preferred account is healthy."""
    pref = str(policy.get("preferred_account") or "").strip()
    mode = str(policy.get("pin_mode") or "off").strip().lower()
    if mode not in ("auto_return", "strict_pin") or not pref or is_busy:
        return False
    if cur_account.strip().lower() == pref.lower():
        return False
    match_key = next((k for k in account_quotas if k.lower() == pref.lower()), "")
    if not match_key:
        return False
    return _is_account_healthy_for_return(account_quotas[match_key], policy)
