"""Direct local multi-account OAuth, quota probing, and account switching service."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from agy_quota_probe import (
    detect_cli_tos_error,
    extract_quota_buckets,
    probe_oauth_cloudcode,
    reconcile_family_accounts,
)
from config import ACCOUNTS_DIR, OAUTH_FILE

logger = logging.getLogger("antigravity.quota_service")

_QUOTA_CACHE_TTL = 120.0
_TOS_PROBE_TTL = 1800.0
_QUOTA_CACHE: dict[str, tuple[float, dict[str, Any]]] = {}
_TOS_CACHE: dict[str, tuple[float, tuple[bool, str]]] = {}


def _read_json(path: Path) -> dict[str, Any] | None:
    try:
        if not path.is_file():
            return None
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else None
    except (OSError, json.JSONDecodeError):
        return None


def sync_current_oauth_to_accounts() -> str | None:
    """Persist the currently active OAuth token into ACCOUNTS_DIR/<email>.json."""
    data = _read_json(OAUTH_FILE)
    if not data:
        return None
    email = str(data.get("id_token_email") or "").strip()
    if not email:
        return None
    try:
        ACCOUNTS_DIR.mkdir(parents=True, exist_ok=True)
        target = ACCOUNTS_DIR / f"{email}.json"
        target.write_text(json.dumps(data), encoding="utf-8")
        os.chmod(target, 0o600)
        return email
    except OSError as exc:
        logger.debug("Failed syncing OAuth token to accounts dir: %s", exc)
        return None


def list_accounts() -> list[str]:
    """List all known Google account emails from OAUTH_FILE and ACCOUNTS_DIR."""
    sync_current_oauth_to_accounts()
    emails: set[str] = set()
    active = _read_json(OAUTH_FILE)
    if active and active.get("id_token_email"):
        emails.add(str(active["id_token_email"]).strip())
    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            data = _read_json(fp)
            em = str((data or {}).get("id_token_email") or fp.stem).strip()
            if em:
                emails.add(em)
    return sorted(emails)


def export_accounts_map() -> dict[str, dict[str, Any]]:
    """Return {email: oauth_json} map for all local accounts (for cluster sync)."""
    sync_current_oauth_to_accounts()
    out: dict[str, dict[str, Any]] = {}
    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            data = _read_json(fp)
            if not data:
                continue
            em = str(data.get("id_token_email") or fp.stem).strip()
            if em:
                out[em] = data
    return out


def _resolve_unpatched_agy_bin() -> str | None:
    """Resolve an unpatched native agy binary so quota/ToS probes never hit a stopped local proxy."""
    native = shutil.which("agy-native")
    if native:
        return native
    bin_path = shutil.which("agy-bin")
    if bin_path:
        parent = Path(bin_path).parent
        backups = sorted(parent.glob("agy-bin.bak-*"), key=lambda p: p.stat().st_mtime, reverse=True)
        for bak in backups:
            if bak.is_file() and os.access(bak, os.X_OK):
                return str(bak)
        return bin_path
    return shutil.which("agy")


def _run_agy_usage_json(oauth_data: dict[str, Any]) -> dict[str, Any] | None:
    """Run `agy usage --json` in an isolated temporary HOME for the given OAuth payload."""
    agy_bin = _resolve_unpatched_agy_bin()
    if not agy_bin:
        return None
    try:
        with tempfile.TemporaryDirectory(prefix="agy_usage_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(json.dumps(oauth_data), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            env = {**os.environ, "HOME": tmp_home}
            proc = subprocess.run(
                [agy_bin, "usage", "--json"],
                env=env,
                capture_output=True,
                text=True,
                timeout=35,
                check=False,
            )
            if proc.returncode == 0 and proc.stdout.strip():
                data = json.loads(proc.stdout)
                return data if isinstance(data, dict) else None
    except Exception as exc:
        logger.debug("agy usage --json failed: %s", exc)
    return None


def _probe_tos_via_cli(oauth_data: dict[str, Any], email: str, *, force: bool = False) -> tuple[bool, str]:
    """Verify whether an account has a live ToS/403 ban by running a minimal `agy -p ok` check."""
    now = time.time()
    cached = _TOS_CACHE.get(email)
    if not force and cached and (now - cached[0]) < _TOS_PROBE_TTL:
        return cached[1]
    agy_bin = _resolve_unpatched_agy_bin()
    if not agy_bin:
        return True, "ok"
    try:
        with tempfile.TemporaryDirectory(prefix="agy_tos_") as tmp_home:
            cli_dir = Path(tmp_home) / ".gemini" / "antigravity-cli"
            cli_dir.mkdir(parents=True, exist_ok=True)
            oauth_dst = cli_dir / "antigravity-oauth-token"
            oauth_dst.write_text(json.dumps(oauth_data), encoding="utf-8")
            os.chmod(oauth_dst, 0o600)
            proc = subprocess.run(
                [agy_bin, "-p", "ok"],
                env={**os.environ, "HOME": tmp_home},
                capture_output=True,
                text=True,
                timeout=35,
                check=False,
            )
            combined = (proc.stdout or "") + "\n" + (proc.stderr or "")
            tos_info = detect_cli_tos_error(proc.returncode, proc.stdout or "", proc.stderr or "")
            if tos_info and tos_info.get("tos_healthy") is False:
                res = (False, str(tos_info.get("tos_status") or "tos_violation"))
                _TOS_CACHE[email] = (now, res)
                return res
            if proc.returncode != 0 and ("401" in combined or "unauthenticated" in combined.lower()):
                res = (False, "auth_expired")
                _TOS_CACHE[email] = (now, res)
                return res
            if proc.returncode == 0:
                res = (True, "ok")
                _TOS_CACHE[email] = (now, res)
                return res
    except Exception as exc:
        logger.debug("ToS CLI probe failed for %s: %s", email, exc)
    return True, "ok"


def _probe_account_payload(oauth_data: dict[str, Any], email: str, *, force: bool = False) -> dict[str, Any]:
    now = time.time()
    cached = _QUOTA_CACHE.get(email)
    if not force and cached and (now - cached[0]) < _QUOTA_CACHE_TTL:
        return cached[1]

    usage = _run_agy_usage_json(oauth_data)
    buckets = extract_quota_buckets(usage) if isinstance(usage, dict) else {}
    if not buckets or buckets.get("gemini_rem") is None:
        cloud = probe_oauth_cloudcode(oauth_data)
        if isinstance(cloud, dict) and cloud:
            cc_buckets = extract_quota_buckets(cloud)
            for k, v in {**cloud, **cc_buckets}.items():
                if k not in buckets or buckets[k] is None:
                    buckets[k] = v

    tos_ok = bool(buckets.get("tos_healthy", True))
    tos_status = str(buckets.get("tos_status") or ("ok" if tos_ok else "violation"))
    g_rem = buckets.get("gemini_rem")
    g_wk = buckets.get("gemini_weekly_rem")
    if isinstance(g_rem, (int, float)) and float(g_rem) <= 0.01:
        g_rem = 0.0
    if isinstance(g_wk, (int, float)) and float(g_wk) <= 0.01:
        g_wk = 0.0
        g_rem = 0.0
    exhausted = bool(buckets.get("quota_exhausted", False)) or (
        isinstance(g_rem, (int, float)) and float(g_rem) <= 0.01
    )

    # Probe live ToS status via CLI for any account that appears to have remaining quota (or on force)
    if tos_ok and (force or (isinstance(g_rem, (int, float)) and float(g_rem) > 0.01)):
        tos_ok, tos_status = _probe_tos_via_cli(oauth_data, email, force=force)

    # Enrich missing subscription tier via 24h local cache (then store newly discovered tiers)
    sub_label = buckets.get("subscription")
    plan_tier = buckets.get("plan_tier")
    if not sub_label or not plan_tier or str(plan_tier).lower() == "unknown":
        try:
            from agy_quota_probe import lookup_cached_tier

            cached_tier = lookup_cached_tier(email)
            if cached_tier:
                sub_label = sub_label or cached_tier.get("subscription")
                plan_tier = cached_tier.get("plan_tier") if (not plan_tier or plan_tier == "unknown") else plan_tier
        except Exception as exc:
            logger.debug("Tier cache lookup failed for %s: %s", email, exc)
    else:
        try:
            from agy_quota_probe import store_cached_tier

            store_cached_tier(
                email,
                str(plan_tier),
                str(sub_label),
                float(buckets.get("weekly_budget_usd") or 0.0),
                float(buckets.get("five_hour_budget_usd") or 0.0),
            )
        except Exception as exc:
            logger.debug("Tier cache store failed for %s: %s", email, exc)

    info: dict[str, Any] = {
        "email": email,
        "gemini_rem": g_rem,
        "gemini_weekly_rem": g_wk,
        "claude_rem": 0.0
        if isinstance(buckets.get("claude_rem"), (int, float)) and float(buckets["claude_rem"]) <= 0.01
        else buckets.get("claude_rem"),
        "claude_weekly_rem": 0.0
        if isinstance(buckets.get("claude_weekly_rem"), (int, float)) and float(buckets["claude_weekly_rem"]) <= 0.01
        else buckets.get("claude_weekly_rem"),
        "gemini_reset": buckets.get("gemini_reset"),
        "claude_reset": buckets.get("claude_reset"),
        "gemini_weekly_reset": buckets.get("gemini_weekly_reset"),
        "claude_weekly_reset": buckets.get("claude_weekly_reset"),
        "tos_healthy": tos_ok,
        "tos_status": tos_status,
        "quota_exhausted": exhausted,
        "eligible": tos_ok and not exhausted,
        "subscription": sub_label,
        "plan_tier": plan_tier,
        "last_checked": int(now),
    }
    if g_rem is not None or g_wk is not None or not tos_ok:
        _QUOTA_CACHE[email] = (now, info)
    return info


TOS_BAD_STATUSES = frozenset(
    {
        "tos_violation",
        "verification_required",
        "validation_required",
        "http_403",
        "account_ineligible",
        "family_tos_ban",
    }
)


def _iso_reset(val: Any) -> str | None:
    """Normalize epoch seconds/ms or ISO strings to UTC ISO-8601 (what the Web UI Date.parse expects)."""
    if val in (None, "", 0):
        return None
    ts: float | None = None
    if isinstance(val, (int, float)):
        f = float(val)
        ts = f / 1000.0 if f > 1e12 else f
    elif isinstance(val, str):
        s = val.strip()
        try:
            f = float(s)
            ts = f / 1000.0 if f > 1e12 else f
        except ValueError:
            return s or None
    if not ts or ts <= 0:
        return None
    return datetime.fromtimestamp(ts, UTC).isoformat().replace("+00:00", "Z")


def _iso_to_epoch(val: Any) -> float | None:
    if val in (None, "", 0):
        return None
    if isinstance(val, (int, float)):
        f = float(val)
        return f / 1000.0 if f > 1e12 else f
    try:
        s = str(val).strip()
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        return datetime.fromisoformat(s).timestamp()
    except ValueError:
        return None


def account_rank_key(
    email: str,
    info: dict[str, Any],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
) -> tuple[int, int, float, str]:
    """Deterministic 7d-first priority key (lower tuple = higher priority).

    Tier 0: Eligible with quota > 0 and 7d refresh NOT started yet.
    Tier 1: Eligible with quota > 0 and 7d refresh started (soonest 7d reset first).
    Tier 2: Exhausted (quota == 0, sorted by soonest available_at first).
    Tier 3: Unknown / no probe data.
    Tier 4: ToS violation / auth invalid / ineligible.
    """
    status = str(info.get("status") or "unknown").lower()
    tos_bad = info.get("tos_healthy") is False or status in TOS_BAD_STATUSES or status == "tos_violation"
    g5 = info.get("gemini_rem")
    gw = info.get("gemini_weekly_rem")
    no_data = g5 is None and gw is None
    exhausted = bool(info.get("quota_exhausted")) or status == "quota_exhausted"
    fg = str(info.get("family_group") or "")
    peer_collision = (
        1 if ((busy_accounts and email in busy_accounts) or (busy_families and fg and fg in busy_families)) else 0
    )

    if tos_bad:
        return (4, peer_collision, float("inf"), email.lower())
    if no_data and not exhausted:
        return (3, peer_collision, float("inf"), email.lower())
    if exhausted:
        avail_ts = _iso_to_epoch(
            info.get("available_at") or info.get("gemini_weekly_reset") or info.get("gemini_reset")
        )
        return (2, peer_collision, avail_ts if avail_ts is not None else float("inf"), email.lower())

    weekly_reset_ts = _iso_to_epoch(info.get("gemini_weekly_reset"))
    if weekly_reset_ts is None:
        return (0, peer_collision, 0.0, email.lower())
    return (1, peer_collision, weekly_reset_ts, email.lower())


def rank_accounts(
    account_quotas: dict[str, dict[str, Any]],
    *,
    busy_accounts: set[str] | None = None,
    busy_families: set[str] | None = None,
) -> list[str]:
    """Return account emails sorted by deterministic 7d-first priority."""
    return sorted(
        account_quotas.keys(),
        key=lambda em: account_rank_key(
            em,
            account_quotas.get(em) or {},
            busy_accounts=busy_accounts,
            busy_families=busy_families,
        ),
    )


def _present_account(info: dict[str, Any], *, now_ts: float | None = None) -> dict[str, Any]:
    """Return an API/UI-friendly copy: future ISO reset times plus `available_at` (only when exhausted)."""
    out = dict(info)
    cur_ts = time.time() if now_ts is None else now_ts

    def _future_iso(val: Any) -> str | None:
        iso = _iso_reset(val)
        if not iso:
            return None
        ep = _iso_to_epoch(iso)
        if ep is None or ep <= cur_ts:
            return None
        return iso

    for key in ("gemini_reset", "claude_reset", "gemini_weekly_reset", "claude_weekly_reset"):
        out[key] = _future_iso(info.get(key))

    def _empty(val: Any) -> bool:
        return isinstance(val, (int, float)) and float(val) <= 0.01

    # ToS violation / ban: account is unusable -> treat every quota as 0% and clear reset countdowns.
    tos_bad = info.get("tos_healthy") is False or str(info.get("tos_status") or "ok") in TOS_BAD_STATUSES
    if tos_bad:
        out["tos_healthy"] = False
        for key in ("gemini_rem", "gemini_weekly_rem", "claude_rem", "claude_weekly_rem"):
            out[key] = 0.0
        for key in ("gemini_reset", "gemini_weekly_reset", "claude_reset", "claude_weekly_reset"):
            out[key] = None

    # No weekly (7d) quota -> there is no usable 5h quota either, and no 5h reset to show.
    for fam in ("gemini", "claude"):
        if _empty(out.get(f"{fam}_weekly_rem")):
            out[f"{fam}_rem"] = 0.0 if out.get(f"{fam}_rem") is not None or fam == "gemini" else None
            out[f"{fam}_reset"] = None

    g5, gw = out.get("gemini_rem"), out.get("gemini_weekly_rem")
    no_data = g5 is None and gw is None
    exhausted = _empty(g5) or _empty(gw) or bool(info.get("quota_exhausted"))
    exhausted_resets = []
    if exhausted and not tos_bad:
        if out["gemini_weekly_reset"]:
            exhausted_resets.append(out["gemini_weekly_reset"])
        if out["gemini_reset"]:
            exhausted_resets.append(out["gemini_reset"])
    out["available_at"] = max(exhausted_resets) if exhausted_resets else None

    out["quota_exhausted"] = exhausted or tos_bad
    out["eligible"] = not (exhausted or tos_bad or no_data)
    # Effective status (the raw `tos_status` only describes ToS, so "ok" there is misleading).
    if tos_bad:
        out["status"] = "tos_violation"
    elif out["quota_exhausted"]:
        out["status"] = "quota_exhausted"
    elif no_data:
        out["status"] = "unknown"
    else:
        out["status"] = "ok"
    rk = account_rank_key(str(out.get("email") or ""), out)
    out["rank_tier"] = rk[0]
    out["weekly_started"] = bool(out.get("gemini_weekly_reset"))
    return out


def probe_all_accounts_quota(*, force: bool = False) -> dict[str, Any]:
    """Probe active account + all ACCOUNTS_DIR/*.json accounts and reconcile family groups."""
    sync_current_oauth_to_accounts()
    active_data = _read_json(OAUTH_FILE)
    active_email = str(active_data.get("id_token_email") or "").strip() if active_data else None
    accounts = list_accounts()
    account_quotas: dict[str, dict[str, Any]] = {}

    if active_email and active_data:
        account_quotas[active_email] = _probe_account_payload(active_data, active_email, force=force)

    targets: list[tuple[dict[str, Any], str]] = []
    if ACCOUNTS_DIR.is_dir():
        for fp in sorted(ACCOUNTS_DIR.glob("*.json")):
            data = _read_json(fp)
            if not data:
                continue
            em = str(data.get("id_token_email") or fp.stem).strip()
            if em and em != active_email:
                targets.append((data, em))

    if targets:
        with ThreadPoolExecutor(max_workers=4) as pool:
            probed = list(pool.map(lambda t: _probe_account_payload(t[0], t[1], force=force), targets))
        for (_, em), info in zip(targets, probed):
            account_quotas[em] = info

    family_groups = reconcile_family_accounts(account_quotas)
    account_quotas = {em: _present_account(info) for em, info in account_quotas.items()}
    ranked = rank_accounts(account_quotas)
    for idx, em in enumerate(ranked, start=1):
        account_quotas[em]["priority_rank"] = idx
    active_info = account_quotas.get(active_email, {}) if active_email else {}
    healthy_count = sum(1 for v in account_quotas.values() if v.get("eligible"))
    status_counts = {
        "ok": sum(1 for v in account_quotas.values() if v.get("status") == "ok"),
        "exhausted": sum(1 for v in account_quotas.values() if v.get("status") == "quota_exhausted"),
        "tos_violation": sum(1 for v in account_quotas.values() if v.get("status") == "tos_violation"),
        "unknown": sum(1 for v in account_quotas.values() if v.get("status") == "unknown"),
    }

    return {
        "ok": True,
        "authenticated": bool(active_email),
        "active_account": active_email,
        "accounts": accounts,
        "accounts_count": len(accounts),
        "total_accounts": len(accounts),
        "healthy_accounts": healthy_count,
        "status_counts": status_counts,
        "account_quotas": account_quotas,
        "family_groups": family_groups,
        "gemini_rem": active_info.get("gemini_rem"),
        "gemini_weekly_rem": active_info.get("gemini_weekly_rem"),
        "claude_rem": active_info.get("claude_rem"),
        "claude_weekly_rem": active_info.get("claude_weekly_rem"),
        "gemini_reset": active_info.get("gemini_reset"),
        "claude_reset": active_info.get("claude_reset"),
        "gemini_weekly_reset": active_info.get("gemini_weekly_reset"),
        "claude_weekly_reset": active_info.get("claude_weekly_reset"),
        "tos_status": active_info.get("tos_status", "ok"),
        "tos_healthy": active_info.get("tos_healthy", True),
        "quota_exhausted": bool(active_info.get("quota_exhausted", False)),
        "subscription": active_info.get("subscription"),
        "plan_tier": active_info.get("plan_tier"),
        "last_probe": datetime.now(UTC).isoformat(),
    }


def switch_active_account(email: str) -> dict[str, Any]:
    """Atomically switch active Google account OAuth token."""
    target_email = email.strip()
    if not target_email:
        return {"ok": False, "error": "missing_email"}
    sync_current_oauth_to_accounts()
    src = ACCOUNTS_DIR / f"{target_email}.json"
    if not src.is_file():
        return {"ok": False, "error": f"Account not found: {target_email}"}
    try:
        OAUTH_FILE.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile("w", dir=str(OAUTH_FILE.parent), delete=False, encoding="utf-8") as tmp:
            tmp.write(src.read_text(encoding="utf-8"))
            tmp_path = Path(tmp.name)
        os.chmod(tmp_path, 0o600)
        shutil.move(str(tmp_path), str(OAUTH_FILE))
        _QUOTA_CACHE.pop(target_email, None)
        return {"ok": True, "active_account": target_email}
    except OSError as exc:
        return {"ok": False, "error": str(exc)}


def logout_active_account(email: str = "") -> dict[str, Any]:
    """Remove specified account (or current active account) from local OAuth storage."""
    target = email.strip()
    removed: list[str] = []
    if not target:
        active = _read_json(OAUTH_FILE)
        target = str((active or {}).get("id_token_email") or "").strip()
    if OAUTH_FILE.is_file():
        active = _read_json(OAUTH_FILE)
        active_em = str((active or {}).get("id_token_email") or "").strip()
        if not target or active_em == target:
            OAUTH_FILE.unlink(missing_ok=True)
            removed.append(active_em or "active")
    if target:
        acct_file = ACCOUNTS_DIR / f"{target}.json"
        if acct_file.is_file():
            acct_file.unlink(missing_ok=True)
            removed.append(target)
        _QUOTA_CACHE.pop(target, None)
    return {"ok": True, "removed": removed}
