"""Accounts endpoint parity handlers for Android AVF HTTP API."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import threading
import time
from collections.abc import Callable
from typing import Any

from agy_android_store import read_json_file, run_agy_auth, state_dir, write_json_file

AuthRunner = Callable[..., dict[str, Any]]

_VALID_PIN_MODES = {"off", "auto_return", "strict", "sticky"}
_SAFE_ALIAS_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._@-]{0,63}$")
_SAFE_GCP_ID_RE = re.compile(r"^[a-z0-9][a-z0-9-]{0,63}$")
_OAUTH_URL_RE = re.compile(
    r"https://(?:accounts\.google\.com/o/oauth2/[^\s\"'<>]+|[^\s\"'<>]*oauth[^\s\"'<>]+)",
    re.IGNORECASE,
)
_LOGIN_LOCK = threading.Lock()
_LOGIN_PROC: subprocess.Popen[str] | None = None
_LOGIN_STATE: dict[str, Any] = {
    "status": "idle",
    "url": None,
    "alias": None,
    "gcp": False,
    "project": None,
    "region": None,
    "updated_at": 0,
}


def _policy_path():
    return state_dir() / "account_policy.json"


def _family_path():
    return state_dir() / "family_groups.json"


def _tiers_path():
    return state_dir() / "tier_overrides.json"


def build_accounts_payload(*, auth_fn: AuthRunner = run_agy_auth) -> dict[str, Any]:
    listed = auth_fn(["list"])
    if not listed.get("ok"):
        return {
            "ok": True,
            "tos_status": "ok",
            "active_account": None,
            "accounts": [],
            "account_quotas": {},
            "agy_auth": {"available": bool(shutil.which("agy-auth"))},
        }
    accounts_raw = listed.get("accounts") or []
    account_quotas: dict[str, dict[str, Any]] = {}
    emails: list[str] = []
    active_email: str | None = None
    for item in accounts_raw:
        if not isinstance(item, dict) or not item.get("email"):
            continue
        em = str(item["email"]).strip()
        emails.append(em)
        if item.get("active"):
            active_email = em
        usage = item.get("usage") if isinstance(item.get("usage"), dict) else {}
        five_h = usage.get("five_hour") if isinstance(usage.get("five_hour"), dict) else {}
        weekly = usage.get("weekly") if isinstance(usage.get("weekly"), dict) else {}
        account_quotas[em] = {
            "email": em,
            "account_id": item.get("id"),
            "alias": item.get("alias"),
            "auth_method": item.get("auth_method"),
            "plan": item.get("plan"),
            "gemini_5h_pct": five_h.get("remaining_percent"),
            "gemini_weekly_pct": weekly.get("remaining_percent"),
            "gemini_reset": five_h.get("resets_at"),
            "gemini_weekly_reset": weekly.get("resets_at"),
            "tos_healthy": True,
            "tos_status": "ok",
        }
    st = auth_fn(["status"], timeout=10)
    return {
        "ok": True,
        "tos_status": "ok",
        "active_account": active_email,
        "accounts": emails,
        "account_quotas": account_quotas,
        "agy_auth": {
            "available": True,
            "slot": st.get("slot") if st.get("ok") else None,
            "session_flag": st.get("session_flag") if st.get("ok") else None,
        },
    }


def _load_policy() -> dict[str, Any]:
    raw = read_json_file(_policy_path(), {})
    if not isinstance(raw, dict):
        return {"preferred_account": "", "pin_mode": "off"}
    return {
        "preferred_account": str(raw.get("preferred_account") or "").strip(),
        "pin_mode": str(raw.get("pin_mode") or "off").strip().lower(),
    }


def _load_family_groups() -> dict[str, Any]:
    raw = read_json_file(_family_path(), {})
    groups = raw.get("groups") if isinstance(raw, dict) and isinstance(raw.get("groups"), dict) else {}
    unlinked = raw.get("unlinked") if isinstance(raw, dict) and isinstance(raw.get("unlinked"), list) else []
    return {"groups": groups, "unlinked": unlinked}


def _load_tiers() -> dict[str, Any]:
    raw = read_json_file(_tiers_path(), {})
    return raw if isinstance(raw, dict) else {}


def handle_accounts_get(
    path: str,
    query: dict[str, list[str]],
    *,
    auth_fn: AuthRunner = run_agy_auth,
) -> tuple[int, dict[str, Any]] | None:
    if path in ("/accounts/quotas", "/api/accounts/quotas"):
        _ = query.get("force")
        return 200, build_accounts_payload(auth_fn=auth_fn)
    if path == "/api/accounts/pin":
        return 200, {"ok": True, "policy": _load_policy(), "remote_control": {"ok": True, "runtime": "android"}}
    if path == "/api/accounts/family-groups":
        return 200, {"ok": True, **_load_family_groups()}
    if path == "/api/accounts/tiers":
        return 200, {"ok": True, "tiers": _load_tiers()}
    return None


def _handle_switch(body: dict[str, Any], auth_fn: AuthRunner) -> tuple[int, dict[str, Any]]:
    target = str(body.get("account") or body.get("email") or "").strip()
    if not target:
        return 400, {"ok": False, "error": "missing_email"}
    req_family = str(body.get("model_family") or "").strip().lower()
    req_override = body.get("model_override")
    if req_family in {"gemini", "claude"}:
        os.environ["AGY_ACTIVE_MODEL_FAMILY"] = req_family
        if req_family == "claude" and req_override:
            os.environ["AGY_ACTIVE_MODEL_OVERRIDE"] = str(req_override).strip()
        else:
            os.environ.pop("AGY_ACTIVE_MODEL_OVERRIDE", None)
    res = auth_fn(["switch", target, "--target=cli"])
    if not res.get("ok"):
        return 400, res
    return 200, {
        **res,
        "active_account": res.get("active_account") or target,
        "active_model_family": os.environ.get("AGY_ACTIVE_MODEL_FAMILY", "gemini"),
        "active_model_override": os.environ.get("AGY_ACTIVE_MODEL_OVERRIDE") or None,
    }


def _handle_pin(body: dict[str, Any], auth_fn: AuthRunner) -> tuple[int, dict[str, Any]]:
    pref = str(body.get("preferred_account") or body.get("account") or body.get("email") or "").strip()
    mode = str(body.get("pin_mode") or ("auto_return" if pref else "off")).strip().lower()
    if mode not in _VALID_PIN_MODES:
        return 400, {"ok": False, "error": "invalid_account_policy"}
    policy = {"preferred_account": pref, "pin_mode": mode}
    write_json_file(_policy_path(), policy)
    payload: dict[str, Any] = {"ok": True, "policy": policy}
    if bool(body.get("switch_now", bool(pref))) and pref:
        sw = auth_fn(["switch", pref, "--target=cli"])
        payload["switch"] = sw
        payload["ok"] = bool(sw.get("ok"))
        return (200 if payload["ok"] else 500), payload
    return 200, payload


def _terminate_login_proc() -> None:
    global _LOGIN_PROC
    proc = _LOGIN_PROC
    _LOGIN_PROC = None
    if proc is None:
        return
    try:
        if proc.poll() is None:
            proc.terminate()
            proc.wait(timeout=3)
    except (OSError, subprocess.SubprocessError):
        try:
            proc.kill()
        except OSError as exc:
            _ = exc


def _handle_login(body: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    global _LOGIN_PROC
    action = str(body.get("action") or "start").strip().lower()
    with _LOGIN_LOCK:
        if action == "status":
            return 200, {"ok": True, **_LOGIN_STATE}
        if action == "cancel":
            _terminate_login_proc()
            _LOGIN_STATE.update({"status": "idle", "url": None, "updated_at": int(time.time())})
            return 200, {"ok": True, **_LOGIN_STATE}
        if action != "start":
            return 400, {"ok": False, "error": "invalid_login_action"}

        binary = shutil.which("agy-auth")
        if not binary:
            _terminate_login_proc()
            _LOGIN_STATE.update({"status": "unavailable", "url": None, "updated_at": int(time.time())})
            return 503, {"ok": False, "error": "agy_auth_not_found", **_LOGIN_STATE}

        alias = str(body.get("alias") or "").strip() or None
        gcp = bool(body.get("gcp", False))
        project = str(body.get("project") or body.get("gcp_project") or "").strip() or None
        region = str(body.get("region") or body.get("gcp_region") or "").strip() or None
        if alias and not _SAFE_ALIAS_RE.fullmatch(alias):
            return 400, {"ok": False, "error": "invalid_argument", "field": "alias"}
        if project and not _SAFE_GCP_ID_RE.fullmatch(project):
            return 400, {"ok": False, "error": "invalid_argument", "field": "project"}
        if region and not _SAFE_GCP_ID_RE.fullmatch(region):
            return 400, {"ok": False, "error": "invalid_argument", "field": "region"}
        cmd = [binary, "login", "--no-browser"]
        if alias:
            cmd.extend(["--alias", alias])
        if gcp and project:
            cmd.extend(["--gcp", "--project", project])
            if region:
                cmd.extend(["--region", region])

        _terminate_login_proc()
        env = os.environ.copy()
        env.setdefault("TERM", "dumb")
        env["BROWSER"] = "true"
        try:
            proc = subprocess.Popen(
                cmd,
                stdin=subprocess.PIPE,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                encoding="utf-8",
                errors="replace",
                env=env,
            )
        except OSError as exc:
            _LOGIN_STATE.update({"status": "error", "url": None, "updated_at": int(time.time())})
            return 500, {"ok": False, "error": str(exc), **_LOGIN_STATE}

        auth_url: str | None = None
        output_lines: list[str] = []
        deadline = time.monotonic() + 8.0
        while time.monotonic() < deadline and proc.stdout is not None:
            line = proc.stdout.readline()
            if not line:
                if proc.poll() is not None:
                    break
                time.sleep(0.05)
                continue
            output_lines.append(line.strip())
            m = _OAUTH_URL_RE.search(line)
            if m:
                auth_url = m.group(0)
                break

        if not auth_url:
            _LOGIN_PROC = proc
            _terminate_login_proc()
            err = " ".join(x for x in output_lines if x)[:300] or "oauth_url_not_found"
            _LOGIN_STATE.update({"status": "error", "url": None, "updated_at": int(time.time())})
            return 502, {"ok": False, "error": err, **_LOGIN_STATE}

        _LOGIN_PROC = proc
        _LOGIN_STATE.update(
            {
                "status": "awaiting_code",
                "url": auth_url,
                "alias": alias,
                "gcp": gcp,
                "project": project,
                "region": region,
                "updated_at": int(time.time()),
            }
        )
        return 200, {"ok": True, **_LOGIN_STATE}


def _handle_login_code(body: dict[str, Any]) -> tuple[int, dict[str, Any]]:
    global _LOGIN_PROC
    code_val = str(body.get("code") or "").strip()
    if not code_val:
        return 400, {"ok": False, "error": "missing_code"}
    with _LOGIN_LOCK:
        proc = _LOGIN_PROC
        if _LOGIN_STATE.get("status") != "awaiting_code" or proc is None or proc.poll() is not None:
            _terminate_login_proc()
            _LOGIN_STATE.update({"status": "idle", "url": None, "updated_at": int(time.time())})
            return 400, {"ok": False, "error": "no_active_login"}
        try:
            if proc.stdin is None:
                return 500, {"ok": False, "error": "login_stdin_unavailable"}
            proc.stdin.write(code_val + "\n")
            proc.stdin.flush()
            out, _ = proc.communicate(timeout=20)
            ok = proc.returncode == 0
            err = "" if ok else (out or f"exit {proc.returncode}").strip()[:300]
        except (OSError, subprocess.SubprocessError) as exc:
            _terminate_login_proc()
            _LOGIN_STATE.update({"status": "error", "url": None, "updated_at": int(time.time())})
            return 500, {"ok": False, "error": str(exc), "status": "error"}
        _LOGIN_PROC = None
        _LOGIN_STATE.update({"status": "idle" if ok else "error", "url": None, "updated_at": int(time.time())})
        if not ok:
            return 400, {"ok": False, "error": err, "status": "error"}
        return 200, {"ok": True, "status": "idle"}


def handle_accounts_post(
    path: str,
    body: dict[str, Any],
    *,
    auth_fn: AuthRunner = run_agy_auth,
) -> tuple[int, dict[str, Any]] | None:
    if path in ("/switch", "/api/accounts/switch"):
        return _handle_switch(body, auth_fn)
    if path == "/api/accounts/rotate":
        args = ["rotate", "--target=cli"]
        if body.get("force"):
            args.append("--force")
        res = auth_fn(args)
        return (200 if res.get("ok") else 400), res
    if path == "/api/accounts/pin":
        return _handle_pin(body, auth_fn)
    if path == "/api/accounts/alias":
        query = str(body.get("query") or body.get("account") or body.get("email") or "").strip()
        if not query:
            return 400, {"ok": False, "error": "missing_query"}
        alias = body.get("alias")
        if alias is None or str(alias).strip() == "":
            res = auth_fn(["alias", query, "--clear"])
        else:
            res = auth_fn(["alias", query, str(alias).strip()])
        code = 200 if res.get("ok") else (503 if res.get("error") == "agy_auth_not_found" else 400)
        return code, res
    if path == "/api/accounts/clean":
        args = ["clean"]
        if body.get("dry_run"):
            args.append("--dry-run")
        res = auth_fn(args)
        code = 200 if res.get("ok") else (503 if res.get("error") == "agy_auth_not_found" else 400)
        return code, res
    if path == "/api/accounts/export":
        export_dir = str(body.get("dir") or (state_dir() / "exports"))
        args = ["export", "--dir", export_dir]
        queries = body.get("queries")
        if isinstance(queries, list):
            args.extend(str(q) for q in queries if str(q).strip())
        res = auth_fn(args)
        code = 200 if res.get("ok") else (503 if res.get("error") == "agy_auth_not_found" else 400)
        return code, {"warning": "Exported credentials are plaintext; delete after use.", **res}
    if path in ("/accounts/logout", "/api/accounts/logout"):
        email = str(body.get("account") or body.get("email") or "").strip()
        if not email:
            listed = auth_fn(["list"])
            if listed.get("ok"):
                for item in listed.get("accounts") or []:
                    if isinstance(item, dict) and item.get("active") and item.get("email"):
                        email = str(item["email"]).strip()
                        break
        if not email:
            return 400, {"ok": False, "error": "no_active_account"}
        res = auth_fn(["remove", email, "--logout", "--yes"])
        return (200 if res.get("ok") else 400), res
    if path == "/api/accounts/tos/recheck":
        email = str(body.get("account") or body.get("email") or "").strip()
        if not email:
            return 400, {"ok": False, "error": "missing_email"}
        return 200, {
            "ok": True,
            "email": email,
            "tos_status": "ok",
            "tos_healthy": True,
            "recovered": bool(body.get("manual_unban", False)),
        }
    if path == "/api/accounts/family-groups":
        groups = body.get("groups") if isinstance(body.get("groups"), dict) else {}
        unlinked = body.get("unlinked") if isinstance(body.get("unlinked"), list) else []
        saved = {"groups": groups, "unlinked": unlinked}
        write_json_file(_family_path(), saved)
        return 200, {"ok": True, **saved}
    if path in ("/accounts/login", "/api/accounts/login"):
        return _handle_login(body)
    if path in ("/accounts/login/code", "/api/accounts/login/code"):
        return _handle_login_code(body)
    if path == "/api/accounts/tiers":
        cur = _load_tiers()
        if isinstance(body.get("tiers"), dict):
            for k, v in body["tiers"].items():
                cur[str(k).strip()] = {"plan_tier": v, "source": "manual"}
        else:
            em = str(body.get("email") or body.get("account") or "").strip()
            if not em:
                return 400, {"ok": False, "error": "missing_email"}
            cur[em] = {"plan_tier": body.get("plan_tier"), "source": "manual"}
        write_json_file(_tiers_path(), cur)
        return 200, {"ok": True, "tiers": cur}
    if path == "/api/accounts/tiers/sync-omniroute":
        return 502, {"ok": False, "error": "omniroute_not_configured"}
    return None
