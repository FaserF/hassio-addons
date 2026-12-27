"""Desktop installer helpers (migrated from templates/desktop-updater)."""

from __future__ import annotations

from pathlib import Path


def silent_install_args(installer_path: Path, mode: str = "inno_silent") -> list[str]:
    """Return silent CLI arguments for Inno Setup, NSIS, or MSI installers."""
    if mode in ("nsis", "nsis_silent"):
        return [str(installer_path), "/S"]
    if mode == "msiexec_quiet":
        return ["msiexec", "/i", str(installer_path), "/qn", "/norestart"]
    return [
        str(installer_path),
        "/VERYSILENT",
        "/SUPPRESSMSGBOXES",
        "/NORESTART",
        "/CLOSEAPPLICATIONS",
    ]
