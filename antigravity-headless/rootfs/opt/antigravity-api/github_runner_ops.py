"""Self-hosted GitHub runner lifecycle ops (reconcile, reap, prune) for antigravity-headless.

All settings are opt-in via /data/options.json or environment variables.
"""

from __future__ import annotations

import json
import logging
import os
import re
import subprocess
import time
import urllib.error
import urllib.request
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

from config import OPTIONS_FILE
from github_runner_spawn import _tcp_up, needs_virtual_android, spawn_runner

log = logging.getLogger("antigravity.github_runner_ops")

LIGHT_JOB_RE = re.compile(r"\b(lint|linter|label|review|triage|ai-solver|openhands|link-check|markdown|eval)\b", re.I)
HEAVY_JOB_RE = re.compile(r"\b(build|docker|android|gradle|codeql|supervisor|integration|release|x64|heavy)\b", re.I)
WORKER_PROC_RE = re.compile(r"Runner\.Worker|git|npm|python|pytest|docker|build|cargo|go|gcc|make|mvn|gradle", re.I)

_STATE: dict[str, Any] = {
    "last_reconcile": None,
    "last_reap": None,
    "last_prune": None,
}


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
    return bool(opts.get(key, default))


def _opt_str(opts: dict[str, Any], key: str, env_key: str, default: str = "") -> str:
    raw = os.environ.get(env_key)
    if raw is not None and raw.strip() != "":
        return raw.strip()
    val = opts.get(key, default)
    return str(val).strip() if val is not None else default


def _opt_int(opts: dict[str, Any], key: str, env_key: str, default: int) -> int:
    raw = os.environ.get(env_key)
    if raw is not None and raw.strip() != "":
        try:
            return int(raw.strip())
        except ValueError:
            return default
    val = opts.get(key, default)
    try:
        return int(val)
    except (TypeError, ValueError):
        return default


def resolve_runner_config() -> dict[str, Any]:
    """Resolve effective runner orchestration configuration."""
    opts = _read_options()
    return {
        "enabled": _opt_bool(opts, "github_runner_orchestrator_enabled", "GITHUB_RUNNER_ORCHESTRATOR_ENABLED", False),
        "owner": _opt_str(opts, "github_runner_owner", "GITHUB_RUNNER_OWNER", ""),
        "max_local": _opt_int(opts, "github_runner_max_local", "GITHUB_RUNNER_MAX_LOCAL", 2),
        "cache_dir": _opt_str(opts, "github_runner_cache_dir", "GITHUB_RUNNER_CACHE_DIR", ""),
        "host_cache_dir": _opt_str(opts, "github_runner_host_cache_dir", "GITHUB_RUNNER_HOST_CACHE_DIR", ""),
        "runner_image": _opt_str(
            opts, "github_runner_image", "GITHUB_RUNNER_IMAGE", "myoung34/github-runner:ubuntu-noble"
        ),
        "remote_worker_host": _opt_str(
            opts, "github_runner_remote_worker_host", "GITHUB_RUNNER_REMOTE_WORKER_HOST", ""
        ),
        "remote_worker_lan_host": os.environ.get("GITHUB_RUNNER_REMOTE_WORKER_LAN_HOST", "").strip(),
        "remote_worker_user": os.environ.get("GITHUB_RUNNER_REMOTE_WORKER_USER", "root").strip(),
        "remote_worker_mac": _opt_str(opts, "github_runner_remote_worker_mac", "GITHUB_RUNNER_REMOTE_WORKER_MAC", ""),
        "remote_wol_url": _opt_str(opts, "github_runner_remote_wol_url", "GITHUB_RUNNER_REMOTE_WOL_URL", ""),
        "remote_max_runners": _opt_int(opts, "github_runner_remote_max", "GITHUB_RUNNER_REMOTE_MAX", 4),
        "extra_hosts": os.environ.get("GITHUB_RUNNER_EXTRA_HOSTS", "").strip(),
    }


def _now_iso() -> str:
    return datetime.now(UTC).isoformat().replace("+00:00", "Z")


def get_github_token() -> str:
    """Resolve GitHub token from env or gh CLI auth."""
    tok = os.environ.get("GH_TOKEN") or os.environ.get("GITHUB_TOKEN") or ""
    if tok.strip():
        return tok.strip()
    res = subprocess.run(["gh", "auth", "token"], capture_output=True, text=True, timeout=10, check=False)
    return res.stdout.strip() if res.returncode == 0 else ""


def _gh_api(path: str, token: str) -> Any:
    url = path if path.startswith("http") else f"https://api.github.com/{path.lstrip('/')}"
    req = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {token}",
            "Accept": "application/vnd.github+json",
            "User-Agent": "AntigravityRunnerOps/1.0",
        },
    )
    with urllib.request.urlopen(req, timeout=12) as resp:
        raw = resp.read().decode("utf-8", errors="replace")
        return json.loads(raw) if raw.strip() else {}


def list_active_runner_containers() -> list[str]:
    """Return active Docker container names matching runner-*."""
    try:
        res = subprocess.run(
            ["docker", "ps", "--filter", "name=runner-", "--format", "{{.Names}}"],
            capture_output=True,
            text=True,
            timeout=10,
            check=False,
        )
        if res.returncode != 0:
            return []
        return [line.strip() for line in res.stdout.splitlines() if line.strip()]
    except (OSError, subprocess.TimeoutExpired) as exc:
        log.debug("Failed listing runner containers: %s", exc)
        return []


def classify_job(job_name: str, workflow_name: str, labels: list[str]) -> str:
    """Classify a workflow job as 'light' or 'heavy'."""
    lbl_low = {lbl.lower() for lbl in labels}
    if "heavy" in lbl_low or "x64" in lbl_low:
        return "heavy"
    if "light" in lbl_low:
        return "light"
    blob = f"{job_name} {workflow_name}"
    if HEAVY_JOB_RE.search(blob):
        return "heavy"
    if LIGHT_JOB_RE.search(blob):
        return "light"
    return "light"


def local_has_capacity(cfg: dict[str, Any]) -> bool:
    """Return True if local node has capacity for another ephemeral runner."""
    max_local = int(cfg.get("max_local") or 2)
    active = list_active_runner_containers()
    if len(active) >= max_local:
        return False
    try:
        load1 = os.getloadavg()[0]
        if load1 > 2.5:
            return False
    except OSError as exc:
        log.debug("getloadavg unavailable: %s", exc)
    return True


def _collect_queued_jobs(owner: str, repo: str, token: str) -> list[dict[str, Any]]:
    try:
        runs = _gh_api(f"repos/{owner}/{repo}/actions/runs?status=queued&per_page=10", token).get("workflow_runs", [])
    except (urllib.error.URLError, json.JSONDecodeError, OSError):
        return []
    queued: list[dict[str, Any]] = []
    for run in runs:
        jobs_url = run.get("jobs_url")
        if not jobs_url:
            continue
        try:
            jobs = _gh_api(str(jobs_url), token).get("jobs", [])
        except (urllib.error.URLError, json.JSONDecodeError, OSError):
            continue
        for job in jobs:
            if job.get("status") != "queued":
                continue
            labels = [str(lbl) for lbl in (job.get("labels") or [])]
            if any(lbl.lower() == "self-hosted" for lbl in labels):
                queued.append({"job": job, "run_name": str(run.get("name") or ""), "labels": labels})
    return queued


def _list_target_repos(owner: str, token: str, target_repo: str = "") -> list[str]:
    if target_repo:
        return [target_repo.split("/")[-1]]
    try:
        data = _gh_api("installation/repositories?per_page=100", token)
        items = data.get("repositories") if isinstance(data, dict) else None
        if isinstance(items, list):
            return [str(r["name"]) for r in items if r.get("private") and not r.get("archived")]
    except (urllib.error.URLError, json.JSONDecodeError, OSError) as exc:
        log.debug("installation/repositories unavailable: %s", exc)
    res = subprocess.run(
        ["gh", "repo", "list", owner, "--limit", "100", "--no-archived", "--visibility", "private", "--json", "name"],
        capture_output=True,
        text=True,
        timeout=15,
        check=False,
    )
    if res.returncode != 0 or not res.stdout.strip():
        return []
    return [str(r["name"]) for r in json.loads(res.stdout) if r.get("name")]


def reconcile_runners(*, target_repo: str = "", dry_run: bool = False) -> dict[str, Any]:
    """Scan queued self-hosted jobs and dispatch ephemeral runners."""
    cfg = resolve_runner_config()
    owner = cfg["owner"]
    token = get_github_token()
    if not owner or not token:
        result = {"ok": False, "queued": 0, "dispatched": 0, "error": "missing_owner_or_token", "at": _now_iso()}
        _STATE["last_reconcile"] = result
        return result

    repos = _list_target_repos(owner, token, target_repo)
    queued_total = 0
    dispatched = 0
    plan: list[dict[str, Any]] = []
    has_remote = bool(cfg.get("remote_worker_host"))

    for repo in repos:
        for item in _collect_queued_jobs(owner, repo, token):
            queued_total += 1
            job = item["job"]
            labels = item["labels"]
            use_va = needs_virtual_android(str(job.get("name") or ""), item["run_name"], labels)
            kind = "heavy" if use_va else classify_job(str(job.get("name") or ""), item["run_name"], labels)
            target = "local" if (kind == "light" and local_has_capacity(cfg)) else ("remote" if has_remote else "local")
            plan.append({"repo": repo, "job": job.get("name"), "kind": kind, "target": target, "va": use_va})
            if dry_run:
                continue
            if spawn_runner(owner, repo, token, target, int(job.get("id") or 0), cfg, virtual_android=use_va):
                dispatched += 1

    result = {
        "ok": True,
        "repos_checked": len(repos),
        "queued": queued_total,
        "dispatched": dispatched,
        "dry_run": dry_run,
        "plan": plan[:25],
        "at": _now_iso(),
    }
    _STATE["last_reconcile"] = result
    return result


def reap_idle_runners(*, min_age_sec: int = 600, max_cpu_pct: float = 0.20) -> dict[str, Any]:
    """Prune exited runner containers and remove idle runner-* containers older than min_age_sec."""
    subprocess.run(
        ["docker", "container", "prune", "--filter", "label=com.docker.compose.project=github-runners", "--force"],
        capture_output=True,
        text=True,
        check=False,
    )
    reaped: list[str] = []
    now_epoch = time.time()
    for name in list_active_runner_containers():
        ins = subprocess.run(
            ["docker", "inspect", "--format", "{{.State.StartedAt}}", name],
            capture_output=True,
            text=True,
            check=False,
        )
        raw_started = ins.stdout.strip()
        if not raw_started:
            continue
        try:
            started_epoch = datetime.fromisoformat(raw_started.replace("Z", "+00:00")).timestamp()
        except ValueError:
            continue
        if (now_epoch - started_epoch) < min_age_sec:
            continue
        stats = subprocess.run(
            ["docker", "stats", "--no-stream", "--format", "{{.CPUPerc}}", name],
            capture_output=True,
            text=True,
            check=False,
        )
        raw_cpu = stats.stdout.strip().replace("%", "").strip()
        try:
            cpu_pct = float(raw_cpu)
        except ValueError:
            continue
        if cpu_pct >= max_cpu_pct:
            continue
        top = subprocess.run(["docker", "top", name], capture_output=True, text=True, check=False)
        if WORKER_PROC_RE.search(top.stdout or ""):
            continue
        subprocess.run(["docker", "stop", "-t", "5", name], capture_output=True, text=True, check=False)
        subprocess.run(["docker", "rm", "-f", name], capture_output=True, text=True, check=False)
        reaped.append(name)

    subprocess.run(["docker", "builder", "prune", "--filter", "until=24h", "--force"], capture_output=True, check=False)
    result = {"ok": True, "reaped": reaped, "reaped_count": len(reaped), "at": _now_iso()}
    _STATE["last_reap"] = result
    return result


def prune_runner_caches(*, max_age_days: int = 14) -> dict[str, Any]:
    """Prune old runner containers, dangling images, build cache, and stale cache files."""
    cfg = resolve_runner_config()
    subprocess.run(
        ["docker", "container", "prune", "--filter", "until=1h", "--force"], capture_output=True, check=False
    )
    subprocess.run(["docker", "image", "prune", "--filter", "until=168h", "--force"], capture_output=True, check=False)
    subprocess.run(
        ["docker", "builder", "prune", "--filter", "until=168h", "--force"], capture_output=True, check=False
    )

    files_deleted = 0
    cache_dir_raw = str(cfg.get("cache_dir") or "").strip()
    if cache_dir_raw:
        cutoff = time.time() - (max_age_days * 86400)
        for sub in ("pip-cache", "npm-cache", "gradle-cache"):
            folder = Path(cache_dir_raw) / sub
            if not folder.is_dir():
                continue
            for path in folder.rglob("*"):
                if not path.is_file():
                    continue
                try:
                    if path.stat().st_atime < cutoff:
                        path.unlink()
                        files_deleted += 1
                except OSError as exc:
                    log.debug("Could not remove stale cache file %s: %s", path, exc)

    result = {"ok": True, "files_deleted": files_deleted, "cache_dir": cache_dir_raw, "at": _now_iso()}
    _STATE["last_prune"] = result
    return result


def get_runner_ops_status() -> dict[str, Any]:
    """Return current runner lifecycle snapshot for REST API, MCP, and HA sensors."""
    cfg = resolve_runner_config()
    runners = list_active_runner_containers()
    remote_host = str(cfg.get("remote_worker_host") or "")
    return {
        "enabled": cfg["enabled"],
        "owner": cfg["owner"],
        "active_runners": len(runners),
        "runner_names": runners,
        "remote_worker_up": _tcp_up(remote_host, 22, 1.0) if remote_host else None,
        "last_reconcile": _STATE["last_reconcile"],
        "last_reap": _STATE["last_reap"],
        "last_prune": _STATE["last_prune"],
    }
