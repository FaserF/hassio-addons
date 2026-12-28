"""Google Jules-style autonomous git worktree -> test -> sandbox -> Draft PR pipeline."""

from __future__ import annotations

import asyncio
import logging
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any

from scrum_router import redact_for_github

logger = logging.getLogger("antigravity.scrum_jules")

_WORKTREE_LOCKS: dict[str, asyncio.Lock] = {}
_SLUG_RE = re.compile(r"[^a-zA-Z0-9._-]+")


def _get_lock(key: str) -> asyncio.Lock:
    lock = _WORKTREE_LOCKS.get(key)
    if lock is None:
        lock = asyncio.Lock()
        _WORKTREE_LOCKS[key] = lock
    return lock


def _safe_slug(task_id: str) -> str:
    return _SLUG_RE.sub("-", str(task_id or "task")).strip("-").lower()[:48] or "task"


def _gh_bin() -> str:
    return "/usr/bin/gh" if Path("/usr/bin/gh").exists() else (shutil.which("gh") or "gh")


def _run(cmd: list[str], cwd: Path, *, timeout: int = 120) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        cmd,
        cwd=str(cwd),
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=timeout,
        check=False,
    )


def worktree_path_for(repo_path: str | Path, task_id: str) -> Path:
    return Path(repo_path) / ".worktrees" / f"scrum-{_safe_slug(task_id)}"


def branch_name_for(task_id: str) -> str:
    return f"scrum/{_safe_slug(task_id)}"


def detect_default_branch(repo_path: Path) -> str:
    """Resolve repository default branch without hardcoding main/master."""
    res = _run(["git", "symbolic-ref", "--short", "refs/remotes/origin/HEAD"], repo_path, timeout=10)
    if res.returncode == 0 and "/" in res.stdout.strip():
        return res.stdout.strip().split("/", 1)[1]
    for candidate in ("main", "master"):
        chk = _run(["git", "show-ref", "--verify", f"refs/heads/{candidate}"], repo_path, timeout=10)
        if chk.returncode == 0:
            return candidate
    cur = _run(["git", "rev-parse", "--abbrev-ref", "HEAD"], repo_path, timeout=10)
    return cur.stdout.strip() or "main"


async def create_or_reuse_worktree(
    repo_path: str | Path,
    task_id: str,
    *,
    base_branch: str = "",
) -> dict[str, Any]:
    """Create or reuse an isolated git worktree on branch scrum/<task_id>."""
    repo = Path(repo_path).resolve()
    if not (repo / ".git").exists():
        return {"ok": False, "error": f"not_a_git_repo:{repo}"}
    branch = branch_name_for(task_id)
    wt = worktree_path_for(repo, task_id)
    lock = _get_lock(f"{repo}:{branch}")
    async with lock:
        if (wt / ".git").exists():
            return {"ok": True, "worktree_path": str(wt), "branch_name": branch, "reused": True}
        wt.parent.mkdir(parents=True, exist_ok=True)
        base = base_branch.strip() or await asyncio.to_thread(detect_default_branch, repo)
        chk = await asyncio.to_thread(_run, ["git", "show-ref", "--verify", f"refs/heads/{branch}"], repo, timeout=10)
        if chk.returncode == 0:
            cmd = ["git", "worktree", "add", str(wt), branch]
        else:
            cmd = ["git", "worktree", "add", "-b", branch, str(wt), base]
        res = await asyncio.to_thread(_run, cmd, repo, timeout=30)
        if res.returncode != 0:
            return {"ok": False, "error": (res.stderr or res.stdout)[:300]}
        return {"ok": True, "worktree_path": str(wt), "branch_name": branch, "base_branch": base, "reused": False}


async def cleanup_worktree(
    repo_path: str | Path,
    worktree_path: str | Path,
    *,
    delete_branch: bool = False,
    branch_name: str = "",
) -> dict[str, Any]:
    """Safely remove a task worktree and prune stale git metadata."""
    repo = Path(repo_path).resolve()
    wt = Path(worktree_path)
    if wt.exists():
        res = await asyncio.to_thread(_run, ["git", "worktree", "remove", "--force", str(wt)], repo, timeout=20)
        if res.returncode != 0:
            logger.warning("git worktree remove failed for %s: %s", wt, res.stderr[:200])
    await asyncio.to_thread(_run, ["git", "worktree", "prune"], repo, timeout=15)
    if delete_branch and branch_name and branch_name.startswith("scrum/"):
        await asyncio.to_thread(_run, ["git", "branch", "-D", branch_name], repo, timeout=10)
    return {"ok": True}


def run_worktree_checks(worktree_path: str | Path, *, timeout_s: int = 180) -> dict[str, Any]:
    """Run targeted lint and unit checks inside the isolated worktree."""
    wt = Path(worktree_path)
    checks: list[dict[str, Any]] = []
    if (wt / "pyproject.toml").exists() or list(wt.glob("*.py")):
        if shutil.which("ruff"):
            r = _run(["ruff", "check", "."], wt, timeout=min(60, timeout_s))
            checks.append({"name": "ruff", "ok": r.returncode == 0, "tail": (r.stdout + r.stderr)[-600:]})
        py_test = (
            "/opt/ha-dev-venv/bin/pytest" if Path("/opt/ha-dev-venv/bin/pytest").exists() else shutil.which("pytest")
        )
        if py_test and (wt / "tests").is_dir():
            r = _run([py_test, "-q", "--maxfail=3"], wt, timeout=timeout_s)
            checks.append({"name": "pytest", "ok": r.returncode == 0, "tail": (r.stdout + r.stderr)[-800:]})
    if (wt / "package.json").exists() and shutil.which("npm"):
        pkg = (wt / "package.json").read_text(encoding="utf-8", errors="ignore")
        if '"test"' in pkg:
            r = _run(["npm", "test", "--", "--run"], wt, timeout=timeout_s)
            checks.append({"name": "npm_test", "ok": r.returncode == 0, "tail": (r.stdout + r.stderr)[-800:]})
    all_ok = all(c["ok"] for c in checks) if checks else True
    return {"ok": all_ok, "checks": checks}


def build_draft_pr_body(
    task: dict[str, Any],
    check_results: dict[str, Any] | None = None,
    sandbox_evidence: dict[str, Any] | None = None,
) -> str:
    """Build a sanitized Draft PR body with canonical scrum ID marker and verification evidence."""
    tid = str(task.get("task_id") or "")
    lines = [
        f"<!-- agy-scrum-id: {tid} -->",
        "## Autonomous Draft PR",
        f"- **Scrum Task:** `{tid}`",
        f"- **Executor:** `{task.get('resolved_executor') or task.get('executor') or 'auto'}`",
        "",
        redact_for_github(str(task.get("progress_summary") or task.get("prompt") or "")[:1200]),
    ]
    if check_results and check_results.get("checks"):
        lines.extend(["", "### Automated Checks"])
        for c in check_results["checks"]:
            badge = "PASS" if c.get("ok") else "FAIL"
            lines.append(f"- **{c.get('name')}:** `{badge}`")
    if sandbox_evidence and sandbox_evidence.get("status"):
        lines.extend(["", "### Sandbox Verification"])
        lines.append(f"- **Target:** `{sandbox_evidence.get('target', 'unknown')}`")
        lines.append(f"- **Status:** `{sandbox_evidence.get('status')}` ({sandbox_evidence.get('duration_s', 0)}s)")
        if sandbox_evidence.get("log_tail"):
            tail = redact_for_github(str(sandbox_evidence["log_tail"])[-600:])
            lines.extend(["```text", tail, "```"])
    lines.extend(["", "_Opened as Draft PR — never auto-merged to main._"])
    return "\n".join(lines)


async def create_draft_pr(
    worktree_path: str | Path,
    branch_name: str,
    title: str,
    body: str,
    *,
    base_branch: str = "",
) -> dict[str, Any]:
    """Push branch (never force-push, never main/master) and open a GitHub Draft PR."""
    if branch_name in ("main", "master") or not branch_name.startswith("scrum/"):
        return {"ok": False, "error": f"refusing_unsafe_branch:{branch_name}"}
    wt = Path(worktree_path)
    push = await asyncio.to_thread(_run, ["git", "push", "-u", "origin", branch_name], wt, timeout=60)
    if push.returncode != 0:
        return {"ok": False, "error": f"push_failed:{(push.stderr or push.stdout)[:240]}"}
    cmd = [_gh_bin(), "pr", "create", "--draft", "--head", branch_name, "--title", title[:120], "--body", body]
    if base_branch:
        cmd.extend(["--base", base_branch])
    res = await asyncio.to_thread(_run, cmd, wt, timeout=45)
    if res.returncode != 0:
        return {"ok": False, "error": f"pr_create_failed:{(res.stderr or res.stdout)[:240]}"}
    pr_url = res.stdout.strip().splitlines()[-1].strip() if res.stdout.strip() else ""
    pr_num_m = re.search(r"/pull/(\d+)", pr_url)
    return {
        "ok": True,
        "pr_url": pr_url,
        "pr_number": int(pr_num_m.group(1)) if pr_num_m else None,
        "branch_name": branch_name,
    }
