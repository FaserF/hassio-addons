"""Tests for Jules worktree-to-Draft-PR pipeline and isolated sandbox verifier."""

from __future__ import annotations

import asyncio
import json
import subprocess
import sys
from pathlib import Path

_MOBILE_DIR = Path(__file__).resolve().parent
if str(_MOBILE_DIR) not in sys.path:
    sys.path.insert(0, str(_MOBILE_DIR))

from scrum_jules import (  # noqa: E402
    build_draft_pr_body,
    cleanup_worktree,
    create_draft_pr,
    create_or_reuse_worktree,
)
from scrum_sandbox import detect_sandbox_type, run_sandbox_verification  # noqa: E402


def _init_repo(path: Path) -> None:
    path.mkdir(parents=True, exist_ok=True)
    subprocess.run(["git", "init", "-b", "main"], cwd=str(path), check=True, capture_output=True)
    subprocess.run(["git", "config", "user.email", "bot@example.com"], cwd=str(path), check=True)
    subprocess.run(["git", "config", "user.name", "Bot"], cwd=str(path), check=True)
    (path / "README.md").write_text("# Demo\n", encoding="utf-8")
    subprocess.run(["git", "add", "README.md"], cwd=str(path), check=True)
    subprocess.run(["git", "commit", "-m", "init"], cwd=str(path), check=True, capture_output=True)


def test_worktree_lifecycle_and_safety_guards(tmp_path: Path) -> None:
    repo = tmp_path / "repo"
    _init_repo(repo)

    async def _run() -> None:
        wt1 = await create_or_reuse_worktree(repo, "scr_ABC123")
        assert wt1["ok"] is True and wt1["branch_name"] == "scrum/scr_abc123"
        assert Path(wt1["worktree_path"]).is_dir()

        wt2 = await create_or_reuse_worktree(repo, "scr_ABC123")
        assert wt2["ok"] is True and wt2["reused"] is True

        blocked = await create_draft_pr(wt1["worktree_path"], "main", "bad", "body")
        assert blocked["ok"] is False and "refusing_unsafe_branch" in blocked["error"]

        body = build_draft_pr_body(
            {
                "task_id": "scr_ABC123",
                "resolved_executor": "paseo",
                "progress_summary": "token ghp_12345678901234567890",
            },
            {"checks": [{"name": "ruff", "ok": True}]},
            {"target": "ha_dev", "status": "passed", "duration_s": 1.2, "log_tail": "ok"},
        )
        assert "<!-- agy-scrum-id: scr_ABC123 -->" in body
        assert "ghp_" not in body
        assert "Never" in body or "never auto-merged" in body

        cln = await cleanup_worktree(repo, wt1["worktree_path"], delete_branch=True, branch_name=wt1["branch_name"])
        assert cln["ok"] is True
        assert not Path(wt1["worktree_path"]).exists()

    asyncio.run(_run())


def test_sandbox_detection_and_ha_manifest_validation(tmp_path: Path) -> None:
    ha_repo = tmp_path / "ha_app"
    mf_dir = ha_repo / "custom_components" / "demo"
    mf_dir.mkdir(parents=True)
    (mf_dir / "manifest.json").write_text(json.dumps({"domain": "demo", "name": "Demo"}), encoding="utf-8")
    assert detect_sandbox_type(ha_repo) == "ha_integration"

    dk_repo = tmp_path / "dk_app"
    dk_repo.mkdir()
    (dk_repo / "Dockerfile").write_text("FROM scratch\n", encoding="utf-8")
    assert detect_sandbox_type(dk_repo) == "docker_web"

    plain = tmp_path / "plain"
    plain.mkdir()
    assert detect_sandbox_type(plain) == "none"

    async def _run() -> None:
        res = await run_sandbox_verification(plain, "scr_1")
        assert res["target"] == "none" and res["status"] == "skipped"

    asyncio.run(_run())
