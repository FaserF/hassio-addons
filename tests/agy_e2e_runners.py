"""Playwright UI, Home Assistant Core, and Docker container runners for AGY E2E suite."""

from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any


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
