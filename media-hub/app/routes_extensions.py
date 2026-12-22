"""Extension store, repository management, settings, priority ordering, and upload routes."""

from __future__ import annotations

import asyncio
import ipaddress
import json
from typing import Any
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel


class ExtensionInstallRequest(BaseModel):
    id: str | None = None
    url: str | None = None
    approve_escalations: bool = True


class RepoAddRequest(BaseModel):
    url: str


class PriorityOrderRequest(BaseModel):
    area: str
    ordered_ids: list[str]


class ExtensionSettingsRequest(BaseModel):
    settings: dict[str, Any]


def _normalize_schema_field(raw: dict[str, Any], idx: int) -> dict[str, Any]:
    key = str(raw.get("key") or raw.get("name") or f"opt_{idx}")
    label = str(raw.get("label") or raw.get("title") or raw.get("name") or key)
    field_type = str(raw.get("type") or "text").lower()
    choices = raw.get("choices") or raw.get("options") or []
    return {
        "key": key,
        "label": label,
        "title": label,
        "type": field_type,
        "description": str(raw.get("description") or raw.get("subtitle") or ""),
        "default": raw.get("default"),
        "placeholder": str(raw.get("placeholder") or ""),
        "choices": choices if isinstance(choices, list) else [],
        "min": raw.get("min"),
        "max": raw.get("max"),
        "step": raw.get("step"),
    }


_MANIFEST_META_CACHE: dict[str, tuple[int, dict[str, Any]]] = {}


def _read_ext_manifest_meta(ext: Any) -> dict[str, Any]:
    raw: dict[str, Any] = {}
    manifest_path = ext.directory / "manifest.json"
    cache_key = str(manifest_path)
    mtime_ns = -1
    if manifest_path.is_file():
        try:
            mtime_ns = manifest_path.stat().st_mtime_ns
            cached = _MANIFEST_META_CACHE.get(cache_key)
            if cached and cached[0] == mtime_ns:
                return cached[1]
            loaded = json.loads(manifest_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                raw = loaded
        except (OSError, ValueError):
            raw = {}
    schema_raw = raw.get("settings") if isinstance(raw.get("settings"), list) else []
    schema = [_normalize_schema_field(x, i) for i, x in enumerate(schema_raw) if isinstance(x, dict)]
    icon_name = str(raw.get("icon") or "icon.png").strip().lstrip("/")
    icon_path = ext.directory / icon_name if icon_name and ".." not in icon_name else None
    has_icon = bool(icon_path and icon_path.is_file())
    perms_raw = raw.get("permissions") or raw.get("network") or getattr(ext.manifest, "network_hosts", []) or []
    perms = [str(p) for p in perms_raw] if isinstance(perms_raw, list) else []
    homepage = str(raw.get("homepage") or raw.get("repository") or raw.get("repo") or "").strip()
    repo_url = str(getattr(ext, "repo_url", "") or "").strip()
    meta = {
        "description": str(raw.get("description") or "").strip(),
        "homepage": homepage or repo_url,
        "repo_url": repo_url or homepage,
        "has_icon": has_icon,
        "icon_path": icon_path if has_icon else None,
        "permissions": perms,
        "settings_schema": schema,
        "settings_count": len(schema),
        "sha256": str(getattr(ext, "sha256", "") or ""),
    }
    if mtime_ns >= 0:
        _MANIFEST_META_CACHE[cache_key] = (mtime_ns, meta)
    return meta


def _enriched_extensions_summary(state: Any) -> list[dict[str, Any]]:
    items = state.extensions.list_extensions_summary()
    for item in items:
        ext = state.extensions.extensions.get(item.get("id"))
        if not ext:
            continue
        meta = _read_ext_manifest_meta(ext)
        item["description"] = meta["description"]
        item["homepage"] = meta["homepage"]
        item["repo_url"] = meta["repo_url"]
        item["has_icon"] = meta["has_icon"]
        item["permissions"] = meta["permissions"]
        item["settings_count"] = meta["settings_count"]
        item["settings"] = dict(getattr(ext, "settings", {}) or {})
        item["schema"] = meta["settings_schema"]
        item["sha256"] = meta["sha256"]
    return items


def build_extensions_router(state: Any, get_admin: Any) -> APIRouter:
    router = APIRouter()
    admin_auth = [Depends(get_admin)]

    @router.get("/api/v1/extensions", dependencies=admin_auth)
    async def list_extensions() -> dict[str, Any]:
        installed_ids = set(state.extensions.extensions.keys())
        available: list[dict[str, Any]] = []
        seen_avail: set[str] = set()
        for repo_url, repo in state.extensions.repos.items():
            for item in repo.get("extensions") or []:
                eid = str(item.get("id") or "").strip()
                if not eid or eid in installed_ids or eid in seen_avail:
                    continue
                seen_avail.add(eid)
                available.append(
                    {
                        "id": eid,
                        "name": str(item.get("name") or eid),
                        "version": str(item.get("version") or "1.0.0"),
                        "author": str(item.get("author") or "Community"),
                        "repo_url": repo_url,
                        "description": str(item.get("description") or ""),
                    }
                )
        return {
            "extensions": _enriched_extensions_summary(state),
            "available_extensions": available,
            "repos": list(state.extensions.repos.values()),
            "area_priorities": state.extensions.area_priorities,
            "ui_look": state.extensions.active_ui_look(),
            "capabilities": state.extensions.private_capabilities_status(),
        }

    @router.post("/api/v1/extensions/check-updates", dependencies=admin_auth)
    async def check_extension_updates() -> dict[str, Any]:
        repo_urls = list(state.extensions.repos.keys())
        if repo_urls:
            await asyncio.gather(
                *(state.extensions.refresh_repo(u, github_token=state.github_token) for u in repo_urls),
                return_exceptions=True,
            )
        summary = _enriched_extensions_summary(state)
        updates_available = sum(1 for item in summary if item.get("pending_update"))
        return {
            "checked_repos": len(repo_urls),
            "updates_available": updates_available,
            "extensions": summary,
            "repos": list(state.extensions.repos.values()),
        }

    @router.post("/api/v1/extensions/update-all", dependencies=admin_auth)
    async def update_all_extensions() -> dict[str, Any]:
        pending_ids = [eid for eid, ext in state.extensions.extensions.items() if ext.pending_update]
        updated: list[dict[str, str]] = []
        for eid in pending_ids:
            ext = await state.extensions.approve_pending_update(eid, github_token=state.github_token)
            if ext:
                updated.append({"id": eid, "version": ext.manifest.version})
        if updated:
            await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"updated": updated}

    @router.get("/api/v1/extensions/{ext_id}/icon")
    async def get_extension_icon(ext_id: str) -> FileResponse:
        ext = state.extensions.extensions.get(ext_id)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        meta = _read_ext_manifest_meta(ext)
        if not meta["icon_path"]:
            raise HTTPException(status_code=404, detail="Extension icon not found")
        return FileResponse(meta["icon_path"], media_type="image/png")

    @router.post("/api/v1/extensions/repos", dependencies=admin_auth)
    async def add_repo(req: RepoAddRequest) -> dict[str, Any]:
        repo = await state.extensions.refresh_repo(req.url.strip(), github_token=state.github_token)
        return {"repo": repo}

    @router.delete("/api/v1/extensions/repos", dependencies=admin_auth)
    async def remove_repo(url: str) -> dict[str, Any]:
        return {"removed": state.extensions.remove_repo(url.strip())}

    @router.post("/api/v1/extensions/preview", dependencies=admin_auth)
    async def preview_extension_zip(file: UploadFile = File(...)) -> dict[str, Any]:
        raw = await file.read()
        return state.extensions.preview_zip_bytes(raw)

    @router.post("/api/v1/extensions/upload", dependencies=admin_auth)
    async def upload_extension_zip(
        file: UploadFile = File(...),
        approve_escalations: bool = True,
    ) -> dict[str, Any]:
        raw = await file.read()
        installed = state.extensions.install_zip_bytes(raw, approve_escalations=approve_escalations)
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"installed": installed.manifest.id, "version": installed.manifest.version}

    @router.post("/api/v1/extensions/priority", dependencies=admin_auth)
    async def set_extension_priority(req: PriorityOrderRequest) -> dict[str, Any]:
        ordered = state.extensions.set_area_priority(req.area, req.ordered_ids)
        return {"area": req.area, "ordered_ids": ordered}

    @router.get("/api/v1/extensions/{ext_id}/settings", dependencies=admin_auth)
    async def get_extension_settings(ext_id: str) -> dict[str, Any]:
        ext = state.extensions.extensions.get(ext_id)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        meta = _read_ext_manifest_meta(ext)
        return {
            "id": ext_id,
            "name": ext.manifest.name,
            "version": ext.manifest.version,
            "author": ext.manifest.author,
            "description": meta["description"],
            "homepage": meta["homepage"],
            "repo_url": meta["repo_url"],
            "has_icon": meta["has_icon"],
            "actions": list(ext.manifest.actions.keys()),
            "permissions": meta["permissions"],
            "sha256": meta["sha256"],
            "settings": ext.settings,
            "schema": meta["settings_schema"],
        }

    @router.post("/api/v1/extensions/{ext_id}/settings", dependencies=admin_auth)
    async def update_extension_settings(ext_id: str, req: ExtensionSettingsRequest) -> dict[str, Any]:
        ext = state.extensions.update_settings(ext_id, req.settings)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        return {"id": ext_id, "settings": ext.settings}

    @router.post("/api/v1/extensions/{ext_id}/approve-update", dependencies=admin_auth)
    async def approve_extension_update(ext_id: str) -> dict[str, Any]:
        ext = await state.extensions.approve_pending_update(ext_id, github_token=state.github_token)
        if not ext:
            raise HTTPException(status_code=404, detail="No pending update for extension")
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"id": ext_id, "version": ext.manifest.version}

    @router.post("/api/v1/extensions/{ext_id}/skip-update", dependencies=admin_auth)
    async def skip_extension_update(ext_id: str) -> dict[str, Any]:
        ext = state.extensions.extensions.get(ext_id)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        skipped_version = str((ext.pending_update or {}).get("version") or "")
        ext.pending_update = None
        ext.settings["_skipped_version"] = skipped_version
        state.extensions._save_state()
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"id": ext_id, "skipped_version": skipped_version}

    @router.post("/api/v1/extensions/{ext_id}/auto-update", dependencies=admin_auth)
    async def toggle_extension_auto_update(ext_id: str, enabled: bool = True) -> dict[str, Any]:
        ext = state.extensions.extensions.get(ext_id)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        ext.settings["_auto_update"] = bool(enabled)
        state.extensions._save_state()
        return {"id": ext_id, "auto_update": bool(enabled)}

    @router.post("/api/v1/extensions/install", dependencies=admin_auth)
    async def install_extension(req: ExtensionInstallRequest) -> dict[str, Any]:
        if req.id:
            installed = await state.extensions.install_from_repos(
                req.id, github_token=state.github_token, approve_escalations=req.approve_escalations
            )
            if installed is None:
                raise HTTPException(status_code=404, detail=f"Extension {req.id!r} not found in repos")
            await state.ws_bus.broadcast("extensions_updated", state.status_payload())
            return {"installed": installed.manifest.id, "version": installed.manifest.version}
        if req.url:
            parsed_url = urlparse(req.url.strip())
            host = (parsed_url.hostname or "").lower()
            if parsed_url.scheme not in ("http", "https") or not host:
                raise HTTPException(status_code=400, detail="Invalid extension URL")
            try:
                ip_obj = ipaddress.ip_address(host)
                if ip_obj.is_private or ip_obj.is_loopback or ip_obj.is_link_local or ip_obj.is_reserved:
                    raise HTTPException(status_code=400, detail="Forbidden extension host")
            except ValueError:
                if host in ("localhost", "localhost.localdomain") or host.endswith(".local"):
                    raise HTTPException(status_code=400, detail="Forbidden extension host")
            async with httpx.AsyncClient(timeout=20.0, follow_redirects=False) as client:
                resp = await client.get(parsed_url.geturl())
                resp.raise_for_status()
            installed = state.extensions.install_zip_bytes(resp.content, approve_escalations=req.approve_escalations)
            await state.ws_bus.broadcast("extensions_updated", state.status_payload())
            return {"installed": installed.manifest.id, "version": installed.manifest.version}
        raise HTTPException(status_code=400, detail="Provide extension id or zip url")

    @router.post("/api/v1/extensions/{ext_id}/toggle", dependencies=admin_auth)
    async def toggle_extension(ext_id: str, enabled: bool = True) -> dict[str, Any]:
        ext = state.extensions.set_enabled(ext_id, enabled)
        if not ext:
            raise HTTPException(status_code=404, detail="Extension not found")
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"id": ext_id, "enabled": ext.enabled}

    @router.delete("/api/v1/extensions/{ext_id}", dependencies=admin_auth)
    async def uninstall_extension(ext_id: str) -> dict[str, Any]:
        removed = (
            state.extensions.uninstall_extension(ext_id) if hasattr(state.extensions, "uninstall_extension") else False
        )
        if not removed:
            raise HTTPException(status_code=404, detail="Extension not found or cannot be removed")
        await state.ws_bus.broadcast("extensions_updated", state.status_payload())
        return {"uninstalled": ext_id}

    return router
