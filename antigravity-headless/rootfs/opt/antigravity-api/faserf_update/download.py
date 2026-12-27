"""Streaming download with SHA-256 verification, Range resume, and progress events."""

from __future__ import annotations

import asyncio
import hashlib
import time
from collections.abc import Callable
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

from .models import ProgressEvent

DEFAULT_ALLOWED_HOSTS: frozenset[str] = frozenset(
    {
        "github.com",
        "api.github.com",
        "objects.githubusercontent.com",
        "release-assets.githubusercontent.com",
        "raw.githubusercontent.com",
    }
)


def is_allowed_download_url(
    url: str,
    allowed_hosts: frozenset[str] = DEFAULT_ALLOWED_HOSTS,
) -> bool:
    """Allow only HTTPS URLs pointing to GitHub or explicitly allowlisted hosts."""
    parsed = urlparse(url)
    if parsed.scheme.lower() != "https":
        return False
    host = (parsed.hostname or "").lower()
    if host in allowed_hosts:
        return True
    return host.endswith(".githubusercontent.com")


def compute_sha256(path: Path) -> str:
    """Compute lowercase SHA-256 hex digest of a file."""
    digest = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest().lower()


def verify_sha256(path: Path, expected_hex: str) -> bool:
    """Return True iff file SHA-256 matches expected_hex (constant-time compare)."""
    import hmac

    actual = compute_sha256(path)
    return hmac.compare_digest(actual, expected_hex.strip().lower())


async def async_download_verified(
    session: object,
    url: str,
    dest: Path,
    *,
    expected_sha256: str,
    expected_size: int = 0,
    max_bytes: int = 512 * 1024 * 1024,
    timeout_seconds: float = 180.0,
    on_progress: Callable[[ProgressEvent], None] | None = None,
    is_cancelled: Callable[[], bool] | None = None,
    allowed_hosts: frozenset[str] = DEFAULT_ALLOWED_HOSTS,
) -> Path:
    """Download via aiohttp with Range resume, streaming SHA-256, and strict verify."""
    import aiohttp

    if not expected_sha256 or len(expected_sha256.strip()) != 64:
        raise ValueError("Refusing download without a valid 64-hex SHA-256 digest")
    if not is_allowed_download_url(url, allowed_hosts):
        raise ValueError(f"Disallowed download URL host: {url}")

    assert isinstance(session, aiohttp.ClientSession)
    part = dest.with_name(f"{dest.name}.part")

    def _prepare_part() -> int:
        dest.parent.mkdir(parents=True, exist_ok=True)
        return part.stat().st_size if part.is_file() else 0

    existing = await asyncio.to_thread(_prepare_part)
    headers: dict[str, str] = {"User-Agent": "faserf-update/8.4.0"}
    mode = "wb"
    downloaded = 0
    if existing > 0:
        headers["Range"] = f"bytes={existing}-"
        mode = "ab"
        downloaded = existing

    started = time.monotonic()
    last_emit = 0.0
    async with session.get(
        url,
        headers=headers,
        allow_redirects=True,
        timeout=aiohttp.ClientTimeout(total=timeout_seconds),
    ) as resp:
        if not is_allowed_download_url(str(resp.url), allowed_hosts):
            raise ValueError(f"Redirected to disallowed host: {resp.url}")
        if resp.status == 416:
            await asyncio.to_thread(part.unlink, True)
            raise RuntimeError("Range not satisfiable; retry from byte 0")
        if resp.status not in (200, 206):
            raise RuntimeError(f"Download failed with HTTP {resp.status}")
        if resp.status == 200 and existing > 0:
            mode = "wb"
            downloaded = 0
        content_len = int(resp.headers.get("Content-Length") or 0)
        total = (
            (downloaded + content_len)
            if resp.status == 206
            else (content_len or expected_size)
        )
        if total > max_bytes:
            raise ValueError(f"Download size {total} exceeds limit {max_bytes}")

        fh: Any = await asyncio.to_thread(part.open, mode)
        try:
            async for chunk in resp.content.iter_chunked(65536):
                if is_cancelled and is_cancelled():
                    raise RuntimeError("Download cancelled")
                await asyncio.to_thread(fh.write, chunk)
                downloaded += len(chunk)
                if downloaded > max_bytes:
                    await asyncio.to_thread(fh.close)
                    fh = None
                    await asyncio.to_thread(part.unlink, True)
                    raise ValueError(f"Download exceeded limit {max_bytes}")
                now = time.monotonic()
                if on_progress and (
                    now - last_emit >= 0.1 or (total and downloaded >= total)
                ):
                    last_emit = now
                    elapsed = max(0.001, now - started)
                    pct = min(100, int((downloaded * 100) / total)) if total > 0 else 0
                    on_progress(
                        ProgressEvent(
                            phase="downloading",
                            pct=pct,
                            bytes_downloaded=downloaded,
                            bytes_total=total,
                            bytes_per_second=downloaded / elapsed,
                        )
                    )
        finally:
            if fh is not None:
                await asyncio.to_thread(fh.close)

    if on_progress:
        on_progress(
            ProgressEvent(
                phase="verifying",
                pct=100,
                bytes_downloaded=downloaded,
                bytes_total=downloaded,
            )
        )

    if expected_size > 0 and downloaded != expected_size:
        await asyncio.to_thread(part.unlink, True)
        raise ValueError(f"Size mismatch: expected {expected_size}, got {downloaded}")
    if not await asyncio.to_thread(verify_sha256, part, expected_sha256):
        await asyncio.to_thread(part.unlink, True)
        raise ValueError("SHA-256 verification failed")

    await asyncio.to_thread(part.replace, dest)
    return dest
