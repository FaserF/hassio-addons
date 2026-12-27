"""Lenient SemVer 2.0 + CalVer version normalization and precedence comparison."""

from __future__ import annotations

import re
from datetime import datetime

MUTABLE_TAGS: frozenset[str] = frozenset(
    {
        "latest",
        "main",
        "master",
        "edge",
        "nightly",
        "snapshot",
        "canary",
        "dev",
        "up to date",
        "update available",
        "unknown",
    }
)
_MUTABLE_SUFFIX_RE = re.compile(
    r"[-_](?:latest|nightly|edge|canary|snapshot)$", re.IGNORECASE
)
_BRACKET_META_RE = re.compile(r"\s*[\(\[].*?[\)\]]")
_VARIANT_SUFFIX_RE = re.compile(
    r"-(alpine|slim|bookworm|bullseye|jammy|noble)$", re.IGNORECASE
)
_PREFIX_BEFORE_VER_RE = re.compile(r"^[a-zA-Z][a-zA-Z0-9._-]*?-v?(?=\d+\.)")
_DEV_SHA_RE = re.compile(r"^dev-[0-9a-f]{4,}$", re.IGNORECASE)
_CORE_SPLIT_RE = re.compile(r"^(\d+(?:\.\d+)*)(.*)$")
_TOKEN_RE = re.compile(r"[0-9]+|[a-zA-Z]+")

_STAGE_ALIASES: dict[str, str] = {
    "a": "alpha",
    "b": "beta",
}
_STAGE_RANK: dict[str, int] = {
    "dev": 0,
    "alpha": 1,
    "beta": 2,
    "rc": 3,
    "post": 5,
}


def is_mutable_tag(tag: str | None) -> bool:
    """Return True if tag is a moving branch/channel alias or status placeholder."""
    if not tag:
        return False
    low = tag.strip().lower()
    if low in MUTABLE_TAGS:
        return True
    return bool(_MUTABLE_SUFFIX_RE.search(low))


def is_dev_sha(version: str | None) -> bool:
    """Return True for dev-<sha> tags ordered by published_at."""
    if not version:
        return False
    return bool(_DEV_SHA_RE.match(normalize_version(version)))


def normalize_version(version: str | None) -> str:
    """Normalize a tag/version string according to update-check-spec.md section 5."""
    if not version:
        return ""
    cleaned = _BRACKET_META_RE.sub("", str(version)).strip()
    if not cleaned:
        return ""
    if "+" in cleaned:
        cleaned = cleaned.split("+", 1)[0].strip()
    if not is_dev_sha_raw(cleaned):
        cleaned = _PREFIX_BEFORE_VER_RE.sub("", cleaned)
    if len(cleaned) >= 2 and cleaned[0] in ("v", "V") and cleaned[1].isdigit():
        cleaned = cleaned[1:]
    cleaned = _VARIANT_SUFFIX_RE.sub("", cleaned).strip()
    return cleaned


def is_dev_sha_raw(value: str) -> bool:
    return bool(_DEV_SHA_RE.match(value.strip()))


def _tokenize_prerelease(pre: str) -> list[int | str]:
    tokens: list[int | str] = []
    for part in re.split(r"[._-]+", pre.strip("._-")):
        if not part:
            continue
        for tok in _TOKEN_RE.findall(part):
            if tok.isdigit():
                tokens.append(int(tok))
            else:
                low = tok.lower()
                tokens.append(_STAGE_ALIASES.get(low, low))
    return tokens


def _parse_parts(version: str) -> tuple[tuple[int, ...], list[int | str]] | None:
    norm = normalize_version(version)
    if not norm or is_mutable_tag(norm) or is_dev_sha_raw(norm):
        return None
    m = _CORE_SPLIT_RE.match(norm)
    if not m:
        return None
    core = tuple(int(p) for p in m.group(1).split("."))
    pre_raw = m.group(2).strip()
    if not pre_raw:
        return (core, [])
    if pre_raw.startswith("+"):
        return (core, [])
    pre_tokens = _tokenize_prerelease(pre_raw)
    return (core, pre_tokens)


def _parse_iso_ts(value: str | None) -> float | None:
    if not value:
        return None
    try:
        dt = datetime.fromisoformat(value.strip().replace("Z", "+00:00"))
        return dt.timestamp()
    except ValueError:
        return None


def _compare_core(a: tuple[int, ...], b: tuple[int, ...]) -> int:
    max_len = max(len(a), len(b))
    ap = a + (0,) * (max_len - len(a))
    bp = b + (0,) * (max_len - len(b))
    if ap < bp:
        return -1
    if ap > bp:
        return 1
    return 0


def _compare_pre(a: list[int | str], b: list[int | str]) -> int:
    if not a and not b:
        return 0
    if not a:
        first_b = b[0]
        if isinstance(first_b, str) and first_b == "post":
            return -1
        return 1
    if not b:
        first_a = a[0]
        if isinstance(first_a, str) and first_a == "post":
            return 1
        return -1

    a_first, b_first = a[0], b[0]
    if isinstance(a_first, str) and isinstance(b_first, str):
        ra = _STAGE_RANK.get(a_first)
        rb = _STAGE_RANK.get(b_first)
        if ra is not None and rb is not None and ra != rb:
            return -1 if ra < rb else 1

    for ia, ib in zip(a, b, strict=False):
        if ia == ib:
            continue
        if isinstance(ia, int) and isinstance(ib, int):
            return -1 if ia < ib else 1
        if isinstance(ia, int) and isinstance(ib, str):
            return -1
        if isinstance(ia, str) and isinstance(ib, int):
            return 1
        ra = _STAGE_RANK.get(ia)
        rb = _STAGE_RANK.get(ib)
        if ra is not None and rb is not None and ra != rb:
            return -1 if ra < rb else 1
        return -1 if str(ia) < str(ib) else 1

    if len(a) < len(b):
        return -1
    if len(a) > len(b):
        return 1
    return 0


def compare_versions(
    a: str | None,
    b: str | None,
    *,
    a_published: str | None = None,
    b_published: str | None = None,
) -> int | None:
    """Compare version a vs b: -1 if a<b, 0 if equal, 1 if a>b, None if incomparable."""
    if not a or not b:
        return None
    if is_mutable_tag(a) or is_mutable_tag(b):
        return None

    if is_dev_sha(a) or is_dev_sha(b):
        ta = _parse_iso_ts(a_published)
        tb = _parse_iso_ts(b_published)
        if ta is None or tb is None:
            return None
        if ta < tb:
            return -1
        if ta > tb:
            return 1
        return 0

    pa = _parse_parts(a)
    pb = _parse_parts(b)
    if pa is None or pb is None:
        return None
    core_cmp = _compare_core(pa[0], pb[0])
    if core_cmp != 0:
        return core_cmp
    return _compare_pre(pa[1], pb[1])


def is_newer(
    candidate: str | None,
    installed: str | None,
    *,
    candidate_published: str | None = None,
    installed_published: str | None = None,
) -> bool:
    """Return True strictly if candidate has higher precedence than installed."""
    res = compare_versions(
        candidate,
        installed,
        a_published=candidate_published,
        b_published=installed_published,
    )
    return res == 1


def clamp_latest(
    latest: str | None,
    installed: str | None,
    *,
    latest_published: str | None = None,
    installed_published: str | None = None,
) -> str | None:
    """Return installed if latest is not strictly newer (prevents downgrade UI)."""
    if not latest:
        return installed
    if installed and not is_newer(
        latest,
        installed,
        candidate_published=latest_published,
        installed_published=installed_published,
    ):
        return installed
    return latest
