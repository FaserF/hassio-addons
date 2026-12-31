"""Infisical -> GitHub webhook, secret, and variable synchronizer for antigravity-headless.

All settings are opt-in and read from /data/options.json with environment variable overrides.
No personal domains, IPs, or secrets are hardcoded.
"""

from __future__ import annotations

import json
import logging
import os
import subprocess
import tempfile
import urllib.error
import urllib.request
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import yaml
from config import OPTIONS_FILE

log = logging.getLogger("antigravity.fleet_github_sync")

WANTED_EVENTS = [
    "check_run",
    "code_scanning_alert",
    "dependabot_alert",
    "deployment_status",
    "issue_comment",
    "issues",
    "pull_request",
    "pull_request_review",
    "pull_request_review_comment",
    "release",
    "secret_scanning_alert",
    "workflow_job",
    "workflow_run",
]
DEFAULT_OMNIROUTE_MODELS = "auto/coding,auto/smart,auto"
STATE_FILE = Path(os.environ.get("FLEET_GITHUB_SYNC_STATE", "/data/fleet_github_sync_state.json"))

_LAST_STATE: dict[str, Any] = {}


def _read_options() -> dict[str, Any]:
    if not OPTIONS_FILE.is_file():
        return {}
    try:
        data = json.loads(OPTIONS_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError) as exc:
        log.debug("Could not read options file %s: %s", OPTIONS_FILE, exc)
        return {}


def _opt_bool(opts: dict[str, Any], key: str, env_key: str, default: bool = False) -> bool:
    raw = os.environ.get(env_key)
    if raw is not None and raw.strip() != "":
        return raw.strip().lower() in {"1", "true", "yes", "on"}
    val = opts.get(key, default)
    return bool(val)


def _opt_str(opts: dict[str, Any], key: str, env_key: str, default: str = "") -> str:
    raw = os.environ.get(env_key)
    if raw is not None and raw.strip() != "":
        return raw.strip()
    val = opts.get(key, default)
    return str(val).strip() if val is not None else default


def resolve_sync_config() -> dict[str, Any]:
    """Resolve effective Fleet GitHub Sync configuration from options.json and env."""
    opts = _read_options()
    komodo_raw = _opt_str(opts, "fleet_github_sync_komodo_repos", "FLEET_GITHUB_SYNC_KOMODO_REPOS", "")
    return {
        "enabled": _opt_bool(opts, "fleet_github_sync_enabled", "FLEET_GITHUB_SYNC_ENABLED", False),
        "owner": _opt_str(opts, "fleet_github_sync_owner", "FLEET_GITHUB_SYNC_OWNER", ""),
        "webhook_url": _opt_str(opts, "fleet_github_sync_webhook_url", "FLEET_GITHUB_SYNC_WEBHOOK_URL", ""),
        "manifest_url": _opt_str(opts, "fleet_github_sync_manifest_url", "FLEET_GITHUB_SYNC_MANIFEST_URL", ""),
        "komodo_repos": {r.strip() for r in komodo_raw.split(",") if r.strip()},
        "infisical_url": _opt_str(opts, "infisical_url", "INFISICAL_URL", ""),
        "infisical_token": _opt_str(opts, "infisical_token", "INFISICAL_TOKEN", ""),
        "infisical_project_id": _opt_str(opts, "infisical_project_id", "INFISICAL_PROJECT_ID", ""),
        "infisical_env": _opt_str(opts, "infisical_env", "INFISICAL_ENV", "prod"),
        "infisical_client_id": os.environ.get("INFISICAL_CLIENT_ID", "").strip(),
        "infisical_client_secret": os.environ.get("INFISICAL_CLIENT_SECRET", "").strip(),
        "ha_dev_url": os.environ.get("HA_DEV_URL", "").strip(),
    }


def _load_state() -> dict[str, Any]:
    if _LAST_STATE:
        return dict(_LAST_STATE)
    if STATE_FILE.is_file():
        try:
            data = json.loads(STATE_FILE.read_text(encoding="utf-8"))
            if isinstance(data, dict):
                _LAST_STATE.update(data)
                return dict(_LAST_STATE)
        except (OSError, json.JSONDecodeError) as exc:
            log.debug("Failed loading sync state: %s", exc)
    return {}


def _save_state(state: dict[str, Any]) -> None:
    _LAST_STATE.clear()
    _LAST_STATE.update(state)
    try:
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        payload = json.dumps(state, indent=2, sort_keys=True)
        if os.name != "nt":
            tmp = STATE_FILE.with_name(f"{STATE_FILE.name}.{os.getpid()}.tmp")
            flags = os.O_WRONLY | os.O_CREAT | os.O_TRUNC | getattr(os, "O_NOFOLLOW", 0)
            fd = os.open(tmp, flags, 0o600)
            with os.fdopen(fd, "w", encoding="utf-8") as handle:
                handle.write(payload)
            os.replace(tmp, STATE_FILE)
        else:
            STATE_FILE.write_text(payload, encoding="utf-8")
    except OSError as exc:
        log.debug("Could not persist sync state (%s)", type(exc).__name__)


def get_fleet_github_sync_status() -> dict[str, Any]:
    """Return status snapshot for REST API, MCP, and Home Assistant sensors."""
    cfg = resolve_sync_config()
    state = _load_state()
    if not cfg["enabled"]:
        status = "disabled"
    elif not state:
        status = "idle"
    elif state.get("ok"):
        status = "ok"
    else:
        status = "error"
    return {
        "enabled": cfg["enabled"],
        "owner": cfg["owner"],
        "status": status,
        "last_run_at": state.get("last_run_at"),
        "ok": state.get("ok"),
        "repos_checked": state.get("repos_checked", 0),
        "changes_applied": state.get("changes_applied", 0),
        "errors": state.get("errors", []),
        "dry_run": state.get("dry_run", False),
    }


def fetch_infisical_secrets(cfg: dict[str, Any]) -> dict[str, str]:
    """Load fleet secrets from Infisical (token or universal-auth) and process env."""
    secrets: dict[str, str] = {}
    url = str(cfg.get("infisical_url") or "").rstrip("/")
    pid = str(cfg.get("infisical_project_id") or "")
    env_name = str(cfg.get("infisical_env") or "prod")
    tok = str(cfg.get("infisical_token") or "")
    if url and pid:
        try:
            if not tok and cfg.get("infisical_client_id") and cfg.get("infisical_client_secret"):
                login_req = urllib.request.Request(
                    f"{url}/api/v1/auth/universal-auth/login",
                    data=json.dumps(
                        {"clientId": cfg["infisical_client_id"], "clientSecret": cfg["infisical_client_secret"]}
                    ).encode("utf-8"),
                    headers={"Content-Type": "application/json"},
                    method="POST",
                )
                tok = str(
                    json.loads(urllib.request.urlopen(login_req, timeout=10).read().decode("utf-8"))["accessToken"]
                )
            if tok:
                for spath in ("/stacks-shared", "/"):
                    req = urllib.request.Request(
                        f"{url}/api/v3/secrets/raw?workspaceId={pid}&environment={env_name}&secretPath={spath}",
                        headers={"Authorization": f"Bearer {tok}"},
                    )
                    data = json.loads(urllib.request.urlopen(req, timeout=10).read().decode("utf-8"))
                    for item in data.get("secrets", []):
                        k = str(item.get("secretKey") or "")
                        v = str(item.get("secretValue") or "")
                        if k and v:
                            secrets.setdefault(k, v)
        except (urllib.error.URLError, KeyError, json.JSONDecodeError, OSError) as exc:
            log.warning("Infisical fetch unavailable (%s); falling back to process env", exc)

    for key in (
        "BOT_APP_ID",
        "BOT_PRIVATE_KEY",
        "OMNIROUTE_BASE_URL",
        "OMNIROUTE_API_KEY",
        "OMNIROUTE_OPENHANDS_API_KEY",
        "HERMES_WEBHOOK_URL",
        "HERMES_WEBHOOK_SECRET",
        "GITHUB_WEBHOOK_SECRET",
        "HA_DEV_URL",
        "HA_DEV_TOKEN",
        "HA_DEV_CONTROL_TOKEN",
        "KOMODO_API_URL",
        "KOMODO_API_KEY",
        "KOMODO_API_SECRET",
    ):
        val = os.environ.get(key, "").strip()
        if key not in secrets and val:
            secrets[key] = val

    if cfg.get("ha_dev_url"):
        secrets.setdefault("HA_DEV_URL", str(cfg["ha_dev_url"]))
    if cfg.get("webhook_url"):
        secrets.setdefault("HERMES_WEBHOOK_URL", str(cfg["webhook_url"]))
    if "OMNIROUTE_OPENHANDS_API_KEY" in secrets and "OMNIROUTE_API_KEY" not in secrets:
        secrets["OMNIROUTE_API_KEY"] = secrets["OMNIROUTE_OPENHANDS_API_KEY"]
    if "KOMODO_API_URL" in secrets and "KOMODO_URL" not in secrets:
        secrets["KOMODO_URL"] = secrets["KOMODO_API_URL"]
    if "GITHUB_WEBHOOK_SECRET" in secrets and "HERMES_WEBHOOK_SECRET" not in secrets:
        secrets["HERMES_WEBHOOK_SECRET"] = secrets["GITHUB_WEBHOOK_SECRET"]
    return secrets


def load_fleet_types(manifest_source: str) -> dict[str, str]:
    """Load repo name -> type mapping from local file path or HTTP(S) URL."""
    if not manifest_source:
        return {}
    try:
        if manifest_source.startswith(("http://", "https://")):
            raw = urllib.request.urlopen(manifest_source, timeout=15).read().decode("utf-8")
        else:
            p = Path(manifest_source)
            if not p.is_file():
                return {}
            raw = p.read_text(encoding="utf-8")
        data = yaml.safe_load(raw) or {}
        return {
            str(entry["name"]): str(entry.get("type", "generic"))
            for entry in (data.get("repos") or [])
            if isinstance(entry, dict) and entry.get("name")
        }
    except (OSError, urllib.error.URLError, yaml.YAMLError) as exc:
        log.warning("Could not load fleet manifest %s: %s", manifest_source, exc)
        return {}


def _gh_api(endpoint: str, *, method: str = "GET", payload: dict[str, Any] | None = None) -> tuple[int, Any]:
    cmd = ["gh", "api", endpoint, "-X", method]
    if payload is not None:
        cmd += ["--input", "-"]
    res = subprocess.run(
        cmd,
        input=json.dumps(payload) if payload is not None else None,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        check=False,
    )
    if res.returncode != 0:
        return res.returncode, res.stderr.strip() or res.stdout.strip()
    return 0, json.loads(res.stdout) if res.stdout.strip() else {}


def _set_secret(owner: str, repo: str, name: str, value: str) -> bool:
    if name == "BOT_PRIVATE_KEY":
        with tempfile.NamedTemporaryFile("w", delete=False, suffix=".pem", encoding="utf-8") as tf:
            tf.write(value)
            tmp_path = tf.name
        try:
            with open(tmp_path, encoding="utf-8") as fh:
                res = subprocess.run(
                    ["gh", "secret", "set", name, "-R", f"{owner}/{repo}"],
                    stdin=fh,
                    capture_output=True,
                    text=True,
                    check=False,
                )
            return res.returncode == 0
        finally:
            Path(tmp_path).unlink(missing_ok=True)
    res = subprocess.run(
        ["gh", "secret", "set", name, "-R", f"{owner}/{repo}", "--body", value],
        capture_output=True,
        text=True,
        check=False,
    )
    return res.returncode == 0


def reconcile_webhook(owner: str, repo: str, webhook_url: str, webhook_secret: str, *, apply: bool) -> tuple[str, int]:
    """Ensure repo webhook exists and subscribes to WANTED_EVENTS."""
    if not webhook_url:
        return "hook:skipped", 0
    rc, hooks = _gh_api(f"repos/{owner}/{repo}/hooks")
    if rc != 0:
        return f"hook:error({str(hooks)[:80]})", 0
    existing = next((h for h in hooks if webhook_url in str((h.get("config") or {}).get("url") or "")), None)
    if not existing:
        if not apply:
            return "hook:would-create", 1
        cfg: dict[str, Any] = {"url": webhook_url, "content_type": "json", "insecure_ssl": "0"}
        if webhook_secret:
            cfg["secret"] = webhook_secret
        p_rc, err = _gh_api(
            f"repos/{owner}/{repo}/hooks",
            method="POST",
            payload={"name": "web", "active": True, "events": WANTED_EVENTS, "config": cfg},
        )
        return ("hook:created", 1) if p_rc == 0 else (f"hook:create-failed({str(err)[:80]})", 0)
    curr_events = set(existing.get("events") or [])
    missing_events = sorted(set(WANTED_EVENTS) - curr_events)
    if not missing_events and existing.get("active") is True:
        return "hook:ok", 0
    if not apply:
        return f"hook:would-patch(+{len(missing_events)})", 1
    patch_body: dict[str, Any] = {"active": True, "events": sorted(curr_events | set(WANTED_EVENTS))}
    if webhook_secret:
        patch_cfg = dict(existing.get("config") or {})
        patch_cfg["secret"] = webhook_secret
        patch_body["config"] = patch_cfg
    p_rc, err = _gh_api(f"repos/{owner}/{repo}/hooks/{existing['id']}", method="PATCH", payload=patch_body)
    return (f"hook:patched(+{len(missing_events)})", 1) if p_rc == 0 else (f"hook:patch-failed({str(err)[:80]})", 0)


def reconcile_secrets_and_vars(
    owner: str,
    repo: str,
    repo_type: str,
    is_private: bool,
    pool: dict[str, str],
    komodo_repos: set[str],
    *,
    apply: bool,
) -> tuple[str, int]:
    """Reconcile missing GitHub secrets and repo variables."""
    desired_secrets = [
        "BOT_APP_ID",
        "BOT_PRIVATE_KEY",
        "OMNIROUTE_BASE_URL",
        "OMNIROUTE_API_KEY",
        "OMNIROUTE_OPENHANDS_API_KEY",
        "HERMES_WEBHOOK_URL",
        "HERMES_WEBHOOK_SECRET",
    ]
    if repo_type in {"ha-integration", "ha-addon", "ha-config"} or repo.startswith("ha-"):
        desired_secrets.extend(["HA_DEV_URL", "HA_DEV_TOKEN", "HA_DEV_CONTROL_TOKEN"])
    if repo in komodo_repos:
        desired_secrets.extend(["KOMODO_URL", "KOMODO_API_KEY", "KOMODO_API_SECRET"])

    s_res = subprocess.run(
        ["gh", "secret", "list", "-R", f"{owner}/{repo}", "--json", "name"],
        capture_output=True,
        text=True,
        check=False,
    )
    existing = (
        {x["name"] for x in json.loads(s_res.stdout)} if s_res.returncode == 0 and s_res.stdout.strip() else set()
    )
    to_set = [k for k in desired_secrets if k in pool and k not in existing]
    changes = 0
    if apply:
        for key in to_set:
            if _set_secret(owner, repo, key, pool[key]):
                changes += 1
    else:
        changes += len(to_set)

    v_res = subprocess.run(
        ["gh", "variable", "list", "-R", f"{owner}/{repo}", "--json", "name"],
        capture_output=True,
        text=True,
        check=False,
    )
    existing_vars = (
        {x["name"] for x in json.loads(v_res.stdout)} if v_res.returncode == 0 and v_res.stdout.strip() else set()
    )
    desired_vars = {"OMNIROUTE_MODELS": DEFAULT_OMNIROUTE_MODELS}
    if is_private:
        desired_vars["RUNNER_ROUTING_V2"] = "true"
    vars_set = 0
    for vname, vval in desired_vars.items():
        if vname in existing_vars:
            continue
        if apply:
            vr = subprocess.run(
                ["gh", "variable", "set", vname, "-R", f"{owner}/{repo}", "--body", vval],
                capture_output=True,
                text=True,
                check=False,
            )
            if vr.returncode == 0:
                vars_set += 1
        else:
            vars_set += 1
    changes += vars_set
    return f"secrets:{len(to_set)},vars:{vars_set}", changes


def _list_active_repos(owner: str, target_repo: str = "") -> list[dict[str, Any]]:
    if target_repo:
        name = target_repo.split("/")[-1]
        rc, info = _gh_api(f"repos/{owner}/{name}")
        return [{"name": name, "isPrivate": bool(info.get("private"))}] if rc == 0 else []
    res = subprocess.run(
        ["gh", "repo", "list", owner, "--limit", "200", "--no-archived", "--json", "name,isPrivate,isFork"],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return []
    return [r for r in json.loads(res.stdout) if not r.get("isFork")]


def run_fleet_github_sync(*, apply: bool = True, target_repo: str = "") -> dict[str, Any]:
    """Execute fleet GitHub webhook, secret, and variable reconciliation."""
    cfg = resolve_sync_config()
    owner = cfg["owner"]
    now_iso = datetime.now(UTC).isoformat().replace("+00:00", "Z")
    if not owner:
        state = {
            "last_run_at": now_iso,
            "ok": False,
            "repos_checked": 0,
            "changes_applied": 0,
            "errors": ["fleet_github_sync_owner not configured"],
            "dry_run": not apply,
        }
        _save_state(state)
        return state

    pool = fetch_infisical_secrets(cfg)
    fleet_types = load_fleet_types(cfg["manifest_url"])
    repos = _list_active_repos(owner, target_repo)
    wh_secret = pool.get("GITHUB_WEBHOOK_SECRET", "")
    errors: list[str] = []
    changes_total = 0
    results: list[dict[str, Any]] = []

    for info in repos:
        name = str(info["name"])
        rtype = fleet_types.get(name, "ha-integration" if name.startswith("ha-") else "generic")
        h_stat, h_chg = reconcile_webhook(owner, name, cfg["webhook_url"], wh_secret, apply=apply)
        s_stat, s_chg = reconcile_secrets_and_vars(
            owner,
            name,
            rtype,
            bool(info.get("isPrivate")),
            pool,
            cfg["komodo_repos"],
            apply=apply,
        )
        changes_total += h_chg + s_chg
        if "error" in h_stat or "failed" in h_stat:
            errors.append(f"{name}: {h_stat}")
        results.append({"repo": name, "webhook": h_stat, "config": s_stat})

    state = {
        "last_run_at": now_iso,
        "ok": len(errors) == 0,
        "repos_checked": len(repos),
        "changes_applied": changes_total,
        "errors": errors[:20],
        "dry_run": not apply,
        "secret_keys_loaded": len(pool),
    }
    _save_state(state)
    return {**state, "results": results[:50]}
