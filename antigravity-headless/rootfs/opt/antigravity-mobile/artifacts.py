"""Safe conversation artifact discovery, reading, and raster image resolution."""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any

SESSION_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{1,127}$")
ARTIFACT_NAME_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]{0,199}$")

ARTIFACT_IMAGE_TYPES: dict[str, str] = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
}

ARTIFACT_TEXT_EXTS: set[str] = {
    ".md",
    ".markdown",
    ".txt",
    ".json",
    ".yaml",
    ".yml",
    ".log",
    ".csv",
    ".py",
    ".js",
    ".ts",
    ".sh",
    ".css",
    ".html",
    ".xml",
    ".toml",
    ".ini",
    ".diff",
    ".patch",
}

MAX_ARTIFACT_TEXT_BYTES = 256 * 1024


def brain_dir_for_session(session_id: str, env: dict[str, str] | None = None) -> Path:
    sid = (session_id or "").strip()
    if not SESSION_ID_RE.match(sid):
        raise ValueError("Invalid session ID")
    home = ((env or {}).get("HOME") or os.environ.get("HOME") or str(Path.home())).strip()
    base_brain = os.path.realpath(os.path.join(home, ".gemini", "antigravity-cli", "brain"))
    candidate = os.path.normpath(os.path.join(base_brain, sid))
    if not candidate.startswith(base_brain + os.sep):
        raise ValueError("Invalid session ID")
    return Path(candidate)


def read_artifact_metadata(path: Path) -> dict[str, Any]:
    meta_path = path.parent / f"{path.name}.metadata.json"
    if not meta_path.is_file() or meta_path.is_symlink():
        return {}
    try:
        loaded = json.loads(meta_path.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, dict) else {}
    except Exception:
        return {}


def safe_artifact_path(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> tuple[str, Path]:
    sid = (session_id or "").strip()
    clean_name = (name or "").strip()
    if (
        not ARTIFACT_NAME_RE.match(clean_name)
        or ".." in clean_name
        or clean_name.endswith(".metadata.json")
        or ".resolved" in clean_name
    ):
        raise ValueError("Invalid artifact filename")
    brain_dir = brain_dir_for_session(sid, env=env)
    brain_root = os.path.realpath(str(brain_dir))
    if not os.path.isdir(brain_root):
        raise FileNotFoundError("No artifacts found for this conversation")
    candidate = os.path.normpath(os.path.join(brain_root, clean_name))
    if not candidate.startswith(brain_root + os.sep):
        raise ValueError("Invalid artifact path")
    resolved = os.path.realpath(candidate)
    if not resolved.startswith(brain_root + os.sep):
        raise ValueError("Invalid artifact path")
    if os.path.islink(candidate) or not os.path.isfile(resolved):
        raise FileNotFoundError("Artifact not found")
    return sid, Path(resolved)


def list_artifacts(session_id: str, env: dict[str, str] | None = None) -> dict[str, Any]:
    sid = (session_id or "").strip()
    if not sid:
        return {"sessionId": "", "artifacts": []}
    brain_dir = brain_dir_for_session(sid, env=env)
    if not brain_dir.is_dir():
        return {"sessionId": sid, "artifacts": []}

    brain_resolved = brain_dir.resolve()
    items: list[dict[str, Any]] = []
    for entry in brain_dir.iterdir():
        name = entry.name
        if (
            name.startswith(".")
            or name.endswith(".metadata.json")
            or ".resolved" in name
            or ".." in name
            or not ARTIFACT_NAME_RE.match(name)
            or entry.is_symlink()
            or not entry.is_file()
        ):
            continue
        try:
            if entry.resolve().parent != brain_resolved:
                continue
            st = entry.stat()
        except OSError:
            continue

        ext = entry.suffix.lower()
        if ext in ARTIFACT_IMAGE_TYPES:
            kind = "image"
        elif ext in (".md", ".markdown"):
            kind = "markdown"
        elif ext in ARTIFACT_TEXT_EXTS:
            kind = "text"
        else:
            continue

        meta = read_artifact_metadata(entry)
        items.append(
            {
                "name": name,
                "kind": kind,
                "size": st.st_size,
                "mtime": st.st_mtime,
                "updatedAt": str(meta.get("updatedAt") or ""),
                "summary": str(meta.get("summary") or "")[:400],
                "requestFeedback": bool(meta.get("requestFeedback", False)),
                "userFacing": bool(meta.get("userFacing", True)),
            }
        )

    items.sort(key=lambda x: (-float(x.get("mtime") or 0), x["name"]))
    return {"sessionId": sid, "artifacts": items}


def read_artifact(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> dict[str, Any]:
    sid, target = safe_artifact_path(session_id, name, env=env)
    st = target.stat()
    ext = target.suffix.lower()
    meta = read_artifact_metadata(target)
    base_info: dict[str, Any] = {
        "sessionId": sid,
        "name": target.name,
        "size": st.st_size,
        "mtime": st.st_mtime,
        "updatedAt": str(meta.get("updatedAt") or ""),
        "summary": str(meta.get("summary") or "")[:400],
        "requestFeedback": bool(meta.get("requestFeedback", False)),
        "path": str(target),
    }
    if ext in ARTIFACT_IMAGE_TYPES:
        return {**base_info, "kind": "image", "mimeType": ARTIFACT_IMAGE_TYPES[ext]}
    if ext in ARTIFACT_TEXT_EXTS:
        with target.open("rb") as f:
            raw = f.read(MAX_ARTIFACT_TEXT_BYTES + 1)
        truncated = len(raw) > MAX_ARTIFACT_TEXT_BYTES
        text = raw[:MAX_ARTIFACT_TEXT_BYTES].decode("utf-8", errors="replace")
        kind = "markdown" if ext in (".md", ".markdown") else "text"
        return {**base_info, "kind": kind, "content": text, "truncated": truncated}
    raise ValueError(f"Unsupported artifact file type: {ext or '(none)'}")


def resolve_artifact_image(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> tuple[Path, str]:
    _, target = safe_artifact_path(session_id, name, env=env)
    ext = target.suffix.lower()
    mime = ARTIFACT_IMAGE_TYPES.get(ext)
    if not mime:
        raise ValueError("Only raster image artifacts can be served inline")
    return target, mime
