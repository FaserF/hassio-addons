#!/usr/bin/env bash
set -euo pipefail

GEMINI_DIR="${AGY_GEMINI_DIR:-/root/.gemini}"
HARNESS_DIR="/opt/ha-agy-harness"
WORK_DIR_VAL="${AGY_WORK_DIR:-/homeassistant}"
EXEC_MODE_VAL="${AGY_DEFAULT_MODE:-default}"
ALLOW_TURBO_VAL="${AGY_ALLOW_TURBO:-false}"
ENABLE_HOOKS_VAL="${AGY_ENABLE_SAFETY_HOOKS:-true}"
AUTO_BACKUP_VAL="${HA_AUTO_BACKUP:-true}"
ENABLE_HA_MCP_VAL="${AGY_ENABLE_HA_MCP:-true}"
HA_MCP_URL_VAL="${HA_MCP_URL:-}"
HA_MCP_TOKEN_VAL="${HA_MCP_TOKEN:-}"
TERMINAL_TAB_VAL="${AGY_ENABLE_TERMINAL:-true}"
GEMINI_API_KEY_VAL="${GEMINI_API_KEY:-}"

mkdir -p "${GEMINI_DIR}/config/rules" "${GEMINI_DIR}/config/skills" "${GEMINI_DIR}/config/hooks" "${GEMINI_DIR}/antigravity-cli" /data/backups
chmod 700 /data/backups 2>/dev/null || true

# Disable nested sbox terminal sandbox inside Docker (AppArmor/seccomp)
python3 - <<'PY' || true
import json
import os
from pathlib import Path

cfg_path = Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini")) / "antigravity-cli" / "settings.json"
data = {}
if cfg_path.exists():
    try:
        loaded = json.loads(cfg_path.read_text(encoding="utf-8"))
        if isinstance(loaded, dict):
            data = loaded
    except Exception:
        data = {}
if data.get("enableTerminalSandbox") is not False:
    data["enableTerminalSandbox"] = False
    tmp_path = cfg_path.with_suffix(".json.tmp")
    fd = os.open(tmp_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(json.dumps(data, indent=2) + "\n")
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise
    os.chmod(tmp_path, 0o600)
    tmp_path.replace(cfg_path)
PY

# Install HA smart-home harness ONLY when enabled (default: true on HA node / Supervisor, false in standalone Docker)
ENABLE_HA_HARNESS_VAL="${AGY_ENABLE_HA_HARNESS:-}"
if [ -z "${ENABLE_HA_HARNESS_VAL}" ]; then
	if [ -n "${SUPERVISOR_TOKEN:-}" ] || [ "${AGY_NODE:-}" = "ha" ]; then
		ENABLE_HA_HARNESS_VAL="true"
	else
		ENABLE_HA_HARNESS_VAL="false"
	fi
fi
if [ "${ENABLE_HA_HARNESS_VAL}" = "true" ] && [ -d "${HARNESS_DIR}" ]; then
	[ -f "${HARNESS_DIR}/GEMINI.md" ] && cp -f "${HARNESS_DIR}/GEMINI.md" "${GEMINI_DIR}/config/rules/ha-harness.md"
	[ -d "${HARNESS_DIR}/rules" ] && cp -Rf "${HARNESS_DIR}/rules/." "${GEMINI_DIR}/config/rules/"
	[ -d "${HARNESS_DIR}/skills" ] && cp -Rf "${HARNESS_DIR}/skills/." "${GEMINI_DIR}/config/skills/"
	[ -d "${HARNESS_DIR}/hooks" ] && cp -Rf "${HARNESS_DIR}/hooks/." "${GEMINI_DIR}/config/hooks/" && chmod +x "${GEMINI_DIR}/config/hooks/"*.sh || true
	if [ "${ENABLE_HOOKS_VAL}" = "true" ] && [ -f "${HARNESS_DIR}/hooks.json" ]; then
		cp -f "${HARNESS_DIR}/hooks.json" "${GEMINI_DIR}/config/hooks.json"
	elif [ "${ENABLE_HOOKS_VAL}" != "true" ]; then
		rm -f "${GEMINI_DIR}/config/hooks.json"
	fi
elif [ "${ENABLE_HA_HARNESS_VAL}" != "true" ]; then
	rm -f "${GEMINI_DIR}/config/rules/ha-harness.md" "${GEMINI_DIR}/config/rules/ha-yaml-standards.md"
	for _ha_skill in ha-automations ha-dashboards ha-device-control ha-diagnostics ha-helpers ha-notifications; do
		rm -rf "${GEMINI_DIR}/config/skills/${_ha_skill}"
	done
fi

# Auto-wire HA built-in MCP (/api/mcp) AND custom HA MCP / MCPHub without overwriting existing servers
AGY_GEMINI_DIR="${GEMINI_DIR}" \
	ENABLE_HA_MCP="${ENABLE_HA_MCP_VAL}" \
	HA_MCP_URL="${HA_MCP_URL_VAL}" \
	HA_MCP_TOKEN="${HA_MCP_TOKEN_VAL}" \
	SUPERVISOR_TOKEN="${SUPERVISOR_TOKEN:-}" \
	python3 - <<'PY' || true
import json
import os
import urllib.error
import urllib.request
from pathlib import Path

gemini_dir = Path(os.environ.get("AGY_GEMINI_DIR", "/root/.gemini"))
cfg_path = gemini_dir / "config" / "mcp_config.json"
enabled = os.environ.get("ENABLE_HA_MCP", "true").lower() == "true"
sup_token = os.environ.get("SUPERVISOR_TOKEN", "").strip()
custom_url = os.environ.get("HA_MCP_URL", "").strip()
custom_token = os.environ.get("HA_MCP_TOKEN", "").strip()

data: dict = {}
if cfg_path.exists():
    try:
        loaded = json.loads(cfg_path.read_text(encoding="utf-8"))
        if isinstance(loaded, dict):
            data = loaded
    except Exception:
        data = {}

servers = data.setdefault("mcpServers", {})
if not isinstance(servers, dict):
    servers = {}
    data["mcpServers"] = servers

changed = False

def _probe_mcp(url: str, token: str = "") -> int:
    payload = json.dumps({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "initialize",
        "params": {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "antigravity-headless", "version": "1.2.0"}},
    }).encode("utf-8")
    headers = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=payload, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=3) as resp:
            return getattr(resp, "status", 200)
    except urllib.error.HTTPError as exc:
        return exc.code
    except Exception:
        return 0

if not enabled:
    if "home-assistant" in servers:
        servers.pop("home-assistant", None)
        changed = True
elif sup_token:
    mcp_url = "http://supervisor/core/api/mcp"
    status = _probe_mcp(mcp_url, sup_token)
    if status == 200 or ("home-assistant" in servers and status == 0):
        servers["home-assistant"] = {"disabled": False, "headers": {"Authorization": f"Bearer {sup_token}"}, "serverUrl": mcp_url}
        changed = True
    elif status in (401, 403, 404) and "home-assistant" in servers:
        servers.pop("home-assistant", None)
        changed = True

# Custom HA MCP integration (homeassistant-ai/ha-mcp / ha_mcp_tools) & MCPHub support
import shutil
ha_mcp_tools_dir = Path("/homeassistant/custom_components/ha_mcp_tools")
if custom_url:
    entry: dict = {"disabled": False, "serverUrl": custom_url}
    if custom_token:
        entry["headers"] = {"Authorization": f"Bearer {custom_token}"}
    servers["home-assistant-custom"] = entry
    changed = True
elif enabled and sup_token and ha_mcp_tools_dir.is_dir():
    ha_mcp_bin = shutil.which("ha-mcp")
    if ha_mcp_bin:
        servers["ha-mcp"] = {
            "disabled": False,
            "command": ha_mcp_bin,
            "args": [],
            "env": {
                "HOMEASSISTANT_URL": "http://supervisor/core",
                "HOMEASSISTANT_TOKEN": sup_token,
            },
        }
        changed = True
    elif shutil.which("uvx"):
        servers["ha-mcp"] = {
            "disabled": False,
            "command": "uvx",
            "args": ["ha-mcp"],
            "env": {
                "HOMEASSISTANT_URL": "http://supervisor/core",
                "HOMEASSISTANT_TOKEN": sup_token,
            },
        }
        changed = True
if "mcphub-ha" not in servers and not os.environ.get("MCPHUB_URL", "").strip() and _probe_mcp("http://mcphub:3000/mcp/home-assistant") in (200, 400, 405):
    servers["mcphub-ha"] = {"disabled": False, "serverUrl": "http://mcphub:3000/mcp/home-assistant"}
    changed = True

# Companion auto-discovery & config sync: ha-mcphub & Paseo Add-on
if os.environ.get("AGY_AUTO_SYNC_INTEGRATIONS", "true").lower() == "true":
    mcphub_url = os.environ.get("MCPHUB_URL", "").strip().rstrip("/")
    mcphub_key = os.environ.get("MCPHUB_API_KEY", "").strip()
    smart_routing = os.environ.get("MCPHUB_SMART_ROUTING", "true").lower() == "true"
    enable_agx_relay = os.environ.get("ENABLE_AGX_RELAY", "true").lower() == "true"
    if not mcphub_url and _probe_mcp("http://mcphub:3000/mcp") in (200, 400, 401, 405):
        mcphub_url = "http://mcphub:3000/mcp/$smart" if smart_routing else "http://mcphub:3000/mcp"
    if mcphub_url:
        from urllib.parse import urlparse
        parsed_mcp = urlparse(mcphub_url)
        if parsed_mcp.scheme and parsed_mcp.netloc:
            mcphub_base = f"{parsed_mcp.scheme}://{parsed_mcp.netloc}"
            if parsed_mcp.path.startswith("/mcp"):
                resolved_mcp = mcphub_url
            else:
                resolved_mcp = f"{mcphub_base}/mcp/$smart" if smart_routing else f"{mcphub_base}/mcp"
        else:
            mcphub_base = mcphub_url.rstrip("/")
            resolved_mcp = f"{mcphub_base}/mcp/$smart" if smart_routing else f"{mcphub_base}/mcp"
        m_entry: dict = {"disabled": False, "serverUrl": resolved_mcp}
        if mcphub_key:
            m_entry["headers"] = {"Authorization": f"Bearer {mcphub_key}"}
        servers["mcphub"] = m_entry
        if enable_agx_relay:
            a_entry: dict = {"disabled": False, "serverUrl": f"{mcphub_base}/mcp/agx"}
            if mcphub_key:
                a_entry["headers"] = {"Authorization": f"Bearer {mcphub_key}"}
            servers["agx"] = a_entry
        changed = True

    paseo_url = os.environ.get("PASEO_URL", "").strip().rstrip("/")
    paseo_key = os.environ.get("PASEO_API_KEY", "").strip()
    # Skip auto-adding redundant direct paseo when MCPHub is already configured
    if not paseo_url and not mcphub_url:
        for cand in ("http://605cee21-paseo:6767", "http://edfe50eb-paseo:6767", "http://127.0.0.1:6767"):
            if _probe_mcp(f"{cand}/health") in (200, 401, 404):
                paseo_url = cand
                break
    if paseo_url:
        p_entry: dict = {"disabled": False, "serverUrl": paseo_url if paseo_url.endswith("/mcp") else f"{paseo_url}/mcp"}
        if paseo_key:
            p_entry["headers"] = {"Authorization": f"Bearer {paseo_key}"}
        servers["paseo"] = p_entry
        changed = True

if changed:
    cfg_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_path = cfg_path.with_suffix(".json.tmp")
    fd = os.open(tmp_path, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            f.write(json.dumps(data, indent=2) + "\n")
    except BaseException:
        tmp_path.unlink(missing_ok=True)
        raise
    os.chmod(tmp_path, 0o600)
    tmp_path.replace(cfg_path)
PY

if [ -d "/homeassistant" ] && [ ! -e "/config" ]; then
	ln -s /homeassistant /config 2>/dev/null || true
fi

(
	umask 077
	{
		# shellcheck disable=SC2016
		echo 'export PATH="/root/.local/bin:/usr/local/bin:${PATH}"'
		printf 'export SUPERVISOR_TOKEN=%q\n' "${SUPERVISOR_TOKEN:-}"
		printf 'export HASSIO_TOKEN=%q\n' "${SUPERVISOR_TOKEN:-}"
		printf 'export HA_AUTO_BACKUP=%q\n' "${AUTO_BACKUP_VAL}"
		printf 'export AGY_DEFAULT_MODE=%q\n' "${EXEC_MODE_VAL}"
		printf 'export AGY_ALLOW_TURBO=%q\n' "${ALLOW_TURBO_VAL}"
		printf 'export AGY_WORK_DIR=%q\n' "${WORK_DIR_VAL}"
		printf 'export AGY_ENABLE_TERMINAL=%q\n' "${TERMINAL_TAB_VAL}"
		printf 'export TTYD_UPSTREAM=%q\n' "$([ "${TERMINAL_TAB_VAL}" = "true" ] && echo "http://127.0.0.1:7682" || echo "")"
		if [ -n "${GEMINI_API_KEY_VAL}" ] && [ "${GEMINI_API_KEY_VAL}" != "null" ]; then
			printf 'export GEMINI_API_KEY=%q\n' "${GEMINI_API_KEY_VAL}"
		fi
	} >/etc/profile.d/antigravity-ha.sh.tmp
	chmod 600 /etc/profile.d/antigravity-ha.sh.tmp
	mv -f /etc/profile.d/antigravity-ha.sh.tmp /etc/profile.d/antigravity-ha.sh
)
