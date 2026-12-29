#!/usr/bin/env python3
"""SemVer, CalVer & Hotfix Version Manager for @FaserF Fleet Repositories."""

from __future__ import annotations

import argparse
import datetime
import logging
import os
import re
import subprocess
import sys
from pathlib import Path

_HERE = Path(__file__).resolve().parent
if str(_HERE) not in sys.path:
    sys.path.insert(0, str(_HERE))

if __package__:
    from .version_bumpers import (
        _read_cargo_version,
        _write_cargo_version,
        _write_pubspec_version,
        find_manifest,
        get_file_version,
        write_version_files,
    )
else:
    try:
        from version_bumpers import (  # type: ignore[import-not-found,no-redef]
            _read_cargo_version,
            _write_cargo_version,
            _write_pubspec_version,
            find_manifest,
            get_file_version,
            write_version_files,
        )
    except ModuleNotFoundError:
        import urllib.request

        _dest = _HERE / "version_bumpers.py"
        if not _dest.is_file():
            urllib.request.urlretrieve(
                f"https://raw.githubusercontent.com/FaserF/repo-template/{os.environ.get('TPL_REF') or 'v11'}/scripts/version_bumpers.py",
                _dest,
            )
        from version_bumpers import (  # type: ignore[import-not-found,no-redef]
            _read_cargo_version,
            _write_cargo_version,
            _write_pubspec_version,
            find_manifest,
            get_file_version,
            write_version_files,
        )

__version__ = "12.6.5"

__all__ = [
    "VER_RE",
    "_read_cargo_version",
    "_write_cargo_version",
    "_write_pubspec_version",
    "calculate_version",
    "classify_channel",
    "find_manifest",
    "get_current_version",
    "get_file_version",
    "is_hotfix_version",
    "main",
    "should_post_dev_bump",
    "write_version",
]

VER_RE = re.compile(
    r"^v?(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?(?:-(dev|nightly|alpha|a|beta|b|rc)\.?(\d+)?|(a|b|rc)(\d+))?$",
    re.IGNORECASE,
)


def _read_hermes_config() -> dict[str, object]:
    try:
        from scripts.repo_config import resolve_repo_config_path
    except ImportError:
        from repo_config import resolve_repo_config_path  # type: ignore[import-not-found,no-redef]

    cfg_path = resolve_repo_config_path(Path("."))
    if cfg_path is None:
        return {}
    text = cfg_path.read_text(encoding="utf-8-sig", errors="ignore")
    try:
        import yaml  # type: ignore[import-untyped]

        data = yaml.safe_load(text) or {}
        if isinstance(data, dict):
            return dict(data)
    except (ImportError, OSError, ValueError) as err:
        logging.getLogger(__name__).debug("YAML config parse fallback triggered: %s", err)
    out: dict[str, object] = {}
    if m_type := re.search(r"^\s*type:\s*([a-zA-Z0-9_-]+)", text, re.MULTILINE):
        out["type"] = m_type.group(1).lower()
    rel: dict[str, object] = {}
    if m_scheme := re.search(
        r"^\s*version_scheme:\s*([a-zA-Z0-9_-]+)", text, re.MULTILINE
    ):
        rel["version_scheme"] = m_scheme.group(1).lower()
    if m_pdb := re.search(
        r"^\s*post_dev_bump:\s*(true|false)", text, re.MULTILINE | re.IGNORECASE
    ):
        rel["post_dev_bump"] = m_pdb.group(1).lower() == "true"
    if m_ab := re.search(
        r"^\s*auto_beta:\s*(true|false)", text, re.MULTILINE | re.IGNORECASE
    ):
        rel["auto_beta"] = m_ab.group(1).lower() == "true"
    if rel:
        out["releases"] = rel
    return out


def _read_hermes_release_config() -> dict[str, object]:
    cfg = _read_hermes_config()
    rel = cfg.get("releases")
    return dict(rel) if isinstance(rel, dict) else {}


def should_post_dev_bump(flag: str = "auto") -> bool:
    """Return True if post-release dev bump should run for this repository."""
    norm = (flag or "auto").strip().lower()
    if norm == "true":
        return True
    if norm == "false":
        return False
    cfg = _read_hermes_config()
    if str(cfg.get("type", "")).lower() == "ha-addon":
        return False
    rel = cfg.get("releases")
    if isinstance(rel, dict) and "post_dev_bump" in rel:
        return bool(rel["post_dev_bump"])
    return True


def classify_channel(version: str | None) -> str:
    """Classify a version string into stable, rc, prerelease, or unknown."""
    if not version or not isinstance(version, str):
        return "unknown"
    clean = version.strip().lstrip("vV")
    if not clean or clean.lower() == "unknown":
        return "unknown"
    if re.match(r"^\d+\.\d+\.\d+(?:\.\d+)?$", clean):
        return "stable"
    if re.match(r"^\d+\.\d+\.\d+(?:\.\d+)?-?rc(\.?\d+)?$", clean, re.IGNORECASE):
        return "rc"
    if re.match(
        r"^\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9a-zA-Z.-]+|[ab]\d+)$", clean, re.IGNORECASE
    ):
        return "prerelease"
    return "unknown"


def is_hotfix_version(version: str | None) -> bool:
    """Return True if version carries a 4th-digit hotfix segment (e.g. 2.1.10.1)."""
    if not version:
        return False
    m = VER_RE.match(version.strip().lstrip("vV"))
    return bool(m and m.group(4) is not None and int(m.group(4)) > 0)


def _normalize_suffix(
    hyphen_tag: str | None,
    hyphen_num: str | None,
    compact_tag: str | None,
    compact_num: str | None,
) -> tuple[str | None, int, bool]:
    tag = (hyphen_tag or compact_tag or "").lower() or None
    num = int(hyphen_num or compact_num or 0)
    is_hyphen_beta = bool(hyphen_tag and hyphen_tag.lower() in ("beta", "alpha"))
    mapping = {
        "a": "a",
        "alpha": "a",
        "b": "b",
        "beta": "b",
        "rc": "rc",
        "nightly": "-nightly",
        "dev": "-dev",
    }
    if tag in mapping:
        return mapping[tag], num, is_hyphen_beta
    return None, 0, False


def _suffix_rank(stype: str | None) -> int:
    return {"-dev": 0, "-nightly": 0, "a": 1, "b": 2, "rc": 3, None: 4}.get(stype, 0)


def _version_sort_key(ver: str) -> tuple[int, int, int, int, int, int, str]:
    m = VER_RE.match(ver.strip())
    if not m:
        return (0, 0, 0, 0, -1, 0, ver)
    y, mo, p, hf, htag, hnum, ctag, cnum = m.groups()
    stype, num, _ = _normalize_suffix(htag, hnum, ctag, cnum)
    return (
        int(y),
        int(mo),
        int(p),
        int(hf or 0),
        _suffix_rank(stype),
        num,
        ver.lstrip("vV"),
    )


def get_current_version(
    manifest_path: str | None = None, *, from_files: bool = False
) -> str:
    """Resolve highest semantic/CalVer tag or file version."""
    file_ver = get_file_version(manifest_path)
    tag_ver: str | None = None
    try:
        tags = subprocess.check_output(
            ["git", "tag"], stderr=subprocess.DEVNULL, text=True
        ).splitlines()
        parsed = [_version_sort_key(raw) for raw in tags if VER_RE.match(raw.strip())]
        if parsed:
            tag_ver = max(parsed)[-1]
    except (subprocess.SubprocessError, OSError) as err:
        logging.getLogger(__name__).debug("git tag lookup failed: %s", err)
    if tag_ver and file_ver and VER_RE.match(file_ver.strip()):
        return (
            tag_ver
            if _version_sort_key(tag_ver) >= _version_sort_key(file_ver)
            else file_ver
        )
    if from_files and file_ver:
        return file_ver
    return tag_ver or file_ver or "1.0.0"


def write_version(ver: str, manifest_path: str | None = None) -> None:
    """Write updated version string to all supported repository metadata files."""
    write_version_files(ver, _read_hermes_release_config(), manifest_path=manifest_path)


def calculate_version(
    channel: str,
    level: str = "patch",
    curr: str | None = None,
    now: datetime.datetime | None = None,
    override: str | None = None,
    scheme: str | None = None,
    from_files: bool = False,
) -> str:
    """Compute next SemVer/CalVer/Hotfix release version cleanly."""
    if override and override.strip():
        return override.strip().lstrip("vV")
    now = now or datetime.datetime.now(datetime.UTC)
    curr = (curr or get_current_version(from_files=from_files)).lstrip("vV")
    m = VER_RE.match(curr)
    if not m:
        return {"stable": "1.0.0", "rc": "1.0.0-rc.0", "beta": "1.0.0b0"}.get(
            channel, "1.0.0-dev0"
        )
    v1, v2, v3 = int(m.group(1)), int(m.group(2)), int(m.group(3))
    hf = int(m.group(4)) if m.group(4) is not None else 0
    stype, snum, is_hyphen_beta = _normalize_suffix(
        m.group(5), m.group(6), m.group(7), m.group(8)
    )
    if not scheme:
        scheme = str(
            _read_hermes_release_config().get("version_scheme", "auto")
        ).lower()
    is_calver = (scheme == "calver") or (scheme != "semver" and v1 >= 2020)

    if level == "hotfix":
        next_hf = hf + 1
        if channel == "stable":
            return f"{v1}.{v2}.{v3}.{next_hf}"
        if channel == "rc":
            return f"{v1}.{v2}.{v3}.{next_hf}-rc.0"
        if channel == "beta":
            return (
                f"{v1}.{v2}.{v3}.{next_hf}-beta.0"
                if is_hyphen_beta
                else f"{v1}.{v2}.{v3}.{next_hf}b0"
            )
        return f"{v1}.{v2}.{v3}.{next_hf}-dev0"

    if is_calver:
        year, month = now.year, now.month
        new_cycle = (year != v1) or (month != v2)
        p = 0 if new_cycle else v3
        if channel == "stable":
            return (
                f"{year}.{month}.{p}"
                if (stype and not new_cycle)
                else (f"{year}.{month}.0" if new_cycle else f"{year}.{month}.{p + 1}")
            )
        if channel == "rc":
            if new_cycle:
                return f"{year}.{month}.0rc0"
            return (
                f"{year}.{month}.{p}rc{snum + 1}"
                if stype == "rc"
                else (
                    f"{year}.{month}.{p}rc0" if stype else f"{year}.{month}.{p + 1}rc0"
                )
            )
        if channel == "beta":
            if new_cycle:
                return f"{year}.{month}.0b0"
            return (
                f"{year}.{month}.{p}b{snum + 1}"
                if stype == "b"
                else (f"{year}.{month}.{p}b0" if stype else f"{year}.{month}.{p + 1}b0")
            )
        if new_cycle:
            return f"{year}.{month}.0-dev0"
        return (
            f"{year}.{month}.{p}-dev{snum + 1}"
            if stype == "-dev"
            else f"{year}.{month}.{p + 1}-dev0"
        )

    if channel == "stable":
        if stype and level == "patch":
            return f"{v1}.{v2}.{v3}"
        return (
            f"{v1 + 1}.0.0"
            if level == "major"
            else (f"{v1}.{v2 + 1}.0" if level == "minor" else f"{v1}.{v2}.{v3 + 1}")
        )
    if channel == "rc":
        if stype == "rc" and level == "patch":
            return f"{v1}.{v2}.{v3}-rc.{snum + 1}"
        if stype in ("-dev", "-nightly", "a", "b") and level == "patch":
            return f"{v1}.{v2}.{v3}-rc.0"
        return (
            f"{v1 + 1}.0.0-rc.0"
            if level == "major"
            else (
                f"{v1}.{v2 + 1}.0-rc.0"
                if level == "minor"
                else f"{v1}.{v2}.{v3 + 1}-rc.0"
            )
        )
    if channel == "beta":
        if stype == "b" and level == "patch":
            return (
                f"{v1}.{v2}.{v3}-beta.{snum + 1}"
                if is_hyphen_beta
                else f"{v1}.{v2}.{v3}b{snum + 1}"
            )
        if stype in ("-dev", "-nightly", "a") and level == "patch":
            return f"{v1}.{v2}.{v3}-beta.0" if is_hyphen_beta else f"{v1}.{v2}.{v3}b0"
        base = (
            f"{v1 + 1}.0.0"
            if level == "major"
            else (f"{v1}.{v2 + 1}.0" if level == "minor" else f"{v1}.{v2}.{v3 + 1}")
        )
        return f"{base}-beta.0" if is_hyphen_beta else f"{base}b0"
    if stype == "-dev" and level == "patch":
        return f"{v1}.{v2}.{v3}-dev{snum + 1}"
    return (
        f"{v1 + 1}.0.0-dev0"
        if level == "major"
        else (
            f"{v1}.{v2 + 1}.0-dev0" if level == "minor" else f"{v1}.{v2}.{v3 + 1}-dev0"
        )
    )


def main() -> int:
    parser = argparse.ArgumentParser(description="SemVer/CalVer/Hotfix Version Manager")
    parser.add_argument(
        "--version", action="version", version=f"%(prog)s {__version__}"
    )
    sub = parser.add_subparsers(dest="command", required=True)
    for name in ("bump", "dry-run"):
        sp = sub.add_parser(name)
        sp.add_argument(
            "--type", choices=["stable", "rc", "beta", "dev", "nightly"], required=True
        )
        sp.add_argument(
            "--level", choices=["major", "minor", "patch", "hotfix"], default="patch"
        )
        sp.add_argument("--override", default="")
        sp.add_argument("--scheme", choices=["auto", "semver", "calver"], default="")
        sp.add_argument(
            "--from-files",
            action="store_true",
            help="Prefer metadata file version if ahead of latest git tag",
        )
    args = parser.parse_args()
    new_ver = calculate_version(
        args.type,
        args.level,
        override=args.override,
        scheme=args.scheme or None,
        from_files=args.from_files,
    )
    if args.command == "bump" and not os.environ.get("DRY_RUN"):
        write_version(new_ver)
    print(new_ver)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
