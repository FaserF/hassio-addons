"""Extension store, repository management, settings, priority ordering, and upload routes."""

from __future__ import annotations

import ipaddress
import json
from typing import Any
from urllib.parse import urlparse

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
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
            "extensions": state.extensions.list_extensions_summary(),
            "available_extensions": available,
            "repos": list(state.extensions.repos.values()),
            "area_priorities": state.extensions.area_priorities,
            "ui_look": state.extensions.active_ui_look(),
            "capabilities": state.extensions.private_capabilities_status(),
        }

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
        schema: list[dict[str, Any]] = []
        manifest_path = ext.directory / "manifest.json"
        if manifest_path.is_file():
            try:
                raw = json.loads(manifest_path.read_text(encoding="utf-8"))
                if isinstance(raw.get("settings"), list):
                    schema = [x for x in raw["settings"] if isinstance(x, dict)]
            except (OSError, ValueError):
                schema = []
        return {"id": ext_id, "name": ext.manifest.name, "settings": ext.settings, "schema": schema}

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
