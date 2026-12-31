#!/usr/bin/env python3
"""Deterministic single-file compiler for agy-headless on Android 17+ (AVF Debian).

Reads antigravity-headless/config.yaml, .shared/addon_ui/faserf-tokens.json,
.shared/addon_ui/faserf-meta.json, .shared/ha_addon_base, skills, and android/
templates, then emits:
  - <output>/agy-headless-android.sh
  - <output>/agy-headless-android.sh.sha256
"""

from __future__ import annotations

import argparse
import base64
import hashlib
import io
import json
import logging
import tarfile
import textwrap
from pathlib import Path
from typing import Any

import yaml

REPO_ROOT = Path(__file__).resolve().parents[2]
ADDON_DIR = REPO_ROOT / "antigravity-headless"
SHARED_BASE_DIR = ADDON_DIR / "ha_addon_base"
ADDON_UI_DIR = REPO_ROOT / ".shared" / "addon_ui"
ANDROID_DIR = ADDON_DIR / "android"
TEMPLATE_PATH = ANDROID_DIR / "agy-headless-android.template.sh"

PAYLOAD_MARKER = "__AGY_PAYLOAD_BELOW__"


def load_config_yaml(config_path: Path) -> dict[str, Any]:
    raw = yaml.safe_load(config_path.read_text(encoding="utf-8"))
    return raw if isinstance(raw, dict) else {}


def _hex_to_rgb(value: str) -> tuple[int, int, int] | None:
    s = value.strip().lstrip("#")
    if len(s) != 6:
        return None
    try:
        return int(s[0:2], 16), int(s[2:4], 16), int(s[4:6], 16)
    except ValueError:
        return None


def extract_faserf_ansi_tokens(tokens_path: Path, meta_path: Path) -> str:
    """Extract FaserF 24-bit TrueColor ANSI tokens from faserf-tokens.json."""
    palette: dict[str, str] = {
        "primary": "#38bdf8",
        "accent": "#6366f1",
        "success": "#22c55e",
        "warning": "#f59e0b",
        "danger": "#ef4444",
        "muted": "#94a3b8",
        "text": "#f8fafc",
        "surface": "#0f172a",
    }
    if tokens_path.is_file():
        try:
            raw = json.loads(tokens_path.read_text(encoding="utf-8"))
            dark = raw.get("dark") or raw.get("colors") or raw
            if isinstance(dark, dict):
                for key in list(palette):
                    val = dark.get(key) or dark.get(f"--faserf-{key}") or dark.get(f"color-{key}")
                    if isinstance(val, str) and val.strip().startswith("#"):
                        palette[key] = val.strip()
        except (OSError, ValueError) as exc:
            logging.getLogger(__name__).debug("Ignoring unreadable tokens file %s: %s", tokens_path, exc)

    meta_ver = "5.0.0"
    if meta_path.is_file():
        try:
            meta = json.loads(meta_path.read_text(encoding="utf-8"))
            if isinstance(meta, dict) and meta.get("version"):
                meta_ver = str(meta["version"])
        except (OSError, ValueError) as exc:
            logging.getLogger(__name__).debug("Ignoring unreadable meta file %s: %s", meta_path, exc)

    lines = [f'export FASERF_TOKEN_VERSION="{meta_ver}"']
    for key, hx in palette.items():
        rgb = _hex_to_rgb(hx)
        if rgb:
            r, g, b = rgb
            lines.append(f'export FASERF_HEX_{key.upper()}="{hx}"')
            lines.append(f'export FASERF_RGB_{key.upper()}="{r};{g};{b}"')
    return "\n".join(lines)


def build_schema_defaults_json(cfg: dict[str, Any]) -> str:
    """Build deterministic JSON defaults extracted from config.yaml options."""
    options = cfg.get("options") if isinstance(cfg.get("options"), dict) else {}
    return json.dumps(options, indent=2, sort_keys=True)


def build_env_mapping_lines(cfg: dict[str, Any]) -> str:
    """Generate shell env-to-option mapping lines for every config.yaml option."""
    options = cfg.get("options") if isinstance(cfg.get("options"), dict) else {}
    lines: list[str] = []
    for key in sorted(options):
        env_key = f"AGY_OPT_{key.upper()}"
        lines.append(f'  "{key}:{env_key}"')
    return "AGY_OPTION_KEYS=(\n" + "\n".join(lines) + '\n)\n: "${#AGY_OPTION_KEYS[@]}"'


def build_payload_tar_gz(cfg: dict[str, Any]) -> bytes:
    """Create a deterministic tar.gz payload (zero Docker/s6-overlay/build bloat)."""
    buf = io.BytesIO()
    version = str(cfg.get("version") or "1.4.0")
    with tarfile.open(fileobj=buf, mode="w:gz", format=tarfile.GNU_FORMAT) as tf:

        def _add_bytes(arcname: str, data: bytes, mode: int = 0o644) -> None:
            info = tarfile.TarInfo(name=arcname)
            info.size = len(data)
            info.mode = mode
            info.uid = 0
            info.gid = 0
            info.mtime = 0
            tf.addfile(info, io.BytesIO(data))

        def _add_tree(src: Path, prefix: str, *, skip_tests: bool = True) -> None:
            if not src.exists():
                return
            for p in sorted(src.rglob("*")):
                if not p.is_file() or "__pycache__" in p.parts:
                    continue
                if skip_tests and p.name.startswith("test_"):
                    continue
                rel = p.relative_to(src).as_posix()
                data = p.read_bytes()
                mode = 0o755 if p.suffix in {".sh", ".py"} or p.parent.name == "bin" else 0o644
                _add_bytes(f"{prefix}/{rel}", data, mode=mode)

        _add_bytes("VERSION", (version + "\n").encode("utf-8"))
        _add_bytes("defaults/options.json", (build_schema_defaults_json(cfg) + "\n").encode("utf-8"))
        _add_tree(SHARED_BASE_DIR, "ha_addon_base")
        _add_tree(ADDON_DIR / "rootfs" / "opt" / "ha-agy-harness", "harness")
        _add_tree(ADDON_DIR / "rootfs" / "usr" / "local" / "lib", "lib")
        _add_tree(ANDROID_DIR / "bin", "bin")
        _add_tree(ANDROID_DIR / "systemd", "systemd")
        for script_name in (
            "cluster_sync.py",
            "cluster_accounts_sync.py",
            "cluster_claims.py",
            "cluster_policy.py",
            "cluster_sync_daemon.py",
            "agy_quota_probe.py",
            "agy_watchdog.py",
            "agy_watchdog_helpers.py",
            "quotanap-hook",
        ):
            src = ADDON_DIR / "rootfs" / "usr" / "local" / "bin" / script_name
            if src.is_file():
                _add_bytes(f"bin/{script_name}", src.read_bytes(), mode=0o755)
        _add_tree(ADDON_DIR / "rootfs" / "usr" / "local" / "bin" / "_agy_quota_probe", "bin/_agy_quota_probe")
        _add_tree(ADDON_DIR / "rootfs" / "opt" / "antigravity-api" / "faserf_update", "bin/faserf_update")
        for os_upd_src in sorted((ADDON_DIR / "rootfs" / "opt" / "antigravity-api").glob("os_updater*.py")):
            _add_bytes(f"bin/{os_upd_src.name}", os_upd_src.read_bytes(), mode=0o755)

    return buf.getvalue()


def compile_release(output_dir: Path) -> tuple[Path, Path]:
    """Compile the single-file self-extracting installer and its SHA-256 checksum."""
    cfg = load_config_yaml(ADDON_DIR / "config.yaml")
    version = str(cfg.get("version") or "1.4.0")
    template = TEMPLATE_PATH.read_text(encoding="utf-8")
    payload = build_payload_tar_gz(cfg)
    payload_sha = hashlib.sha256(payload).hexdigest()

    tokens_sh = extract_faserf_ansi_tokens(
        ADDON_UI_DIR / "faserf-tokens.json",
        ADDON_UI_DIR / "faserf-meta.json",
    )
    opt_keys_sh = build_env_mapping_lines(cfg)

    header = (
        template.replace("@@AGY_VERSION@@", version)
        .replace("@@AGY_PAYLOAD_SHA256@@", payload_sha)
        .replace("@@AGY_FASERF_TOKENS@@", tokens_sh)
        .replace("@@AGY_OPTION_KEYS@@", opt_keys_sh)
    )
    if PAYLOAD_MARKER not in header:
        raise ValueError(f"Template {TEMPLATE_PATH} missing {PAYLOAD_MARKER} marker")

    output_dir.mkdir(parents=True, exist_ok=True)
    out_sh = output_dir / "agy-headless-android.sh"
    payload_b64 = "\n".join(f"# {line}" for line in textwrap.wrap(base64.b64encode(payload).decode("ascii"), width=76))
    out_bytes = (
        header.replace(PAYLOAD_MARKER, f"# {PAYLOAD_MARKER}").rstrip("\n")
        + f"\n# {PAYLOAD_MARKER}\n"
        + payload_b64
        + "\n"
    ).encode("utf-8")
    # Keep only a single marker line right before base64 payload.
    marker_token = f"# {PAYLOAD_MARKER}\n"
    text_out = out_bytes.decode("utf-8")
    first_idx = text_out.find(marker_token)
    if first_idx != -1 and text_out.find(marker_token, first_idx + 1) != -1:
        text_out = header.replace(PAYLOAD_MARKER, f"# {PAYLOAD_MARKER}").rstrip("\n") + "\n" + payload_b64 + "\n"
        out_bytes = text_out.encode("utf-8")
    out_sh.write_bytes(out_bytes)
    try:
        out_sh.chmod(0o755)
    except OSError as exc:
        logging.getLogger(__name__).debug("Could not chmod %s: %s", out_sh, exc)

    artifact_sha = hashlib.sha256(out_bytes).hexdigest()
    out_sha = output_dir / "agy-headless-android.sh.sha256"
    out_sha.write_text(f"{artifact_sha}  {out_sh.name}\n", encoding="utf-8")
    return out_sh, out_sha


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Compile agy-headless-android.sh release artifact")
    parser.add_argument("--output", default=str(ADDON_DIR / "dist"), help="Output directory")
    args = parser.parse_args(argv)
    out_sh, out_sha = compile_release(Path(args.output))
    size_kb = out_sh.stat().st_size / 1024.0
    print(f"Compiled {out_sh} ({size_kb:.1f} KiB) + {out_sha.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
