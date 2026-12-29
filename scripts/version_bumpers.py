"""Per-ecosystem version manifest readers and writers for scripts/version_manager.py."""

from __future__ import annotations

import glob
import json
import logging
import re
from pathlib import Path

__version__ = "12.6.5"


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
        if cargo_ver := _read_cargo_version(Path("Cargo.toml")):
            return cargo_ver
    if Path("package.json").is_file():
        pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
        if pkg.get("version"):
            return str(pkg["version"])
    if Path("pubspec.yaml").is_file():
        m = re.search(
            r"""^version:\s*["']?([^"'\s+]+)(?:\+\d+)?["']?""",
            Path("pubspec.yaml").read_text(encoding="utf-8"),
            re.MULTILINE,
        )
        if m:
            return m.group(1)
    if Path("app-identity.json").is_file():
        try:
            id_data = json.loads(Path("app-identity.json").read_text(encoding="utf-8"))
            if isinstance(id_data, dict) and str(id_data.get("version") or "").strip():
                return str(id_data["version"]).strip().lstrip("vV")
        except (OSError, json.JSONDecodeError) as exc:
            _ = exc
    if Path("VERSION").is_file():
        ver_txt = Path("VERSION").read_text(encoding="utf-8").strip().lstrip("vV")
        if ver_txt:
            return ver_txt
    return None


def write_version_files(
    ver: str, rel_cfg: dict[str, object], manifest_path: str | None = None
) -> None:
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

    for py_toml in (
        [Path("pyproject.toml")] if Path("pyproject.toml").is_file() else []
    ) + sorted(Path(".").glob("packages/*/pyproject.toml")):
        txt = py_toml.read_text(encoding="utf-8")
        new_txt = re.sub(
            r'^version\s*=\s*".*?"',
            f'version = "{clean}"',
            txt,
            count=1,
            flags=re.MULTILINE,
        )
        if new_txt != txt:
            py_toml.write_text(new_txt, encoding="utf-8")

    if Path("Cargo.toml").is_file():
        _write_cargo_version(Path("Cargo.toml"), clean)
    if Path("package.json").is_file():
        pkg = json.loads(Path("package.json").read_text(encoding="utf-8"))
        if "version" in pkg:
            pkg["version"] = clean
            Path("package.json").write_text(
                json.dumps(pkg, indent=2) + "\n", encoding="utf-8"
            )

    def _sv(v: object) -> tuple[int, int, int] | None:
        m = re.match(r"^[\^~]?(\d+)\.(\d+)\.(\d+)", str(v or "").strip())
        return (int(m.group(1)), int(m.group(2)), int(m.group(3))) if m else None

    clean_sv = _sv(clean)
    for sub_pkg in sorted(
        list(Path(".").glob("frontend-template/package.json"))
        + list(Path(".").glob("frontend-template/*/package.json"))
        + list(Path(".").glob("packages/*/package.json"))
    ):
        if not sub_pkg.is_file():
            continue
        pkg = json.loads(sub_pkg.read_text(encoding="utf-8"))
        cur_sv = _sv(pkg.get("version"))
        changed = False
        if pkg.get("version") != clean and not (
            cur_sv and clean_sv and cur_sv > clean_sv
        ):
            pkg["version"] = clean
            changed = True
        for dep_key in ("dependencies", "peerDependencies"):
            deps = pkg.get(dep_key)
            if isinstance(deps, dict):
                for k in list(deps):
                    dep_sv = _sv(deps[k])
                    if (
                        k.startswith("@faserf/")
                        and deps[k] != f"^{clean}"
                        and not (dep_sv and clean_sv and dep_sv > clean_sv)
                    ):
                        deps[k] = f"^{clean}"
                        changed = True
        if changed:
            sub_pkg.write_text(json.dumps(pkg, indent=2) + "\n", encoding="utf-8")

    if Path("config.yaml").is_file() and Path("Dockerfile").is_file():
        cfg = Path("config.yaml").read_text(encoding="utf-8")
        new_cfg = re.sub(
            r"^version:\s*.*$", f'version: "{clean}"', cfg, count=1, flags=re.MULTILINE
        )
        if new_cfg != cfg:
            Path("config.yaml").write_text(new_cfg, encoding="utf-8")
    if Path("app-identity.json").is_file():
        try:
            id_path = Path("app-identity.json")
            id_data = json.loads(id_path.read_text(encoding="utf-8"))
            if isinstance(id_data, dict) and "version" in id_data:
                id_changed = False
                if id_data.get("version") != clean:
                    id_data["version"] = clean
                    id_changed = True
                if isinstance(id_data.get("versionCode"), int) and not isinstance(id_data.get("versionCode"), bool):
                    m_vc = re.match(r"^(\d+)\.(\d+)\.(\d+)", clean)
                    if m_vc:
                        new_code = int(m_vc.group(1)) * 100_000 + int(m_vc.group(2)) * 1_000 + int(m_vc.group(3))
                        if new_code > 0 and id_data["versionCode"] != new_code:
                            id_data["versionCode"] = new_code
                            id_changed = True
                if id_changed:
                    id_path.write_text(json.dumps(id_data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        except (OSError, json.JSONDecodeError) as exc:
            _ = exc
    if Path("VERSION").is_file():
        raw = Path("VERSION").read_text(encoding="utf-8")
        suffix = "\n" if raw.endswith("\n") else ""
        if raw.strip() != clean:
            Path("VERSION").write_text(f"{clean}{suffix}", encoding="utf-8")
    if Path("pubspec.yaml").is_file():
        _write_pubspec_version(Path("pubspec.yaml"), clean)
    for mp_path in sorted(Path(".").glob("plugins/mcphub/*/mcphub-plugin.json")):
        try:
            mp_data = json.loads(mp_path.read_text(encoding="utf-8"))
            if isinstance(mp_data, dict) and mp_data.get("version") != clean:
                mp_data["version"] = clean
                mp_path.write_text(
                    json.dumps(mp_data, indent=2, ensure_ascii=False) + "\n",
                    encoding="utf-8",
                )
        except (OSError, json.JSONDecodeError):
            continue

    extra_files = rel_cfg.get("extra_version_files")
    if isinstance(extra_files, list):
        for rel_path in extra_files:
            p = Path(str(rel_path))
            if not p.is_file():
                continue
            if p.name == "pubspec.yaml":
                _write_pubspec_version(p, clean)
            elif p.suffix == ".go":
                ptxt = p.read_text(encoding="utf-8")
                pnew = re.sub(
                    r'^(\s*Version\s*=\s*)"v?[^"]*"',
                    rf'\g<1>"v{clean}"',
                    ptxt,
                    count=1,
                    flags=re.MULTILINE,
                )
                if pnew != ptxt:
                    p.write_text(pnew, encoding="utf-8")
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
            except (OSError, json.JSONDecodeError) as err:
                logging.getLogger(__name__).debug("Could not update %s: %s", ts_path, err)
