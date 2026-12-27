"""GitHub releases.atom fallback parser using stdlib xml.etree.ElementTree."""

from __future__ import annotations

import html
import logging
import re
import xml.etree.ElementTree as ET

from .models import ReleaseInfo

_LOGGER = logging.getLogger(__name__)
_ATOM_NS = {"a": "http://www.w3.org/2005/Atom"}
_TAG_URL_RE = re.compile(r"/releases/tag/([^/?#]+)")
_PRERELEASE_RE = re.compile(r"-(alpha|a|beta|b|rc|dev)([-.]?\d+)?", re.IGNORECASE)
_HTML_TAG_RE = re.compile(r"<[^>]+>")


def _strip_html(raw: str) -> str:
    text = re.sub(r"</?(p|br|li|div|h[1-6])[^>]*>", "\n", raw, flags=re.IGNORECASE)
    text = _HTML_TAG_RE.sub("", text)
    text = html.unescape(text)
    lines = [line.strip() for line in text.splitlines()]
    return "\n".join(line for line in lines if line).strip()


def parse_releases_atom(xml_text: str) -> list[ReleaseInfo]:
    """Parse GitHub releases.atom XML into ReleaseInfo records."""
    if not xml_text or not xml_text.strip():
        return []
    try:
        root = ET.fromstring(xml_text)  # noqa: S314 - trusted GitHub Atom fallback, no DTD eval
    except ET.ParseError as exc:
        _LOGGER.debug("Failed to parse releases.atom XML: %s", exc)
        return []

    results: list[ReleaseInfo] = []
    for entry in root.findall("a:entry", _ATOM_NS):
        entry_id = (
            entry.findtext("a:id", default="", namespaces=_ATOM_NS) or ""
        ).strip()
        title = (
            entry.findtext("a:title", default="", namespaces=_ATOM_NS) or ""
        ).strip()
        updated = (
            entry.findtext("a:updated", default="", namespaces=_ATOM_NS) or ""
        ).strip()
        content = (
            entry.findtext("a:content", default="", namespaces=_ATOM_NS) or ""
        ).strip()
        link_el = entry.find("a:link", _ATOM_NS)
        href = (link_el.attrib.get("href", "") if link_el is not None else "").strip()

        tag = ""
        m = _TAG_URL_RE.search(href)
        if m:
            tag = m.group(1)
        elif "/" in entry_id:
            tag = entry_id.rsplit("/", 1)[-1]
        elif title:
            tag = title
        if not tag:
            continue

        body = _strip_html(content) if content else ""
        is_pre = bool(_PRERELEASE_RE.search(tag))
        results.append(
            ReleaseInfo(
                tag_name=tag,
                name=title or tag,
                prerelease=is_pre,
                draft=False,
                published_at=updated,
                html_url=href,
                body=body,
                assets=[],
            )
        )
    return results
