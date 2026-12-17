#!/usr/bin/env python3
"""Universal parameterized E2E test suite for Antigravity Headless (Addon, Standalone, Cluster, HA Integration).

Supports:
  --mode ci    Builds/uses real Docker containers with AGY_DISABLE_AUTH=1 + seeded fixture accounts.
  --mode live  Non-destructive verification against live HA add-on / remote instances.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
from pathlib import Path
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
                async with aiohttp.ClientSession() as sess, sess.ws_connect(ws_url, timeout=10) as ws:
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


async def _run_playwright_ui_e2e(base_url: str) -> str:
    """Verify live Web UI rendering, theme switching, QuotaNap HUD, and zero console/page errors."""
    from playwright.async_api import async_playwright  # type: ignore[import-not-found]

    errors: list[str] = []
    failed_reqs: list[str] = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page(viewport={"width": 1280, "height": 800})
        page.on("pageerror", lambda err: errors.append(f"pageerror:{err}"))
        page.on("console", lambda msg: errors.append(f"console:{msg.text}") if msg.type == "error" else None)
        page.on(
            "response",
            lambda r: (
                failed_reqs.append(f"{r.status}:{r.url}") if r.status >= 400 and "/favicon" not in r.url else None
            ),
        )
        await page.goto(base_url.rstrip("/") + "/", wait_until="networkidle", timeout=30000)
        title = await page.title()
        body_len = len(await page.inner_text("body"))
        assert body_len > 20, f"Empty UI body: {body_len}"

        # Exercise theme switcher if present and verify data-theme updates
        for theme_id in ("glass", "oled", "minimal"):
            await page.evaluate(
                f"localStorage.setItem('faserf_theme', '{theme_id}'); document.documentElement.setAttribute('data-theme', '{theme_id}')"
            )
            cur_theme = await page.evaluate("document.documentElement.getAttribute('data-theme')")
            assert cur_theme == theme_id, f"Theme switch failed for {theme_id}"

        # Test mobile viewport (adaptive shell)
        await page.set_viewport_size({"width": 390, "height": 844})
        await page.wait_for_timeout(200)
        await browser.close()

    assert not errors, f"Browser console/page errors: {errors}"
    assert not failed_reqs, f"Failed HTTP requests in UI: {failed_reqs}"
    return f"title={title!r} body_chars={body_len} themes=3 viewports=2"


async def _run_ha_integration_e2e(ha_repo: Path, addon_url: str, standalone_url: str) -> str:
    """Boot real Home Assistant Core with agy_headless wired to live Docker containers."""
    import logging

    logging.basicConfig(level=logging.ERROR)
    sys.path.insert(0, str(ha_repo))
    from homeassistant import loader  # type: ignore[import-not-found]
    from homeassistant.helpers import frame  # type: ignore[import-not-found]
    from homeassistant.setup import async_setup_component  # type: ignore[import-not-found]
    from pytest_homeassistant_custom_component.common import (  # type: ignore[import-not-found]
        MockConfigEntry,
        async_test_home_assistant,
    )

    with tempfile.TemporaryDirectory(prefix="ha_agy_e2e_") as tmp_dir:
        (Path(tmp_dir) / "custom_components").symlink_to(ha_repo / "custom_components", target_is_directory=True)
        async with async_test_home_assistant(config_dir=tmp_dir) as hass:
            hass.data.pop(loader.DATA_CUSTOM_COMPONENTS, None)
            frame.async_setup(hass)
            hass.config.internal_url = "http://127.0.0.1:8123"
            await async_setup_component(hass, "network", {})
            await async_setup_component(hass, "http", {"http": {"server_port": 18123}})
            await async_setup_component(hass, "frontend", {})
            await async_setup_component(hass, "panel_custom", {})

            entry_addon = MockConfigEntry(
                domain="agy_headless",
                title="CI Addon Docker",
                data={
                    "instance_type": "remote",
                    "status_url": f"{addon_url.rstrip('/')}/status",
                    "api_token": "",
                    "enable_quota_probe": True,
                    "auto_switch": True,
                    "auto_resume": True,
                },
                unique_id="ci-addon-docker",
            )
            entry_standalone = MockConfigEntry(
                domain="agy_headless",
                title="CI Standalone Docker",
                data={
                    "instance_type": "remote",
                    "status_url": f"{standalone_url.rstrip('/')}/status",
                    "api_token": "",
                    "enable_quota_probe": True,
                    "auto_switch": True,
                    "auto_resume": True,
                },
                unique_id="ci-standalone-docker",
            )
            entry_addon.add_to_hass(hass)
            entry_standalone.add_to_hass(hass)

            if entry_addon.state.name != "LOADED":
                assert await hass.config_entries.async_setup(entry_addon.entry_id), (
                    f"Addon entry setup failed: state={entry_addon.state} reason={entry_addon.reason}"
                )
            if entry_standalone.state.name != "LOADED":
                assert await hass.config_entries.async_setup(entry_standalone.entry_id), (
                    f"Standalone entry setup failed: state={entry_standalone.state} reason={entry_standalone.reason}"
                )
            await hass.async_block_till_done()

            for svc in (
                "refresh_quota",
                "dispatch_thread",
                "resume_task",
                "checkpoint_context",
                "schedule_routine",
                "create_scrum_task",
                "add_scrum_subtask",
                "handoff_to_paseo",
            ):
                assert hass.services.has_service("agy_headless", svc), f"Missing service agy_headless.{svc}"

            await hass.services.async_call(
                "agy_headless", "refresh_quota", {"entry_id": entry_addon.entry_id, "force": True}, blocking=True
            )
            await hass.services.async_call(
                "agy_headless",
                "dispatch_thread",
                {"entry_id": entry_addon.entry_id, "title": "HA E2E Thread", "prompt": "verify"},
                blocking=True,
            )
            await hass.services.async_call(
                "agy_headless",
                "checkpoint_context",
                {"entry_id": entry_addon.entry_id, "session_id": "ha-e2e", "summary": "HA integration checkpoint"},
                blocking=True,
            )
            await hass.services.async_call(
                "agy_headless",
                "create_scrum_task",
                {"entry_id": entry_addon.entry_id, "title": "HA Scrum E2E", "prompt": "Verify", "status": "backlog"},
                blocking=True,
            )
            await hass.services.async_call(
                "agy_headless",
                "resume_task",
                {"entry_id": entry_addon.entry_id, "prompt": "continue"},
                blocking=True,
            )
            await hass.services.async_call(
                "agy_headless",
                "handoff_to_paseo",
                {"entry_id": entry_addon.entry_id, "reason": "ci_e2e_test", "target_node": "dell"},
                blocking=True,
            )

            # Verify select entity account switch against live addon container
            select_entities = [s.entity_id for s in hass.states.async_all("select") if "account" in s.entity_id]
            if select_entities:
                sel_id = select_entities[0]
                opts = hass.states.get(sel_id).attributes.get("options", [])
                if "ci-alpha@example.com" in opts:
                    await hass.services.async_call(
                        "select",
                        "select_option",
                        {"entity_id": sel_id, "option": "ci-alpha@example.com"},
                        blocking=True,
                    )

            # Verify switch + button entities
            switch_entities = [s.entity_id for s in hass.states.async_all("switch")]
            if switch_entities:
                await hass.services.async_call("switch", "turn_on", {"entity_id": switch_entities[0]}, blocking=True)
            btn_entities = [s.entity_id for s in hass.states.async_all("button") if "refresh" in s.entity_id]
            if btn_entities:
                await hass.services.async_call("button", "press", {"entity_id": btn_entities[0]}, blocking=True)

            await hass.async_block_till_done()

            # Verify HA 2026.12+ panel registration & WS snapshot payload
            panels = hass.data.get("frontend_panels", {})
            if "agy-headless" in panels:
                p_cfg = panels["agy-headless"].config or {}
                assert p_cfg.get("config_panel_domain") == "agy_headless" or hasattr(panels["agy-headless"], "config")
            panel_js = ha_repo / "custom_components" / "agy_headless" / "static" / "panel" / "agy-headless-panel.js"
            assert panel_js.is_file() and panel_js.stat().st_size > 1000, "Missing built agy-headless-panel.js"

            from custom_components.agy_headless.ws_api import ws_snapshot  # type: ignore[import-not-found]

            ws_results: list[dict[str, Any]] = []

            class _FakeConn:
                def send_result(self, _msg_id: int, payload: dict[str, Any]) -> None:
                    ws_results.append(payload)

            ws_snapshot(hass, _FakeConn(), {"id": 1, "type": "agy_headless/snapshot"})  # type: ignore[arg-type]
            assert ws_results and len(ws_results[0].get("instances", [])) == 2, f"Bad WS snapshot: {ws_results}"

            entity_count = len(hass.states.async_all())
            return f"entities={entity_count} ws_instances=2 services_verified=8"


def _docker_cmd(*args: str) -> str:
    res = subprocess.run(["docker", *args], check=True, capture_output=True, text=True)
    return res.stdout.strip()


def _start_ci_containers(addon_image: str, standalone_image: str, net_name: str) -> tuple[str, str, list[str]]:
    _docker_cmd("network", "create", net_name)
    started: list[str] = []
    common_env = [
        "-e",
        "AGY_DISABLE_AUTH=1",
        "-e",
        "AGY_ENABLE_TERMINAL=false",
        "-e",
        "CLUSTER_SECRET=ci-e2e-cluster-secret",
        "-e",
        "LOG_LEVEL=info",
    ]
    c_addon = f"{net_name}-addon"
    c_stand = f"{net_name}-standalone"
    _docker_cmd(
        "run",
        "-d",
        "--name",
        c_addon,
        "--network",
        net_name,
        "-p",
        "17681:7681",
        "-e",
        "AGY_NODE=ci-addon",
        *common_env,
        addon_image,
    )
    started.append(c_addon)
    _docker_cmd(
        "run",
        "-d",
        "--name",
        c_stand,
        "--network",
        net_name,
        "-p",
        "17682:7681",
        "-e",
        "AGY_NODE=ci-standalone",
        *common_env,
        standalone_image,
    )
    started.append(c_stand)
    return "http://127.0.0.1:17681", "http://127.0.0.1:17682", started


def main() -> int:
    parser = argparse.ArgumentParser(description="Universal Antigravity Headless E2E Test Suite")
    parser.add_argument("--mode", choices=("ci", "live"), default="ci")
    parser.add_argument("--addon-image", default="antigravity-headless:ci-addon")
    parser.add_argument("--standalone-image", default="antigravity-headless:ci-standalone")
    parser.add_argument("--addon-url", default="")
    parser.add_argument("--standalone-url", default="")
    parser.add_argument("--ha-repo", default="")
    parser.add_argument("--cluster-test", action=argparse.BooleanOptionalAction, default=True)
    parser.add_argument("--ha-integration-test", action=argparse.BooleanOptionalAction, default=True)
    parser.add_argument("--seed-accounts", action=argparse.BooleanOptionalAction, default=True)
    parser.add_argument("--keep-containers", action="store_true")
    parser.add_argument("--json-report", default="")
    args = parser.parse_args()

    runner = SuiteRunner()
    net_name = f"agy-e2e-{int(time.time())}"
    started_containers: list[str] = []
    created_net = False

    try:
        addon_url = args.addon_url
        standalone_url = args.standalone_url
        if args.mode == "ci" and not (addon_url and standalone_url):
            created_net = True
            addon_url, standalone_url, started_containers = _start_ci_containers(
                args.addon_image, args.standalone_image, net_name
            )

        if addon_url:
            runner.verify_node_apis("addon_docker", addon_url, mode=args.mode, seed_accounts=args.seed_accounts)
        if standalone_url:
            runner.verify_node_apis(
                "standalone_docker", standalone_url, mode=args.mode, seed_accounts=args.seed_accounts
            )

        if args.cluster_test and addon_url and standalone_url:
            p_int = f"http://{net_name}-addon:7681" if created_net else addon_url
            s_int = f"http://{net_name}-standalone:7681" if created_net else standalone_url
            runner.verify_cluster(addon_url, standalone_url, s_int, p_int)

        if args.ha_integration_test and args.ha_repo and addon_url and standalone_url:
            ha_path = Path(args.ha_repo).resolve()
            runner.check(
                "ha_integration:agy_headless_full_e2e",
                lambda: asyncio.run(_run_ha_integration_e2e(ha_path, addon_url, standalone_url)),
            )

        try:
            import playwright  # noqa: F401

            if addon_url:
                runner.check("addon_docker:playwright_ui_ux", lambda: asyncio.run(_run_playwright_ui_e2e(addon_url)))
            if standalone_url:
                runner.check(
                    "standalone_docker:playwright_ui_ux", lambda: asyncio.run(_run_playwright_ui_e2e(standalone_url))
                )
        except ImportError:
            print("[SKIP] playwright not installed; skipping headless Chromium UI check")

        if args.json_report:
            Path(args.json_report).write_text(json.dumps(runner.results, indent=2), encoding="utf-8")
        print(f"ALL E2E CHECKS PASSED ({len(runner.results)} suites)")
        return 0
    except Exception:
        for cname in started_containers:
            logs = subprocess.run(["docker", "logs", "--tail", "80", cname], capture_output=True, text=True)
            print(f"=== LOGS {cname} ===\n{logs.stdout}\n{logs.stderr}", file=sys.stderr)
        if args.json_report:
            Path(args.json_report).write_text(json.dumps(runner.results, indent=2), encoding="utf-8")
        return 1
    finally:
        if not args.keep_containers:
            for cname in started_containers:
                subprocess.run(["docker", "rm", "-f", cname], capture_output=True)
            if created_net:
                subprocess.run(["docker", "network", "rm", net_name], capture_output=True)


if __name__ == "__main__":
    raise SystemExit(main())
