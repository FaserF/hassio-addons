"""Sync shared ha_addon_base Python package and s6 shell helpers into opted-in add-ons."""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SHARED_PY_SRC = REPO_ROOT / ".shared" / "ha_addon_base"
SHARED_UI_SRC = REPO_ROOT / ".shared" / "addon_ui"
SHARED_SH_SRC = REPO_ROOT / ".scripts" / "shared" / "10-integration-install.sh"

PYTHON_BASE_TARGETS = [
    REPO_ROOT / "media-hub" / "app" / "ha_addon_base",
]

ADDON_UI_TARGETS = [
    REPO_ROOT / "media-hub" / "web" / "src" / "shared" / "addon_ui",
]

SHELL_INSTALL_TARGETS = [
    REPO_ROOT / "media-hub" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "whatsapp" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
]


def _sync_dir(
    src: Path, dst: Path, check_only: bool, patterns: tuple[str, ...] = ("*.py",)
) -> list[str]:
    drifts: list[str] = []
    for pat in patterns:
        for src_file in sorted(src.glob(pat)):
            rel = src_file.name
            dst_file = dst / rel
            if not dst_file.is_file() or dst_file.read_bytes() != src_file.read_bytes():
                drifts.append(str(dst_file.relative_to(REPO_ROOT)))
                if not check_only:
                    dst.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(src_file, dst_file)
    return drifts


def _sync_file(src: Path, dst: Path, check_only: bool) -> list[str]:
    if dst.is_file() and dst.read_bytes() == src.read_bytes():
        return []
    if not check_only:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
    return [str(dst.relative_to(REPO_ROOT))]


def sync_all(*, check_only: bool = False) -> list[str]:
    drifts: list[str] = []
    for target in PYTHON_BASE_TARGETS:
        if target.parent.parent.is_dir():
            drifts.extend(_sync_dir(SHARED_PY_SRC, target, check_only))
    if SHARED_UI_SRC.is_dir():
        for target in ADDON_UI_TARGETS:
            if target.parents[2].is_dir():
                drifts.extend(
                    _sync_dir(SHARED_UI_SRC, target, check_only, ("*.ts", "*.tsx", "*.css"))
                )
    for target in SHELL_INSTALL_TARGETS:
        if target.parents[4].is_dir():
            drifts.extend(_sync_file(SHARED_SH_SRC, target, check_only))
    return drifts


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Exit non-zero if shared files are out of sync")
    args = parser.parse_args()
    drifts = sync_all(check_only=args.check)
    if args.check and drifts:
        print(f"Shared base drift detected: {drifts}")
        return 1
    print(f"Synced {len(drifts)} shared file(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
