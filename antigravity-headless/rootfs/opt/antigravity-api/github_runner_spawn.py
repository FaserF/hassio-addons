"""Ephemeral Docker GitHub Actions runner spawner for antigravity-headless.

Supports local Docker daemon spawning (/var/run/docker.sock) and optional remote
SSH/WoL worker spawning. All hostnames, IPs, MACs, and paths are configurable.
"""

from __future__ import annotations

import json
import logging
import os
import re
import socket
import subprocess
import time
import urllib.request
from typing import Any

log = logging.getLogger("antigravity.github_runner_spawn")

VIRTUAL_ANDROID_JOB_RE = re.compile(r"\b(virtual[-_]?android|android[-_]?e2e)\b", re.I)


def _tcp_up(host: str, port: int = 22, timeout: float = 1.5) -> bool:
    if not host:
        return False
    try:
        with socket.create_connection((host, port), timeout=timeout):
            return True
    except OSError:
        return False


def ensure_remote_worker_online(cfg: dict[str, Any], wait_seconds: int = 75) -> str | None:
    """Return reachable remote worker host, optionally triggering WoL webhook/service."""
    hosts = [
        str(h).strip()
        for h in (cfg.get("remote_worker_host"), cfg.get("remote_worker_lan_host"))
        if str(h or "").strip()
    ]
    for host in hosts:
        if _tcp_up(host, 22, 1.5):
            return host

    wol_url = str(cfg.get("remote_wol_url") or "").strip()
    wol_token = os.environ.get("HA_TOKEN") or os.environ.get("HOME_ASSISTANT_TOKEN") or ""
    mac = str(cfg.get("remote_worker_mac") or "").strip()
    if wol_url and hosts:
        try:
            body = json.dumps({"mac": mac} if mac else {}).encode("utf-8")
            headers = {"Content-Type": "application/json"}
            if wol_token:
                headers["Authorization"] = f"Bearer {wol_token}"
            req = urllib.request.Request(wol_url, data=body, headers=headers, method="POST")
            urllib.request.urlopen(req, timeout=8).close()
        except Exception as exc:
            log.debug("Remote WoL request failed: %s", exc)

    deadline = time.time() + wait_seconds
    while time.time() < deadline and hosts:
        for host in hosts:
            if _tcp_up(host, 22, 2.0):
                return host
        time.sleep(5)
    return None


def needs_virtual_android(job_name: str, run_name: str, labels: list[str]) -> bool:
    """Return True when a workflow job requests the Virtual Android testbed."""
    lbl_low = [lbl.lower() for lbl in labels]
    if any("virtual-android" in lbl for lbl in lbl_low):
        return True
    return bool(VIRTUAL_ANDROID_JOB_RE.search(f"{job_name} {run_name}"))


def _build_docker_run_cmd(
    owner: str,
    repo: str,
    token: str,
    target: str,
    cname: str,
    suffix: str,
    cfg: dict[str, Any],
    *,
    virtual_android: bool = False,
) -> list[str]:
    image = str(cfg.get("runner_image") or "myoung34/github-runner:ubuntu-noble")
    cache_dir = str(cfg.get("host_cache_dir") or cfg.get("cache_dir") or "/opt/docker/data/github-runners").rstrip("/")
    remote_host = str(cfg.get("remote_worker_host") or "").strip()
    is_local = target == "local"
    labels = (
        "self-hosted,linux,arm64,light,Linux,ARM64"
        if is_local
        else (
            "self-hosted,linux,x64,X64,virtual-android,heavy,light,Linux"
            if virtual_android
            else "self-hosted,linux,x64,X64,heavy,light,Linux"
        )
    )
    extra_hosts_raw = str(cfg.get("extra_hosts") or "").strip()
    host_flags: list[str] = []
    for item in extra_hosts_raw.split(","):
        entry = item.strip()
        if entry and ":" in entry:
            host_flags.extend(["--add-host", entry])
    android_env = ["-e", f"VIRTUAL_ANDROID_ADB={remote_host}:5555"] if (virtual_android and remote_host) else []
    host_workdir = f"{cache_dir}/work/runner-{suffix}"
    return [
        "docker",
        "run",
        "-d",
        "--rm",
        "--name",
        cname,
        "--cpus",
        "1.0" if is_local else "1.5",
        "--memory",
        "3g" if is_local else "6g",
        *host_flags,
        "-e",
        f"REPO_URL=https://github.com/{owner}/{repo}",
        "-e",
        f"ACCESS_TOKEN={token}",
        "-e",
        f"RUNNER_NAME={target}-{re.sub(r'[^a-z0-9-]', '-', repo.lower())}-{suffix[-5:]}",
        "-e",
        f"RUNNER_WORKDIR={host_workdir}",
        "-e",
        "EPHEMERAL=true",
        "-e",
        "DISABLE_AUTO_UPDATE=true",
        "-e",
        "PIP_BREAK_SYSTEM_PACKAGES=1",
        "-e",
        "AGENT_TOOLSDIRECTORY=/opt/hostedtoolcache",
        "-e",
        f"LABELS={labels}",
        *android_env,
        "-v",
        "/var/run/docker.sock:/var/run/docker.sock",
        "-v",
        f"{host_workdir}:{host_workdir}",
        "-v",
        f"{cache_dir}/toolcache:/opt/hostedtoolcache",
        "-v",
        f"{cache_dir}/pip-cache:/opt/runner-cache/pip",
        "-v",
        f"{cache_dir}/npm-cache:/opt/runner-cache/npm",
        "-v",
        f"{cache_dir}/gradle-cache:/opt/runner-cache/gradle",
        image,
    ]


def spawn_runner(
    owner: str,
    repo: str,
    token: str,
    target: str,
    job_id: int,
    cfg: dict[str, Any],
    *,
    virtual_android: bool = False,
) -> bool:
    """Spawn an ephemeral GitHub runner container locally or on configured remote worker."""
    if virtual_android:
        target = "remote"
    repo_slug = re.sub(r"[^a-z0-9-]", "-", repo.lower())
    suffix = str(job_id) if job_id else str(int(time.time()))
    cname = f"runner-{target}-{repo_slug}-{suffix[-5:]}"
    cmd = _build_docker_run_cmd(owner, repo, token, target, cname, suffix, cfg, virtual_android=virtual_android)

    if target == "local":
        try:
            exists = subprocess.run(
                ["docker", "ps", "--filter", f"name=^/{cname}$", "--format", "{{.Names}}"],
                capture_output=True,
                text=True,
                timeout=5,
                check=False,
            )
        except subprocess.TimeoutExpired:
            log.error("Local docker ps timed out for %s", cname)
            return False
        if exists.stdout.strip():
            return True
        try:
            res = subprocess.run(cmd, capture_output=True, text=True, timeout=30, check=False)
        except subprocess.TimeoutExpired:
            log.error("Local runner spawn timed out for %s", cname)
            return False
        if res.returncode != 0:
            log.error("Local runner spawn failed for %s: %s", cname, res.stderr.strip())
            return False
        log.info("Started ephemeral local runner %s", cname)
        return True

    remote_host = ensure_remote_worker_online(cfg)
    if not remote_host:
        log.error("Remote worker unreachable for %s#%s", repo, job_id)
        return False
    remote_user = str(cfg.get("remote_worker_user") or "root")
    max_remote = int(cfg.get("remote_max_runners") or 4)
    inhibit_until = int(time.time()) + (1800 if virtual_android else 900)
    spawn_str = " ".join(cmd)
    remote_cmd = (
        f"if docker ps --format '{{{{.Names}}}}' | grep -qx '{cname}'; then echo 'ALREADY_RUNNING'; "
        f"elif [ \"$(docker ps --filter 'name=runner-' --format '{{{{.Names}}}}' | wc -l)\" -ge {max_remote} ]; then echo 'AT_CAPACITY'; "
        f"else echo {inhibit_until} > /var/run/inhibit_idle_shutdown 2>/dev/null || true; {spawn_str}; fi"
    )
    try:
        res = subprocess.run(
            ["ssh", "-o", "ConnectTimeout=8", "-o", "BatchMode=yes", f"{remote_user}@{remote_host}", remote_cmd],
            capture_output=True,
            text=True,
            timeout=150 if virtual_android else 45,
            check=False,
        )
    except subprocess.TimeoutExpired:
        log.error("Remote spawn timed out for %s", cname)
        return False
    if res.returncode != 0:
        log.error("Remote spawn failed for %s: %s", cname, res.stderr.strip())
        return False
    out = res.stdout.strip()
    if out == "AT_CAPACITY":
        log.info("Remote worker at capacity (%d runners)", max_remote)
        return False
    log.info("Started/verified remote runner %s (%s)", cname, out or "ok")
    return True
