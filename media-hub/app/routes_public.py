"""Publicly isolated routes: Auth, PWA manifest/SW, Group Sessions (/session/<token>), and signed cast streams."""

from __future__ import annotations

import html
import json
import os
import uuid
from typing import Any

import httpx
from fastapi import APIRouter, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel

from .auth import SESSION_COOKIE_NAME, AuthPrincipal, is_account_allowed, require_principal


class LoginRequest(BaseModel):
    provider: str  # spotify | youtube_music
    account: str
    display_name: str = ""
    avatar_url: str = ""


class CreateSessionRequest(BaseModel):
    title: str = "Collaborative Music Session"


class SessionTrackRequest(BaseModel):
    title: str
    artist: str
    duration_s: float = 0.0
    isrc: str = ""
    artwork: str = ""
    provider: str = "universal"
    uri: str = ""
    participant_id: str = ""
    participant_name: str = "Guest"
    pinned: bool = False


class SessionDedupRequest(BaseModel):
    enabled: bool


class SessionReorderRequest(BaseModel):
    provider: str = "universal"
    item_ids: list[str]


def _guest_landing_html(sess: dict[str, Any], prefix: str = "") -> str:
    token = html.escape(sess["token"])
    title = html.escape(sess["title"])
    host_name = html.escape(sess["host_display_name"])
    avatar = html.escape(sess.get("host_avatar_url") or "")
    providers_json = json.dumps(sess.get("configured_providers") or [])
    playlists_json = json.dumps(sess.get("provider_playlists") or {})
    dedup = "true" if sess.get("deduplication_enabled", True) else "false"
    avatar_html = (
        f'<img src="{avatar}" alt="Host" class="avatar" />'
        if avatar
        else f'<div class="avatar fallback">{host_name[:1].upper()}</div>'
    )
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>{title} — Revera Group Session</title>
  <style>
    :root {{ --bg:#08080c; --card:rgba(255,255,255,.06); --border:rgba(255,255,255,.12); --accent:#1ed760; --text:#f5f5f7; --muted:#9ea0ad; }}
    * {{ box-sizing:border-box; }}
    body {{ margin:0; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; background:radial-gradient(circle at top,#1d1936 0%,var(--bg) 55%); color:var(--text); min-height:100vh; padding:20px; }}
    .wrap {{ max-width:760px; margin:0 auto; display:flex; flex-direction:column; gap:16px; }}
    .card {{ background:var(--card); border:1px solid var(--border); backdrop-filter:blur(20px); border-radius:18px; padding:18px; }}
    .host {{ display:flex; align-items:center; gap:14px; }}
    .avatar {{ width:54px; height:54px; border-radius:50%; object-fit:cover; background:#232333; display:grid; place-items:center; font-weight:700; font-size:20px; }}
    .badges {{ display:flex; gap:8px; flex-wrap:wrap; margin-top:10px; }}
    .badge {{ padding:6px 12px; border-radius:999px; background:rgba(255,255,255,.08); font-size:12px; border:1px solid var(--border); color:var(--text); text-decoration:none; }}
    .badge.active {{ border-color:var(--accent); color:var(--accent); }}
    .row {{ display:flex; gap:10px; flex-wrap:wrap; }}
    input, button {{ border-radius:12px; border:1px solid var(--border); background:rgba(0,0,0,.35); color:var(--text); padding:10px 14px; font-size:14px; }}
    input {{ flex:1; min-width:160px; }}
    button {{ background:var(--accent); color:#041108; font-weight:700; border:none; cursor:pointer; }}
    button.sec {{ background:rgba(255,255,255,.1); color:var(--text); }}
    .track {{ display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid rgba(255,255,255,.07); }}
    .muted {{ color:var(--muted); font-size:13px; }}
  </style>
</head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="host">
        {avatar_html}
        <div>
          <h2 style="margin:0">{title}</h2>
          <div class="muted">Hosted by <strong>{host_name}</strong> · Cross-Platform Collaborative Queue</div>
        </div>
      </div>
      <p class="muted" style="margin:12px 0 6px">
        Add tracks from Spotify, YouTube Music, or SoundCloud—even on Spotify Free! Duplicate songs across platforms are matched automatically and boosted when multiple guests request them.
      </p>
      <div id="providers" class="badges"></div>
    </div>
    <div class="card">
      <div class="row">
        <input id="guestName" placeholder="Your name (optional, e.g. Alex)" />
        <label style="display:flex;align-items:center;gap:6px;font-size:13px">
          <input id="dedupToggle" type="checkbox" style="min-width:auto" /> Deduplicate &amp; Vote-Boost
        </label>
      </div>
      <div class="row" style="margin-top:10px">
        <input id="searchQ" placeholder="Search any song to add to queue..." />
        <button id="searchBtn">Search</button>
      </div>
      <div id="searchResults" style="margin-top:10px"></div>
    </div>
    <div class="card">
      <h3 style="margin:0 0 8px">Live Queue</h3>
      <div id="queueList" class="muted">Loading queue...</div>
    </div>
  </div>
  <script>
    const TOKEN = {json.dumps(token)};
    const BASE = {json.dumps(prefix)};
    const PROVIDERS = {providers_json};
    const PLAYLISTS = {playlists_json};
    let dedupEnabled = {dedup};
    const guestId = localStorage.getItem('revera_guest_id') || ('g_' + Math.random().toString(36).slice(2, 10));
    localStorage.setItem('revera_guest_id', guestId);

    const provEl = document.getElementById('providers');
    const labels = {{ spotify: 'Spotify', youtube_music: 'YouTube Music', soundcloud: 'SoundCloud' }};
    PROVIDERS.forEach(p => {{
      const pl = PLAYLISTS[p];
      const el = document.createElement(pl && pl.invite_url ? 'a' : 'span');
      el.className = 'badge active';
      el.textContent = pl && pl.invite_url ? `${{labels[p] || p}} Collaborative Playlist ↗` : (labels[p] || p);
      if (pl && pl.invite_url) {{ el.href = pl.invite_url; el.target = '_blank'; }}
      provEl.appendChild(el);
    }});

    const dedupEl = document.getElementById('dedupToggle');
    dedupEl.checked = dedupEnabled;
    dedupEl.onchange = async () => {{
      await fetch(`${{BASE}}/api/v1/sessions/${{TOKEN}}/dedup`, {{
        method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
        body: JSON.stringify({{ enabled: dedupEl.checked }})
      }});
      loadQueue();
    }};

    async function loadQueue() {{
      const res = await fetch(`${{BASE}}/api/v1/sessions/${{TOKEN}}`);
      if (!res.ok) return;
      const data = await res.json();
      dedupEl.checked = Boolean(data.deduplication_enabled);
      const qEl = document.getElementById('queueList');
      if (!data.queue || !data.queue.length) {{
        qEl.innerHTML = '<div class="muted">Queue is empty. Search above to add the first track!</div>';
        return;
      }}
      qEl.innerHTML = data.queue.map((t, i) => `
        <div class="track">
          <div>
            <strong>${{i + 1}}. ${{t.title}}</strong>
            <div class="muted">${{t.artist}} · ${{t.provider}} · Votes: ${{t.requesters.length}} (${{(t.requester_names || []).join(', ') || 'Guest'}})</div>
          </div>
          <span class="badge">${{t.priority_score}}%</span>
        </div>
      `).join('');
    }}

    async function addTrack(item) {{
      const gname = document.getElementById('guestName').value.trim() || 'Guest';
      await fetch(`${{BASE}}/api/v1/sessions/${{TOKEN}}/tracks`, {{
        method: 'POST', headers: {{ 'Content-Type': 'application/json' }},
        body: JSON.stringify({{
          title: item.title || 'Unknown',
          artist: item.artist || 'Unknown',
          duration_s: item.duration_s || 0,
          isrc: item.isrc || '',
          provider: item.provider || 'universal',
          uri: item.uri || '',
          participant_id: guestId,
          participant_name: gname
        }})
      }});
      loadQueue();
    }}

    document.getElementById('searchBtn').onclick = async () => {{
      const q = document.getElementById('searchQ').value.trim();
      if (!q) return;
      const res = await fetch(`${{BASE}}/api/v1/sessions/${{TOKEN}}/search?q=` + encodeURIComponent(q));
      const data = await res.json();
      const box = document.getElementById('searchResults');
      const items = data.items || [];
      if (!items.length) {{ box.innerHTML = '<div class="muted">No results found.</div>'; return; }}
      box.innerHTML = '';
      items.slice(0, 8).forEach(it => {{
        const row = document.createElement('div');
        row.className = 'track';
        row.innerHTML = `<div><strong>${{it.title}}</strong><div class="muted">${{it.artist}} · ${{it.provider}}</div></div>`;
        const btn = document.createElement('button');
        btn.textContent = '+ Add';
        btn.onclick = () => addTrack(it);
        row.appendChild(btn);
        box.appendChild(row);
      }});
    }};

    loadQueue();
    setInterval(loadQueue, 7000);
  </script>
</body>
</html>"""


def build_public_router(state: Any) -> APIRouter:
    router = APIRouter()

    @router.get("/manifest.webmanifest")
    async def pwa_manifest() -> JSONResponse:
        return JSONResponse(
            {
                "name": "Revera Media Hub",
                "short_name": "Revera",
                "start_url": ".",
                "display": "standalone",
                "background_color": "#08080c",
                "theme_color": "#08080c",
                "icons": [
                    {"src": "static/icon.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}
                ],
            },
            media_type="application/manifest+json",
        )

    @router.get("/sw.js")
    async def service_worker() -> Response:
        from pathlib import Path

        static_dir = Path(__file__).parent / "static"
        precache = ["./", "./tv", "./icon.png", "./logo.png", "./manifest.webmanifest"]
        assets_dir = static_dir / "assets"
        if assets_dir.is_dir():
            for f in sorted(assets_dir.iterdir()):
                if f.is_file():
                    precache.append(f"./assets/{f.name}")
        precache_json = json.dumps(precache)
        js = f"""
const CACHE = 'revera-hub-v2';
const PRECACHE = {precache_json};
self.addEventListener('install', (e) => {{
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
}});
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', (e) => {{
  if (e.request.method !== 'GET' || e.request.url.includes('/api/')) return;
  if (e.request.mode === 'navigate') {{
    e.respondWith(fetch(e.request).catch(() => caches.match('./')));
    return;
  }}
  e.respondWith(caches.match(e.request).then((cached) => cached || fetch(e.request).then((resp) => {{
    const copy = resp.clone();
    caches.open(CACHE).then((c) => c.put(e.request, copy));
    return resp;
  }}).catch(() => cached)));
}});
"""
        return Response(content=js.strip(), media_type="application/javascript")

    @router.get("/api/v1/auth/me")
    async def auth_me(request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = state.auth.resolve_request(request, supervisor_token=sup_tok)
        if not principal:
            return {
                "authenticated": False,
                "public_guest_mode_enabled": state.public_guest_mode_enabled,
                "providers": ["spotify", "youtube_music"],
            }
        return {
            "authenticated": True,
            "user_id": principal.user_id,
            "role": principal.role,
            "provider": principal.provider,
            "account_handle": principal.account_handle,
            "display_name": principal.display_name,
            "avatar_url": principal.avatar_url,
            "is_admin": principal.is_admin,
            "public_guest_mode_enabled": state.public_guest_mode_enabled,
        }

    @router.post("/api/v1/auth/login")
    async def auth_login(req: LoginRequest, response: Response) -> dict[str, Any]:
        if not is_account_allowed(
            req.provider,
            req.account,
            state.allowed_spotify_accounts,
            state.allowed_youtube_accounts,
        ):
            raise HTTPException(status_code=403, detail="Account is not in the configured allowlist")
        user_id = f"{req.provider.lower()}:{req.account.strip().lower()}"
        principal = AuthPrincipal(
            user_id=user_id,
            role="owner",
            provider=req.provider.lower(),
            account_handle=req.account.strip(),
            display_name=req.display_name or req.account.strip(),
            avatar_url=req.avatar_url,
        )
        await state.users.get_state(
            user_id,
            role="owner",
            provider=principal.provider,
            account_handle=principal.account_handle,
            display_name=principal.display_name,
            avatar_url=principal.avatar_url,
        )
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
        return {"ok": True, "user_id": user_id, "role": principal.role, "display_name": principal.display_name}

    @router.post("/api/v1/auth/guest")
    async def auth_guest(response: Response) -> dict[str, Any]:
        if not state.public_guest_mode_enabled:
            raise HTTPException(status_code=403, detail="Public guest mode is disabled")
        guest_id = f"guest:{uuid.uuid4().hex[:10]}"
        principal = AuthPrincipal(
            user_id=guest_id,
            role="guest",
            provider="anonymous",
            display_name="Guest Listener",
        )
        await state.users.get_state(guest_id, role="guest", provider="anonymous", display_name="Guest Listener")
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=86400)
        return {"ok": True, "user_id": guest_id, "role": "guest", "anonymous_only": True}

    @router.post("/api/v1/auth/logout")
    async def auth_logout(response: Response) -> dict[str, Any]:
        response.delete_cookie(SESSION_COOKIE_NAME)
        return {"ok": True}

    @router.post("/api/v1/auth/cdp-detect")
    async def auth_cdp_detect(response: Response) -> dict[str, Any]:
        """Detect active Spotify/YTM profile from CDP bridge and log in if allowlisted."""
        prof = state.extensions.call_ordered("user-profile", {})
        if not prof or not isinstance(prof.get("result"), dict):
            raise HTTPException(
                status_code=404, detail="No active CDP profile detected; log in via noVNC or enter handle"
            )
        info = prof["result"]
        provider = str(info.get("provider") or "spotify")
        account = str(info.get("profile_url") or info.get("id") or "")
        if not is_account_allowed(provider, account, state.allowed_spotify_accounts, state.allowed_youtube_accounts):
            raise HTTPException(status_code=403, detail="Detected CDP account is not in the allowlist")
        user_id = f"{provider}:{str(info.get('id') or account).lower()}"
        principal = AuthPrincipal(
            user_id=user_id,
            role="owner",
            provider=provider,
            account_handle=account,
            display_name=str(info.get("display_name") or account),
            avatar_url=str(info.get("avatar_url") or ""),
        )
        await state.users.get_state(
            user_id,
            role="owner",
            provider=provider,
            account_handle=account,
            display_name=principal.display_name,
            avatar_url=principal.avatar_url,
        )
        cookie = state.auth.issue_session_cookie(principal)
        response.set_cookie(SESSION_COOKIE_NAME, cookie, httponly=True, samesite="lax", max_age=30 * 86400)
        return {"ok": True, "user_id": user_id, "display_name": principal.display_name}

    @router.get("/api/v1/cast/stream/{token}")
    async def signed_cast_stream(token: str) -> StreamingResponse:
        claims = state.cast.verify_stream_token(token)
        if not claims:
            raise HTTPException(status_code=403, detail="Invalid or expired cast stream token")
        target_url = str(claims.get("url") or "")
        if not target_url:
            raise HTTPException(status_code=404, detail="Stream URL missing")

        async def _proxy() -> Any:
            async with httpx.AsyncClient(timeout=30.0, follow_redirects=True) as client:
                async with client.stream("GET", target_url) as resp:
                    resp.raise_for_status()
                    async for chunk in resp.aiter_bytes(chunk_size=65536):
                        yield chunk

        return StreamingResponse(_proxy(), media_type="audio/mpeg")

    @router.post("/api/v1/sessions")
    async def create_group_session(req: CreateSessionRequest, request: Request) -> dict[str, Any]:
        sup_tok = os.getenv("SUPERVISOR_TOKEN", "")
        principal = require_principal(state.auth.resolve_request(request, supervisor_token=sup_tok))
        if principal.role == "guest":
            raise HTTPException(status_code=403, detail="Guests cannot host group sessions")

        providers: list[str] = []
        caps = state.extensions.private_capabilities_status()
        if caps.get("spotify_cdp") == "available":
            providers.append("spotify")
        if any(
            e.enabled and ("youtube" in e.manifest.id.lower() or "ytm" in e.manifest.id.lower())
            for e in state.extensions.extensions.values()
        ):
            providers.append("youtube_music")
        if any(e.enabled and "soundcloud" in e.manifest.id.lower() for e in state.extensions.extensions.values()):
            providers.append("soundcloud")
        if not providers:
            providers = ["universal"]

        sess = await state.group_sessions.create_session(
            host_user_id=principal.user_id,
            host_display_name=principal.display_name or "Host",
            host_avatar_url=principal.avatar_url,
            configured_providers=providers,
            title=req.title,
        )
        if "spotify" in providers:
            collab = state.extensions.call_ordered("collaborative-playlist", {"action": "create", "title": req.title})
            if collab and isinstance(collab.get("result"), dict) and collab["result"].get("ok"):
                sess.provider_playlists["spotify"] = {
                    "playlist_id": str(collab["result"].get("playlist_id") or ""),
                    "invite_url": str(collab["result"].get("invite_url") or ""),
                }
                await state.group_sessions._persist(sess)

        prefix = state.public_url or ""
        share_url = f"{prefix}/session/{sess.token}" if prefix else f"/session/{sess.token}"
        return {"token": sess.token, "share_url": share_url, "session": sess.to_dict()}

    @router.get("/tv", response_class=HTMLResponse)
    async def tv_view() -> HTMLResponse:
        from pathlib import Path

        index_file = Path(__file__).parent / "static" / "index.html"
        if index_file.is_file():
            return HTMLResponse(index_file.read_text(encoding="utf-8"))
        return HTMLResponse("<h1>Revera TV</h1>")

    @router.get("/cast-receiver", response_class=HTMLResponse)
    async def cast_custom_receiver() -> HTMLResponse:
        return HTMLResponse("""<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Revera Cast Receiver</title>
  <script src="https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js"></script>
  <style>
    body { margin:0; background:radial-gradient(circle at center,#12241b,#06060a 70%); color:#f5f5f7; font-family:system-ui,sans-serif; display:grid; place-items:center; height:100vh; }
    .card { text-align:center; padding:40px; border-radius:28px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); backdrop-filter:blur(24px); max-width:540px; }
    cast-media-player { --theme-hue: 145deg; }
  </style>
</head>
<body>
  <div class="card">
    <h1 id="title" style="margin:0 0 8px">Revera Media Hub</h1>
    <p id="status" style="color:#9ea0ad;margin:0 0 20px">Ready for Cast · Use TV Remote Play/Pause</p>
    <cast-media-player></cast-media-player>
  </div>
  <script>
    const ctx = cast.framework.CastReceiverContext.getInstance();
    const pm = ctx.getPlayerManager();
    window.addEventListener('keydown', (e) => {
      if (e.key === 'MediaPlayPause' || e.key === 'Enter') {
        pm.getPlayerState() === 'PLAYING' ? pm.pause() : pm.play();
      } else if (e.key === 'MediaTrackNext' || e.key === 'ArrowRight') {
        pm.queueNext();
      } else if (e.key === 'MediaTrackPrevious' || e.key === 'ArrowLeft') {
        pm.queuePrev();
      }
    });
    ctx.start({ disableIdleTimeout: false });
  </script>
</body>
</html>""")

    @router.get("/session/{token}", response_class=HTMLResponse)
    async def view_group_session(token: str, request: Request) -> HTMLResponse:
        sess = state.group_sessions.get_session(token)
        if not sess:
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        prefix = request.headers.get("X-Ingress-Path", "").rstrip("/")
        return HTMLResponse(_guest_landing_html(sess.to_dict(), prefix=prefix))

    @router.get("/api/v1/sessions/{token}")
    async def get_group_session(token: str) -> dict[str, Any]:
        sess = state.group_sessions.get_session(token)
        if not sess:
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        return sess.to_dict()

    @router.get("/api/v1/sessions/{token}/search")
    async def search_group_session(token: str, q: str = "", limit: int = 12) -> dict[str, Any]:
        if not state.group_sessions.get_session(token):
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        hits = state.extensions.call_additive("search", {"query": q, "limit": limit})
        items: list[dict[str, Any]] = []
        for entry in hits:
            res = entry.get("result")
            rows = res if isinstance(res, list) else (res.get("items", []) if isinstance(res, dict) else [])
            for r in rows[:limit]:
                if isinstance(r, dict):
                    items.append(
                        {
                            "title": r.get("title") or r.get("name") or "Untitled",
                            "artist": r.get("artist") or "Unknown",
                            "duration_s": float(r.get("duration_s") or r.get("duration") or 0),
                            "isrc": r.get("isrc") or "",
                            "provider": entry.get("extension_name") or entry.get("extension_id"),
                            "uri": r.get("uri") or r.get("url") or "",
                        }
                    )
        return {"query": q, "items": items}

    @router.post("/api/v1/sessions/{token}/tracks")
    async def add_session_track(token: str, req: SessionTrackRequest) -> dict[str, Any]:
        if not state.group_sessions.get_session(token):
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        sess, item, deduped = await state.group_sessions.add_track(
            token,
            req.model_dump(),
            participant_id=req.participant_id or req.participant_name or "guest",
            participant_name=req.participant_name or "Guest",
            provider=req.provider,
            pinned=req.pinned,
        )
        if not deduped and item.uri and "spotify" in sess.provider_playlists:
            state.extensions.call_ordered(
                "collaborative-playlist",
                {
                    "action": "add_track",
                    "playlist_id": sess.provider_playlists["spotify"].get("playlist_id"),
                    "uri": item.uri,
                },
            )
        return {
            "ok": True,
            "deduplicated": deduped,
            "item": item.to_dict(sess.active_participant_count()),
            "session": sess.to_dict(),
        }

    @router.post("/api/v1/sessions/{token}/dedup")
    async def toggle_session_dedup(token: str, req: SessionDedupRequest) -> dict[str, Any]:
        if not state.group_sessions.get_session(token):
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        sess = await state.group_sessions.set_deduplication(token, req.enabled)
        return {"ok": True, "deduplication_enabled": sess.deduplication_enabled}

    @router.post("/api/v1/sessions/{token}/reorder")
    async def reorder_session(token: str, req: SessionReorderRequest) -> dict[str, Any]:
        if not state.group_sessions.get_session(token):
            raise HTTPException(status_code=404, detail="Group session not found or expired")
        changed = await state.group_sessions.apply_manual_reorder(token, req.provider, req.item_ids)
        return {"ok": True, "changed": changed, "session": state.group_sessions.get_session(token).to_dict()}

    @router.post("/api/v1/sessions/{token}/finish/{item_id}")
    async def finish_session_track(token: str, item_id: str) -> dict[str, Any]:
        prev = state.group_sessions.get_session(token)
        finished_uri = ""
        if prev:
            match = next((t for t in prev.queue if t.item_id == item_id), None)
            finished_uri = match.uri if match else ""
        sess = await state.group_sessions.mark_track_finished(token, item_id)
        if not sess:
            raise HTTPException(status_code=404, detail="Group session not found")
        if finished_uri and "spotify" in sess.provider_playlists:
            state.extensions.call_ordered(
                "collaborative-playlist",
                {
                    "action": "remove_track",
                    "playlist_id": sess.provider_playlists["spotify"].get("playlist_id"),
                    "uri": finished_uri,
                },
            )
        return {"ok": True, "session": sess.to_dict()}

    return router
