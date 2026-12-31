"""Safe path validation helpers shared across runtime and mission-control routers."""

from __future__ import annotations

import os
from pathlib import Path


def _allowed_workspace_roots(default_cwd: str) -> list[Path]:
    raw_roots = [str(Path.home()), "/tmp", "/var/tmp"]
    if default_cwd and default_cwd.strip():
        raw_roots.append(default_cwd.strip())
    if agy_ws := os.environ.get("AGY_WORKSPACE_ROOT", "").strip():
        raw_roots.append(agy_ws)
    roots: list[Path] = []
    for root_raw in raw_roots:
        try:
            roots.append(Path(root_raw).resolve())
        except OSError:
            continue
    return roots


def safe_workspace_cwd(raw_cwd: str, default_cwd: str) -> Path:
    """Resolve a user-supplied workspace cwd and keep it inside allowed roots."""
    if "\x00" in raw_cwd or "\x00" in default_cwd:
        raise ValueError("Invalid path")
    candidate = Path(raw_cwd or default_cwd).expanduser()
    if not candidate.is_absolute():
        candidate = Path(default_cwd) / candidate
    candidate_resolved = candidate.resolve()
    for root_resolved in _allowed_workspace_roots(default_cwd):
        if candidate_resolved == root_resolved or candidate_resolved.is_relative_to(root_resolved):
            return candidate_resolved
    raise ValueError("Path outside workspace")


def resolve_brain_artifact_path(path: str, *, brain_root: Path | None = None) -> tuple[Path | None, int, str]:
    """Validate an artifact path under the brain directory without following escaping symlinks."""
    if not path or "\x00" in path:
        return None, 404, "not_found"
    root = (brain_root or (Path.home() / ".gemini" / "antigravity-cli" / "brain")).resolve()
    raw = Path(path)
    if ".." in raw.parts:
        return None, 403, "forbidden"
    candidate = raw if raw.is_absolute() else root / raw
    try:
        resolved = candidate.resolve()
    except OSError:
        return None, 404, "not_found"
    if not resolved.is_relative_to(root):
        return None, 403, "forbidden"
    if candidate.is_symlink() or not resolved.is_file():
        return None, 404, "not_found"
    return resolved, 200, ""
