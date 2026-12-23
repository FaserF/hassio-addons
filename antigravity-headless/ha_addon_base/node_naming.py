"""Centralized human-readable node & `agy remote-control` naming resolver."""

from __future__ import annotations

import argparse
import os
import re
import socket
from pathlib import Path

CANONICAL_NODE_NAMES: dict[str, str] = {
    "dell": "Dell Worker",
    "dell-worker": "Dell Worker",
    "worker": "Dell Worker",
    "oracle": "Oracle VM",
    "oracle-vm": "Oracle VM",
    "faserf-vm": "Oracle VM",
    "ha": "Home Assistant",
    "homeassistant": "Home Assistant",
    "addon": "Home Assistant",
    "ha-addon": "Home Assistant",
    "pixel": "Pixel Android",
    "android": "Pixel Android",
    "android17_debian": "Pixel Android",
    "android-virtual": "Virtual Android",
}

_HA_PREFIX_RE = re.compile(r"^[0-9a-f]{8}-", re.IGNORECASE)
_GENERIC_SUFFIX_RE = re.compile(r"[-_]?antigravity[-_]?headless$", re.IGNORECASE)
_ACRONYMS: dict[str, str] = {
    "vm": "VM",
    "ha": "HA",
    "pc": "PC",
    "api": "API",
    "cli": "CLI",
    "ui": "UI",
    "agy": "AGY",
}


def _humanize_slug(raw: str) -> str:
    cleaned = _HA_PREFIX_RE.sub("", raw.strip())
    cleaned = _GENERIC_SUFFIX_RE.sub("", cleaned).strip(" -_")
    if not cleaned:
        return "Antigravity"
    words = [w for w in re.split(r"[-_\s]+", cleaned) if w]
    if not words:
        return "Antigravity"
    out = [_ACRONYMS.get(w.lower(), w.capitalize()) for w in words]
    return " ".join(out)


def read_persisted_remote_name(paths: tuple[Path, ...] | None = None) -> str:
    """Return the first non-empty persisted remote_name override on disk."""
    candidates = paths or (
        Path("/etc/agy-headless/remote_name"),
        Path.home() / ".gemini" / "antigravity-cli" / "remote_name",
    )
    for cand in candidates:
        try:
            if cand.is_file():
                val = cand.read_text(encoding="utf-8").strip()
                if val:
                    return val
        except OSError:
            continue
    return ""


def persist_remote_name(name: str, target_path: Path | None = None) -> Path:
    """Persist a cleaned remote_name override atomically."""
    cleaned = " ".join(name.strip().split())
    if not cleaned:
        raise ValueError("remote_name must not be empty")
    path = target_path or (Path.home() / ".gemini" / "antigravity-cli" / "remote_name")
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(cleaned + "\n", encoding="utf-8")
    tmp.replace(path)
    return path


def resolve_remote_name(
    *,
    remote_name: str = "",
    node: str = "",
    runtime_target: str = "",
    hostname: str = "",
    check_persisted: bool = True,
) -> str:
    """Resolve the canonical display name for `agy remote-control` and API status."""
    explicit = (remote_name or os.environ.get("AGY_REMOTE_NAME") or "").strip()
    if explicit:
        return explicit

    if check_persisted:
        persisted = read_persisted_remote_name()
        if persisted:
            return persisted

    node_key = (node or os.environ.get("AGY_NODE") or "").strip().lower()
    if node_key in CANONICAL_NODE_NAMES:
        return CANONICAL_NODE_NAMES[node_key]

    rt_key = (runtime_target or os.environ.get("AGY_RUNTIME_TARGET") or "").strip().lower()
    if rt_key in CANONICAL_NODE_NAMES:
        return CANONICAL_NODE_NAMES[rt_key]

    host_raw = (hostname or socket.gethostname() or "").split(".")[0].strip()
    host_low = _HA_PREFIX_RE.sub("", host_raw).lower()
    if host_low in CANONICAL_NODE_NAMES:
        return CANONICAL_NODE_NAMES[host_low]

    if node_key and node_key not in ("standalone", "default", "remote"):
        return _humanize_slug(node_key)
    return _humanize_slug(host_raw)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Resolve canonical AGY remote name")
    parser.add_argument("--remote-name", default="")
    parser.add_argument("--node", default="")
    parser.add_argument("--runtime-target", default="")
    parser.add_argument("--hostname", default="")
    args = parser.parse_args(argv)
    print(
        resolve_remote_name(
            remote_name=args.remote_name,
            node=args.node,
            runtime_target=args.runtime_target,
            hostname=args.hostname,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
