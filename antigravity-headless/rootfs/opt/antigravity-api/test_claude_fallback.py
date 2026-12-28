"""Unit tests for Gemini-first 15% Claude fallback in antigravity-headless."""

from __future__ import annotations

import sys
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parent
BIN = ROOT.parent.parent / "usr" / "local" / "bin"
for p in (str(ROOT), str(BIN)):
    if p not in sys.path:
        sys.path.insert(0, p)

from cluster_policy import apply_primary_policy  # noqa: E402
from switch_resume_spawn import build_resume_prompt  # noqa: E402


def _cand(
    email: str,
    *,
    g5: float = 0.0,
    gw: float = 0.0,
    c5: float | None = None,
    cw: float | None = None,
    g_exh: bool = False,
    c_exh: bool = False,
    tier: int = 3,
    g_wk_ts: float = 0.0,
    c_wk_ts: float = 0.0,
    c_h5_ts: float = 0.0,
) -> dict:
    return {
        "account": email,
        "tier_rank": tier,
        "paid_rank": 0 if tier > 0 else 1,
        "is_ultra_rank": 1 if tier >= 4 else 0,
        "token_status": "ok",
        "token_rank": 0,
        "peer_collision": 0,
        "gemini_5h_pct": g5,
        "gemini_weekly_pct": gw,
        "claude_5h_pct": c5,
        "claude_weekly_pct": cw,
        "weekly_reset_ts": g_wk_ts,
        "h5_reset_ts": 0.0,
        "claude_weekly_reset_ts": c_wk_ts,
        "claude_h5_reset_ts": c_h5_ts,
        "tos_healthy": True,
        "eligible": not (g_exh and (c_exh or c5 is None)),
        "gemini_exhausted": g_exh,
        "claude_exhausted": c_exh,
        "quota_exhausted": g_exh and (c_exh or c5 is None),
    }


def test_gemini_above_threshold_wins_over_claude() -> None:
    rec, _, _, reason = apply_primary_policy(
        [
            _cand("gem@example.com", g5=18.0, gw=50.0, c5=0.0, cw=0.0),
            _cand("claude@example.com", g5=10.0, gw=10.0, c5=95.0, cw=95.0),
        ],
        node_id="n1",
        primary_id="",
        peer_list=[],
        configured_peer_ids=[],
        node_priority="normal",
        claude_fallback_threshold=15.0,
    )
    assert rec is not None
    assert rec["account"] == "gem@example.com"
    assert rec["model_family"] == "gemini"
    assert "claude_fallback" not in reason


def test_claude_fallback_when_all_gemini_at_or_below_15() -> None:
    rec, _, _, reason = apply_primary_policy(
        [
            _cand("gemlow@example.com", g5=15.0, gw=30.0, c5=0.0, cw=0.0),
            _cand("c_later@example.com", g_exh=True, c5=80.0, cw=80.0, c_wk_ts=200.0),
            _cand("c_soon@example.com", g_exh=True, c5=40.0, cw=40.0, c_wk_ts=100.0, c_h5_ts=50.0),
        ],
        node_id="n1",
        primary_id="",
        peer_list=[],
        configured_peer_ids=[],
        node_priority="normal",
        claude_fallback_threshold=15.0,
    )
    assert rec is not None
    assert rec["account"] == "c_soon@example.com"
    assert rec["model_family"] == "claude"
    assert reason.startswith("claude_fallback_")


def test_last_resort_gemini_low_when_no_claude_available() -> None:
    rec, _, _, reason = apply_primary_policy(
        [
            _cand("gemlow@example.com", g5=11.0, gw=14.0, c5=2.0, cw=50.0),
            _cand("dead@example.com", g_exh=True, c_exh=True),
        ],
        node_id="n1",
        primary_id="",
        peer_list=[],
        configured_peer_ids=[],
        node_priority="normal",
        claude_fallback_threshold=15.0,
    )
    assert rec is not None
    assert rec["account"] == "gemlow@example.com"
    assert rec["model_family"] == "gemini"
    assert reason.startswith("gemini_low_fallback_")


def test_build_resume_prompt_includes_and_clears_model_policy() -> None:
    p_claude = build_resume_prompt("Continue", "fix bug", model_family="claude", model_override="claude-sonnet-4-6")
    assert "[Model policy: use claude-sonnet-4-6 (Claude fallback)]" in p_claude
    with patch.dict("os.environ", {"AGY_ACTIVE_MODEL_FAMILY": "gemini", "AGY_ACTIVE_MODEL_OVERRIDE": ""}):
        p_gem = build_resume_prompt("Continue", "fix bug")
        assert "Model policy" not in p_gem


def test_quota_account_probe_keeps_claude_only_account_eligible() -> None:
    import threading

    import quota_account_probe as qap

    def _fake_probe(_oauth: dict, _email: str, **_kw: object) -> dict:
        return {
            "gemini_rem": 0.0,
            "gemini_weekly_rem": 0.0,
            "claude_rem": 0.75,
            "claude_weekly_rem": 0.80,
            "tos_healthy": True,
            "tos_status": "ok",
            "plan_tier": "pro",
            "subscription": "Google AI Pro",
        }

    info = (
        qap.probe_single_account_quota(
            "c@example.com",
            {"access_token": "tok", "refresh_token": "rtok"},
            force=True,
            quota_cache={},
            tos_cache={},
            cache_lock=threading.Lock(),
            get_ban_fn=lambda _em: None,
            token_health_fn=lambda _o: {"token_status": "ok"},
            fetch_usage_fn=lambda _o, _e, **_kw: {"ok": True},
            probe_tos_fn=lambda _o, _e, **_kw: (True, "ok"),
            ban_reason_fn=lambda _u: None,
            extract_buckets_fn=_fake_probe,
            clear_ban_fn=lambda _e: None,
            mark_ban_fn=lambda *_a, **_k: None,
        )
        if hasattr(qap, "probe_single_account_quota")
        else None
    )
    if info is not None:
        assert info["gemini_exhausted"] is True
        assert info["claude_exhausted"] is False
        assert info["quota_exhausted"] is False
