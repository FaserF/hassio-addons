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
    raw = raw_cwd or default_cwd
    expanded = os.path.expanduser(raw)
    joined = expanded if os.path.isabs(expanded) else os.path.join(default_cwd, expanded)
    resolved_str = os.path.realpath(os.path.normpath(joined))
    for root_resolved in _allowed_workspace_roots(default_cwd):
        root_str = str(root_resolved)
        if resolved_str == root_str:
            return Path(root_str)
        if resolved_str.startswith(root_str + os.sep):
            return Path(resolved_str)
    raise ValueError("Path outside workspace")


def safe_workspace_dir(raw_cwd: str, default_cwd: str) -> str | None:
    """Resolve a user-supplied workspace directory and verify it exists inside allowed roots."""
    if "\x00" in raw_cwd or "\x00" in default_cwd:
        return None
    raw = raw_cwd or default_cwd
    expanded = os.path.expanduser(raw)
    joined = expanded if os.path.isabs(expanded) else os.path.join(default_cwd, expanded)
    try:
        resolved_str = os.path.realpath(os.path.normpath(joined))
    except OSError:
        return None
    for root_resolved in _allowed_workspace_roots(default_cwd):
        root_str = str(root_resolved)
        if resolved_str == root_str:
            return root_str if os.path.isdir(root_str) else None
        if resolved_str.startswith(root_str + os.sep):
            return resolved_str if os.path.isdir(resolved_str) else None
    return None


def resolve_brain_artifact_path(path: str, *, brain_root: Path | None = None) -> tuple[Path | None, int, str]:
    """Validate an artifact path under the brain directory without following escaping symlinks."""
    if not path or "\x00" in path:
        return None, 404, "not_found"
    root_str = os.path.realpath(str(brain_root or (Path.home() / ".gemini" / "antigravity-cli" / "brain")))
    if ".." in Path(path).parts:
        return None, 403, "forbidden"
    joined = path if os.path.isabs(path) else os.path.join(root_str, path)
    normalized = os.path.normpath(joined)
    if not normalized.startswith(root_str + os.sep):
        return None, 403, "forbidden"
    resolved_str = os.path.realpath(normalized)
    if not resolved_str.startswith(root_str + os.sep):
        return None, 403, "forbidden"
    if os.path.islink(normalized) or not os.path.isfile(resolved_str):
        return None, 404, "not_found"
    return Path(resolved_str), 200, ""
