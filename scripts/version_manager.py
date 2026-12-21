#!/usr/bin/env python3
"""SemVer, CalVer & Hotfix Version Manager for @FaserF Fleet Repositories.

Supports stable, rc, beta, nightly/dev channels, 4th-digit hotfixes (X.Y.Z.1),
explicit version overrides, and updates manifest.json, config.yaml,
pyproject.toml, package.json, Cargo.toml, and VERSION.
"""

from __future__ import annotations

import argparse
import datetime
import glob
import json
import os
import re
import subprocess
from pathlib import Path

__version__ = "1.5.0"

VER_RE = re.compile(
    r"^v?(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?(?:-(dev|nightly|alpha|a|beta|b|rc)\.?(\d+)?|(a|b|rc)(\d+))?$",
    re.IGNORECASE,
)


def _read_hermes_config() -> dict[str, object]:
    """Read .github/repo-config.yml (or legacy hermes-repo.yml) safely without hard dependencies."""
    cfg_path = Path(".github/repo-config.yml")
    if not cfg_path.is_file():
        cfg_path = Path(".github/hermes-repo.yml")
    if not cfg_path.is_file():
        return {}
    text = cfg_path.read_text(encoding="utf-8", errors="ignore")
    try:
        import yaml  # type: ignore[import-untyped]

        data = yaml.safe_load(text) or {}
        if isinstance(data, dict):
            return dict(data)
    except (ImportError, OSError, ValueError):
        pass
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
    """Read optional releases config from .github/hermes-repo.yml."""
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
        r"^\d+\.\d+\.\d+(?:\.\d+)?(?:-[0-9a-zA-Z.-]+|[ab]\d+)$",
        clean,
        re.IGNORECASE,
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
    if tag in ("a", "alpha"):
        return "a", num, is_hyphen_beta
    if tag in ("b", "beta"):
        return "b", num, is_hyphen_beta
    if tag == "rc":
        return "rc", num, is_hyphen_beta
    if tag == "nightly":
        return "-nightly", num, False
    if tag == "dev":
        return "-dev", num, False
    return None, 0, False


def _suffix_rank(stype: str | None) -> int:
    return {
        "-dev": 0,
        "-nightly": 0,
        "a": 1,
        "b": 2,
        "rc": 3,
        None: 4,
    }.get(stype, 0)


def find_manifest() -> str | None:
    """Locate integration manifest.json if present."""
    matches = sorted(glob.glob("custom_components/*/manifest.json"))
    return matches[0] if matches else None


def _read_cargo_version(cargo_path: Path) -> str | None:
    """Extract version from [workspace.package] or [package] in Cargo.toml."""
    txt = cargo_path.read_text(encoding="utf-8")
    section = ""
    for line in txt.splitlines():
        stripped = line.strip()
        if stripped.startswith("[") and stripped.endswith("]"):
            section = stripped
            continue
        if section in ("[workspace.package]", "[package]"):
            m = re.match(r'^version\s*=\s*"([^"]+)"', stripped)
            if m:
                return m.group(1)
    return None


def _write_cargo_version(cargo_path: Path, clean: str) -> None:
    """Update version only inside [workspace.package] or [package] in Cargo.toml."""
    lines = cargo_path.read_text(encoding="utf-8").splitlines(keepends=True)
    section = ""
    changed = False
    out: list[str] = []
    for line in lines:
        stripped = line.strip()
        if stripped.startswith("[") and stripped.endswith("]"):
            section = stripped
            out.append(line)
            continue
        if section in ("[workspace.package]", "[package]") and re.match(
            r'^version\s*=\s*"[^"]+"', stripped
        ):
            nl = (
                "\r\n"
                if line.endswith("\r\n")
                else ("\n" if line.endswith("\n") else "")
            )
            new_line = f'version = "{clean}"{nl}'
            if new_line != line:
                changed = True
            out.append(new_line)
        else:
            out.append(line)
    if changed:
        cargo_path.write_text("".join(out), encoding="utf-8")


def _write_pubspec_version(pubspec_path: Path, clean: str) -> None:
    """Update top-level version in pubspec.yaml, preserving +buildNumber if present."""
    txt = pubspec_path.read_text(encoding="utf-8")
    new_txt = re.sub(
        r"""^(version:\s*)["']?[^"'\s+]+(\+\d+)?["']?""",
        lambda m: f"{m.group(1)}{clean}{m.group(2) or ''}",
        txt,
        count=1,
        flags=re.MULTILINE,
    )
    if new_txt != txt:
        pubspec_path.write_text(new_txt, encoding="utf-8")


def _version_sort_key(ver: str) -> tuple[int, int, int, int, int, int, str]:
    m = VER_RE.match(ver.strip())
    if not m:
        return (0, 0, 0, 0, -1, 0, ver)
    y, mo, p, hf, htag, hnum, ctag, cnum = m.groups()
    stype, num, _ = _normalize_suffix(htag, hnum, ctag, cnum)
    rank = _suffix_rank(stype)
    return (int(y), int(mo), int(p), int(hf or 0), rank, num, ver.lstrip("vV"))


def get_file_version(manifest_path: str | None = None) -> str | None:
    """Read current version from repository metadata files (ignoring git tags)."""
    manifest_path = manifest_path or find_manifest()
    if manifest_path and Path(manifest_path).is_file():
        return str(
            json.loads(Path(manifest_path).read_text(encoding="utf-8")).get(
                "version", "1.0.0"
            )
        )
    if Path("config.yaml").is_file() and (
        Path("Dockerfile").is_file()
        or re.search(
            r"^slug:", Path("config.yaml").read_text(encoding="utf-8"), re.MULTILINE
        )
    ):
        m = re.search(
            r"""^version:\s*["']?([^"'\s]+)["']?""",
            Path("config.yaml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("pyproject.toml").is_file():
        m = re.search(
            r'^version\s*=\s*"([^"]+)"',
            Path("pyproject.toml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("Cargo.toml").is_file():
        cargo_ver = _read_cargo_version(Path("Cargo.toml"))
        if cargo_ver:
            return cargo_ver
    if Path("package.json").is_file():
        pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
        if pkg.get("version"):
            return str(pkg["version"])

    def _write_pubspec_version(path: Path, ver: str) -> None:
        txt = path.read_text(encoding="utf-8")
        new_txt = re.sub(
            r"^version:\s*.*$", f"version: {ver}", txt, count=1, flags=re.MULTILINE
        )
        if new_txt != txt:
            path.write_text(new_txt, encoding="utf-8")

    if Path("pubspec.yaml").is_file():
        m = re.search(
            r"""^version:\s*["']?([^"'\s+]+)(?:\+\d+)?["']?""",
            Path("pubspec.yaml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("VERSION").is_file():
        ver_txt = Path("VERSION").read_text(encoding="utf-8").strip().lstrip("vV")
        if ver_txt:
            return ver_txt
    return None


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
    except (subprocess.SubprocessError, OSError):
        pass

    if tag_ver and file_ver and VER_RE.match(file_ver.strip()):
        return (
            tag_ver
            if _version_sort_key(tag_ver) >= _version_sort_key(file_ver)
            else file_ver
        )
    if from_files and file_ver:
        return file_ver
    if tag_ver:
        return tag_ver
    return file_ver or "1.0.0"


def write_version(ver: str, manifest_path: str | None = None) -> None:
    """Write updated version string to all supported repository metadata files."""
    clean = ver.lstrip("vV")
    for mf in (
        [manifest_path]
        if manifest_path
        else sorted(glob.glob("custom_components/*/manifest.json"))
    ):
        if mf and Path(mf).is_file():
            data = json.loads(Path(mf).read_text(encoding="utf-8"))
            data["version"] = clean
            Path(mf).write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")

    if Path("pyproject.toml").is_file():
        txt = Path("pyproject.toml").read_text(encoding="utf-8")
        new_txt = re.sub(
            r'^version\s*=\s*".*?"',
            f'version = "{clean}"',
            txt,
            count=1,
            flags=re.MULTILINE,
        )
        if new_txt != txt:
            Path("pyproject.toml").write_text(new_txt, encoding="utf-8")

    if Path("Cargo.toml").is_file():
        _write_cargo_version(Path("Cargo.toml"), clean)

    if Path("package.json").is_file():
        pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
        if "version" in pkg:
            pkg["version"] = clean
            Path("package.json").write_text(
                json.dumps(pkg, indent=2) + "\n", encoding="utf-8"
            )

    for sub_pkg in sorted(
        list(Path(".").glob("frontend-template/package.json"))
        + list(Path(".").glob("frontend-template/*/package.json"))
        + list(Path(".").glob("packages/*/package.json"))
    ):
        if not sub_pkg.is_file():
            continue
        pkg = json.loads(sub_pkg.read_text(encoding="utf-8"))
        changed = False
        if pkg.get("version") != clean:
            pkg["version"] = clean
            changed = True
        for dep_key in ("dependencies", "peerDependencies"):
            deps = pkg.get(dep_key)
            if isinstance(deps, dict):
                for k in list(deps):
                    if k.startswith("@faserf/") and deps[k] != f"^{clean}":
                        deps[k] = f"^{clean}"
                        changed = True
        if changed:
            sub_pkg.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8")

    for sub_py in sorted(Path(".").glob("packages/*/pyproject.toml")):
        if not sub_py.is_file():
            continue
        txt = sub_py.read_text(encoding="utf-8")
        new_txt = re.sub(
            r'^version\s*=\s*".*?"',
            f'version = "{clean}"',
            txt,
            count=1,
            flags=re.MULTILINE,
        )
        if new_txt != txt:
            sub_py.write_text(new_txt, encoding="utf-8")

    if Path("config.yaml").is_file() and Path("Dockerfile").is_file():
        cfg = Path("config.yaml").read_text(encoding="utf-8")
        new_cfg = re.sub(
            r"^version:\s*.*$", f'version: "{clean}"', cfg, count=1, flags=re.MULTILINE
        )
        if new_cfg != cfg:
            Path("config.yaml").write_text(new_cfg, encoding="utf-8")

    if Path("VERSION").is_file():
        raw = Path("VERSION").read_text(encoding="utf-8")
        suffix = "\n" if raw.endswith("\n") else ""
        if raw.strip() != clean:
            Path("VERSION").write_text(f"{clean}{suffix}", encoding="utf-8")

    def _write_pubspec_version(path: Path, ver: str) -> None:
        txt = path.read_text(encoding="utf-8")
        new_txt = re.sub(
            r"^version:\s*.*$", f"version: {ver}", txt, count=1, flags=re.MULTILINE
        )
        if new_txt != txt:
            path.write_text(new_txt, encoding="utf-8")

    if Path("pubspec.yaml").is_file():
        _write_pubspec_version(Path("pubspec.yaml"), clean)

    rel_cfg = _read_hermes_release_config()
    extra_files = rel_cfg.get("extra_version_files")
    if isinstance(extra_files, list):
        for rel_path in extra_files:
            p = Path(str(rel_path))
            if not p.is_file():
                continue
            if p.name == "pubspec.yaml":
                _write_pubspec_version(p, clean)
            elif p.suffix == ".py":
                ptxt = p.read_text(encoding="utf-8")
                pnew = re.sub(
                    r'^(__version__\s*=\s*)["\'][^"\']*["\']',
                    rf'\g<1>"{clean}"',
                    ptxt,
                    count=1,
                    flags=re.MULTILINE,
                )
                if pnew != ptxt:
                    p.write_text(pnew, encoding="utf-8")
    if rel_cfg.get("bump_script_versions") and Path("scripts").is_dir():
        for sp in sorted(Path("scripts").glob("*.py")):
            stxt = sp.read_text(encoding="utf-8")
            snew = re.sub(
                r'^(__version__\s*=\s*)["\'][^"\']*["\']',
                rf'\g<1>"{clean}"',
                stxt,
                count=1,
                flags=re.MULTILINE,
            )
            if snew != stxt:
                sp.write_text(snew, encoding="utf-8")
        ts_path = Path(".github/template-sync.json")
        if ts_path.is_file():
            try:
                ts_data = json.loads(ts_path.read_text(encoding="utf-8"))
                if isinstance(ts_data, dict):
                    ts_data["template_ref"] = f"v{clean}"
                    ts_path.write_text(
                        json.dumps(ts_data, indent=2, sort_keys=True) + "\n",
                        encoding="utf-8",
                    )
            except (OSError, json.JSONDecodeError):
                pass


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
        return {
            "stable": "1.0.0",
            "rc": "1.0.0-rc.0",
            "beta": "1.0.0b0",
        }.get(channel, "1.0.0-dev0")

    v1, v2, v3 = int(m.group(1)), int(m.group(2)), int(m.group(3))
    hf = int(m.group(4)) if m.group(4) is not None else 0
    stype, snum, is_hyphen_beta = _normalize_suffix(
        m.group(5), m.group(6), m.group(7), m.group(8)
    )

    if not scheme:
        cfg_scheme = str(_read_hermes_release_config().get("version_scheme", "auto"))
        scheme = cfg_scheme.lower()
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
            if stype and not new_cycle:
                return f"{year}.{month}.{p}"
            return f"{year}.{month}.0" if new_cycle else f"{year}.{month}.{p + 1}"
        if channel == "rc":
            if new_cycle:
                return f"{year}.{month}.0rc0"
            if stype == "rc":
                return f"{year}.{month}.{p}rc{snum + 1}"
            if stype:
                return f"{year}.{month}.{p}rc0"
            return f"{year}.{month}.{p + 1}rc0"
        if channel == "beta":
            if new_cycle:
                return f"{year}.{month}.0b0"
            if stype == "b":
                return f"{year}.{month}.{p}b{snum + 1}"
            if stype:
                return f"{year}.{month}.{p}b0"
            return f"{year}.{month}.{p + 1}b0"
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
        if level == "major":
            return f"{v1 + 1}.0.0"
        if level == "minor":
            return f"{v1}.{v2 + 1}.0"
        return f"{v1}.{v2}.{v3 + 1}"

    if channel == "rc":
        if stype == "rc" and level == "patch":
            return f"{v1}.{v2}.{v3}-rc.{snum + 1}"
        if stype in ("-dev", "-nightly", "a", "b") and level == "patch":
            return f"{v1}.{v2}.{v3}-rc.0"
        if level == "major":
            return f"{v1 + 1}.0.0-rc.0"
        if level == "minor":
            return f"{v1}.{v2 + 1}.0-rc.0"
        return f"{v1}.{v2}.{v3 + 1}-rc.0"

    if channel == "beta":
        if stype == "b" and level == "patch":
            return (
                f"{v1}.{v2}.{v3}-beta.{snum + 1}"
                if is_hyphen_beta
                else f"{v1}.{v2}.{v3}b{snum + 1}"
            )
        if stype in ("-dev", "-nightly", "a") and level == "patch":
            return f"{v1}.{v2}.{v3}-beta.0" if is_hyphen_beta else f"{v1}.{v2}.{v3}b0"
        if level == "major":
            return f"{v1 + 1}.0.0-beta.0" if is_hyphen_beta else f"{v1 + 1}.0.0b0"
        if level == "minor":
            return f"{v1}.{v2 + 1}.0-beta.0" if is_hyphen_beta else f"{v1}.{v2 + 1}.0b0"
        return (
            f"{v1}.{v2}.{v3 + 1}-beta.0" if is_hyphen_beta else f"{v1}.{v2}.{v3 + 1}b0"
        )

    if stype == "-dev" and level == "patch":
        return f"{v1}.{v2}.{v3}-dev{snum + 1}"
    if level == "major":
        return f"{v1 + 1}.0.0-dev0"
    if level == "minor":
        return f"{v1}.{v2 + 1}.0-dev0"
    return f"{v1}.{v2}.{v3 + 1}-dev0"


def main() -> int:
    """CLI entrypoint for release version resolution."""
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
