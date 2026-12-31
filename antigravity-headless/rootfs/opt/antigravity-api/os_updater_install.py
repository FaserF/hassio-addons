"""Installation and upgrade execution helpers for the unified OS & package updater."""

from __future__ import annotations

import os
import platform
import shutil
import subprocess
import tarfile
import tempfile
import time
import urllib.request
from collections.abc import Callable
from pathlib import Path
from typing import Any

from os_updater_format import _cache_path, _sudo_prefix, _write_json_atomic


def _download_atomic_binary(
    url: str,
    target: Path,
    is_tarball: bool = False,
    *,
    urlopen_fn: Callable[..., Any] = urllib.request.urlopen,
) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "antigravity-os-updater"})
    with tempfile.TemporaryDirectory(prefix="agy_tool_upd_") as tmpdir:
        tmp_path = Path(tmpdir) / "download"
        with urlopen_fn(req, timeout=90) as resp:
            tmp_path.write_bytes(resp.read())
        src = tmp_path
        if is_tarball:
            ext = Path(tmpdir) / "ext"
            ext.mkdir(parents=True, exist_ok=True)
            with tarfile.open(tmp_path, "r:gz") as tf:
                tf.extractall(ext, filter="data")
            match = next((p for p in ext.rglob(target.name) if p.is_file()), None)
            if match is None:
                raise RuntimeError(f"Binary {target.name} not found in archive")
            src = match
        staged = target.with_name(f"{target.name}.tmp")
        shutil.copy2(src, staged)
        os.chmod(staged, 0o755)  # nosec B103  # executable binary, must be runnable
        os.replace(staged, target)


def _upgrade_cli_tool(
    name: str,
    latest: str,
    *,
    which_fn: Callable[[str], str | None] = shutil.which,
    run_fn: Callable[..., Any] = subprocess.run,
    urlopen_fn: Callable[..., Any] = urllib.request.urlopen,
) -> None:
    arch_deb = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    arch_gnu = "aarch64" if arch_deb == "arm64" else "x86_64"
    ver = latest.lstrip("v")
    tag = f"v{ver}"
    if name == "tokrim":
        helper = Path("/usr/local/bin/install-tokrim.sh")
        if helper.is_file():
            run_fn([str(helper), "--update"], check=True, capture_output=True, text=True, timeout=120)
            return
    spec_map = {
        "tokrim": (
            f"https://github.com/devxdh/tokrim/releases/download/{tag}/tkr-{arch_gnu}-unknown-linux-gnu.tar.gz",
            "tkr",
            True,
        ),
        "ttyd": (f"https://github.com/tsl0922/ttyd/releases/download/{ver}/ttyd.{arch_gnu}", "ttyd", False),
        "yq": (f"https://github.com/mikefarah/yq/releases/download/{tag}/yq_linux_{arch_deb}", "yq", False),
        "shfmt": (f"https://github.com/mvdan/sh/releases/download/{tag}/shfmt_{tag}_linux_{arch_deb}", "shfmt", False),
        "ha": (f"https://github.com/home-assistant/cli/releases/download/{ver}/ha_{arch_deb}", "ha", False),
        "uv": (
            f"https://github.com/astral-sh/uv/releases/download/{ver}/uv-{arch_gnu}-unknown-linux-gnu.tar.gz",
            "uv",
            True,
        ),
    }
    if name in spec_map:
        url, bin_name, is_tar = spec_map[name]
        _download_atomic_binary(
            url,
            Path(which_fn(bin_name) or f"/usr/local/bin/{bin_name}"),
            is_tarball=is_tar,
            urlopen_fn=urlopen_fn,
        )


def _restart_services_if_needed(
    upgraded: list[str],
    *,
    which_fn: Callable[[str], str | None] = shutil.which,
    run_fn: Callable[..., Any] = subprocess.run,
) -> list[str]:
    restarted: list[str] = []
    if not (which_fn("systemctl") and Path("/run/systemd/system").is_dir()):
        return restarted
    joined = " ".join(u.lower() for u in upgraded)
    if any(tok in joined for tok in ("ttyd", "openssl", "ca-certificates")):
        proc = run_fn(["systemctl", "try-restart", "agy-ttyd.service"], capture_output=True, timeout=30, check=False)
        if proc.returncode == 0:
            restarted.append("agy-ttyd.service")
    return restarted


def run_install_os_updates(
    *,
    current: dict[str, Any],
    which_fn: Callable[[str], str | None],
    run_fn: Callable[..., Any],
    find_venv_pip_fn: Callable[[], Path | None],
    urlopen_fn: Callable[..., Any],
    refresh_fn: Callable[..., dict[str, Any]],
    include_advisory: bool = False,
) -> dict[str, Any]:
    """Execute upgrades for pending APT, npm global, CLI tool (and optional advisory pip) updates."""
    upgraded: list[str] = []
    errors: list[str] = []
    restarted: list[str] = []

    pending = list(current.get("updates") or [])
    if include_advisory:
        pending.extend(list(current.get("advisory_updates") or []))
    prefix = _sudo_prefix()
    env = {**os.environ, "DEBIAN_FRONTEND": "noninteractive", "LC_ALL": "C"}

    apt_items = [u for u in pending if u.get("source") == "linux.pkg.apt"]
    apt_targeted_names: list[str] = []
    apt_failed = False
    if apt_items and which_fn("apt-get"):
        apt_targeted_names = [str(u["name"]) for u in apt_items if u.get("name")]
        run_fn([*prefix, "apt-get", "update", "-qq"], capture_output=True, text=True, timeout=120, env=env, check=False)
        cmd = [
            *prefix,
            "apt-get",
            "-o",
            "Dpkg::Options::=--force-confdef",
            "-o",
            "Dpkg::Options::=--force-confold",
            "upgrade",
            "-y",
            "--with-new-pkgs",
        ]
        proc = run_fn(cmd, capture_output=True, text=True, timeout=600, env=env, check=False)
        if proc.returncode != 0:
            apt_failed = True
            errors.append(f"APT upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
        else:
            run_fn([*prefix, "apt-get", "autoremove", "-y"], capture_output=True, timeout=180, env=env, check=False)
            run_fn([*prefix, "apt-get", "clean"], capture_output=True, timeout=60, env=env, check=False)

    pip_items = [u for u in pending if u.get("source") == "linux.lang.pip"]
    pip_bin = find_venv_pip_fn()
    if pip_items and pip_bin is not None:
        names = [str(u["name"]) for u in pip_items if u.get("name")]
        proc = run_fn(
            [str(pip_bin), "install", "--no-cache-dir", "--upgrade", *names],
            capture_output=True,
            text=True,
            timeout=300,
            check=False,
        )
        if proc.returncode != 0:
            errors.append(f"pip upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
        else:
            upgraded.extend(f"linux.lang.pip:{n}" for n in names)

    npm_items = [u for u in pending if u.get("source") == "linux.lang.npm"]
    if npm_items and which_fn("npm"):
        specs = [f"{u['name']}@{u['latest']}" for u in npm_items if u.get("name") and u.get("latest")]
        proc = run_fn(["npm", "install", "-g", *specs], capture_output=True, text=True, timeout=300, check=False)
        if proc.returncode != 0:
            errors.append(f"npm upgrade failed (exit {proc.returncode}): {(proc.stderr or '').strip()[-300:]}")
        else:
            upgraded.extend(f"linux.lang.npm:{u['name']}" for u in npm_items)
            run_fn(["npm", "cache", "clean", "--force"], capture_output=True, timeout=60, check=False)

    for item in (u for u in pending if u.get("source") == "linux.tool.cli"):
        try:
            _upgrade_cli_tool(
                str(item["name"]),
                str(item["latest"]),
                which_fn=which_fn,
                run_fn=run_fn,
                urlopen_fn=urlopen_fn,
            )
            upgraded.append(f"linux.tool.cli:{item['name']}")
        except Exception as exc:
            errors.append(f"linux.tool.cli:{item['name']} failed: {exc}")

    refreshed = refresh_fn(force=True)
    if apt_targeted_names and not apt_failed:
        remaining_apt = [
            str(u["name"])
            for u in (refreshed.get("updates") or [])
            if u.get("source") == "linux.pkg.apt" and str(u.get("name")) in apt_targeted_names
        ]
        if remaining_apt and which_fn("apt-get"):
            retry_cmd = [
                *prefix,
                "apt-get",
                "-o",
                "Dpkg::Options::=--force-confdef",
                "-o",
                "Dpkg::Options::=--force-confold",
                "install",
                "-y",
                "--only-upgrade",
                *remaining_apt,
            ]
            retry_proc = run_fn(retry_cmd, capture_output=True, text=True, timeout=600, env=env, check=False)
            if retry_proc.returncode != 0:
                errors.append(
                    f"APT targeted retry failed (exit {retry_proc.returncode}): {(retry_proc.stderr or '').strip()[-300:]}"
                )
            refreshed = refresh_fn(force=True)
            remaining_apt = [
                str(u["name"])
                for u in (refreshed.get("updates") or [])
                if u.get("source") == "linux.pkg.apt" and str(u.get("name")) in apt_targeted_names
            ]
        remaining_set = set(remaining_apt)
        actually_upgraded_apt = [n for n in apt_targeted_names if n not in remaining_set]
        upgraded.extend(f"linux.pkg.apt:{n}" for n in actually_upgraded_apt)
        if remaining_apt:
            errors.append(f"APT packages still pending after upgrade: {', '.join(remaining_apt)}")
    if upgraded:
        restarted = _restart_services_if_needed(upgraded, which_fn=which_fn, run_fn=run_fn)
    refreshed["last_install"] = {
        "at": round(time.time(), 1),
        "ok": not errors,
        "upgraded": upgraded,
        "services_restarted": restarted,
        "error": "; ".join(errors) if errors else None,
    }
    _write_json_atomic(_cache_path(), {k: v for k, v in refreshed.items() if k != "in_progress"})
    return {"ok": not errors, **refreshed}
