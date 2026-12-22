"""Automated remote backup & restore storage API for FaserF Android TV Launcher."""

from __future__ import annotations

import hashlib
import json
import re
import time
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from fastapi.responses import FileResponse

_SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9._-]{1,64}$")
_MAX_BACKUP_BYTES = 128 * 1024 * 1024


def _safe_id(raw: str) -> str:
    clean = raw.strip()
    if not _SAFE_ID_RE.match(clean):
        raise HTTPException(status_code=400, detail="Invalid backup/device identifier.")
    return clean


def build_backups_router(state: Any, get_user: Any, data_dir: Path) -> APIRouter:
    router = APIRouter(prefix="/api/v1/launcher/backups", tags=["launcher-backups"])
    user_auth = [Depends(get_user)]
    base_dir = data_dir / "launcher_backups"
    base_dir.mkdir(parents=True, exist_ok=True)
    max_count = max(1, int(state.options.get("launcher_backup_max_count") or 10))

    def _list_device(device_id: str) -> list[dict[str, Any]]:
        dev_dir = base_dir / _safe_id(device_id)
        if not dev_dir.is_dir():
            return []
        items: list[dict[str, Any]] = []
        for meta_path in sorted(dev_dir.glob("*.json"), reverse=True):
            try:
                meta = json.loads(meta_path.read_text(encoding="utf-8"))
                zip_path = dev_dir / f"{meta['backup_id']}.zip"
                if zip_path.is_file():
                    items.append(meta)
            except (OSError, ValueError, KeyError):
                continue
        items.sort(key=lambda x: int(x.get("created_at") or 0), reverse=True)
        return items

    @router.get("", dependencies=user_auth)
    async def list_backups(device_id: str = "default") -> dict[str, Any]:
        return {"device_id": _safe_id(device_id), "backups": _list_device(device_id)}

    @router.post("", dependencies=user_auth)
    async def upload_backup(
        device_id: str = Form("default"),
        app_version: str = Form(""),
        note: str = Form(""),
        archive: UploadFile = File(...),
    ) -> dict[str, Any]:
        dev = _safe_id(device_id)
        raw = await archive.read(_MAX_BACKUP_BYTES + 1)
        if not raw or len(raw) > _MAX_BACKUP_BYTES:
            raise HTTPException(status_code=413, detail="Backup archive empty or exceeds size limit.")
        now = int(time.time())
        now_ms = int(time.time() * 1000)
        sha256 = hashlib.sha256(raw).hexdigest()
        backup_id = f"{now_ms}_{sha256[:8]}"
        dev_dir = base_dir / dev
        dev_dir.mkdir(parents=True, exist_ok=True)
        (dev_dir / f"{backup_id}.zip").write_bytes(raw)
        meta = {
            "backup_id": backup_id,
            "device_id": dev,
            "created_at": now,
            "size_bytes": len(raw),
            "sha256": sha256,
            "app_version": app_version.strip(),
            "note": note.strip()[:200],
        }
        (dev_dir / f"{backup_id}.json").write_text(json.dumps(meta), encoding="utf-8")

        # Prune old snapshots beyond launcher_backup_max_count
        all_items = _list_device(dev)
        for stale in all_items[max_count:]:
            sid = stale.get("backup_id", "")
            (dev_dir / f"{sid}.zip").unlink(missing_ok=True)
            (dev_dir / f"{sid}.json").unlink(missing_ok=True)
        return {"ok": True, "backup": meta}

    @router.get("/latest", dependencies=user_auth)
    async def download_latest(device_id: str = "default") -> FileResponse:
        items = _list_device(device_id)
        if not items:
            raise HTTPException(status_code=404, detail="No backups found for device.")
        latest = items[0]
        zip_path = base_dir / _safe_id(device_id) / f"{latest['backup_id']}.zip"
        return FileResponse(zip_path, media_type="application/zip", filename=zip_path.name)

    @router.get("/{backup_id}", dependencies=user_auth)
    async def download_backup(backup_id: str, device_id: str = "default") -> FileResponse:
        bid = _safe_id(backup_id)
        zip_path = base_dir / _safe_id(device_id) / f"{bid}.zip"
        if not zip_path.is_file():
            raise HTTPException(status_code=404, detail="Backup not found.")
        return FileResponse(zip_path, media_type="application/zip", filename=zip_path.name)

    @router.delete("/{backup_id}", dependencies=user_auth)
    async def delete_backup(backup_id: str, device_id: str = "default") -> dict[str, Any]:
        bid = _safe_id(backup_id)
        dev_dir = base_dir / _safe_id(device_id)
        zip_path = dev_dir / f"{bid}.zip"
        meta_path = dev_dir / f"{bid}.json"
        existed = zip_path.is_file() or meta_path.is_file()
        zip_path.unlink(missing_ok=True)
        meta_path.unlink(missing_ok=True)
        if not existed:
            raise HTTPException(status_code=404, detail="Backup not found.")
        return {"ok": True, "deleted": bid}

    return router
