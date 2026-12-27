# SPDX-License-Identifier: MIT
"""Centralized OS & system package update labels, advisory splitting, and Markdown formatting."""

from __future__ import annotations

import hashlib
import re
from collections.abc import Iterable, Mapping
from typing import Any

SOURCE_ORDER: tuple[str, ...] = ("apt", "tool", "npm", "pip")
SOURCE_LABELS_SHORT: dict[str, str] = {
    "apt": "APT",
    "tool": "CLI",
    "npm": "npm",
    "pip": "pip",
}
SOURCE_TITLES: dict[str, str] = {
    "apt": "APT System Packages",
    "tool": "Standalone CLI Tools",
    "npm": "Global npm Packages",
    "pip": "Python Dev Venv (Advisory)",
}
ADVISORY_SOURCES: frozenset[str] = frozenset({"pip"})
DEFAULT_MAX_CHANGELOG_ROWS = 20

_SEMVER_RE = re.compile(r"v?(\d+(?:\.\d+){0,2})(?:[-+][0-9A-Za-z.-]+)?")
_OS_SHORT_RE = re.compile(r"^([A-Za-z]+)(?:\s+GNU/Linux|\s+Linux)?\s+(\d+(?:\.\d+)?)")


def shorten_os_name(os_name: str) -> str:
    """Return compact OS label such as 'Debian 13' or 'Ubuntu 26.04'."""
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


def is_advisory_item(item: Mapping[str, Any]) -> bool:
    """Return True if an update record belongs to an advisory source (e.g. dev-venv pip)."""
    if "advisory" in item:
        return bool(item.get("advisory"))
    return str(item.get("source") or "").lower() in ADVISORY_SOURCES


def split_actionable_and_advisory(
    updates: Iterable[Mapping[str, Any]],
    *,
    include_advisory: bool = False,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Split update items into (actionable, advisory) lists."""
    actionable: list[dict[str, Any]] = []
    advisory: list[dict[str, Any]] = []
    for raw in updates:
        item = dict(raw)
        if not include_advisory and is_advisory_item(item):
            item["advisory"] = True
            advisory.append(item)
        else:
            item.setdefault("advisory", is_advisory_item(item))
            actionable.append(item)
    return actionable, advisory


def count_by_source(updates: Iterable[Mapping[str, Any]]) -> dict[str, int]:
    """Count updates per canonical source key."""
    counts = dict.fromkeys(SOURCE_ORDER, 0)
    for item in updates:
        src = str(item.get("source") or "").lower()
        if src in counts:
            counts[src] += 1
    return counts


def format_source_breakdown(updates_or_counts: Iterable[Mapping[str, Any]] | Mapping[str, Any]) -> str:
    """Format non-zero source counts compactly, e.g. 'npm 1 · CLI 2'."""
    if isinstance(updates_or_counts, Mapping):
        counts = {k: int(updates_or_counts.get(k) or 0) for k in SOURCE_ORDER}
    else:
        counts = count_by_source(updates_or_counts)
    parts = [
        f"{SOURCE_LABELS_SHORT[key]} {counts[key]}"
        for key in SOURCE_ORDER
        if counts.get(key, 0) > 0
    ]
    return " · ".join(parts)


def compute_system_fingerprint(updates: Iterable[Mapping[str, Any]]) -> str:
    """Return a stable 6-char SHA-256 fingerprint for an update set."""
    tokens = sorted(
        f"{u.get('source', '')}:{u.get('name', '')}:{u.get('latest', '')}"
        for u in updates
    )
    if not tokens:
        return ""
    return hashlib.sha256("\n".join(tokens).encode("utf-8")).hexdigest()[:6]


def format_system_version_labels(
    os_name: str,
    actionable_updates: list[dict[str, Any]],
    *,
    fingerprint: str | None = None,
    advisory_count: int = 0,
) -> tuple[str, str]:
    """Return (installed_version, latest_version) for HA UpdateEntity display.

    When 0 actionable updates are pending both values match '<OS> (current)' so HA stays off.
    When pending > 0 installed_version reads '<N> outdated' and latest_version shows the
    compact source breakdown plus '· #<hash6>' so HA Skip invalidates on exact set changes.
    """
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
    src_key: str,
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
    title = SOURCE_TITLES.get(src_key, src_key)
    meta_bits = [str(len(enriched))]
    if advisory:
        meta_bits[0] = f"{len(enriched)} advisory — not auto-installed"
    if major_count > 0:
        meta_bits.append(f"⚠ {major_count} major")
    summary = f"{title} ({', '.join(meta_bits)})"

    lines = [
        f"<details><summary>{summary}</summary>",
        "",
        "| Package | Current | Latest | Note |",
        "| --- | --- | --- | --- |",
    ]
    for is_maj, _, item in enriched[:max_rows]:
        note = "⚠ major" if is_maj else ""
        lines.append(
            f"| `{item.get('name', '?')}` | `{item.get('current', '?')}` "
            f"| `{item.get('latest', '?')}` | {note} |"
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
    """Build compact, collapsible Markdown changelog grouped by package source."""
    actionable, advisory = split_actionable_and_advisory(
        updates, include_advisory=include_advisory
    )
    short_os = shorten_os_name(os_name)
    warn_list = [w.strip() for w in (warnings or []) if str(w).strip()]

    if not actionable and not advisory:
        body = f"All system packages on **{os_name or short_os}** are up to date."
        if warn_list:
            body += "\n\n<details><summary>Checks & warnings ({})</summary>\n\n{}\n\n</details>".format(
                len(warn_list), "\n".join(f"- {w}" for w in warn_list)
            )
        return body

    all_major = sum(
        1
        for u in (*actionable, *advisory)
        if is_major_bump(str(u.get("current") or ""), str(u.get("latest") or ""))
    )
    summary_parts = []
    if actionable:
        summary_parts.append(
            f"**{len(actionable)} actionable** ({format_source_breakdown(actionable)})"
        )
    else:
        summary_parts.append("**0 actionable**")
    if advisory:
        summary_parts.append(f"{len(advisory)} advisory")
    if all_major > 0:
        summary_parts.append(f"⚠ {all_major} major")

    sections: list[str] = [
        f"### System Updates ({os_name or short_os})\n\n" + " · ".join(summary_parts)
    ]
    for src_key in SOURCE_ORDER:
        act_items = [u for u in actionable if str(u.get("source") or "").lower() == src_key]
        if act_items:
            sections.append(
                _render_source_details(
                    src_key, act_items, advisory=False, max_rows=max_rows_per_source
                )
            )
    for src_key in SOURCE_ORDER:
        adv_items = [u for u in advisory if str(u.get("source") or "").lower() == src_key]
        if adv_items:
            sections.append(
                _render_source_details(
                    src_key, adv_items, advisory=True, max_rows=max_rows_per_source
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
    "ADVISORY_SOURCES",
    "DEFAULT_MAX_CHANGELOG_ROWS",
    "SOURCE_LABELS_SHORT",
    "SOURCE_ORDER",
    "SOURCE_TITLES",
    "compute_system_fingerprint",
    "count_by_source",
    "format_source_breakdown",
    "format_system_version_labels",
    "is_advisory_item",
    "is_major_bump",
    "is_version_newer",
    "parse_semver_tuple",
    "render_system_changelog_markdown",
    "shorten_os_name",
    "split_actionable_and_advisory",
]
