"""Regression tests for TradeRepublic (#1645) and Antigravity-Headless (#1654)."""

from __future__ import annotations

import subprocess
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parent.parent


def test_traderepublic_integration_shim_defines_and_sources_helper() -> None:
    """Issue #1645: 10-integration.sh must source ha_addon_ensure_integration from bashio."""
    shim = REPO_ROOT / "traderepublic/rootfs/etc/s6-overlay/s6-rc.d/traderepublic/scripts/10-integration.sh"
    helper = REPO_ROOT / "traderepublic/rootfs/usr/lib/bashio/10-integration-install.sh"
    assert shim.is_file()
    assert helper.is_file()

    shim_text = shim.read_text(encoding="utf-8")
    helper_text = helper.read_text(encoding="utf-8")
    assert "source /usr/lib/bashio/10-integration-install.sh" in shim_text
    assert "ha_addon_ensure_integration" in shim_text
    assert "ha_addon_ensure_integration()" in helper_text

    # Syntax check and verify sourcing defines the function without network calls.
    for path in (shim, helper):
        res = subprocess.run(["bash", "-n", str(path)], capture_output=True, text=True, check=False)
        assert res.returncode == 0, f"bash -n failed for {path}: {res.stderr}"

    probe = subprocess.run(
        [
            "bash",
            "-c",
            f'source "{helper}" && declare -F ha_addon_ensure_integration >/dev/null && '
            'AUTO_INSTALL_INTEGRATION=false INTEGRATION_REPO=FaserF/ha-finance-hub '
            'INTEGRATION_DOMAIN=finance_hub ha_addon_ensure_integration',
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    assert probe.returncode == 0, f"ha_addon_ensure_integration failed: {probe.stdout} {probe.stderr}"


def test_antigravity_entrypoints_exit_zero_on_graceful_shutdown() -> None:
    """Issue #1654: SIGTERM/SIGINT cleanup traps must terminate cleanly with exit 0."""
    for rel in (
        "antigravity-headless/rootfs/usr/local/bin/entrypoint.sh",
        "antigravity-headless/rootfs/usr/local/bin/entrypoint-standalone.sh",
    ):
        script = REPO_ROOT / rel
        assert script.is_file(), f"missing {rel}"
        text = script.read_text(encoding="utf-8")
        assert "cleanup_children()" in text, f"{rel} missing cleanup_children()"
        assert "trap cleanup_children SIGTERM SIGINT" in text, f"{rel} missing SIGTERM/SIGINT trap"
        block = text.split("cleanup_children()", 1)[1].split("trap cleanup_children", 1)[0]
        assert "exit 0" in block, f"{rel} cleanup_children() must exit 0"

        res = subprocess.run(["bash", "-n", str(script)], capture_output=True, text=True, check=False)
        assert res.returncode == 0, f"bash -n failed for {rel}: {res.stderr}"
