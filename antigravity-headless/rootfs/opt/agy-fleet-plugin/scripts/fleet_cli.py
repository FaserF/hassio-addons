#!/usr/bin/env python3
"""Pure-stdlib CLI for Antigravity Headless fleet status, routing, A2A, Paseo, and compaction."""

from __future__ import annotations

import argparse
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any


def _env_token() -> str:
    return (
        os.environ.get("CLUSTER_API_KEY") or os.environ.get("AGY_API_TOKEN") or os.environ.get("SUPERVISOR_TOKEN") or ""
    ).strip()


def _http_json(
    url: str,
    *,
    method: str = "GET",
    payload: dict[str, Any] | None = None,
    token: str = "",
    timeout: float = 15.0,
) -> tuple[int, dict[str, Any]]:
    headers = {"Accept": "application/json"}
    data = None
    if payload is not None:
        data = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read().decode("utf-8", errors="replace")
            parsed = json.loads(raw) if raw.strip() else {}
            return resp.status, (parsed if isinstance(parsed, dict) else {"data": parsed})
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace") if exc.fp else ""
        try:
            parsed = json.loads(raw) if raw.strip() else {"error": str(exc)}
        except json.JSONDecodeError:
            parsed = {"error": raw or str(exc)}
        return exc.code, (parsed if isinstance(parsed, dict) else {"error": str(parsed)})
    except Exception as exc:
        return 0, {"ok": False, "error": str(exc)}


def _discover_peers() -> list[str]:
    urls: list[str] = ["http://127.0.0.1:7681"]
    ha_url = os.environ.get("HA_URL", "").strip().rstrip("/")
    if ha_url:
        urls.append(ha_url)
    for raw in os.environ.get("CLUSTER_PEERS", "").split(","):
        u = raw.strip().rstrip("/")
        if u and u not in urls:
            urls.append(u)
    return urls


def _discover_paseo_hosts() -> list[str]:
    hosts: list[str] = []
    env_url = os.environ.get("PASEO_URL", "").strip().rstrip("/")
    if env_url:
        hosts.append(env_url)
    hosts_file = Path(os.environ.get("PASEO_HOSTS_FILE", "/data/paseo_hosts.json"))
    if hosts_file.is_file():
        try:
            data = json.loads(hosts_file.read_text(encoding="utf-8"))
            items = data if isinstance(data, list) else data.get("hosts", [])
            for item in items:
                u = (item.get("url") if isinstance(item, dict) else str(item)).strip().rstrip("/")
                if u and u not in hosts:
                    hosts.append(u)
        except (OSError, json.JSONDecodeError) as exc:
            print(f"[fleet_cli] warning: failed reading {hosts_file}: {exc}", file=sys.stderr)
    return hosts


def _score_node(task: str, info: dict[str, Any]) -> tuple[bool, int, str]:
    low = task.lower()
    hw = info.get("hardware") if isinstance(info.get("hardware"), dict) else {}
    node = str(info.get("node") or info.get("remote_name") or "").lower()
    ram_free = hw.get("ram_free_mb")
    on_batt = bool(hw.get("on_battery"))
    batt_pct = hw.get("battery_pct")
    if isinstance(ram_free, (int, float)) and ram_free < 512:
        return False, -100, "low_ram"
    if on_batt and isinstance(batt_pct, (int, float)) and batt_pct < 25:
        return False, -100, "low_battery"
    score = 0
    if info.get("quota_available") is True or info.get("healthy_accounts", 0) > 0:
        score += 20
    if any(k in low for k in ("home assistant", "homeassistant", "ha ", "/config", "addon", "supervisor")):
        if "ha" in node or "home-assistant" in (info.get("capabilities") or []):
            score += 50
    if any(k in low for k in ("docker", "gradle", "build", "pytest", "compile", "multi-repo")):
        if isinstance(ram_free, (int, float)) and ram_free >= 4096:
            score += 30
        if "worker" in node or "dell" in node:
            score += 40
    if any(k in low for k in ("gpu", "cuda", "workstation", "gaming")):
        return False, -10, "approval_required"
    if isinstance(ram_free, (int, float)):
        score += min(20, int(ram_free // 1024))
    return True, score, "ok"


def _cmd_status(_args: argparse.Namespace) -> int:
    token = _env_token()
    results = []
    for url in _discover_peers():
        code, data = _http_json(f"{url}/api/status", token=token, timeout=5.0)
        results.append(
            {
                "url": url,
                "http_status": code,
                "ok": code == 200 and bool(data.get("ok")),
                "node": data.get("node"),
                "running": data.get("running"),
                "agents_running": data.get("agents_running"),
                "context_usage_pct": data.get("context_usage_pct"),
                "hardware": data.get("hardware"),
                "quota_available": bool(data.get("healthy_accounts", 0) > 0)
                or (bool(data.get("authenticated")) and not bool(data.get("quota_exhausted"))),
            }
        )
    print(json.dumps({"ok": True, "nodes": results}, indent=2))
    return 0


def _cmd_route(args: argparse.Namespace) -> int:
    token = _env_token()
    candidates = []
    for url in _discover_peers():
        code, data = _http_json(f"{url}/api/status", token=token, timeout=5.0)
        if code != 200:
            continue
        ok, score, reason = _score_node(args.task, data)
        candidates.append({"url": url, "node": data.get("node"), "eligible": ok, "score": score, "reason": reason})
    eligible = sorted([c for c in candidates if c["eligible"]], key=lambda x: x["score"], reverse=True)
    print(
        json.dumps(
            {"ok": bool(eligible), "selected": eligible[0] if eligible else None, "candidates": candidates}, indent=2
        )
    )
    return 0 if eligible else 1


def _cmd_dispatch(args: argparse.Namespace) -> int:
    token = args.token or _env_token()
    url = args.url.rstrip("/")
    body: dict[str, Any] = {"prompt": args.prompt, "timeout": args.timeout}
    if args.model:
        body["model"] = args.model
    if args.session:
        body["session_id"] = args.session
    if args.cwd:
        body["cwd"] = args.cwd
    if args.allow_busy_fork:
        body["allow_busy_fork"] = True
    if args.auto_compact_pct is not None:
        body["auto_compact_threshold_pct"] = args.auto_compact_pct
    code, data = _http_json(f"{url}/api/sdk/run", method="POST", payload=body, token=token, timeout=args.timeout + 15)
    print(json.dumps({"http_status": code, **data}, indent=2))
    return 0 if code < 400 and data.get("ok") else 1


def _cmd_a2a(args: argparse.Namespace) -> int:
    token = args.token or _env_token()
    url = args.url.rstrip("/")
    if args.action == "card":
        code, data = _http_json(f"{url}/.well-known/agent.json", token=token, timeout=10.0)
    else:
        params = json.loads(args.params) if args.params else {}
        rpc = {"jsonrpc": "2.0", "id": 1, "method": args.method, "params": params}
        code, data = _http_json(f"{url}/a2a", method="POST", payload=rpc, token=token, timeout=args.timeout)
    print(json.dumps({"http_status": code, **data}, indent=2))
    return 0 if code < 400 else 1


def _cmd_paseo(_args: argparse.Namespace) -> int:
    token = _env_token()
    hosts = _discover_paseo_hosts()
    out = []
    for url in hosts:
        code, data = _http_json(f"{url}/api/health", token=token, timeout=5.0)
        out.append({"url": url, "http_status": code, "ok": code == 200, "data": data})
    print(json.dumps({"ok": True, "hosts": out}, indent=2))
    return 0


def _cmd_compact(args: argparse.Namespace) -> int:
    token = args.token or _env_token()
    url = args.url.rstrip("/")
    code, data = _http_json(f"{url}/api/sessions/{args.session_id}/compact", method="POST", token=token, timeout=95.0)
    print(json.dumps({"http_status": code, **data}, indent=2))
    return 0 if code < 400 and data.get("ok") else 1


def main() -> int:
    parser = argparse.ArgumentParser(description="Antigravity Fleet & A2A CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    sub.add_parser("status", help="Inspect discovered Antigravity nodes")

    p_route = sub.add_parser("route", help="Recommend best node for a task")
    p_route.add_argument("task", help="Task description")

    p_disp = sub.add_parser("dispatch", help="Dispatch prompt via /api/sdk/run")
    p_disp.add_argument("--url", default="http://127.0.0.1:7681")
    p_disp.add_argument("--prompt", required=True)
    p_disp.add_argument("--model", default="")
    p_disp.add_argument("--session", default="")
    p_disp.add_argument("--cwd", default="")
    p_disp.add_argument("--timeout", type=int, default=120)
    p_disp.add_argument("--allow-busy-fork", action="store_true")
    p_disp.add_argument("--auto-compact-pct", type=float, default=None)
    p_disp.add_argument("--token", default="")

    p_a2a = sub.add_parser("a2a", help="Query AgentCard or invoke JSON-RPC /a2a")
    p_a2a.add_argument("--url", default="http://127.0.0.1:7681")
    p_a2a.add_argument("--action", choices=("card", "rpc"), default="card")
    p_a2a.add_argument("--method", default="agents/status")
    p_a2a.add_argument("--params", default="{}")
    p_a2a.add_argument("--timeout", type=float, default=120.0)
    p_a2a.add_argument("--token", default="")

    sub.add_parser("paseo", help="List configured Paseo hosts and health")

    p_cmp = sub.add_parser("compact", help="Compact an idle CLI conversation")
    p_cmp.add_argument("session_id")
    p_cmp.add_argument("--url", default="http://127.0.0.1:7681")
    p_cmp.add_argument("--token", default="")

    args = parser.parse_args()
    handlers = {
        "status": _cmd_status,
        "route": _cmd_route,
        "dispatch": _cmd_dispatch,
        "a2a": _cmd_a2a,
        "paseo": _cmd_paseo,
        "compact": _cmd_compact,
    }
    return handlers[args.cmd](args)


if __name__ == "__main__":
    sys.exit(main())
