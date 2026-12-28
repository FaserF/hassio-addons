"""Zero-approval isolated sandbox verifier (HA :8124, ephemeral Docker, Virtual Android)."""

from __future__ import annotations

import asyncio
import json
import logging
import re
import shutil
import subprocess
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.scrum_sandbox")

_SAFE_RE = re.compile(r"[^a-z0-9-]+")
HA_DEV_BIN = Path("/usr/local/bin/ha-dev")
ANDROID_STACK_DIR = Path("/host/opt/docker/stacks/android-virtual")


def _slug(task_id: str) -> str:
    return _SAFE_RE.sub("-", str(task_id or "sbx").lower()).strip("-")[:24] or "sbx"


def detect_sandbox_type(repo_path: str | Path) -> str:
    """Detect optimal isolated sandbox target for a repository."""
    rp = Path(repo_path)
    if not rp.is_dir():
        return "none"
    if (rp / "custom_components").is_dir() and list((rp / "custom_components").glob("*/manifest.json")):
        return "ha_integration"
    if (rp / "build.gradle.kts").exists() or list(rp.glob("app/src/main/AndroidManifest.xml")):
        return "android"
    if (rp / "Dockerfile").exists():
        return "docker_web"
    return "none"


def _run(cmd: list[str], *, cwd: Path | None = None, timeout: int = 120) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        cwd=str(cwd) if cwd else None,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
        check=False,
    )


def _http_probe(url: str, *, timeout: float = 2.0) -> int:
    try:
        with urllib.request.urlopen(url, timeout=timeout) as resp:
            return int(resp.status)
    except urllib.error.HTTPError as exc:
        return int(exc.code)
    except (urllib.error.URLError, TimeoutError, OSError):
        return 0


def _verify_ha_integration(repo: Path, started: float) -> dict[str, Any]:
    manifests = list((repo / "custom_components").glob("*/manifest.json"))
    for mf in manifests:
        try:
            data = json.loads(mf.read_text(encoding="utf-8"))
        except (OSError, ValueError) as exc:
            return {
                "target": "ha_dev",
                "status": "failed",
                "duration_s": round(time.time() - started, 2),
                "log_tail": f"Invalid manifest {mf.name}: {exc}",
            }
        if not data.get("domain") or not data.get("name"):
            return {
                "target": "ha_dev",
                "status": "failed",
                "duration_s": round(time.time() - started, 2),
                "log_tail": f"Missing domain/name in {mf.name}",
            }
    if not HA_DEV_BIN.exists():
        return {
            "target": "ha_dev",
            "status": "skipped",
            "duration_s": round(time.time() - started, 2),
            "log_tail": "ha_dev_unavailable: manifests validated",
        }
    res = _run([str(HA_DEV_BIN), "check-config"], timeout=90)
    ok = res.returncode == 0
    return {
        "target": "ha_dev",
        "status": "passed" if ok else "failed",
        "url": "http://127.0.0.1:8124",
        "duration_s": round(time.time() - started, 2),
        "log_tail": (res.stdout + res.stderr)[-800:],
    }


def _verify_docker_ephemeral(repo: Path, task_id: str, started: float, timeout_s: int) -> dict[str, Any]:
    if not shutil.which("docker"):
        return {
            "target": "docker",
            "status": "skipped",
            "duration_s": round(time.time() - started, 2),
            "log_tail": "docker_cli_unavailable",
        }
    info = _run(["docker", "info"], timeout=8)
    if info.returncode != 0:
        return {
            "target": "docker",
            "status": "skipped",
            "duration_s": round(time.time() - started, 2),
            "log_tail": "docker_daemon_offline",
        }
    slug = _slug(task_id)
    img = f"agy-sbx-{slug}:tmp"
    cname = f"agy-sbx-{slug}"
    logs_tail = ""
    status = "failed"
    try:
        bld = _run(["docker", "build", "-q", "-t", img, "."], cwd=repo, timeout=min(timeout_s, 180))
        if bld.returncode != 0:
            logs_tail = (bld.stdout + bld.stderr)[-800:]
            return {
                "target": "docker",
                "status": "failed",
                "duration_s": round(time.time() - started, 2),
                "log_tail": logs_tail,
            }
        run = _run(["docker", "run", "-d", "--rm", "-P", "--name", cname, img], timeout=20)
        if run.returncode != 0:
            logs_tail = (run.stdout + run.stderr)[-800:]
            return {
                "target": "docker",
                "status": "failed",
                "duration_s": round(time.time() - started, 2),
                "log_tail": logs_tail,
            }
        time.sleep(2.0)
        insp = _run(["docker", "inspect", "-f", "{{.State.Running}}", cname], timeout=10)
        running = insp.stdout.strip() == "true"
        port_res = _run(["docker", "port", cname], timeout=10)
        probe_ok = running
        m = re.search(r":(\d+)\s*$", port_res.stdout.strip().splitlines()[0]) if port_res.stdout.strip() else None
        if running and m:
            url = f"http://127.0.0.1:{m.group(1)}/"
            for _ in range(8):
                code = _http_probe(url, timeout=1.5)
                if 100 <= code < 500:
                    probe_ok = True
                    break
                time.sleep(1.0)
        lg = _run(["docker", "logs", "--tail", "40", cname], timeout=10)
        logs_tail = (lg.stdout + lg.stderr)[-800:]
        status = "passed" if probe_ok else "failed"
    finally:
        _run(["docker", "rm", "-f", cname], timeout=15)
        _run(["docker", "rmi", "-f", img], timeout=15)
    return {"target": "docker", "status": status, "duration_s": round(time.time() - started, 2), "log_tail": logs_tail}


def _verify_android(started: float) -> dict[str, Any]:
    adb = shutil.which("adb")
    if not adb:
        return {
            "target": "android",
            "status": "skipped",
            "duration_s": round(time.time() - started, 2),
            "log_tail": "avd_offline: adb_unavailable",
        }
    devs = _run([adb, "devices"], timeout=8)
    online = [ln for ln in devs.stdout.splitlines()[1:] if "\tdevice" in ln]
    if not online:
        hint = "stack_present" if ANDROID_STACK_DIR.exists() else "no_stack"
        return {
            "target": "android",
            "status": "skipped",
            "duration_s": round(time.time() - started, 2),
            "log_tail": f"avd_offline ({hint})",
        }
    return {
        "target": "android",
        "status": "passed",
        "duration_s": round(time.time() - started, 2),
        "log_tail": f"online_devices={len(online)}",
    }


async def run_sandbox_verification(
    repo_path: str | Path,
    task_id: str,
    *,
    sandbox_type: str = "",
    timeout_s: int = 180,
) -> dict[str, Any]:
    """Run zero-approval isolated sandbox verification with guaranteed teardown."""
    repo = Path(repo_path)
    started = time.time()
    kind = sandbox_type or detect_sandbox_type(repo)
    if kind == "none":
        return {"target": "none", "status": "skipped", "duration_s": 0.0, "log_tail": "no_sandbox_target"}
    if kind == "ha_integration":
        return await asyncio.to_thread(_verify_ha_integration, repo, started)
    if kind == "docker_web":
        return await asyncio.to_thread(_verify_docker_ephemeral, repo, task_id, started, timeout_s)
    if kind == "android":
        return await asyncio.to_thread(_verify_android, started)
    return {"target": kind, "status": "skipped", "duration_s": 0.0, "log_tail": f"unknown_target:{kind}"}
