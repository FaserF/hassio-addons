"""Atomic directory swap with staging validation and single rollback backup."""

from __future__ import annotations

import errno
import json
import logging
import os
import shutil
import zipfile
from pathlib import Path

_LOGGER = logging.getLogger(__name__)


def _move_dir_safe(src: Path, dst: Path) -> None:
    """Replace dst with src atomically, falling back to copy+replace on EXDEV."""
    try:
        os.replace(src, dst)
    except OSError as exc:
        if exc.errno != errno.EXDEV:
            raise
        tmp_dst = dst.with_name(f".{dst.name}.xdev-tmp")
        if tmp_dst.is_symlink() or tmp_dst.is_file():
            tmp_dst.unlink()
        elif tmp_dst.exists():
            shutil.rmtree(tmp_dst)
        shutil.copytree(src, tmp_dst, symlinks=True)
        try:
            os.replace(tmp_dst, dst)
        except OSError:
            shutil.rmtree(tmp_dst, ignore_errors=True)
            raise
        shutil.rmtree(src)


def _resolve_symlink_target(target_dir: Path) -> Path:
    """Resolve symlinked target_dir so swaps update the real dir and preserve the link."""
    if target_dir.is_symlink():
        return target_dir.resolve(strict=False)
    return target_dir


def is_owned_integration(target_dir: Path, *, owner: str = "faserf") -> bool:
    """Return True if target_dir does not exist or belongs to the expected owner."""
    if not target_dir.is_dir():
        return True
    manifest_path = target_dir / "manifest.json"
    if not manifest_path.is_file():
        return True
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return False
    if not isinstance(data, dict):
        return False
    owner_low = owner.lower()
    codeowners = data.get("codeowners") or []
    if isinstance(codeowners, list) and any(
        owner_low in str(item).lower() for item in codeowners
    ):
        return True
    docs = str(data.get("documentation") or "").lower()
    return f"github.com/{owner_low}/" in docs


def extract_zip_safe(zip_path: Path, stage_dir: Path) -> Path:
    """Safely extract a zip archive rejecting path traversal (Zip Slip)."""
    if stage_dir.exists():
        shutil.rmtree(stage_dir)
    stage_dir.mkdir(parents=True, exist_ok=True)
    root = stage_dir.resolve()
    with zipfile.ZipFile(zip_path, "r") as zf:
        for member in zf.infolist():
            target = (root / member.filename).resolve()
            if not str(target).startswith(str(root) + os.sep) and target != root:
                raise ValueError(f"Unsafe zip entry path: {member.filename}")
        zf.extractall(root)
    return root


def atomic_swap_dir(
    target_dir: Path,
    staged_new_dir: Path,
    rollback_dir: Path,
) -> None:
    """Atomically replace target_dir with staged_new_dir keeping one rollback copy."""
    if not staged_new_dir.is_dir():
        raise FileNotFoundError(f"Staged directory missing: {staged_new_dir}")
    effective_target = _resolve_symlink_target(target_dir)
    effective_target.parent.mkdir(parents=True, exist_ok=True)
    rollback_dir.parent.mkdir(parents=True, exist_ok=True)

    had_target = effective_target.exists()
    prev_backup = rollback_dir.with_name(f"{rollback_dir.name}.prev")

    if rollback_dir.exists():
        if prev_backup.exists():
            shutil.rmtree(prev_backup)
        _move_dir_safe(rollback_dir, prev_backup)

    if had_target:
        _move_dir_safe(effective_target, rollback_dir)
    try:
        _move_dir_safe(staged_new_dir, effective_target)
    except OSError:
        if had_target and rollback_dir.exists() and not effective_target.exists():
            _move_dir_safe(rollback_dir, effective_target)
        raise
    else:
        if prev_backup.exists():
            shutil.rmtree(prev_backup, ignore_errors=True)


def rollback_dir_swap(target_dir: Path, rollback_dir: Path) -> bool:
    """Restore rollback_dir over target_dir if a rollback backup exists."""
    if not rollback_dir.is_dir():
        return False
    effective_target = _resolve_symlink_target(target_dir)
    failed_copy = effective_target.with_name(f"{effective_target.name}.failed")
    if failed_copy.exists():
        shutil.rmtree(failed_copy, ignore_errors=True)
    if effective_target.exists():
        _move_dir_safe(effective_target, failed_copy)
    try:
        _move_dir_safe(rollback_dir, effective_target)
    except OSError as exc:
        _LOGGER.error("Rollback failed for %s: %s", effective_target, exc)
        if failed_copy.exists() and not effective_target.exists():
            _move_dir_safe(failed_copy, effective_target)
        raise
    shutil.rmtree(failed_copy, ignore_errors=True)
    return True
