"""Git status, diff, stage and discard helpers scoped strictly to the active workspace."""

from __future__ import annotations

import asyncio
from pathlib import Path
from typing import Any


async def _run_git(cwd: Path, *args: str, timeout: float = 10.0) -> tuple[int, str, str]:
    proc = await asyncio.create_subprocess_exec(
        "git",
        *args,
        cwd=str(cwd),
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE,
    )
    out_b, err_b = await asyncio.wait_for(proc.communicate(), timeout=timeout)
    return (
        proc.returncode or 0,
        (out_b or b"").decode("utf-8", errors="replace"),
        (err_b or b"").decode("utf-8", errors="replace"),
    )


def _safe_target(cwd: Path, rel_path: str) -> tuple[str, Path]:
    clean = (rel_path or "").strip().lstrip("/")
    if not clean or ".." in Path(clean).parts:
        raise ValueError("Invalid relative file path")
    root = cwd.resolve()
    resolved = (root / clean).resolve()
    if not resolved.is_relative_to(root) or resolved == root:
        raise ValueError("Path outside workspace")
    return clean, resolved


def _safe_rel_path(cwd: Path, rel_path: str) -> str:
    clean, _ = _safe_target(cwd, rel_path)
    return clean


async def git_status(cwd: Path) -> dict[str, Any]:
    if not cwd.is_dir():
        return {"ok": False, "is_repo": False, "files": [], "branch": ""}
    rc, _, _ = await _run_git(cwd, "rev-parse", "--is-inside-work-tree")
    if rc != 0:
        return {"ok": True, "is_repo": False, "files": [], "branch": ""}

    _, br_out, _ = await _run_git(cwd, "rev-parse", "--abbrev-ref", "HEAD")
    _, st_out, _ = await _run_git(cwd, "status", "--porcelain=v1", "-uall")
    files: list[dict[str, Any]] = []
    for line in st_out.splitlines():
        if len(line) < 4:
            continue
        idx = line[0]
        wt = line[1]
        path = line[3:].strip()
        if " -> " in path:
            path = path.split(" -> ", 1)[1].strip()
        files.append(
            {
                "path": path,
                "index": idx,
                "working": wt,
                "staged": idx not in (" ", "?"),
                "untracked": idx == "?" and wt == "?",
            }
        )
    return {"ok": True, "is_repo": True, "branch": br_out.strip(), "files": files}


async def git_diff(cwd: Path, rel_path: str = "", staged: bool = False) -> dict[str, Any]:
    args = ["diff"]
    if staged:
        args.append("--cached")
    if rel_path:
        clean = _safe_rel_path(cwd, rel_path)
        args.extend(["--", clean])
    rc, out, err = await _run_git(cwd, *args, timeout=15.0)
    if rc != 0:
        return {"ok": False, "error": err.strip() or "git diff failed", "diff": ""}
    if not out and rel_path and not staged:
        _, target = _safe_target(cwd, rel_path)
        if target.is_file() and target.stat().st_size <= 262144:
            try:
                txt = target.read_text(encoding="utf-8", errors="replace")
                lines = "\n".join(f"+{ln}" for ln in txt.splitlines())
                out = f"--- /dev/null\n+++ b/{rel_path}\n@@ -0,0 +1,{len(txt.splitlines())} @@\n{lines}"
            except OSError:
                pass
    return {"ok": True, "diff": out[:250000]}


async def git_stage(cwd: Path, rel_path: str, unstage: bool = False) -> dict[str, Any]:
    clean = _safe_rel_path(cwd, rel_path)
    args = ["reset", "HEAD", "--", clean] if unstage else ["add", "--", clean]
    rc, _, err = await _run_git(cwd, *args)
    return {"ok": rc == 0, "error": err.strip() if rc != 0 else ""}


async def git_discard(cwd: Path, rel_path: str) -> dict[str, Any]:
    clean, target = _safe_target(cwd, rel_path)
    _, st_out, _ = await _run_git(cwd, "status", "--porcelain=v1", "--", clean)
    if st_out.startswith("??"):
        if target.is_file():
            target.unlink(missing_ok=True)
        return {"ok": True}
    rc, _, err = await _run_git(cwd, "checkout", "--", clean)
    return {"ok": rc == 0, "error": err.strip() if rc != 0 else ""}
