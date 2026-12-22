#!/usr/bin/env python3
"""Zero-Docker CI guard for Android 17+ AVF Debian scripts and release artifacts.

Fails if container runtimes/packages (docker, podman, containerd, lxc, proot)
appear as package installs or runtime invocations.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

FORBIDDEN_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    (
        "apt/dpkg container package install",
        re.compile(
            r"\b(apt|apt-get|dpkg)\b[^\n#]*(docker\.io|docker-ce|podman|containerd|lxc|proot)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "container CLI invocation",
        re.compile(
            r"^\s*(sudo\s+)?(docker|podman|containerd|nerdctl|lxc|lxc-start|proot)\s+",
            re.MULTILINE,
        ),
    ),
    (
        "docker socket reference",
        re.compile(r"/var/run/docker\.sock"),
    ),
)

HEADER_MARKER = "__AGY_PAYLOAD_BELOW__"


def scan_text(text: str, source: str) -> list[str]:
    """Return a list of violation messages found in ``text``."""
    # Only scan shell/text header before any binary payload marker.
    body = text.split(HEADER_MARKER, 1)[0]
    violations: list[str] = []
    for label, pattern in FORBIDDEN_PATTERNS:
        for match in pattern.finditer(body):
            line_no = body.count("\n", 0, match.start()) + 1
            snippet = match.group(0).strip().splitlines()[0][:100]
            violations.append(f"{source}:{line_no}: forbidden {label}: {snippet!r}")
    return violations


def scan_path(target: Path) -> list[str]:
    if target.is_file():
        return scan_text(target.read_text(encoding="utf-8", errors="ignore"), str(target))
    violations: list[str] = []
    if target.is_dir():
        for path in sorted(target.rglob("*")):
            if not path.is_file() or path.suffix in {".pyc", ".png", ".jpg", ".woff2"}:
                continue
            violations.extend(scan_path(path))
    return violations


def main(argv: list[str] | None = None) -> int:
    args = argv if argv is not None else sys.argv[1:]
    if not args:
        print("Usage: check_zero_docker_android.py <path> [<path> ...]", file=sys.stderr)
        return 2
    all_violations: list[str] = []
    for raw in args:
        all_violations.extend(scan_path(Path(raw)))
    if all_violations:
        print("ZERO-DOCKER GUARD FAILED:", file=sys.stderr)
        for v in all_violations:
            print(f"  - {v}", file=sys.stderr)
        return 1
    print(f"ZERO-DOCKER GUARD OK ({len(args)} target(s) checked)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
