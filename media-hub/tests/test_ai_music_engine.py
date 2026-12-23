"""Tests for OmniRoute AI music engine and ecosystem AI config/recommendation routes."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from types import SimpleNamespace
from typing import Any

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from app.ai_music_engine import (  # noqa: E402
    DEFAULT_OMNIROUTE_MODEL,
    OMNIROUTE_TIMEOUT_S,
    detect_time_of_day_mood,
    fetch_omniroute_music_recommendations,
    generate_ai_playlist,
    parse_llm_json_object,
    score_and_blend_tracks,
)
from app.auth import AuthPrincipal  # noqa: E402
from app.routes_ecosystem import build_ecosystem_router  # noqa: E402
from app.routes_settings import ALLOWED_RUNTIME_KEYS  # noqa: E402
from app.vault import ProviderVault  # noqa: E402

REQUIRED_ITEM_KEYS = {
    "id",
    "title",
    "artist",
    "album",
    "reason",
    "mood",
    "source",
    "artwork_url",
    "spotify_uri",
    "stream_url",
}


def _fake_user() -> AuthPrincipal:
    return AuthPrincipal(user_id="owner:1", role="owner", provider="test", display_name="Owner")


def _make_state(tmp_path: Path) -> SimpleNamespace:
    vault = ProviderVault(tmp_path / "vault.enc", b"unit-test-vault-secret-key")
    st = SimpleNamespace(
        options={},
        ui_prefs={},
        vault=vault,
    )

    def save_ui_prefs(updates: dict[str, Any]) -> dict[str, Any]:
        st.ui_prefs.update(updates)
        return dict(st.ui_prefs)

    st.save_ui_prefs = save_ui_prefs
    return st


class _MockResponse:
    def __init__(self, payload: Any, status_code: int = 200) -> None:
        self._payload = payload
        self.status_code = status_code

    def raise_for_status(self) -> None:
        if self.status_code >= 400:
            raise httpx.HTTPStatusError("upstream failure", request=None, response=None)  # type: ignore[arg-type]

    def json(self) -> Any:
        return self._payload


class _CaptureAsyncClient:
    def __init__(self, response: _MockResponse | Exception, calls: list[dict[str, Any]], **kwargs: Any) -> None:
        self._response = response
        self._calls = calls
        self._timeout = kwargs.get("timeout")

    async def __aenter__(self) -> _CaptureAsyncClient:
        return self

    async def __aexit__(self, *_: Any) -> None:
        return None

    async def post(self, url: str, headers: dict[str, str] | None = None, json: Any = None) -> _MockResponse:
        self._calls.append({"url": url, "headers": headers or {}, "json": json, "timeout": self._timeout})
        if isinstance(self._response, Exception):
            raise self._response
        return self._response


def test_ai_config_masking_vault_sync_and_validation(tmp_path: Path) -> None:
    st = _make_state(tmp_path)
    app = FastAPI()
    app.include_router(build_ecosystem_router(st, _fake_user))
    client = TestClient(app)

    assert "omniroute_api_key" not in ALLOWED_RUNTIME_KEYS

    initial = client.get("/api/v1/ecosystem/ai-config")
    assert initial.status_code == 200
    assert initial.json() == {
        "ok": True,
        "configured": False,
        "omniroute_url": "",
        "omniroute_model": DEFAULT_OMNIROUTE_MODEL,
        "has_api_key": False,
    }

    bad = client.post("/api/v1/ecosystem/ai-config", json={"omniroute_url": "ftp://invalid.example"})
    assert bad.status_code == 400

    test_token = "placeholder-token-for-unit-test"
    saved = client.post(
        "/api/v1/ecosystem/ai-config",
        json={
            "omniroute_url": "https://ai.example.test/v1/",
            "omniroute_api_key": test_token,
            "omniroute_model": "auto/coding",
        },
    )
    assert saved.status_code == 200
    body = saved.json()
    assert body["configured"] is True
    assert body["omniroute_url"] == "https://ai.example.test/v1"
    assert body["omniroute_model"] == "auto/coding"
    assert body["has_api_key"] is True
    assert test_token not in saved.text
    assert st.vault.get_secret("omniroute") == test_token
    assert "omniroute_api_key" not in st.ui_prefs

    # Updating only model preserves existing vault key
    partial = client.post("/api/v1/ecosystem/ai-config", json={"omniroute_model": "auto/fast"})
    assert partial.status_code == 200
    assert partial.json()["has_api_key"] is True
    assert partial.json()["omniroute_model"] == "auto/fast"
    assert st.vault.get_secret("omniroute") == test_token

    # Explicit empty key clears vault secret
    cleared = client.post("/api/v1/ecosystem/ai-config", json={"omniroute_api_key": ""})
    assert cleared.status_code == 200
    assert cleared.json()["has_api_key"] is False
    assert cleared.json()["configured"] is False
    assert st.vault.get_secret("omniroute") == ""


def test_parse_llm_json_object_variants() -> None:
    assert parse_llm_json_object('{"items": []}') == {"items": []}
    fenced = 'Sure!\n```json\n{"title": "Focus", "items": [{"title": "A"}]}\n```'
    assert parse_llm_json_object(fenced) == {"title": "Focus", "items": [{"title": "A"}]}
    wrapped = 'Result follows: {"ok": true, "n": 2} hope that helps.'
    assert parse_llm_json_object(wrapped) == {"ok": True, "n": 2}
    assert parse_llm_json_object("not valid json at all") is None
    assert parse_llm_json_object("") is None


def test_score_and_blend_tracks_40_60_ratio_and_dedup() -> None:
    candidates = [
        {
            "id": f"t{i}",
            "title": f"Taste {i}",
            "artist": "Fav Artist",
            "album": "A",
            "genre": "synthwave",
            "mood": "late_night_synth",
            "bucket": "taste_match",
            "source": "taste_match",
            "reason": "r",
            "artwork_url": "",
            "spotify_uri": "spotify:search:x",
            "stream_url": "",
        }
        for i in range(8)
    ] + [
        {
            "id": f"d{i}",
            "title": f"Fresh {i}",
            "artist": f"New Artist {i}",
            "album": "B",
            "genre": "ambient",
            "mood": "late_night_synth",
            "bucket": "discovery",
            "source": "spotify_discovery",
            "reason": "r",
            "artwork_url": "",
            "spotify_uri": "spotify:search:y",
            "stream_url": "",
        }
        for i in range(8)
    ]
    # Add duplicate title+artist
    candidates.append(dict(candidates[0], id="dup"))

    blended_10 = score_and_blend_tracks(candidates, {"recent_artists": ["Fav Artist"], "mood": "late_night_synth"}, 10)
    assert len(blended_10) == 10
    assert sum(1 for t in blended_10 if t["bucket"] == "discovery") == 4
    assert sum(1 for t in blended_10 if t["bucket"] == "taste_match") == 6
    assert len({(t["title"], t["artist"]) for t in blended_10}) == 10

    blended_12 = score_and_blend_tracks(candidates, {"recent_artists": ["Fav Artist"]}, 12)
    assert sum(1 for t in blended_12 if t["bucket"] == "discovery") == 5
    assert sum(1 for t in blended_12 if t["bucket"] == "taste_match") == 7


@pytest.mark.asyncio
async def test_omniroute_recommendations_and_playlist_success_and_fallback(monkeypatch: pytest.MonkeyPatch) -> None:
    calls: list[dict[str, Any]] = []
    ai_rec_payload = {
        "choices": [
            {
                "message": {
                    "content": "```json\n"
                    + json.dumps(
                        {
                            "items": [
                                {
                                    "title": "AI Pulse",
                                    "artist": "Synth Oracle",
                                    "album": "Vector Dreams",
                                    "reason": "Matched your late-night synth profile",
                                    "mood": "late_night_synth",
                                    "bucket": "taste_match",
                                    "spotify_uri": "spotify:track:demo123",
                                },
                                {
                                    "title": "Hidden Dawn",
                                    "artist": "Kira Nova",
                                    "album": "First Light",
                                    "reason": "Fresh discovery with analog warmth",
                                    "mood": "morning_focus",
                                    "bucket": "discovery",
                                },
                            ]
                        }
                    )
                    + "\n```"
                }
            }
        ]
    }
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kw: _CaptureAsyncClient(_MockResponse(ai_rec_payload), calls, **kw)
    )

    demo_tok = "placeholder-demo-token"
    cfg = {
        "omniroute_url": "https://ai.example.test/v1",
        "omniroute_api_key": demo_tok,
        "omniroute_model": "auto/fast",
    }
    res = await fetch_omniroute_music_recommendations(cfg, {"mood": "synth"}, limit=10, hour=23)
    assert res["ok"] is True
    assert res["source"] == "omniroute"
    assert res["shelves"][0]["id"] == "ai_curated"
    assert REQUIRED_ITEM_KEYS.issubset(res["hero"].keys())
    assert calls[0]["url"] == "https://ai.example.test/v1/chat/completions"
    assert calls[0]["headers"]["Authorization"] == f"Bearer {demo_tok}"
    assert calls[0]["timeout"] == OMNIROUTE_TIMEOUT_S

    # Playlist generation via OmniRoute
    pl_res = await generate_ai_playlist(cfg, mood="focus", prompt="coding sprint", limit=6, hour=9)
    assert pl_res["ok"] is True
    assert pl_res["source"] == "omniroute"
    assert len(pl_res["items"]) == 2
    assert pl_res["items"][0]["spotify_uri"] in ("spotify:track:demo123", "spotify:search:Kira+Nova+Hidden+Dawn")

    # Failure falls back cleanly without raising
    monkeypatch.setattr(
        httpx, "AsyncClient", lambda **kw: _CaptureAsyncClient(httpx.ReadTimeout("timeout"), calls, **kw)
    )
    fb = await fetch_omniroute_music_recommendations(cfg, {"mood": "evening_chill"}, limit=12, hour=19)
    assert fb["ok"] is True
    assert fb["source"] == "offline_fallback"
    assert fb["shelves"][0]["id"] == "evening_chill"


def test_offline_routes_time_of_day_shelves(tmp_path: Path) -> None:
    assert detect_time_of_day_mood(8)[0] == "morning_focus"
    assert detect_time_of_day_mood(14)[0] == "afternoon_flow"
    assert detect_time_of_day_mood(19)[0] == "evening_chill"
    assert detect_time_of_day_mood(2)[0] == "late_night_synth"

    st = _make_state(tmp_path)
    app = FastAPI()
    app.include_router(build_ecosystem_router(st, _fake_user))
    client = TestClient(app)

    rec = client.get("/api/v1/ecosystem/music/recommendations?mood=late_night_synth&limit=10")
    assert rec.status_code == 200
    body = rec.json()
    assert body["ok"] is True
    assert body["source"] == "offline_fallback"
    shelf_ids = [s["id"] for s in body["shelves"]]
    assert shelf_ids[0] == "late_night_synth"
    assert {"morning_focus", "afternoon_flow", "evening_chill", "late_night_synth", "spotify_discovery"}.issubset(
        shelf_ids
    )
    assert REQUIRED_ITEM_KEYS.issubset(body["hero"].keys())
    for shelf in body["shelves"]:
        assert shelf["items"]
        for it in shelf["items"]:
            assert REQUIRED_ITEM_KEYS.issubset(it.keys())

    pl = client.post(
        "/api/v1/ecosystem/music/ai-playlist", json={"mood": "morning_focus", "prompt": "synth", "limit": 6}
    )
    assert pl.status_code == 200
    pl_body = pl.json()
    assert pl_body["ok"] is True
    assert pl_body["source"] == "offline_fallback"
    assert len(pl_body["items"]) == 6
    assert REQUIRED_ITEM_KEYS.issubset(pl_body["items"][0].keys())

    bad_pl = client.post("/api/v1/ecosystem/music/ai-playlist", json={"limit": "bad"})
    assert bad_pl.status_code == 400
