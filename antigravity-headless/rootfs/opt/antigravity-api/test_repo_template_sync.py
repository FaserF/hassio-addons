"""Unit tests for opt-in dynamic FaserF/repo-template Antigravity sync."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest
from repo_template_sync import get_sync_status, sync_repo_template_agy


def _git(repo: Path, *args: str) -> None:
    subprocess.run(
        ["git", *args],
        cwd=str(repo),
        check=True,
        capture_output=True,
        text=True,
        env={
            "GIT_AUTHOR_NAME": "test",
            "GIT_AUTHOR_EMAIL": "test@example.com",
            "GIT_COMMITTER_NAME": "test",
            "GIT_COMMITTER_EMAIL": "test@example.com",
            "PATH": "/usr/local/bin:/usr/bin:/bin",
        },
    )


def _init_template_repo(tmp_path: Path) -> Path:
    repo = tmp_path / "upstream-template"
    (repo / ".agents" / "rules").mkdir(parents=True)
    (repo / ".agents" / "skills" / "prompt-playbooks").mkdir(parents=True)
    (repo / "prompts").mkdir(parents=True)
    (repo / ".agents" / "rules" / "repo-template-standards.md").write_text("v1 rule\n", encoding="utf-8")
    (repo / ".agents" / "skills" / "prompt-playbooks" / "SKILL.md").write_text("# v1 skill\n", encoding="utf-8")
    (repo / "prompts" / "README.md").write_text("# playbooks\n", encoding="utf-8")
    _git(repo, "init", "-b", "main")
    _git(repo, "add", ".")
    _git(repo, "commit", "-m", "initial")
    return repo


def test_sync_overwrites_collision_and_tracks_manifest(tmp_path: Path) -> None:
    repo = _init_template_repo(tmp_path)
    gemini_dir = tmp_path / ".gemini"
    existing_rule = gemini_dir / "config" / "rules" / "repo-template-standards.md"
    existing_rule.parent.mkdir(parents=True)
    existing_rule.write_text("old local rule\n", encoding="utf-8")
    user_skill = gemini_dir / "config" / "skills" / "custom-user-skill"
    user_skill.mkdir(parents=True)
    (user_skill / "SKILL.md").write_text("# keep me\n", encoding="utf-8")

    res = sync_repo_template_agy(
        enabled=True,
        repo_url=str(repo),
        branch="main",
        gemini_dir=gemini_dir,
    )
    assert res["ok"] is True
    assert existing_rule.read_text(encoding="utf-8") == "v1 rule\n"
    assert (gemini_dir / "config" / "skills" / "prompt-playbooks" / "SKILL.md").is_file()
    assert (user_skill / "SKILL.md").is_file()

    status = get_sync_status(gemini_dir=gemini_dir, options_file=tmp_path / "missing.json")
    assert status["rules"] == ["repo-template-standards.md"]
    assert status["skills"] == ["prompt-playbooks"]
    assert len(status["commit"]) == 40


def test_sync_adds_new_and_prunes_removed_items_dynamically(tmp_path: Path) -> None:
    repo = _init_template_repo(tmp_path)
    gemini_dir = tmp_path / ".gemini"
    sync_repo_template_agy(enabled=True, repo_url=str(repo), branch="main", gemini_dir=gemini_dir)

    # Add a new skill and remove the old one upstream
    new_skill = repo / ".agents" / "skills" / "repo-template-preflight"
    new_skill.mkdir(parents=True)
    (new_skill / "SKILL.md").write_text("# preflight\n", encoding="utf-8")
    old_skill = repo / ".agents" / "skills" / "prompt-playbooks" / "SKILL.md"
    old_skill.unlink()
    _git(repo, "add", "-A")
    _git(repo, "commit", "-m", "replace skill")

    res = sync_repo_template_agy(enabled=True, repo_url=str(repo), branch="main", gemini_dir=gemini_dir)
    assert res["ok"] is True
    assert res["skills"] == ["repo-template-preflight"]
    assert res["removed_skills"] == ["prompt-playbooks"]
    assert not (gemini_dir / "config" / "skills" / "prompt-playbooks").exists()
    assert (gemini_dir / "config" / "skills" / "repo-template-preflight" / "SKILL.md").is_file()


def test_opt_out_cleans_only_managed_items(tmp_path: Path) -> None:
    repo = _init_template_repo(tmp_path)
    gemini_dir = tmp_path / ".gemini"
    user_rule = gemini_dir / "config" / "rules" / "personal.md"
    user_rule.parent.mkdir(parents=True)
    user_rule.write_text("keep\n", encoding="utf-8")

    sync_repo_template_agy(enabled=True, repo_url=str(repo), branch="main", gemini_dir=gemini_dir)
    cleanup = sync_repo_template_agy(enabled=False, gemini_dir=gemini_dir)
    assert cleanup["ok"] is True
    assert cleanup["action"] == "cleaned"
    assert user_rule.is_file()
    assert not (gemini_dir / "config" / "rules" / "repo-template-standards.md").exists()
    assert not (gemini_dir / "config" / "skills" / "prompt-playbooks").exists()
    assert not (gemini_dir / "config" / ".repo-template-managed.json").exists()


def test_offline_fallback_uses_cached_repo(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    repo = _init_template_repo(tmp_path)
    gemini_dir = tmp_path / ".gemini"
    first = sync_repo_template_agy(enabled=True, repo_url=str(repo), branch="main", gemini_dir=gemini_dir)
    assert first["ok"] is True

    import repo_template_sync

    orig_run_git = repo_template_sync._run_git

    def fail_fetch(args: list[str], *, cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
        if args and args[0] == "fetch":
            raise RuntimeError("network unreachable")
        return orig_run_git(args, cwd=cwd)

    monkeypatch.setattr(repo_template_sync, "_run_git", fail_fetch)
    second = sync_repo_template_agy(enabled=True, repo_url=str(repo), branch="main", gemini_dir=gemini_dir)
    assert second["ok"] is True
    assert "warning" in second
