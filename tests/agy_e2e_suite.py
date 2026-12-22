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
import time
from pathlib import Path

_HERE = str(Path(__file__).resolve().parent)
if _HERE not in sys.path:
    sys.path.insert(0, _HERE)

from agy_e2e_checks import SuiteRunner, _http_json, _wait_healthy  # noqa: E402, F401
from agy_e2e_runners import (  # noqa: E402, F401
    _docker_cmd,
    _run_ha_integration_e2e,
    _run_playwright_ui_e2e,
    _start_ci_containers,
)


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
