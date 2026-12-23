"""Persistent idempotent outbox processor for offline library/queue/lyrics mutations."""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

MAX_APPLIED_PER_USER = 5000


class OutboxStore:
    """Stores applied op_ids per user on disk so idempotency survives server restarts."""

    def __init__(self, data_dir: Path | None = None) -> None:
        base = data_dir or Path(os.getenv("DATA_DIR", "/data"))
        self.path = base / "outbox_applied.json"
        self._applied: dict[str, list[str]] = self._load()

    def _load(self) -> dict[str, list[str]]:
        if not self.path.is_file():
            return {}
        try:
            raw = json.loads(self.path.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                return {
                    str(k): [str(x) for x in v[-MAX_APPLIED_PER_USER:]] for k, v in raw.items() if isinstance(v, list)
                }
        except (OSError, ValueError):
            pass
        return {}

    def _save(self) -> None:
        try:
            self.path.parent.mkdir(parents=True, exist_ok=True)
            self.path.write_text(json.dumps(self._applied), encoding="utf-8")
        except OSError:
            pass

    def has_op(self, user_id: str, op_id: str) -> bool:
        return op_id in self._applied.get(user_id, ())

    def record_op(self, user_id: str, op_id: str) -> None:
        items = self._applied.setdefault(user_id, [])
        if op_id not in items:
            items.append(op_id)
            if len(items) > MAX_APPLIED_PER_USER:
                del items[:-MAX_APPLIED_PER_USER]
        self._save()


async def apply_outbox_batch(
    state: Any,
    store: OutboxStore,
    principal: Any,
    ops: list[Any],
) -> dict[str, Any]:
    results: list[dict[str, Any]] = []
    accepted: list[str] = []
    skipped: list[str] = []

    for op in ops:
        if not isinstance(op, dict):
            continue
        op_id = str(op.get("op_id") or "").strip()
        kind = str(op.get("kind") or "").strip().lower()
        if not op_id:
            results.append({"op_id": "", "ok": False, "error": "missing op_id"})
            continue
        if store.has_op(principal.user_id, op_id):
            skipped.append(op_id)
            results.append({"op_id": op_id, "ok": True, "duplicate": True})
            continue
        try:
            if kind in ("like", "unlike"):
                track = op.get("track") if isinstance(op.get("track"), dict) else {}
                if not track:
                    raise ValueError("missing track payload")
                ckey = await state.cache.set_liked(track, kind == "like")
                store.record_op(principal.user_id, op_id)
                accepted.append(op_id)
                results.append({"op_id": op_id, "ok": True, "canonical_key": ckey, "liked": kind == "like"})
            elif kind == "queue_set":
                items = op.get("items") if isinstance(op.get("items"), list) else []
                user_st = await state.users.get_state(principal.user_id, role=principal.role)
                user_st.queue = items
                await state.users.persist_state(user_st)
                store.record_op(principal.user_id, op_id)
                accepted.append(op_id)
                results.append({"op_id": op_id, "ok": True, "queue_length": len(items)})
            elif kind == "lyrics_offset":
                track_id = str(op.get("track_id") or "").strip()
                offset_ms = int(op.get("offset_ms") or 0)
                if not track_id:
                    raise ValueError("missing track_id")
                saved = state.lyrics_offsets.set_offset(track_id, offset_ms)
                store.record_op(principal.user_id, op_id)
                accepted.append(op_id)
                results.append({"op_id": op_id, "ok": True, "offset_ms": saved})
            else:
                results.append({"op_id": op_id, "ok": False, "error": f"unsupported op kind: {kind or 'empty'}"})
        except Exception as exc:  # noqa: BLE001
            results.append({"op_id": op_id, "ok": False, "error": str(exc)})

    return {
        "ok": True,
        "user_id": principal.user_id,
        "accepted": accepted,
        "skipped_duplicates": skipped,
        "results": results,
    }
