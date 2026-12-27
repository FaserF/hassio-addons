# SPDX-License-Identifier: MIT
"""Centralized hierarchical OS & package update labels, metadata, and Markdown formatting."""

from __future__ import annotations

import hashlib
import re
from collections.abc import Iterable, Mapping
from typing import Any

from .system_updates_registry import (
    BUILTIN_SOURCES,
    SourceSpec,
    get_source_spec,
    iter_sources,
    register_source,
    resolve_source_key,
)

DEFAULT_MAX_CHANGELOG_ROWS = 20

_SEMVER_RE = re.compile(r"v?(\d+(?:\.\d+){0,2})(?:[-+][0-9A-Za-z.-]+)?")
_OS_SHORT_RE = re.compile(r"^([A-Za-z]+)(?:\s+GNU/Linux|\s+Linux)?\s+(\d+(?:\.\d+)?)")


def shorten_os_name(os_name: str) -> str:
    """Return compact OS label such as 'Debian 13', 'Ubuntu 26.04', or 'Windows 11'."""
    raw = (os_name or "").strip()
    if not raw:
        return "System"
    m = _OS_SHORT_RE.match(raw)
    if m:
        return f"{m.group(1)} {m.group(2)}"
    cleaned = raw.split("(", 1)[0].replace("GNU/Linux", "").strip()
    return cleaned or "System"


def parse_semver_tuple(text: str) -> tuple[int, int, int] | None:
    """Extract a normalized (major, minor, patch) integer tuple if present."""
    match = _SEMVER_RE.search(text or "")
    if not match:
        return None
    parts = [int(p) for p in match.group(1).split(".") if p.isdigit()]
    if not parts:
        return None
    while len(parts) < 3:
        parts.append(0)
    return (parts[0], parts[1], parts[2])


def is_version_newer(current: str, latest: str) -> bool:
    """Return True when latest represents a newer version than current."""
    cur_t = parse_semver_tuple(current)
    lat_t = parse_semver_tuple(latest)
    if cur_t is not None and lat_t is not None:
        return lat_t > cur_t
    return bool(latest and latest.lstrip("vV") != (current or "").lstrip("vV"))


def is_major_bump(current: str, latest: str) -> bool:
    """Return True when latest increments the major version segment."""
    cur_t = parse_semver_tuple(current)
    lat_t = parse_semver_tuple(latest)
    if cur_t is None or lat_t is None:
        return False
    return lat_t[0] > cur_t[0]


def _item_spec(item: Mapping[str, Any]) -> SourceSpec:
    return get_source_spec(str(item.get("source") or ""))


def is_advisory_item(item: Mapping[str, Any]) -> bool:
    """Return True if an update record is advisory (explicit flag or SourceSpec default)."""
    if "advisory" in item:
        return bool(item.get("advisory"))
    return _item_spec(item).advisory_default


def split_actionable_and_advisory(
    updates: Iterable[Mapping[str, Any]],
    *,
    include_advisory: bool = False,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Normalize source keys to '<os>.<kind>.<tool>' and split into (actionable, advisory)."""
    actionable: list[dict[str, Any]] = []
    advisory: list[dict[str, Any]] = []
    for raw in updates:
        item = dict(raw)
        spec = _item_spec(item)
        item["source"] = spec.key
        item.setdefault("reboot_required", spec.reboot_required)
        item.setdefault(
            "confirm_required",
            spec.major_requires_confirm
            and is_major_bump(str(item.get("current") or ""), str(item.get("latest") or "")),
        )
        adv = is_advisory_item(item)
        if not include_advisory and adv:
            item["advisory"] = True
            advisory.append(item)
        else:
            item["advisory"] = adv
            actionable.append(item)
    return actionable, advisory


def _sort_source_keys(keys: Iterable[str]) -> list[str]:
    unique = {resolve_source_key(k) for k in keys}
    return sorted(unique, key=lambda k: (get_source_spec(k).sort_order, k))


def count_by_source(updates: Iterable[Mapping[str, Any]]) -> dict[str, int]:
    """Count updates per canonical '<os>.<kind>.<tool>' key (non-zero, ordered by sort_order)."""
    counts: dict[str, int] = {}
    for item in updates:
        key = resolve_source_key(str(item.get("source") or ""))
        counts[key] = counts.get(key, 0) + 1
    return {k: counts[k] for k in _sort_source_keys(counts)}


def format_source_breakdown(
    updates_or_counts: Iterable[Mapping[str, Any]] | Mapping[str, Any],
) -> str:
    """Format non-zero source counts compactly, e.g. 'APT 5 · CLI 2 · npm 1'."""
    if isinstance(updates_or_counts, Mapping):
        counts: dict[str, int] = {}
        for raw_k, raw_v in updates_or_counts.items():
            val = int(raw_v or 0)
            if val > 0:
                ck = resolve_source_key(str(raw_k))
                counts[ck] = counts.get(ck, 0) + val
    else:
        counts = count_by_source(updates_or_counts)
    parts = [
        f"{get_source_spec(key).short_label} {counts[key]}"
        for key in _sort_source_keys(counts)
        if counts.get(key, 0) > 0
    ]
    return " · ".join(parts)


def compute_system_fingerprint(updates: Iterable[Mapping[str, Any]]) -> str:
    """Return a stable 6-char SHA-256 fingerprint for an update set."""
    tokens = sorted(
        f"{resolve_source_key(str(u.get('source') or ''))}:{u.get('name', '')}:{u.get('latest', '')}"
        for u in updates
    )
    if not tokens:
        return ""
    return hashlib.sha256("\n".join(tokens).encode("utf-8")).hexdigest()[:6]


def compute_system_metadata(
    actionable: Iterable[Mapping[str, Any]],
    advisory: Iterable[Mapping[str, Any]] = (),
) -> dict[str, Any]:
    """Compute reboot_required, confirm_required, and major_count flags across updates."""
    act_list = list(actionable)
    adv_list = list(advisory)
    reboot_required = False
    confirm_required = False
    major_count = 0
    for item in act_list:
        spec = _item_spec(item)
        maj = is_major_bump(str(item.get("current") or ""), str(item.get("latest") or ""))
        if maj:
            major_count += 1
        if bool(item.get("reboot_required", spec.reboot_required)):
            reboot_required = True
        if bool(item.get("confirm_required", spec.major_requires_confirm and maj)):
            confirm_required = True
    for item in adv_list:
        if is_major_bump(str(item.get("current") or ""), str(item.get("latest") or "")):
            major_count += 1
    return {
        "reboot_required": reboot_required,
        "confirm_required": confirm_required,
        "major_count": major_count,
    }


def format_system_version_labels(
    os_name: str,
    actionable_updates: list[dict[str, Any]],
    *,
    fingerprint: str | None = None,
    advisory_count: int = 0,
) -> tuple[str, str]:
    """Return (installed_version, latest_version) for HA UpdateEntity display."""
    del advisory_count
    short_os = shorten_os_name(os_name)
    pending = len(actionable_updates)
    if pending <= 0:
        label = f"{short_os} (current)"
        return label, label
    fp = (fingerprint or compute_system_fingerprint(actionable_updates)).strip()
    installed = f"{pending} outdated"
    breakdown = format_source_breakdown(actionable_updates) or f"{pending} updates"
    latest = f"{breakdown} · #{fp}" if fp else breakdown
    return installed, latest


def _render_source_details(
    spec: SourceSpec,
    items: list[dict[str, Any]],
    *,
    advisory: bool,
    max_rows: int,
) -> str:
    enriched = [
        (
            is_major_bump(str(u.get("current") or ""), str(u.get("latest") or "")),
            str(u.get("name") or "").lower(),
            u,
        )
        for u in items
    ]
    enriched.sort(key=lambda row: (not row[0], row[1]))
    major_count = sum(1 for row in enriched if row[0])
    needs_reboot = any(bool(u.get("reboot_required", spec.reboot_required)) for _, _, u in enriched)
    meta_bits = [str(len(enriched))]
    if advisory:
        meta_bits[0] = f"{len(enriched)} advisory — not auto-installed"
    if major_count > 0:
        meta_bits.append(f"⚠ {major_count} major")
    if needs_reboot:
        meta_bits.append("↻ reboot")
    summary = f"{spec.title} ({', '.join(meta_bits)})"

    lines = [
        f"<details><summary>{summary}</summary>",
        "",
        "| Package | Current | Latest | Note |",
        "| --- | --- | --- | --- |",
    ]
    for is_maj, _, item in enriched[:max_rows]:
        badges: list[str] = []
        if is_maj:
            badges.append("⚠ major")
        if bool(item.get("reboot_required", spec.reboot_required)):
            badges.append("↻ reboot")
        if not advisory and bool(
            item.get("confirm_required", spec.major_requires_confirm and is_maj)
        ):
            badges.append("confirm")
        lines.append(
            f"| `{item.get('name', '?')}` | `{item.get('current', '?')}` "
            f"| `{item.get('latest', '?')}` | {', '.join(badges)} |"
        )
    if len(enriched) > max_rows:
        lines.append(f"| _… and {len(enriched) - max_rows} more_ | — | — | — |")
    lines.append("")
    lines.append("</details>")
    return "\n".join(lines)


def render_system_changelog_markdown(
    updates: Iterable[Mapping[str, Any]],
    *,
    warnings: list[str] | None = None,
    os_name: str = "",
    max_rows_per_source: int = DEFAULT_MAX_CHANGELOG_ROWS,
    include_advisory: bool = False,
) -> str:
    """Build compact, collapsible Markdown changelog grouped by hierarchical SourceSpec."""
    actionable, advisory = split_actionable_and_advisory(
        updates, include_advisory=include_advisory
    )
    short_os = shorten_os_name(os_name)
    warn_list = [str(w).strip() for w in (warnings or []) if str(w).strip()]

    if not actionable and not advisory:
        body = f"All system packages on **{os_name or short_os}** are up to date."
        if warn_list:
            body += "\n\n<details><summary>Checks & warnings ({})</summary>\n\n{}\n\n</details>".format(
                len(warn_list), "\n".join(f"- {w}" for w in warn_list)
            )
        return body

    meta = compute_system_metadata(actionable, advisory)
    summary_parts = []
    if actionable:
        summary_parts.append(
            f"**{len(actionable)} actionable** ({format_source_breakdown(actionable)})"
        )
    else:
        summary_parts.append("**0 actionable**")
    if advisory:
        summary_parts.append(f"{len(advisory)} advisory")
    if meta["major_count"] > 0:
        summary_parts.append(f"⚠ {meta['major_count']} major")
    if meta["reboot_required"]:
        summary_parts.append("↻ reboot")

    sections: list[str] = [
        f"### System Updates ({os_name or short_os})\n\n" + " · ".join(summary_parts)
    ]
    for is_adv, bucket in ((False, actionable), (True, advisory)):
        keys = _sort_source_keys(str(u.get("source") or "") for u in bucket)
        for src_key in keys:
            group = [u for u in bucket if u.get("source") == src_key]
            if group:
                sections.append(
                    _render_source_details(
                        get_source_spec(src_key),
                        group,
                        advisory=is_adv,
                        max_rows=max_rows_per_source,
                    )
                )
    if warn_list:
        sections.append(
            "<details><summary>Notes ({})</summary>\n\n{}\n\n</details>".format(
                len(warn_list), "\n".join(f"- {w}" for w in warn_list)
            )
        )
    return "\n\n".join(sections)


__all__ = [
    "BUILTIN_SOURCES",
    "DEFAULT_MAX_CHANGELOG_ROWS",
    "SourceSpec",
    "compute_system_fingerprint",
    "compute_system_metadata",
    "count_by_source",
    "format_source_breakdown",
    "format_system_version_labels",
    "get_source_spec",
    "is_advisory_item",
    "is_major_bump",
    "is_version_newer",
    "iter_sources",
    "parse_semver_tuple",
    "register_source",
    "render_system_changelog_markdown",
    "resolve_source_key",
    "shorten_os_name",
    "split_actionable_and_advisory",
]
