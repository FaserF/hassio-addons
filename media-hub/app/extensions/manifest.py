"""Revera / Orpheon / MySpoti extension manifest parser, legacy mapper, and escalation checker."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from typing import Any

ID_RE = re.compile(r"^[a-z][a-z0-9_]*(\.[a-z0-9_]+)+$")
HOST_RE = re.compile(r"^(\*|(\*\.)?[a-z0-9-]+(\.[a-z0-9-]+)+)$")

# Action metadata: (level, area, takeover)
ACTION_CATALOG: dict[str, tuple[str, str | None, bool]] = {
    "playback.control": ("normal", "playback", False),
    "playback.queue": ("normal", "playback", False),
    "playback.mirror": ("critical", "playback", False),
    "playback.events": ("normal", "playback", False),
    "lyrics.provide": ("normal", "lyrics", True),
    "lyrics.romanize": ("normal", "lyrics", True),
    "trackinfo.provide": ("normal", "lyrics", True),
    "audio.source": ("critical", "audio", True),
    "download.source": ("critical", "audio", True),
    "home.sections": ("normal", "home", True),
    "search.provide": ("normal", "home", True),
    "menu.items": ("normal", "menus", True),
    "player.buttons": ("normal", "menus", True),
    "settings.page": ("normal", None, True),
    "notify": ("normal", None, False),
    "library.read": ("normal", "library", False),
    "library.write": ("critical", "library", False),
    "playlists.write": ("critical", "library", False),
    "spotify.catalog": ("normal", "library", False),
    "spotify.raw": ("critical", "library", False),
    "network": ("normal", None, False),
    "webview.page": ("critical", "other", True),
    "webview.auth": ("critical", "other", True),
    "storage": ("normal", None, False),
    "attest": ("normal", None, False),
    "ui.style": ("normal", "other", True),
    # Host-level optional capabilities (gated by host config / private plugin boundary)
    "spotify.cdp": ("critical", "playback", True),
    "cli.bridge": ("critical", "audio", False),
}

LEGACY_PROVIDES_MAP: dict[str, list[str]] = {
    "lyrics": ["lyrics.provide"],
    "lyrics-romanize": ["lyrics.romanize"],
    "audio-source": ["audio.source"],
    "download-source": ["download.source"],
    "trackinfo": ["trackinfo.provide"],
    "home": ["home.sections"],
    "search": ["search.provide"],
    "menu": ["menu.items"],
    "player": ["player.buttons"],
    "page": ["webview.page"],
}

LEGACY_PERMISSIONS_MAP: dict[str, list[str]] = {
    "network": ["network"],
    "notify": ["notify"],
    "player.read": ["playback.events"],
    "player.control": ["playback.control"],
    "spotify.catalog": ["spotify.catalog"],
    "spotify.library.read": ["library.read", "playback.events"],
    "spotify.write": ["library.write", "playlists.write", "playback.control", "playback.queue"],
    "spotify.raw": ["spotify.raw"],
    "storage": ["storage"],
    "webview.auth": ["webview.auth"],
}


class ManifestError(ValueError):
    """Raised when an extension manifest violates Revera/MySpoti contracts."""


@dataclass
class ActionDecl:
    name: str
    why: str
    hosts: list[str] = field(default_factory=list)
    writes: list[str] = field(default_factory=list)

    @property
    def is_critical(self) -> bool:
        if self.name == "network" and "*" in self.hosts:
            return True
        meta = ACTION_CATALOG.get(self.name)
        return bool(meta and meta[0] == "critical")


@dataclass
class NormalizedManifest:
    id: str
    name: str
    version: str
    version_code: int
    api_version: int
    author: str
    description: str
    main: str
    category: str
    actions: dict[str, ActionDecl]
    settings: list[dict[str, Any]]
    replaces: list[str]
    conflicts_with: list[str]
    ui: dict[str, Any] | None
    welcome: dict[str, Any] | None
    translations: dict[str, Any]
    tags: list[str]
    homepage: str | None = None
    min_app_version: str | None = None
    legacy_mapped: bool = False

    def allowed_hosts(self) -> list[str]:
        net = self.actions.get("network")
        return list(net.hosts) if net else []

    def to_snapshot(self) -> dict[str, Any]:
        """Serialize granted permission snapshot for update-escalation comparisons."""
        return {
            "id": self.id,
            "author": self.author,
            "actions": {
                k: {"why": v.why, "hosts": sorted(v.hosts), "writes": sorted(v.writes)}
                for k, v in sorted(self.actions.items())
            },
            "replaces": sorted(self.replaces),
            "conflictsWith": sorted(self.conflicts_with),
        }


def _normalize_legacy(raw: dict[str, Any]) -> tuple[list[dict[str, Any]], bool]:
    """Map legacy MySpoti provides + permissions manifests into modern actions."""
    provides = raw.get("provides") or []
    permissions = raw.get("permissions") or []
    if not isinstance(provides, list) or not isinstance(permissions, list):
        raise ManifestError("Legacy provides/permissions must be lists")

    mapped: dict[str, dict[str, Any]] = {}
    perm_reasons: dict[str, str] = {}
    hosts: list[str] = []

    for perm in permissions:
        if isinstance(perm, str):
            pname, pwhy, phosts = perm, f"Legacy permission: {perm}", []
        elif isinstance(perm, dict):
            pname = str(perm.get("name") or perm.get("permission") or "").strip()
            pwhy = str(perm.get("why") or perm.get("reason") or f"Legacy permission: {pname}").strip()
            phosts = [str(h).strip().lower() for h in (perm.get("hosts") or []) if str(h).strip()]
        else:
            continue
        if pname == "network":
            hosts.extend(phosts or ["*"])
        for action_name in LEGACY_PERMISSIONS_MAP.get(pname, []):
            perm_reasons[action_name] = pwhy[:80] or f"Legacy permission: {pname}"
            mapped.setdefault(action_name, {"name": action_name, "why": perm_reasons[action_name]})

    for hook in provides:
        hname = str(hook).strip()
        for action_name in LEGACY_PROVIDES_MAP.get(hname, []):
            why = perm_reasons.get(action_name, f"Provides {hname} extension hook")
            mapped.setdefault(action_name, {"name": action_name, "why": why[:80]})

    # Every legacy MySpoti extension implicitly had storage and settings.page when settings exist
    mapped.setdefault("storage", {"name": "storage", "why": "Stores extension state"})
    if raw.get("settings"):
        mapped.setdefault("settings.page", {"name": "settings.page", "why": "Provides extension settings"})
    if "network" in mapped:
        mapped["network"]["hosts"] = sorted(set(hosts or ["*"]))

    if not mapped:
        raise ManifestError("Legacy manifest produced no valid actions")
    return list(mapped.values()), True


def parse_manifest(raw: dict[str, Any]) -> NormalizedManifest:
    """Validate and normalize an Orpheon/Revera or legacy MySpoti manifest.json."""
    if not isinstance(raw, dict):
        raise ManifestError("Manifest must be a JSON object")

    ext_id = str(raw.get("id") or "").strip()
    if not ID_RE.match(ext_id):
        raise ManifestError(f"Invalid extension id: {ext_id!r}")

    name = str(raw.get("name") or "").strip()
    if not (1 <= len(name) <= 40):
        raise ManifestError("Extension name must be 1..40 characters")

    version = str(raw.get("version") or "").strip()
    if not (1 <= len(version) <= 20):
        raise ManifestError("Extension version must be 1..20 characters")

    version_code = int(raw.get("versionCode", 1))
    if version_code < 1:
        raise ManifestError("versionCode must be >= 1")

    api_version = int(raw.get("apiVersion", 1))
    if api_version != 1:
        raise ManifestError(f"Unsupported apiVersion: {api_version}")

    author = str(raw.get("author") or "").strip()
    if not (1 <= len(author) <= 60):
        raise ManifestError("author must be 1..60 characters")

    main = str(raw.get("main") or "main.js").strip()
    if not main.endswith(".js") or "/" in main or "\\" in main:
        raise ManifestError(f"Invalid main script path: {main!r}")

    has_actions = "actions" in raw and raw["actions"] is not None
    has_legacy = "provides" in raw or "permissions" in raw
    if has_actions and has_legacy:
        raise ManifestError("Cannot mix 'actions' with legacy 'provides'/'permissions'")
    if not has_actions and not has_legacy:
        raise ManifestError("Manifest must declare 'actions' (or legacy 'provides'/'permissions')")

    legacy_mapped = False
    if has_actions:
        raw_actions = raw["actions"]
        if not isinstance(raw_actions, list) or not raw_actions:
            raise ManifestError("actions must be a non-empty list")
    else:
        raw_actions, legacy_mapped = _normalize_legacy(raw)

    actions: dict[str, ActionDecl] = {}
    for entry in raw_actions:
        if not isinstance(entry, dict):
            raise ManifestError("Each action entry must be an object")
        aname = str(entry.get("name") or "").strip()
        if aname not in ACTION_CATALOG:
            raise ManifestError(f"Unknown action: {aname!r}")
        if aname in actions:
            raise ManifestError(f"Duplicate action: {aname!r}")
        why = str(entry.get("why") or "").strip()
        if not (1 <= len(why) <= 80):
            raise ManifestError(f"Action {aname!r} why must be 1..80 characters")
        hosts: list[str] = []
        if aname == "network":
            raw_hosts = entry.get("hosts")
            if not isinstance(raw_hosts, list) or not raw_hosts:
                raise ManifestError("network action requires non-empty hosts list")
            for h in raw_hosts:
                hs = str(h).strip().lower()
                if not HOST_RE.match(hs) or hs in ("localhost",) or hs.endswith(".localhost"):
                    raise ManifestError(f"Invalid network host: {h!r}")
                hosts.append(hs)
        writes = [str(w).strip() for w in (entry.get("writes") or [])[:8] if str(w).strip()]
        actions[aname] = ActionDecl(name=aname, why=why, hosts=hosts, writes=writes)

    settings = raw.get("settings") or []
    if not isinstance(settings, list):
        raise ManifestError("settings must be a list")

    return NormalizedManifest(
        id=ext_id,
        name=name,
        version=version,
        version_code=version_code,
        api_version=api_version,
        author=author,
        description=str(raw.get("description") or "")[:500],
        main=main,
        category=str(raw.get("category") or "other"),
        actions=actions,
        settings=settings,
        replaces=[str(x) for x in (raw.get("replaces") or [])[:10]],
        conflicts_with=[str(x) for x in (raw.get("conflictsWith") or [])[:10]],
        ui=raw.get("ui") if isinstance(raw.get("ui"), dict) else None,
        welcome=raw.get("welcome") if isinstance(raw.get("welcome"), dict) else None,
        translations=raw.get("translations") if isinstance(raw.get("translations"), dict) else {},
        tags=[str(t) for t in (raw.get("tags") or [])[:8]],
        homepage=str(raw["homepage"]) if raw.get("homepage") else None,
        min_app_version=str(raw["minAppVersion"]) if raw.get("minAppVersion") else None,
        legacy_mapped=legacy_mapped,
    )


def detect_permission_escalation(old_snapshot: dict[str, Any], new_manifest: NormalizedManifest) -> list[str]:
    """Return reasons an update cannot auto-apply silently per API.md §9.1."""
    reasons: list[str] = []
    if old_snapshot.get("author") != new_manifest.author:
        reasons.append("Author changed")
    old_actions = old_snapshot.get("actions") or {}
    new_actions = new_manifest.to_snapshot()["actions"]

    for aname, adata in new_actions.items():
        if aname not in old_actions:
            reasons.append(f"New action requested: {aname}")
            continue
        if adata["why"] != old_actions[aname].get("why"):
            reasons.append(f"Action reason changed for {aname}")
        old_hosts = set(old_actions[aname].get("hosts") or [])
        new_hosts = set(adata.get("hosts") or [])
        added_hosts = new_hosts - old_hosts
        if added_hosts:
            reasons.append(f"New network host(s): {', '.join(sorted(added_hosts))}")
        added_writes = set(adata.get("writes") or []) - set(old_actions[aname].get("writes") or [])
        if added_writes:
            reasons.append(f"New declared raw writes: {', '.join(sorted(added_writes))}")

    for field_name in ("replaces", "conflictsWith"):
        old_set = set(old_snapshot.get(field_name) or [])
        new_set = set(new_manifest.replaces if field_name == "replaces" else new_manifest.conflicts_with)
        if new_set - old_set:
            reasons.append(f"New {field_name} entries added")
    return reasons
