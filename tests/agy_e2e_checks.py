"""HTTP helpers and API assertion runner for the Antigravity Headless E2E suite."""

from __future__ import annotations

import asyncio
import json
import sys
import time
import urllib.error
import urllib.request
from typing import Any


def _http_json(
    url: str,
    *,
    method: str = "GET",
    payload: dict[str, Any] | None = None,
    headers: dict[str, str] | None = None,
    timeout: float = 15.0,
) -> tuple[int, Any]:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req_headers = {"Accept": "application/json", **(headers or {})}
    if data is not None:
        req_headers.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=req_headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            try:
                return resp.status, json.loads(raw)
            except ValueError:
                return resp.status, raw
    except urllib.error.HTTPError as err:
        raw = err.read().decode("utf-8", errors="replace")
        try:
            return err.code, json.loads(raw)
        except ValueError:
            return err.code, raw


def _wait_healthy(base_url: str, timeout_sec: float = 90.0) -> dict[str, Any]:
    deadline = time.monotonic() + timeout_sec
    last_err = ""
    while time.monotonic() < deadline:
        try:
            code, data = _http_json(f"{base_url.rstrip('/')}/api/health", timeout=5.0)
            if code == 200 and isinstance(data, dict):
                return data
            last_err = f"HTTP {code}: {data}"
        except Exception as exc:
            last_err = str(exc)
        time.sleep(2.0)
    raise RuntimeError(f"Timed out waiting for {base_url}/api/health ({last_err})")


class SuiteRunner:
    """Collects and executes parameterized E2E assertions."""

    def __init__(self) -> None:
        self.results: list[dict[str, Any]] = []

    def check(self, name: str, fn: Any) -> Any:
        t0 = time.monotonic()
        try:
            detail = fn()
            self.results.append(
                {"name": name, "ok": True, "duration_s": round(time.monotonic() - t0, 2), "detail": detail}
            )
            print(f"[PASS] {name}" + (f" ({detail})" if detail else ""))
            return detail
        except Exception as exc:
            self.results.append(
                {"name": name, "ok": False, "duration_s": round(time.monotonic() - t0, 2), "error": str(exc)}
            )
            print(f"[FAIL] {name}: {exc}", file=sys.stderr)
            raise

    def verify_node_apis(self, label: str, base_url: str, *, mode: str, seed_accounts: bool) -> None:
        base = base_url.rstrip("/")

        def _health() -> str:
            h = _wait_healthy(base)
            assert h.get("status") or h.get("ok") is not False, f"Bad health payload: {h}"
            code_auth, auth_st = _http_json(f"{base}/auth/status")
            assert code_auth == 200 and auth_st.get("authenticated") is True, f"Auth failed: {auth_st}"
            code_st, st = _http_json(f"{base}/api/status")
            assert code_st == 200 and isinstance(st, dict), f"/api/status failed: {st}"
            code_cap, cap = _http_json(f"{base}/api/capabilities")
            assert code_cap == 200 and isinstance(cap, dict), f"/api/capabilities failed: {cap}"
            code_ui, ui_html = _http_json(f"{base}/")
            assert code_ui == 200 and "Antigravity" in str(ui_html), "Root HTML check failed"
            return f"auth={auth_st.get('authenticated')} cap_keys={len(cap)}"

        self.check(f"{label}:health_auth_ui", _health)

        def _quota_and_usage() -> str:
            c1, q = _http_json(f"{base}/api/accounts/quotas")
            assert c1 == 200 and isinstance(q, dict), f"quotas failed: {q}"
            c2, us = _http_json(f"{base}/api/usage/summary")
            assert c2 == 200 and isinstance(us, dict), f"usage/summary failed: {us}"
            c3, sess = _http_json(f"{base}/api/usage/sessions")
            assert c3 == 200 and isinstance(sess, dict), f"usage/sessions failed: {sess}"
            c4, hm = _http_json(f"{base}/api/usage/heatmap")
            assert c4 == 200 and isinstance(hm, dict), f"usage/heatmap failed: {hm}"
            c5, _exp = _http_json(f"{base}/api/usage/export")
            assert c5 == 200, f"usage/export failed: {c5}"
            return f"accounts={q.get('total_accounts', 0)}"

        self.check(f"{label}:quota_and_usage", _quota_and_usage)

        def _quotanap() -> str:
            c1, st = _http_json(f"{base}/api/quotanap/status")
            assert c1 == 200 and isinstance(st, dict), f"quotanap/status failed: {st}"
            c2, cp = _http_json(
                f"{base}/api/quotanap/checkpoint",
                method="POST",
                payload={"reason": "ci_e2e_test", "current_phase": "e2e"},
            )
            assert c2 == 200 and cp.get("ok") is not False, f"quotanap/checkpoint failed: {cp}"
            c3, hf = _http_json(f"{base}/api/quotanap/handoff")
            assert c3 == 200 and isinstance(hf, dict), f"quotanap/handoff failed: {hf}"
            c4, rs = _http_json(f"{base}/api/quotanap/resume", method="POST", payload={})
            assert c4 == 200, f"quotanap/resume failed: {rs}"
            return f"light={st.get('traffic_light', 'unknown')}"

        self.check(f"{label}:quotanap_lifecycle", _quotanap)

        def _ui_ux_and_runtime_apis() -> str:
            assets = [
                "/static/css/faserf-tokens.css",
                "/static/css/faserf-themes.css",
                "/static/css/quotanap.css",
                "/static/js/btw.js",
                "/static/js/quotanap.js",
                "/static/js/artifacts.js",
                "/static/js/themes.js",
                "/static/fonts/ibm-plex-sans-latin-var.woff2",
            ]
            for asset in assets:
                req = urllib.request.Request(f"{base}{asset}", method="GET")
                with urllib.request.urlopen(req, timeout=10) as resp:
                    assert resp.status == 200 and len(resp.read()) > 0, f"Asset failed: {asset}"
            for ep in ("/api/sdk/status", "/api/git/status", "/api/diagnostics/latest", "/api/scrum/state"):
                c_ep, d_ep = _http_json(f"{base}{ep}")
                assert c_ep == 200 and isinstance(d_ep, dict), f"Endpoint {ep} failed: {c_ep}"
            return f"assets={len(assets)} runtime_eps=4"

        self.check(f"{label}:ui_assets_and_runtime_apis", _ui_ux_and_runtime_apis)

        def _ws_live() -> str:
            async def _ping_ws() -> int:
                import aiohttp

                ws_url = base.replace("http://", "ws://").replace("https://", "wss://") + "/ws"
                async with (
                    aiohttp.ClientSession() as sess,
                    sess.ws_connect(ws_url, timeout=aiohttp.ClientWSTimeout(ws_close=10)) as ws,
                ):
                    msg = await asyncio.wait_for(ws.receive(), timeout=5.0)
                    return len(str(msg.data))

            nbytes = asyncio.run(_ping_ws())
            return f"ws_bytes={nbytes}"

        self.check(f"{label}:websocket_stream", _ws_live)

        if mode == "ci" and seed_accounts:

            def _accounts_switch() -> str:
                accounts_payload = {
                    "accounts": {
                        "ci-alpha@example.com": {
                            "email": "ci-alpha@example.com",
                            "access_token": "ci-token-alpha",
                            "refresh_token": "ci-refresh-alpha",
                        },
                        "ci-beta@example.com": {
                            "email": "ci-beta@example.com",
                            "access_token": "ci-token-beta",
                            "refresh_token": "ci-refresh-beta",
                        },
                    }
                }
                c_imp, imp = _http_json(f"{base}/api/cluster/accounts-sync", method="POST", payload=accounts_payload)
                assert c_imp == 200 and imp.get("ok") is True, f"import failed: {imp}"
                c_sw1, sw1 = _http_json(
                    f"{base}/api/accounts/switch", method="POST", payload={"account": "ci-alpha@example.com"}
                )
                assert c_sw1 == 200 and sw1.get("ok") is True, f"switch alpha failed: {sw1}"
                c_sw2, sw2 = _http_json(
                    f"{base}/api/accounts/switch", method="POST", payload={"account": "ci-beta@example.com"}
                )
                assert c_sw2 == 200 and sw2.get("ok") is True, f"switch beta failed: {sw2}"
                c_fg, fg = _http_json(
                    f"{base}/api/accounts/family-groups",
                    method="POST",
                    payload={"groups": {"ci_family": ["ci-alpha@example.com", "ci-beta@example.com"]}, "unlinked": []},
                )
                assert c_fg == 200 and fg.get("ok") is True, f"family-groups failed: {fg}"
                return "switched alpha->beta + family-groups"

            self.check(f"{label}:accounts_switch_and_groups", _accounts_switch)

        def _sessions_scrum_routines() -> str:
            c_th, th = _http_json(
                f"{base}/api/threads",
                method="POST",
                payload={"title": "CI E2E Thread", "prompt": "echo ci_e2e_ok"},
            )
            assert c_th == 200 and th.get("ok") is not False, f"thread create failed: {th}"
            c_cp, cp = _http_json(
                f"{base}/api/checkpoints",
                method="POST",
                payload={"session_id": "ci-e2e", "summary": "E2E checkpoint", "open_items": ["verify"]},
            )
            assert c_cp == 200, f"checkpoint failed: {cp}"
            c_rt, rt = _http_json(
                f"{base}/api/routines",
                method="POST",
                payload={
                    "name": "CI Routine",
                    "schedule_type": "interval",
                    "schedule_expr": "3600",
                    "prompt": "noop",
                },
            )
            assert c_rt == 200 and isinstance(rt, dict), f"routine create failed: {rt}"
            rid = (rt.get("routine") or {}).get("id") or rt.get("id")
            if rid:
                c_del_rt, _ = _http_json(f"{base}/api/routines/{rid}", method="DELETE")
                assert c_del_rt in (200, 204), f"routine delete failed: {c_del_rt}"

            c_sc, sc = _http_json(
                f"{base}/api/scrum/tasks",
                method="POST",
                payload={"title": "CI Scrum Task", "prompt": "Inspect repo", "status": "backlog", "priority": "P2"},
            )
            assert c_sc == 200 and sc.get("ok") is True, f"scrum create failed: {sc}"
            tid = sc["task"]["task_id"]
            c_sub, sub = _http_json(
                f"{base}/api/scrum/tasks/{tid}/subtasks",
                method="POST",
                payload={"prompt": "CI subtask check"},
            )
            assert c_sub == 200 and sub.get("ok") is True, f"scrum subtask failed: {sub}"
            c_upd, upd = _http_json(
                f"{base}/api/scrum/tasks/{tid}",
                method="PUT",
                payload={"status": "done"},
            )
            assert c_upd == 200 and upd.get("ok") is True, f"scrum stop/update failed: {upd}"
            c_del, d_res = _http_json(f"{base}/api/scrum/tasks/{tid}", method="DELETE")
            assert c_del == 200 and d_res.get("ok") is True, f"scrum delete failed: {d_res}"

            c_ar, _ = _http_json(f"{base}/config/auto-resume", method="POST", payload={"enabled": True})
            assert c_ar == 200, f"auto-resume failed: {c_ar}"
            c_res, _ = _http_json(f"{base}/resume", method="POST", payload={})
            assert c_res == 200, f"resume failed: {c_res}"
            return f"scrum_task={tid}"

        if mode == "ci":
            self.check(f"{label}:sessions_scrum_routines", _sessions_scrum_routines)
        else:

            def _live_readonly() -> str:
                c1, st = _http_json(f"{base}/api/scrum/state")
                assert c1 == 200 and st.get("ok") is True, f"scrum/state failed: {st}"
                c2, th = _http_json(f"{base}/api/threads")
                assert c2 == 200, f"threads failed: {th}"
                c3, cp = _http_json(f"{base}/api/checkpoints")
                assert c3 == 200, f"checkpoints failed: {cp}"
                return f"tasks={len(st.get('tasks', []))}"

            self.check(f"{label}:live_readonly_runtime", _live_readonly)

    def verify_cluster(
        self, primary_url: str, peer_url: str, peer_internal_url: str, primary_internal_url: str
    ) -> None:
        def _run() -> str:
            c1, _ = _http_json(
                f"{primary_url.rstrip('/')}/cluster/peers",
                method="POST",
                payload={"peers": [peer_internal_url]},
            )
            assert c1 == 200, f"primary peers set failed: {c1}"
            c2, _ = _http_json(
                f"{peer_url.rstrip('/')}/cluster/peers",
                method="POST",
                payload={"peers": [primary_internal_url]},
            )
            assert c2 == 200, f"peer peers set failed: {c2}"
            c3, sync_res = _http_json(f"{primary_url.rstrip('/')}/api/cluster/sync", method="POST", payload={})
            assert c3 == 200 and sync_res.get("ok") is True, f"cluster sync failed: {sync_res}"
            c4, state = _http_json(f"{primary_url.rstrip('/')}/api/cluster/state")
            assert c4 == 200 and isinstance(state, dict), f"cluster state failed: {state}"
            c5, sel = _http_json(f"{primary_url.rstrip('/')}/cluster/select", method="POST", payload={})
            assert c5 == 200 and isinstance(sel, dict), f"cluster select failed: {sel}"
            c6, srvs = _http_json(f"{primary_url.rstrip('/')}/api/servers")
            assert c6 == 200 and srvs.get("ok") is True, f"api/servers failed: {srvs}"
            return f"peers={len(srvs.get('servers', []))}"

        self.check("cluster:two_node_sync_and_select", _run)
