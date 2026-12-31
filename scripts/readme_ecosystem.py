"""FaserF Home Assistant ecosystem section builder for scripts/render_readme.py."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any

__version__ = "12.7.4"

_LOGGER = logging.getLogger(__name__)

HA_STORE_BASE_URL = "https://faserf.github.io/hassio-addons/store/"
HA_DEMO_URL = "https://faserf.github.io/hassio-addons/demo/"
HA_DOCS_BASE_URL = "https://faserf.github.io/"
HA_SENTINEL_DOCS_URL = "https://faserf.github.io/ha-sentinel/"
HA_SUPERVISOR_REPO_HASH = "605cee21"

_CATALOG_CACHE: dict[Path, dict[str, Any]] = {}


def load_ha_ecosystem_links(repo_root: Path | None = None) -> dict[str, Any]:
    """Load centralized ``shared/ecosystem/ha-ecosystem-links.json`` if available."""
    candidates: list[Path] = []
    if repo_root is not None:
        candidates.append(repo_root / "shared" / "ecosystem" / "ha-ecosystem-links.json")
        candidates.append(repo_root / ".github" / "ha-ecosystem-links.json")
    here = Path(__file__).resolve().parent
    candidates.append(here / "ha-ecosystem-links.json")
    candidates.append(here.parent / "shared" / "ecosystem" / "ha-ecosystem-links.json")
    for cand in candidates:
        if not cand.is_file():
            continue
        if cand not in _CATALOG_CACHE:
            try:
                data = json.loads(cand.read_text(encoding="utf-8-sig"))
                _CATALOG_CACHE[cand] = data if isinstance(data, dict) else {}
            except (OSError, json.JSONDecodeError) as exc:
                _LOGGER.debug("Ignoring unreadable ecosystem catalog %s: %s", cand, exc)
                _CATALOG_CACHE[cand] = {}
        return _CATALOG_CACHE[cand]
    return {}


def resolve_integration_entry(catalog: dict[str, Any], repo_name: str) -> dict[str, Any] | None:
    """Resolve an integration entry by canonical name or renamed legacy alias."""
    integrations = catalog.get("integrations")
    if not isinstance(integrations, dict):
        return None
    if repo_name in integrations and isinstance(integrations[repo_name], dict):
        return integrations[repo_name]
    renamed = catalog.get("renamed")
    if isinstance(renamed, dict):
        target = renamed.get(repo_name)
        if isinstance(target, str) and isinstance(integrations.get(target), dict):
            return integrations[target]
    return None


def _build_companion_rows(companions: list[dict[str, Any]]) -> list[str]:
    rows = [
        "| Companion | Type | Links |",
        "| :--- | :--- | :--- |",
    ]
    for comp in companions:
        kind = str(comp.get("kind") or "integration")
        label = str(comp.get("label") or comp.get("id") or "Companion")
        note = str(comp.get("note") or "").strip()
        url = str(comp.get("url") or HA_STORE_BASE_URL)
        if kind == "addon":
            demo = str(comp.get("demo_url") or "")
            slug = str(comp.get("slug") or "")
            parts = [f"[Store Page]({url})"]
            if demo:
                parts.append(f"[YAML Configurator]({demo})")
            if slug:
                my_url = (
                    f"https://my.home-assistant.io/redirect/supervisor_addon/?addon={HA_SUPERVISOR_REPO_HASH}_{slug}"
                )
                parts.append(f"[Open in HA]({my_url})")
            badge = "HA App (Add-on)"
        else:
            parts = [f"[Docs]({url})"]
            store_slug = str(comp.get("store_slug") or comp.get("id") or "")
            if store_slug:
                parts.append(f"[Store]({HA_STORE_BASE_URL}{store_slug}/)")
            badge = "HA Integration"
        title = f"**{label}**" + (f" — {note}" if note else "")
        rows.append(f"| {title} | {badge} | {' · '.join(parts)} |")
    return rows


def build_ecosystem_section(
    repo_slug: str,
    repo_name: str,
    repo_type: str,
    *,
    is_private: bool = False,
    repo_root: Path | None = None,
) -> str:
    """Render standardized ``## 🌐 FaserF Ecosystem`` block for HA integrations/add-ons."""
    if is_private or repo_type not in ("ha-integration", "ha-addon"):
        return ""
    slug_repo = repo_slug.split("/", 1)[1] if "/" in repo_slug else repo_name
    catalog = load_ha_ecosystem_links(repo_root)
    hub_raw = catalog.get("hub")
    hub: dict[str, Any] = hub_raw if isinstance(hub_raw, dict) else {}
    store_url = str(hub.get("store_url") or HA_STORE_BASE_URL)
    sentinel_url = str(hub.get("sentinel_docs_url") or HA_SENTINEL_DOCS_URL)

    lines = [
        "<!-- readme:ecosystem-start -->",
        "## 🌐 FaserF Ecosystem",
        "",
    ]

    if repo_type == "ha-addon":
        demo_url = str(hub.get("demo_url") or HA_DEMO_URL)
        lines.append(
            f"> Browse all FaserF Home Assistant Apps & integrations in the **[Unified HA Store]({store_url})** "
            f"or preview schemas in the **[Interactive YAML Configurator]({demo_url})**."
        )
        lines.append("")
        lines.append(
            f"- **Optional Companion:** [HA Sentinel]({sentinel_url}) — privacy-first redacted issue reporting across FaserF integrations."
        )
        lines.append("<!-- readme:ecosystem-end -->")
        return "\n".join(lines)

    entry = resolve_integration_entry(catalog, slug_repo) or resolve_integration_entry(catalog, repo_name)
    store_slug = str((entry or {}).get("store_slug") or slug_repo.lower())
    entry_store_url = str((entry or {}).get("store_url") or f"{store_url}{store_slug}/")
    companions = (entry or {}).get("companions") or []

    if companions and isinstance(companions, list):
        lines.append(
            f"This integration works together with these FaserF Home Assistant companions "
            f"(browse all in the **[Unified HA Store]({store_url})**):"
        )
        lines.append("")
        lines.extend(_build_companion_rows(companions))
        lines.append("")
    else:
        lines.append(
            f"Part of the **FaserF Home Assistant Ecosystem** — discover more integrations and Supervisor apps in the "
            f"**[Unified HA Store]({store_url})**."
        )
        lines.append("")

    bullet_links = [
        f"[Store Listing]({entry_store_url})",
        f"[Browse All HA Apps & Integrations]({store_url})",
    ]
    if slug_repo.lower() != "ha-sentinel":
        bullet_links.append(f"[Optional: HA Sentinel Docs]({sentinel_url})")
    lines.append(" · ".join(bullet_links))
    lines.append("<!-- readme:ecosystem-end -->")
    return "\n".join(lines)
