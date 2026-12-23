"""Tests for incremental offline outbox sync and extension bundle manifest routes."""

from __future__ import annotations

import hashlib
import tempfile
from pathlib import Path
from types import SimpleNamespace

from app.auth import AuthPrincipal
from app.routes_sync_outbox import build_sync_outbox_router
from fastapi import FastAPI
from fastapi.testclient import TestClient


def _build_client(tmp_path: Path) -> TestClient:
    ext_dir = tmp_path / "demo_ext"
    ext_dir.mkdir(parents=True, exist_ok=True)
    script = "function search(q) { return { items: [] }; }"
    (ext_dir / "index.js").write_text(script, encoding="utf-8")

    fake_ext = SimpleNamespace(
        directory=ext_dir,
        enabled=True,
        sha256="",
        manifest=SimpleNamespace(id="demo_ext", name="Demo Ext", version="1.2.3", actions={"search": "search"}),
    )

    class _FakeStore:
        rev = 7

        def __init__(self) -> None:
            self.queue: list[dict[str, str]] = []

        def set_user_queue(self, items: list[dict[str, str]]) -> None:
            self.queue = items
            self.rev += 1

    class _FakeBus:
        def __init__(self) -> None:
            self.events: list[tuple[str, dict[str, str]]] = []

        async def broadcast(self, event: str, payload: dict[str, str]) -> None:
            self.events.append((event, payload))

    state = SimpleNamespace(
        store=_FakeStore(),
        ws_bus=_FakeBus(),
        extensions=SimpleNamespace(extensions={"demo_ext": fake_ext}, area_priorities={"search": ["demo_ext"]}),
    )

    def _fake_user() -> AuthPrincipal:
        return AuthPrincipal(user_id="u_test", role="owner", display_name="Tester")

    app = FastAPI()
    app.include_router(build_sync_outbox_router(state, _fake_user))
    client = TestClient(app)
    client.state_obj = state  # type: ignore[attr-defined]
    client.expected_sha = hashlib.sha256(script.encode("utf-8")).hexdigest()  # type: ignore[attr-defined]
    return client


def test_sync_outbox_applies_and_deduplicates_mutations() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        client = _build_client(Path(tmp))
        payload = {
            "mutations": [
                {"client_mutation_id": "m1", "kind": "LIKE", "payload": {"track_id": "t1"}, "timestamp_ms": 100},
                {"client_mutation_id": "m2", "kind": "QUEUE_SAVE", "payload": {"ids": ["a", "b"]}, "timestamp_ms": 200},
            ]
        }
        r1 = client.post("/api/v1/sync/outbox", json=payload)
        assert r1.status_code == 200
        body1 = r1.json()
        assert body1["applied"] == ["m1", "m2"]
        assert body1["skipped_duplicates"] == []
        assert body1["server_rev"] == 8
        assert client.state_obj.store.queue == [{"id": "a"}, {"id": "b"}]  # type: ignore[attr-defined]
        assert len(client.state_obj.ws_bus.events) == 1  # type: ignore[attr-defined]

        # Replaying same IDs must be strictly idempotent.
        r2 = client.post("/api/v1/sync/outbox", json=payload)
        assert r2.status_code == 200
        body2 = r2.json()
        assert body2["applied"] == []
        assert body2["skipped_duplicates"] == ["m1", "m2"]


def test_extensions_bundle_manifest_returns_scripts_and_sha256() -> None:
    with tempfile.TemporaryDirectory() as tmp:
        client = _build_client(Path(tmp))
        resp = client.get("/api/v1/extensions/bundle-manifest")
        assert resp.status_code == 200
        data = resp.json()
        assert data["area_priorities"] == {"search": ["demo_ext"]}
        assert len(data["extensions"]) == 1
        ext = data["extensions"][0]
        assert ext["id"] == "demo_ext"
        assert ext["enabled"] is True
        assert ext["actions"] == ["search"]
        assert ext["sha256"] == client.expected_sha  # type: ignore[attr-defined]
        assert "function search" in ext["entry_js"]
