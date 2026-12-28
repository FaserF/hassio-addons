"""Opt-in dynamic sync of FaserF/repo-template Antigravity rules & skills."""

from __future__ import annotations

import json
import logging
import os
import shutil
import subprocess
import time
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

logger = logging.getLogger("antigravity.repo_template_sync")

DEFAULT_REPO_URL = "https://github.com/FaserF/repo-template.git"
DEFAULT_BRANCH = "main"
MANIFEST_NAME = ".repo-template-managed.json"
CACHE_SUBPATH = Path("cache") / "repo-template"
GIT_TIMEOUT_SEC = 45
GIT_MAX_RETRIES = 3


def _parse_bool(value: Any) -> bool:
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in {"1", "true", "yes", "on"}
    return False


def _load_options(options_file: Path | None = None) -> dict[str, Any]:
    path = options_file or Path(os.environ.get("AGY_OPTIONS_FILE", "/data/options.json"))
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError) as exc:
        logger.debug("Could not read options file %s: %s", path, exc)
        return {}


def resolve_sync_config(
    *,
    options_file: Path | None = None,
    gemini_dir: Path | None = None,
) -> dict[str, Any]:
    """Resolve effective opt-in sync settings from env vars and add-on options."""
    opts = _load_options(options_file)
    env_enabled = os.environ.get("SYNC_REPO_TEMPLATE_AGY") or os.environ.get("AGY_SYNC_REPO_TEMPLATE")
    enabled = _parse_bool(env_enabled) if env_enabled is not None else _parse_bool(opts.get("sync_repo_template_agy"))
    repo_url = (
        os.environ.get("REPO_TEMPLATE_URL") or str(opts.get("repo_template_url") or "") or DEFAULT_REPO_URL
    ).strip()
    branch = (
        os.environ.get("REPO_TEMPLATE_BRANCH") or str(opts.get("repo_template_branch") or "") or DEFAULT_BRANCH
    ).strip()
    base = gemini_dir or Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini"))
    return {
        "enabled": enabled,
        "repo_url": repo_url,
        "branch": branch,
        "config_dir": base / "config",
    }


def _read_manifest(manifest_path: Path) -> dict[str, Any]:
    if not manifest_path.is_file():
        return {"rules": [], "skills": [], "commit": "", "synced_at": ""}
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {"rules": [], "skills": []}
    except (OSError, json.JSONDecodeError) as exc:
        logger.warning("Ignoring unreadable template manifest %s: %s", manifest_path, exc)
        return {"rules": [], "skills": []}


def _write_manifest(manifest_path: Path, payload: dict[str, Any]) -> None:
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    tmp = manifest_path.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(payload, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    tmp.replace(manifest_path)


def _prune_stale_git_locks(repo_dir: Path, *, max_age_sec: float = GIT_TIMEOUT_SEC * 2) -> list[Path]:
    git_dir = repo_dir / ".git"
    if not git_dir.is_dir():
        return []
    now = time.time()
    removed: list[Path] = []
    for lock_path in git_dir.rglob("*.lock"):
        try:
            if now - lock_path.stat().st_mtime >= max_age_sec:
                lock_path.unlink(missing_ok=True)
                removed.append(lock_path)
                logger.info("Removed stale git lock %s", lock_path)
        except OSError as exc:
            logger.debug("Could not inspect/remove git lock %s: %s", lock_path, exc)
    return removed


def _run_git(args: list[str], *, cwd: Path | None = None) -> subprocess.CompletedProcess[str]:
    env = dict(os.environ)
    env["GIT_TERMINAL_PROMPT"] = "0"
    last_exc: Exception | None = None
    for attempt in range(1, GIT_MAX_RETRIES + 1):
        if cwd is not None and attempt == 1:
            _prune_stale_git_locks(cwd)
        try:
            proc = subprocess.run(
                ["git", *args],
                cwd=str(cwd) if cwd else None,
                capture_output=True,
                text=True,
                timeout=GIT_TIMEOUT_SEC,
                env=env,
                check=False,
            )
            if proc.returncode == 0:
                return proc
            stderr = proc.stderr.strip() or proc.stdout.strip() or f"git exited {proc.returncode}"
            if cwd is not None and "cannot lock ref" in stderr.lower():
                _prune_stale_git_locks(cwd, max_age_sec=0.0)
            last_exc = RuntimeError(stderr)
        except (OSError, subprocess.TimeoutExpired) as exc:
            last_exc = exc
        if attempt < GIT_MAX_RETRIES:
            time.sleep(min(2.0 * attempt, 5.0))
    raise RuntimeError(f"git {' '.join(args[:3])} failed after {GIT_MAX_RETRIES} attempts: {last_exc}") from last_exc


def _sanitize_rule_frontmatter(rule_path: Path) -> bool:
    """Flatten YAML sequence values on scalar frontmatter keys to avoid !!seq unmarshal errors."""
    try:
        text = rule_path.read_text(encoding="utf-8", errors="replace").replace("\r\n", "\n")
    except OSError:
        return False
    if not text.startswith("---\n"):
        return False
    end_idx = text.find("\n---", 4)
    if end_idx == -1:
        return False
    header = text[4:end_idx].split("\n")
    body = text[end_idx + 4 :]
    scalar_keys = {"trigger", "description", "globs", "glob", "paths", "name", "alwaysApply"}
    changed = False
    out: list[str] = []
    i = 0
    while i < len(header):
        raw = header[i]
        if ":" in raw and not raw.startswith((" ", "\t", "-")):
            k, v = raw.split(":", 1)
            kc, vc = k.strip(), v.strip()
            if kc in scalar_keys and vc.startswith("[") and vc.endswith("]"):
                items = [x.strip().strip("\"'") for x in vc[1:-1].split(",") if x.strip()]
                out.append(f'{kc}: "{", ".join(items)}"')
                changed = True
                i += 1
                continue
            if kc in scalar_keys and not vc:
                j = i + 1
                items = []
                while j < len(header) and (header[j].startswith((" ", "\t")) or header[j].strip().startswith("- ")):
                    sub = header[j].strip()
                    if sub.startswith("- "):
                        items.append(sub[2:].strip().strip("\"'"))
                    j += 1
                if items:
                    out.append(f'{kc}: "{", ".join(items)}"')
                    changed = True
                    i = j
                    continue
        out.append(raw)
        i += 1
    if changed:
        rule_path.write_text("---\n" + "\n".join(out) + "\n---" + body, encoding="utf-8")
        logger.info("Sanitized invalid YAML sequence frontmatter in %s", rule_path.name)
    return changed


def _remove_managed_items(config_dir: Path, rules: set[str], skills: set[str]) -> tuple[list[str], list[str]]:
    removed_rules: list[str] = []
    removed_skills: list[str] = []
    for name in sorted(rules):
        target = config_dir / "rules" / name
        if target.is_file() or target.is_symlink():
            target.unlink()
            removed_rules.append(name)
    for name in sorted(skills):
        target = config_dir / "skills" / name
        if target.is_dir() or target.is_symlink():
            if target.is_symlink():
                target.unlink()
            else:
                shutil.rmtree(target)
            removed_skills.append(name)
    return removed_rules, removed_skills


def _copy_skill_atomic(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    tmp = dst.parent / f".{dst.name}.tmp-{os.getpid()}"
    if tmp.exists():
        shutil.rmtree(tmp)
    shutil.copytree(src, tmp, symlinks=False)
    if dst.exists() or dst.is_symlink():
        if dst.is_symlink():
            dst.unlink()
        else:
            shutil.rmtree(dst)
    tmp.replace(dst)


def cleanup_repo_template_agy(config_dir: Path) -> dict[str, Any]:
    """Remove only previously synced repo-template rules, skills, cache, and manifest."""
    manifest_path = config_dir / MANIFEST_NAME
    prev = _read_manifest(manifest_path)
    prev_rules = set(prev.get("rules") or [])
    prev_skills = set(prev.get("skills") or [])
    removed_rules, removed_skills = _remove_managed_items(config_dir, prev_rules, prev_skills)
    cache_dir = config_dir / CACHE_SUBPATH
    if cache_dir.exists():
        shutil.rmtree(cache_dir, ignore_errors=True)
    if manifest_path.is_file():
        manifest_path.unlink()
    return {
        "ok": True,
        "enabled": False,
        "action": "cleaned",
        "removed_rules": removed_rules,
        "removed_skills": removed_skills,
    }


def sync_repo_template_agy(
    *,
    enabled: bool | None = None,
    repo_url: str | None = None,
    branch: str | None = None,
    gemini_dir: Path | None = None,
    options_file: Path | None = None,
    force: bool = False,
) -> dict[str, Any]:
    """Sync FaserF/repo-template .agents/{rules,skills} as authoritative SSoT."""
    cfg = resolve_sync_config(options_file=options_file, gemini_dir=gemini_dir)
    is_enabled = cfg["enabled"] if enabled is None else enabled
    url = (repo_url or cfg["repo_url"]).strip()
    ref = (branch or cfg["branch"]).strip()
    config_dir: Path = cfg["config_dir"]
    if not is_enabled:
        return cleanup_repo_template_agy(config_dir)

    cache_dir = config_dir / CACHE_SUBPATH
    manifest_path = config_dir / MANIFEST_NAME
    prev = _read_manifest(manifest_path)
    warning: str | None = None

    try:
        if (cache_dir / ".git").is_dir():
            _run_git(["fetch", "--depth", "1", "origin", ref], cwd=cache_dir)
            _run_git(["reset", "--hard", "FETCH_HEAD"], cwd=cache_dir)
        else:
            cache_dir.parent.mkdir(parents=True, exist_ok=True)
            if cache_dir.exists():
                shutil.rmtree(cache_dir)
            _run_git(["clone", "--depth", "1", "--single-branch", "--branch", ref, url, str(cache_dir)])
    except RuntimeError as exc:
        if not (cache_dir / ".agents").is_dir():
            logger.warning("repo-template sync failed with no cached fallback: %s", exc)
            return {"ok": False, "enabled": True, "error": str(exc), "repo_url": url, "branch": ref}
        warning = f"Using cached repo-template after fetch error: {exc}"
        logger.warning("%s", warning)

    commit = _run_git(["rev-parse", "HEAD"], cwd=cache_dir).stdout.strip()
    rules_src = cache_dir / ".agents" / "rules"
    skills_src = cache_dir / ".agents" / "skills"
    rules_dst = config_dir / "rules"
    skills_dst = config_dir / "skills"
    rules_dst.mkdir(parents=True, exist_ok=True)
    skills_dst.mkdir(parents=True, exist_ok=True)

    new_rules: list[str] = []
    if rules_src.is_dir():
        for rule_file in sorted(rules_src.glob("*.md")):
            if rule_file.is_file():
                dst = rules_dst / rule_file.name
                shutil.copy2(rule_file, dst)
                _sanitize_rule_frontmatter(dst)
                new_rules.append(rule_file.name)

    new_skills: list[str] = []
    if skills_src.is_dir():
        for skill_dir in sorted(skills_src.iterdir()):
            if skill_dir.is_dir() and (skill_dir / "SKILL.md").is_file():
                _copy_skill_atomic(skill_dir, skills_dst / skill_dir.name)
                new_skills.append(skill_dir.name)

    removed_rules, removed_skills = _remove_managed_items(
        config_dir,
        set(prev.get("rules") or []) - set(new_rules),
        set(prev.get("skills") or []) - set(new_skills),
    )

    synced_at = datetime.now(UTC).isoformat()
    payload: dict[str, Any] = {
        "ok": True,
        "enabled": True,
        "repo_url": url,
        "branch": ref,
        "commit": commit,
        "synced_at": synced_at,
        "rules": new_rules,
        "skills": new_skills,
        "removed_rules": removed_rules,
        "removed_skills": removed_skills,
        "forced": force,
    }
    if warning:
        payload["warning"] = warning
    _write_manifest(
        manifest_path,
        {
            "repo_url": url,
            "branch": ref,
            "commit": commit,
            "synced_at": synced_at,
            "rules": new_rules,
            "skills": new_skills,
        },
    )
    return payload


def get_sync_status(*, gemini_dir: Path | None = None, options_file: Path | None = None) -> dict[str, Any]:
    """Return current opt-in state and last synced manifest metadata."""
    cfg = resolve_sync_config(options_file=options_file, gemini_dir=gemini_dir)
    manifest = _read_manifest(cfg["config_dir"] / MANIFEST_NAME)
    return {
        "ok": True,
        "enabled": cfg["enabled"],
        "repo_url": cfg["repo_url"],
        "branch": cfg["branch"],
        "cache_dir": str(cfg["config_dir"] / CACHE_SUBPATH),
        "commit": manifest.get("commit", ""),
        "synced_at": manifest.get("synced_at", ""),
        "rules": manifest.get("rules", []),
        "skills": manifest.get("skills", []),
    }


def main() -> int:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")
    res = sync_repo_template_agy()
    print(json.dumps(res, indent=2))
    return 0 if res.get("ok") else 1


if __name__ == "__main__":
    raise SystemExit(main())
