"""Sync shared ha_addon_base Python package and s6 shell helpers into opted-in add-ons."""

from __future__ import annotations

import argparse
import shutil
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent
SHARED_PY_SRC = REPO_ROOT / ".shared" / "ha_addon_base"
SHARED_UI_SRC = REPO_ROOT / ".shared" / "addon_ui"
SHARED_UI_CORE_SRC = REPO_ROOT / ".shared" / "ui-core" / "src"
SHARED_PWA_SRC = REPO_ROOT / ".shared" / "pwa-core" / "src"
SHARED_SH_SRC = REPO_ROOT / ".scripts" / "shared" / "10-integration-install.sh"
SHARED_GH_SH_SRC = REPO_ROOT / ".scripts" / "shared" / "faserf_github_api.sh"

PYTHON_BASE_TARGETS = [
    REPO_ROOT / "media-hub" / "app" / "ha_addon_base",
    REPO_ROOT / "nginx" / "ha_addon_base",
    REPO_ROOT / "apache2" / "ha_addon_base",
]

ADDON_UI_TARGETS = [
    REPO_ROOT / "media-hub" / "web" / "src" / "shared" / "addon_ui",
]

UI_CORE_TARGETS = [
    REPO_ROOT / "media-hub" / "web" / "src" / "shared" / "ui-core",
]

PWA_CORE_TARGETS = [
    REPO_ROOT / "media-hub" / "web" / "src" / "shared" / "pwa-core",
]

SHELL_INSTALL_TARGETS = [
    REPO_ROOT / "media-hub" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "whatsapp" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "ShieldDNS" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "AegisBot" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "apache2" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "apache2-minimal" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "apache2-minimal-mariadb" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "nginx" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / "traderepublic" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
    REPO_ROOT / ".dev" / "Alivro" / "rootfs" / "usr" / "lib" / "bashio" / "10-integration-install.sh",
]


def _sync_dir(src: Path, dst: Path, check_only: bool, patterns: tuple[str, ...] = ("*.py",)) -> list[str]:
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


PURE_UI_CORE_FILES = (
    "pure.ts",
    "theme.ts",
    "format.ts",
    "view-state-core.ts",
    "charts-core.ts",
    "logger.ts",
    "palette-extractor.ts",
    "ambient-ribbon.ts",
    "spoiler-veil.ts",
)


def _sync_pure_ui_core(src: Path, dst: Path, check_only: bool) -> list[str]:
    drifts: list[str] = []
    for name in PURE_UI_CORE_FILES:
        src_file = src / name
        if src_file.is_file():
            drifts.extend(_sync_file(src_file, dst / name, check_only))
    return drifts


def _sync_file(src: Path, dst: Path, check_only: bool) -> list[str]:
    if dst.is_file() and dst.read_bytes() == src.read_bytes():
        return []
    if not check_only:
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src, dst)
    return [str(dst.relative_to(REPO_ROOT))]


def sync_all(*, check_only: bool = False, template_root: Path | None = None) -> list[str]:
    drifts: list[str] = []
    if template_root is not None:
        ft = template_root / "frontend-template"
        if (ft / "addon-ui").is_dir():
            drifts.extend(_sync_dir(ft / "addon-ui", SHARED_UI_SRC, check_only, ("*.ts", "*.tsx", "*.css")))
        if (ft / "shared-tokens").is_dir():
            drifts.extend(_sync_dir(ft / "shared-tokens", SHARED_UI_SRC, check_only, ("*.css", "*.json")))
            if (ft / "shared-tokens" / "fonts").is_dir():
                drifts.extend(
                    _sync_dir(ft / "shared-tokens" / "fonts", SHARED_UI_SRC / "fonts", check_only, ("*.woff2", "*.txt"))
                )
        if (ft / "pwa-core" / "src").is_dir():
            drifts.extend(_sync_dir(ft / "pwa-core" / "src", SHARED_PWA_SRC, check_only, ("*.ts", "*.js")))
        if (ft / "ui-core" / "src").is_dir():
            drifts.extend(_sync_dir(ft / "ui-core" / "src", SHARED_UI_CORE_SRC, check_only, ("*.ts", "*.js")))
        bash_src = template_root / "shared" / "update" / "bash"
        if (bash_src / "faserf_github_api.sh").is_file():
            drifts.extend(_sync_file(bash_src / "faserf_github_api.sh", SHARED_GH_SH_SRC, check_only))
        if (bash_src / "faserf_integration_install.sh").is_file():
            drifts.extend(_sync_file(bash_src / "faserf_integration_install.sh", SHARED_SH_SRC, check_only))
        addon_sdk_src = template_root / "packages" / "faserf-addon-sdk" / "src" / "faserf_addon_sdk"
        if (addon_sdk_src / "github_api.py").is_file():
            drifts.extend(_sync_file(addon_sdk_src / "github_api.py", SHARED_PY_SRC / "github_api.py", check_only))
    for target in PYTHON_BASE_TARGETS:
        if target.parent.parent.is_dir():
            drifts.extend(_sync_dir(SHARED_PY_SRC, target, check_only))
    if SHARED_UI_SRC.is_dir():
        for target in ADDON_UI_TARGETS:
            if target.parents[2].is_dir():
                drifts.extend(_sync_dir(SHARED_UI_SRC, target, check_only, ("*.ts", "*.tsx", "*.css")))
                if (SHARED_UI_SRC / "fonts").is_dir():
                    drifts.extend(
                        _sync_dir(SHARED_UI_SRC / "fonts", target / "fonts", check_only, ("*.woff2", "*.txt"))
                    )
    if SHARED_UI_CORE_SRC.is_dir():
        for target in UI_CORE_TARGETS:
            if target.parents[2].is_dir():
                drifts.extend(_sync_pure_ui_core(SHARED_UI_CORE_SRC, target, check_only))
    if SHARED_PWA_SRC.is_dir():
        for target in PWA_CORE_TARGETS:
            if target.parents[2].is_dir():
                drifts.extend(_sync_dir(SHARED_PWA_SRC, target, check_only, ("*.ts", "*.js")))
    for target in SHELL_INSTALL_TARGETS:
        if target.parents[4].is_dir():
            drifts.extend(_sync_file(SHARED_SH_SRC, target, check_only))
    if SHARED_GH_SH_SRC.is_file():
        for entry in sorted(REPO_ROOT.iterdir()):
            if not entry.is_dir() or entry.name.startswith(".") or not (entry / "config.yaml").is_file():
                continue
            base = entry / "root" if entry.name == "netboot-xyz" else entry / "rootfs"
            if base.is_dir():
                drifts.extend(
                    _sync_file(SHARED_GH_SH_SRC, base / "usr" / "lib" / "bashio" / "faserf_github_api.sh", check_only)
                )
    return drifts


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Exit non-zero if shared files are out of sync")
    parser.add_argument(
        "--from-template", type=Path, default=None, help="Path to local FaserF/repo-template clone to update .shared/"
    )
    args = parser.parse_args()
    drifts = sync_all(check_only=args.check, template_root=args.from_template)
    if args.check and drifts:
        print(f"Shared base drift detected: {drifts}")
        return 1
    print(f"Synced {len(drifts)} shared file(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
