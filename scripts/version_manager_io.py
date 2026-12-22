"""Config parsing, channel classification, and manifest helpers for version_manager.py."""

from __future__ import annotations

import glob
import re
from pathlib import Path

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
    if m_scheme := re.search(r"^\s*version_scheme:\s*([a-zA-Z0-9_-]+)", text, re.MULTILINE):
        rel["version_scheme"] = m_scheme.group(1).lower()
    if m_pdb := re.search(r"^\s*post_dev_bump:\s*(true|false)", text, re.MULTILINE | re.IGNORECASE):
        rel["post_dev_bump"] = m_pdb.group(1).lower() == "true"
    if m_ab := re.search(r"^\s*auto_beta:\s*(true|false)", text, re.MULTILINE | re.IGNORECASE):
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
        if section in ("[workspace.package]", "[package]") and re.match(r'^version\s*=\s*"[^"]+"', stripped):
            nl = "\r\n" if line.endswith("\r\n") else ("\n" if line.endswith("\n") else "")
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
