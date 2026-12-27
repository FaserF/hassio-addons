# SPDX-License-Identifier: MIT
"""Extensible hierarchical <os>.<kind>.<tool> SourceSpec registry for system updates."""

from __future__ import annotations

import re
from dataclasses import dataclass

_HIERARCHICAL_KEY_RE = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+\.[a-z0-9_-]+$")


@dataclass(frozen=True, slots=True)
class SourceSpec:
    """Metadata and safety defaults for a hierarchical update source."""

    key: str
    os_family: str
    kind: str
    tool: str
    short_label: str
    title: str
    sort_order: int = 100
    advisory_default: bool = False
    reboot_required: bool = False
    major_requires_confirm: bool = False
    aliases: tuple[str, ...] = ()


_BUILTIN_LIST: tuple[SourceSpec, ...] = (
    SourceSpec(
        key="linux.pkg.apt",
        os_family="linux",
        kind="pkg",
        tool="apt",
        short_label="APT",
        title="APT System Packages",
        sort_order=10,
        aliases=("apt", "apt-get", "deb"),
    ),
    SourceSpec(
        key="linux.pkg.apk",
        os_family="linux",
        kind="pkg",
        tool="apk",
        short_label="APK",
        title="Alpine APK Packages",
        sort_order=12,
        aliases=("apk",),
    ),
    SourceSpec(
        key="linux.pkg.dnf",
        os_family="linux",
        kind="pkg",
        tool="dnf",
        short_label="DNF",
        title="DNF/RPM Packages",
        sort_order=14,
        aliases=("dnf", "rpm", "yum"),
    ),
    SourceSpec(
        key="linux.pkg.pacman",
        os_family="linux",
        kind="pkg",
        tool="pacman",
        short_label="pacman",
        title="Pacman Packages",
        sort_order=16,
        aliases=("pacman",),
    ),
    SourceSpec(
        key="linux.pkg.flatpak",
        os_family="linux",
        kind="pkg",
        tool="flatpak",
        short_label="Flatpak",
        title="Flatpak Apps",
        sort_order=18,
        aliases=("flatpak",),
    ),
    SourceSpec(
        key="linux.tool.cli",
        os_family="linux",
        kind="tool",
        tool="cli",
        short_label="CLI",
        title="Standalone CLI Tools",
        sort_order=20,
        aliases=("tool", "cli"),
    ),
    SourceSpec(
        key="linux.lang.npm",
        os_family="linux",
        kind="lang",
        tool="npm",
        short_label="npm",
        title="Global npm Packages",
        sort_order=30,
        major_requires_confirm=True,
        aliases=("npm",),
    ),
    SourceSpec(
        key="linux.lang.pip",
        os_family="linux",
        kind="lang",
        tool="pip",
        short_label="pip",
        title="Python Dev Venv (Advisory)",
        sort_order=40,
        advisory_default=True,
        major_requires_confirm=True,
        aliases=("pip",),
    ),
    SourceSpec(
        key="windows.os.update",
        os_family="windows",
        kind="os",
        tool="update",
        short_label="WinUp",
        title="Windows Updates",
        sort_order=50,
        reboot_required=True,
        aliases=("wu", "windows_update", "windows-update"),
    ),
    SourceSpec(
        key="windows.pkg.winget",
        os_family="windows",
        kind="pkg",
        tool="winget",
        short_label="Winget",
        title="Winget Packages",
        sort_order=52,
        major_requires_confirm=True,
        aliases=("winget",),
    ),
    SourceSpec(
        key="windows.pkg.choco",
        os_family="windows",
        kind="pkg",
        tool="choco",
        short_label="Choco",
        title="Chocolatey Packages",
        sort_order=54,
        major_requires_confirm=True,
        aliases=("choco", "chocolatey"),
    ),
    SourceSpec(
        key="windows.pkg.scoop",
        os_family="windows",
        kind="pkg",
        tool="scoop",
        short_label="Scoop",
        title="Scoop Packages",
        sort_order=56,
        major_requires_confirm=True,
        aliases=("scoop",),
    ),
    SourceSpec(
        key="macos.pkg.brew",
        os_family="macos",
        kind="pkg",
        tool="brew",
        short_label="Brew",
        title="Homebrew Packages",
        sort_order=60,
        major_requires_confirm=True,
        aliases=("brew", "homebrew"),
    ),
    SourceSpec(
        key="device.os.firmware",
        os_family="device",
        kind="os",
        tool="firmware",
        short_label="FW",
        title="Device Firmware",
        sort_order=70,
        reboot_required=True,
        major_requires_confirm=True,
        aliases=("firmware", "fw"),
    ),
)

BUILTIN_SOURCES: dict[str, SourceSpec] = {spec.key: spec for spec in _BUILTIN_LIST}
_REGISTRY: dict[str, SourceSpec] = dict(BUILTIN_SOURCES)
_ALIASES: dict[str, str] = {
    alias.lower(): spec.key for spec in _BUILTIN_LIST for alias in spec.aliases
}


def register_source(spec: SourceSpec) -> SourceSpec:
    """Register or override a hierarchical SourceSpec in the runtime registry."""
    if not _HIERARCHICAL_KEY_RE.match(spec.key):
        raise ValueError(
            f"Invalid hierarchical source key {spec.key!r}; expected '<os>.<kind>.<tool>'"
        )
    _REGISTRY[spec.key] = spec
    for alias in spec.aliases:
        _ALIASES[alias.lower()] = spec.key
    return spec


def resolve_source_key(raw: str | None) -> str:
    """Resolve a raw source alias or hierarchical key to canonical '<os>.<kind>.<tool>'."""
    cleaned = (raw or "").strip().lower()
    if not cleaned:
        raise ValueError("Source key must not be empty")
    if cleaned in _REGISTRY:
        return cleaned
    if cleaned in _ALIASES:
        return _ALIASES[cleaned]
    if _HIERARCHICAL_KEY_RE.match(cleaned):
        return cleaned
    raise ValueError(
        f"Unknown update source {raw!r}; use a registered alias or '<os>.<kind>.<tool>'"
    )


def get_source_spec(raw_key: str) -> SourceSpec:
    """Return the SourceSpec for a key or alias, synthesizing one for valid custom keys."""
    canonical = resolve_source_key(raw_key)
    if canonical in _REGISTRY:
        return _REGISTRY[canonical]
    os_family, kind, tool = canonical.split(".", 2)
    return SourceSpec(
        key=canonical,
        os_family=os_family,
        kind=kind,
        tool=tool,
        short_label=tool,
        title=f"{tool.replace('_', ' ').title()} ({os_family})",
        sort_order=200,
    )


def iter_sources() -> tuple[SourceSpec, ...]:
    """Return all registered SourceSpec entries ordered by (sort_order, key)."""
    return tuple(sorted(_REGISTRY.values(), key=lambda s: (s.sort_order, s.key)))


__all__ = [
    "BUILTIN_SOURCES",
    "SourceSpec",
    "get_source_spec",
    "iter_sources",
    "register_source",
    "resolve_source_key",
]
