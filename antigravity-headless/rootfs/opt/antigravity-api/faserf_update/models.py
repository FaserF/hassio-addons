"""Shared dataclasses and enums for the FaserF unified update core."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Literal

Channel = Literal["stable", "beta", "dev"]
SourceKind = Literal["api", "atom", "raw", "cache"]
CheckStatus = Literal["available", "up_to_date", "failed"]
InstallPhase = Literal[
    "idle",
    "checking",
    "available",
    "downloading",
    "verifying",
    "installing",
    "restart_required",
    "done",
    "failed",
    "rolled_back",
]


@dataclass(slots=True)
class ReleaseAsset:
    """Normalized GitHub release asset metadata."""

    name: str
    size: int = 0
    digest: str | None = None
    browser_download_url: str = ""

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ReleaseAsset:
        raw_digest = data.get("digest")
        return cls(
            name=str(data.get("name") or ""),
            size=int(data.get("size") or 0),
            digest=str(raw_digest) if raw_digest else None,
            browser_download_url=str(data.get("browser_download_url") or ""),
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "size": self.size,
            "digest": self.digest,
            "browser_download_url": self.browser_download_url,
        }


@dataclass(slots=True)
class ReleaseInfo:
    """Normalized GitHub release metadata trimmed for caching and comparison."""

    tag_name: str
    name: str = ""
    prerelease: bool = False
    draft: bool = False
    published_at: str = ""
    html_url: str = ""
    body: str = ""
    assets: list[ReleaseAsset] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> ReleaseInfo:
        raw_assets = data.get("assets") or []
        assets = [
            ReleaseAsset.from_dict(item)
            for item in raw_assets
            if isinstance(item, dict)
        ]
        tag = str(data.get("tag_name") or "").strip()
        return cls(
            tag_name=tag,
            name=str(data.get("name") or tag),
            prerelease=bool(data.get("prerelease", False)),
            draft=bool(data.get("draft", False)),
            published_at=str(data.get("published_at") or ""),
            html_url=str(data.get("html_url") or ""),
            body=str(data.get("body") or ""),
            assets=assets,
        )

    def to_dict(self) -> dict[str, Any]:
        return {
            "tag_name": self.tag_name,
            "name": self.name,
            "prerelease": self.prerelease,
            "draft": self.draft,
            "published_at": self.published_at,
            "html_url": self.html_url,
            "body": self.body,
            "assets": [a.to_dict() for a in self.assets],
        }


@dataclass(slots=True)
class AssetSelection:
    """Chosen asset and resolved expected SHA-256 digest (if available)."""

    asset: ReleaseAsset | None
    sha256: str | None = None
    checksum_url: str | None = None


@dataclass(slots=True)
class CheckResult:
    """Discriminated result returned by update checks."""

    status: CheckStatus
    installed_version: str
    source: SourceKind = "api"
    stale: bool = False
    checked_at: float = 0.0
    next_allowed_at: float = 0.0
    target: ReleaseInfo | None = None
    between: list[ReleaseInfo] = field(default_factory=list)
    asset: ReleaseAsset | None = None
    sha256: str | None = None
    skipped_version: str | None = None
    reason: str | None = None
    retryable: bool = True
    last_known: ReleaseInfo | None = None

    def to_dict(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "installed_version": self.installed_version,
            "source": self.source,
            "stale": self.stale,
            "checked_at": self.checked_at,
            "next_allowed_at": self.next_allowed_at,
            "target": self.target.to_dict() if self.target else None,
            "between": [r.to_dict() for r in self.between],
            "asset": self.asset.to_dict() if self.asset else None,
            "sha256": self.sha256,
            "skipped_version": self.skipped_version,
            "reason": self.reason,
            "retryable": self.retryable,
            "last_known": self.last_known.to_dict() if self.last_known else None,
        }


@dataclass(slots=True)
class ProgressEvent:
    """Install state-machine progress event."""

    phase: InstallPhase
    pct: int = 0
    bytes_downloaded: int = 0
    bytes_total: int = 0
    bytes_per_second: float = 0.0
    message: str = ""
    retryable: bool = False
