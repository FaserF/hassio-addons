"""Safe conversation artifact discovery, reading, and raster image resolution."""

from __future__ import annotations

import json
import logging
import os
import re
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.artifacts")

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
    ".jsonl",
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
    ".sql",
    ".ics",
    ".vcf",
    ".diff",
    ".patch",
}

ARTIFACT_BINARY_EXTS: set[str] = {
    ".pdf",
    ".zip",
    ".tar",
    ".gz",
    ".tgz",
    ".svg",
    ".xlsx",
    ".xls",
    ".docx",
    ".pptx",
    ".odt",
    ".ods",
    ".epub",
    ".mp3",
    ".wav",
    ".ogg",
    ".m4a",
    ".mp4",
    ".webm",
    ".mov",
    ".ico",
    ".woff2",
    ".ttf",
    ".otf",
    ".parquet",
    ".sqlite",
    ".db",
    ".bin",
}

MAX_ARTIFACT_TEXT_BYTES = 256 * 1024
MAX_ARTIFACT_DOWNLOAD_BYTES = 50 * 1024 * 1024
MAX_TRANSCRIPT_BYTES = 16 * 1024 * 1024
_USER_REQUEST_RE = re.compile(r"<USER_REQUEST>\s*(.*?)\s*</USER_REQUEST>", re.DOTALL)


def brain_dir_for_session(session_id: str, env: dict[str, str] | None = None) -> Path:
    raw_sid = session_id or ""
    if any(ch in raw_sid for ch in ("\x00", "\n", "\r")):
        raise ValueError("Invalid session ID")
    sid = raw_sid.strip()
    if not SESSION_ID_RE.fullmatch(sid):
        raise ValueError("Invalid session ID")
    home = ((env or {}).get("HOME") or os.environ.get("HOME") or str(Path.home())).strip()
    brain_root = (Path(home) / ".gemini" / "antigravity-cli" / "brain").resolve()
    candidate = (brain_root / sid).resolve()
    if not candidate.is_relative_to(brain_root) or candidate == brain_root:
        raise ValueError("Invalid session ID")
    return candidate


def read_artifact_metadata(path: Path) -> dict[str, Any]:
    meta_path = path.parent / f"{path.name}.metadata.json"
    if not meta_path.is_file() or meta_path.is_symlink():
        return {}
    try:
        loaded = json.loads(meta_path.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, dict) else {}
    except Exception:
        return {}


def _classify_artifact_ext(ext: str) -> str | None:
    if ext in ARTIFACT_IMAGE_TYPES:
        return "image"
    if ext in (".md", ".markdown"):
        return "markdown"
    if ext in ARTIFACT_TEXT_EXTS:
        return "text"
    if ext in ARTIFACT_BINARY_EXTS:
        return "file"
    return None


def safe_artifact_path(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> tuple[str, Path]:
    raw_sid = session_id or ""
    raw_name = name or ""
    if any(ch in raw_sid for ch in ("\x00", "\n", "\r")) or any(ch in raw_name for ch in ("\x00", "\n", "\r")):
        raise ValueError("Invalid artifact filename")
    sid = raw_sid.strip()
    clean_name = raw_name.strip()
    if clean_name.startswith("scratch/"):
        scope = "scratch"
        leaf = clean_name[len("scratch/") :]
    else:
        scope = "artifact"
        leaf = clean_name
    if (
        "\x00" in leaf
        or not ARTIFACT_NAME_RE.fullmatch(leaf)
        or "/" in leaf
        or "\\" in leaf
        or ".." in leaf
        or leaf.endswith(".metadata.json")
        or ".resolved" in leaf
    ):
        raise ValueError("Invalid artifact filename")
    brain_dir = brain_dir_for_session(sid, env=env)
    if not brain_dir.is_dir() or brain_dir.is_symlink():
        raise FileNotFoundError("No artifacts found for this conversation")
    brain_resolved = brain_dir.resolve()
    if scope == "scratch":
        base_dir = brain_dir / "scratch"
        if base_dir.is_symlink() or not base_dir.is_dir():
            raise FileNotFoundError(f"Artifact not found: {clean_name}")
        base_resolved = base_dir.resolve()
        if base_resolved.parent != brain_resolved or base_resolved.name != "scratch":
            raise ValueError("Invalid artifact path")
    else:
        base_dir = brain_dir
        base_resolved = brain_resolved
    target = base_dir / leaf
    if target.is_symlink() or not target.is_file():
        raise FileNotFoundError(f"Artifact not found: {clean_name}")
    target_resolved = target.resolve()
    if not target_resolved.is_relative_to(base_resolved) or target_resolved.parent != base_resolved:
        raise ValueError("Invalid artifact path")
    return sid, target_resolved


def _scan_artifact_dir(
    directory: Path,
    expected_parent: Path,
    prefix: str,
    scope: str,
) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for entry in directory.iterdir():
        leaf = entry.name
        if (
            leaf.startswith(".")
            or leaf.endswith(".metadata.json")
            or ".resolved" in leaf
            or ".." in leaf
            or not ARTIFACT_NAME_RE.fullmatch(leaf)
            or entry.is_symlink()
            or not entry.is_file()
        ):
            continue
        try:
            resolved_entry = entry.resolve()
            if not resolved_entry.is_relative_to(expected_parent) or resolved_entry.parent != expected_parent:
                continue
            st = resolved_entry.stat()
        except OSError:
            continue

        kind = _classify_artifact_ext(entry.suffix.lower())
        if not kind:
            continue

        meta = read_artifact_metadata(entry)
        items.append(
            {
                "name": f"{prefix}{leaf}",
                "displayName": leaf,
                "scope": scope,
                "kind": kind,
                "size": st.st_size,
                "downloadable": st.st_size <= MAX_ARTIFACT_DOWNLOAD_BYTES,
                "mtime": st.st_mtime,
                "updatedAt": str(meta.get("updatedAt") or ""),
                "summary": str(meta.get("summary") or "")[:400],
                "requestFeedback": bool(meta.get("requestFeedback", False)),
                "userFacing": bool(meta.get("userFacing", True)),
            }
        )
    return items


def list_artifacts(session_id: str, env: dict[str, str] | None = None) -> dict[str, Any]:
    sid = (session_id or "").strip()
    if not sid:
        return {"sessionId": "", "artifacts": []}
    brain_dir = brain_dir_for_session(sid, env=env)
    if not brain_dir.is_dir() or brain_dir.is_symlink():
        return {"sessionId": sid, "artifacts": []}

    brain_resolved = brain_dir.resolve()
    items = _scan_artifact_dir(brain_dir, brain_resolved, "", "artifact")

    scratch_dir = brain_dir / "scratch"
    if scratch_dir.is_dir() and not scratch_dir.is_symlink():
        try:
            scratch_resolved = scratch_dir.resolve()
            if (
                scratch_resolved.is_relative_to(brain_resolved)
                and scratch_resolved.parent == brain_resolved
                and scratch_resolved.name == "scratch"
            ):
                items.extend(_scan_artifact_dir(scratch_dir, scratch_resolved, "scratch/", "scratch"))
        except OSError as exc:
            logger.debug("Skipping unreadable scratch dir %s: %s", scratch_dir, exc)

    items.sort(key=lambda x: (-float(x.get("mtime") or 0), x["name"]))
    return {"sessionId": sid, "artifacts": items}


def read_artifact(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> dict[str, Any]:
    clean_name = (name or "").strip()
    sid, target = safe_artifact_path(session_id, clean_name, env=env)
    st = target.stat()
    ext = target.suffix.lower()
    kind = _classify_artifact_ext(ext)
    if not kind:
        raise ValueError(f"Unsupported artifact file type: {ext or '(none)'}")
    scope = "scratch" if clean_name.startswith("scratch/") else "artifact"
    rel_name = f"scratch/{target.name}" if scope == "scratch" else target.name
    meta = read_artifact_metadata(target)
    base_info: dict[str, Any] = {
        "sessionId": sid,
        "name": rel_name,
        "displayName": target.name,
        "scope": scope,
        "size": st.st_size,
        "downloadable": st.st_size <= MAX_ARTIFACT_DOWNLOAD_BYTES,
        "mtime": st.st_mtime,
        "updatedAt": str(meta.get("updatedAt") or ""),
        "summary": str(meta.get("summary") or "")[:400],
        "requestFeedback": bool(meta.get("requestFeedback", False)),
        "path": str(target),
    }
    if kind == "image":
        return {**base_info, "kind": "image", "mimeType": ARTIFACT_IMAGE_TYPES[ext]}
    if kind in ("markdown", "text"):
        with target.open("rb") as f:
            raw = f.read(MAX_ARTIFACT_TEXT_BYTES + 1)
        truncated = len(raw) > MAX_ARTIFACT_TEXT_BYTES
        text = raw[:MAX_ARTIFACT_TEXT_BYTES].decode("utf-8", errors="replace")
        return {**base_info, "kind": kind, "content": text, "truncated": truncated}
    return {**base_info, "kind": "file"}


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
    return target.resolve(), mime


def resolve_artifact_download(
    session_id: str,
    name: str,
    env: dict[str, str] | None = None,
) -> tuple[Path, str, str]:
    _, target = safe_artifact_path(session_id, name, env=env)
    ext = target.suffix.lower()
    if not _classify_artifact_ext(ext):
        raise ValueError(f"Unsupported artifact file type: {ext or '(none)'}")
    st = target.stat()
    if st.st_size > MAX_ARTIFACT_DOWNLOAD_BYTES:
        raise ValueError("Artifact exceeds 50 MB download limit")
    return target.resolve(), target.name, "application/octet-stream"


def _norm_msg_prefix(text: str, limit: int = 80) -> str:
    return " ".join(text.split())[:limit]


def load_transcript_timestamps(
    session_id: str,
    env: dict[str, str] | None = None,
) -> list[tuple[str, str, str]]:
    """Read (role, created_at, text_prefix) entries from agy's transcript.jsonl."""
    try:
        brain_dir = brain_dir_for_session(session_id, env=env)
    except ValueError:
        return []
    transcript = brain_dir / ".system_generated" / "logs" / "transcript.jsonl"
    if not transcript.is_file() or transcript.is_symlink():
        return []
    try:
        resolved_brain = brain_dir.resolve()
        resolved_transcript = transcript.resolve()
        if not resolved_transcript.is_relative_to(resolved_brain):
            return []
    except OSError:
        return []

    entries: list[tuple[str, str, str]] = []
    bytes_read = 0
    try:
        with resolved_transcript.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                bytes_read += len(line.encode("utf-8", errors="ignore"))
                if bytes_read > MAX_TRANSCRIPT_BYTES:
                    break
                line = line.strip()
                if not line:
                    continue
                try:
                    obj = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not isinstance(obj, dict):
                    continue
                ts = obj.get("created_at")
                if not isinstance(ts, str) or not ts.strip():
                    continue
                entry_type = obj.get("type")
                content = obj.get("content")
                if not isinstance(content, str) or not content.strip():
                    continue
                if entry_type == "USER_INPUT":
                    m = _USER_REQUEST_RE.search(content)
                    raw_text = m.group(1) if m else content
                    entries.append(("user", ts.strip(), _norm_msg_prefix(raw_text)))
                elif entry_type == "PLANNER_RESPONSE":
                    entries.append(("assistant", ts.strip(), _norm_msg_prefix(content)))
    except OSError:
        return []
    return entries


def backfill_timeline_timestamps(
    session_id: str,
    timeline: list[dict[str, Any]],
    env: dict[str, str] | None = None,
) -> int:
    """Attach historical created_at timestamps to user/assistant timeline items."""
    if not timeline:
        return 0
    entries = load_transcript_timestamps(session_id, env=env)
    if not entries:
        return 0

    matched = 0
    cursor = 0
    n_entries = len(entries)
    for item in timeline:
        role = item.get("type")
        if role not in ("user", "assistant") or item.get("timestamp"):
            continue
        item_key = _norm_msg_prefix(str(item.get("text") or ""))
        cmp_len = min(len(item_key), 32)
        window_end = min(n_entries, cursor + 40)

        found_idx: int | None = None
        if cmp_len > 0:
            for j in range(cursor, window_end):
                e_role, _, e_key = entries[j]
                if e_role != role:
                    continue
                e_cmp = min(len(e_key), cmp_len)
                if e_cmp > 0 and item_key[:e_cmp] == e_key[:e_cmp]:
                    found_idx = j
                    break
        else:
            # Image-only user message with no text: only match immediate same-role entry
            for j in range(cursor, min(n_entries, cursor + 3)):
                if entries[j][0] == role:
                    found_idx = j
                    break

        if found_idx is not None:
            item["timestamp"] = entries[found_idx][1]
            cursor = found_idx + 1
            matched += 1
    return matched
