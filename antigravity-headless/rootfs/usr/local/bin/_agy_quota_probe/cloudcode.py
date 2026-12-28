"""Optional direct CloudCode OAuth probe helpers (disabled by default for ToS safety)."""

from __future__ import annotations

import json
import logging
import os
import platform
import shutil
import subprocess
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

from _agy_quota_probe.tiers import (
    build_tos_appeal_url,
    extract_google_url,
    normalize_subscription_tier,
    parse_iso_ts,
)

LOG = logging.getLogger("agy-status-server")


def _build_user_agent(cli_ver: str | None = None) -> str:
    ver = cli_ver or "1.5.30"
    arch = "arm64" if platform.machine().lower() in ("aarch64", "arm64") else "amd64"
    return f"antigravity/{ver} {platform.system().lower()}/{arch}"


def _refresh_local_token(oauth_payload: dict[str, Any], cli_ver: str | None = None) -> str:
    """Return valid OAuth access_token, refreshing locally via isolated `agy models` if expired."""
    raw_tok = oauth_payload.get("token")
    tok_obj: dict[str, Any] = raw_tok if isinstance(raw_tok, dict) else {}
    access_tok = str(tok_obj.get("access_token") or "").strip()
    exp = parse_iso_ts(str(tok_obj.get("expiry") or "")) or 0.0
    if access_tok and exp > time.time() + 120:
        return access_tok
    if not shutil.which("agy"):
        return access_tok
    try:
        with tempfile.TemporaryDirectory(prefix="agy_tok_") as tmpdir:
            gdir = Path(tmpdir) / ".gemini" / "antigravity-cli"
            gdir.mkdir(parents=True, exist_ok=True)
            tf = gdir / "antigravity-oauth-token"
            payload_str = json.dumps(oauth_payload)
            if os.name != "nt":
                fd = os.open(tf, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
                with os.fdopen(fd, "w", encoding="utf-8") as handle:
                    handle.write(payload_str)
            else:
                tf.write_text(payload_str, encoding="utf-8")
            env = {
                **os.environ,
                "HOME": tmpdir,
                "XDG_CONFIG_HOME": tmpdir,
                "XDG_CACHE_HOME": tmpdir,
                "XDG_RUNTIME_DIR": tmpdir,
            }
            subprocess.run(["agy", "models"], env=env, capture_output=True, text=True, timeout=20, check=False)
            refreshed = json.loads(tf.read_text(encoding="utf-8"))
            if isinstance(refreshed, dict) and isinstance(refreshed.get("token"), dict):
                return str(refreshed["token"].get("access_token") or access_tok).strip()
    except Exception as exc:  # noqa: BLE001
        LOG.debug("Local isolated token refresh failed (%s)", type(exc).__name__)
    return access_tok


def probe_oauth_cloudcode(oauth_payload: dict[str, Any], cli_ver: str | None = None) -> dict[str, Any]:
    """Optional direct CloudCode probe (disabled by default for strict ToS safety)."""
    if os.environ.get("AGY_ALLOW_DIRECT_CLOUDCODE", "false").strip().lower() != "true":
        return {}
    token = _refresh_local_token(oauth_payload, cli_ver=cli_ver)
    if not token:
        return {}
    ua = _build_user_agent(cli_ver)
    out: dict[str, Any] = {}
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json", "User-Agent": ua}

    for base in ("https://daily-cloudcode-pa.googleapis.com", "https://cloudcode-pa.googleapis.com"):
        try:
            req = urllib.request.Request(
                f"{base}/v1internal:fetchAvailableModels", data=b"{}", headers=headers, method="POST"
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
            models = data.get("models") if isinstance(data, dict) else None
            if not isinstance(models, dict):
                continue
            for kind, keys, substr in (
                (
                    "gemini",
                    ("gemini-4-hydrogen-sonar", "gemini-3.8-flash-tiered", "gemini-2.5-pro", "gemini-3-flash"),
                    "gemini",
                ),
                ("claude", ("claude-sonnet-4-6", "claude-opus-4-6-thinking", "gpt-oss-120b-medium"), "claude"),
            ):
                matched = [
                    models[k]["quotaInfo"]
                    for k in keys
                    if isinstance(models.get(k), dict) and isinstance(models[k].get("quotaInfo"), dict)
                ]
                if not matched:
                    matched = [
                        v["quotaInfo"]
                        for k, v in models.items()
                        if substr in k and isinstance(v, dict) and isinstance(v.get("quotaInfo"), dict)
                    ]
                if matched:
                    worst = min(matched, key=lambda q: float(q.get("remainingFraction") or 0.0))
                    rem = worst.get("remainingFraction")
                    if rem is not None:
                        out[f"{kind}_rem"] = float(rem)
                    rst = parse_iso_ts(str(worst.get("resetTime") or ""))
                    if rst:
                        out[f"{kind}_reset"] = rst
            break
        except Exception as exc:  # noqa: BLE001
            LOG.debug("CloudCode fetchAvailableModels failed on %s: %s", base, exc)

    for base in ("https://daily-cloudcode-pa.googleapis.com", "https://cloudcode-pa.googleapis.com"):
        try:
            req = urllib.request.Request(
                f"{base}/v1internal:loadCodeAssist",
                data=json.dumps({"metadata": {"ideType": "ANTIGRAVITY"}}).encode("utf-8"),
                headers=headers,
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=10) as resp:
                data = json.loads(resp.read().decode("utf-8", errors="replace"))
            if isinstance(data, dict):
                if isinstance(data.get("currentTier"), dict):
                    tier = data["currentTier"]
                    sub = str(tier.get("name") or tier.get("id") or "").strip()
                    if sub:
                        t_key, t_label, wk_usd, fh_usd = normalize_subscription_tier(sub)
                        out["subscription"] = t_label
                        out["plan_tier"] = t_key
                        if wk_usd > 0:
                            out["weekly_budget_usd"] = wk_usd
                            out["five_hour_budget_usd"] = fh_usd
                tiers = data.get("ineligibleTiers")
                if isinstance(tiers, list) and tiers:
                    first = tiers[0] if isinstance(tiers[0], dict) else {}
                    out["tos_healthy"] = False
                    out["tos_status"] = str(first.get("reasonCode") or "ineligible").lower()
                    captured = extract_google_url(first) or extract_google_url(data)
                    out["appeal_url"] = build_tos_appeal_url("", captured)
                    detail = str(first.get("reasonMessage") or first.get("validationMessage") or "").strip()[:240]
                    if detail:
                        out["reason_detail"] = detail
                break
        except urllib.error.HTTPError as exc:
            body_text = ""
            try:
                body_text = exc.read(4096).decode("utf-8", errors="replace")
            except OSError as read_exc:
                LOG.debug("CloudCode HTTPError body read failed: %s", read_exc)
            if exc.code in (401, 403):
                out["tos_healthy"] = False
                out["tos_status"] = "verification_required" if exc.code == 403 else "auth_expired"
                parsed_err: Any = None
                if body_text.strip().startswith("{"):
                    try:
                        parsed_err = json.loads(body_text)
                    except json.JSONDecodeError as je:
                        LOG.debug("CloudCode HTTPError JSON parse skipped: %s", je)
                if exc.code == 403:
                    captured = extract_google_url(parsed_err) or extract_google_url(body_text)
                    out["appeal_url"] = build_tos_appeal_url("", captured)
                detail = ""
                if isinstance(parsed_err, dict):
                    err_obj = parsed_err.get("error")
                    if isinstance(err_obj, dict):
                        detail = str(err_obj.get("message") or "").strip()[:240]
                if not detail and body_text.strip():
                    detail = body_text.strip()[:240]
                if detail:
                    out["reason_detail"] = detail
                break
        except Exception as exc:  # noqa: BLE001
            LOG.debug("CloudCode loadCodeAssist failed on %s: %s", base, exc)

    if isinstance(out.get("gemini_rem"), (int, float)) and out["gemini_rem"] <= 0.05:
        out["quota_exhausted"] = True
    return out
