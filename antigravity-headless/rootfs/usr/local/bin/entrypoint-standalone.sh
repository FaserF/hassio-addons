#!/usr/bin/env bash
set -euo pipefail

LOG_LEVEL="$(echo "${LOG_LEVEL:-info}" | tr '[:upper:]' '[:lower:]')"
case "${LOG_LEVEL}" in
trace | debug) TTYD_LOG_LEVEL="7" ;;
info | notice) TTYD_LOG_LEVEL="3" ;;
*) TTYD_LOG_LEVEL="1" ;;
esac
case "${LOG_LEVEL}" in
notice) UVICORN_LOG_LEVEL="info" ;;
fatal) UVICORN_LOG_LEVEL="critical" ;;
trace | debug | info | warning | error) UVICORN_LOG_LEVEL="${LOG_LEVEL}" ;;
*) UVICORN_LOG_LEVEL="info" ;;
esac
export AGY_LOG_LEVEL="${LOG_LEVEL}"
export AGY_AUTO_RESUME="${AGY_AUTO_RESUME:-true}"

mkdir -p /root/.gemini/config/plugins/apt-package-persistence/rules /root/workspaces
if [ ! -e /root/GitHub ]; then
	ln -sfn /root/workspaces /root/GitHub
fi
if [ -d /home/ubuntu/GitHub ] && [ ! -L /home/ubuntu/GitHub ] && ! mountpoint -q /home/ubuntu/GitHub 2>/dev/null; then
	rmdir /home/ubuntu/GitHub 2>/dev/null || true
fi
if [ ! -e /home/ubuntu/GitHub ]; then
	mkdir -p /home/ubuntu
	ln -sfn /root/GitHub /home/ubuntu/GitHub
fi

# Configure yuhuan-dev/antigravity-usage-monitor CLI statusLine
UM_PANEL="/usr/local/share/antigravity/usage-monitor/sidecars/panel"
CLI_SETTINGS="/root/.gemini/antigravity-cli/settings.json"
if [ -d "${UM_PANEL}" ] && [ ! -f "${CLI_SETTINGS}" ]; then
	mkdir -p "$(dirname "${CLI_SETTINGS}")"
	if command -v node >/dev/null 2>&1; then
		jq -nc --arg cmd "node ${UM_PANEL}/cli-statusline.mjs" \
			'{statusLine: {command: $cmd, stack_with_default: true}}' >"${CLI_SETTINGS}"
	fi
fi

# Install/update zackruce/antigravity-token-guard (hooks, bin/*.py, GEMINI.md; preserve AGY-Context-Plugin statusLine)
ATG_SRC="/usr/local/share/antigravity/antigravity-token-guard"
if [ -f "${ATG_SRC}/install.py" ]; then
	python3 "${ATG_SRC}/install.py" --target /root/.gemini --no-statusline --skip-tests >/dev/null 2>&1 || echo "[entrypoint] Warning: antigravity-token-guard install failed"
fi

if [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || echo "[entrypoint] Warning: config sync failed"
fi

export ENABLE_SSH_CONFIG_MAP="${ENABLE_SSH_CONFIG_MAP:-false}"
export SSH_CONFIG_SOURCE_DIR="${SSH_CONFIG_SOURCE_DIR:-/run/secrets/ssh}"
export SSH_MAP_KEYS="${SSH_MAP_KEYS:-false}"
if [ -x /usr/local/bin/setup-ssh-config.sh ]; then
	/usr/local/bin/setup-ssh-config.sh || echo "[entrypoint] Warning: setup-ssh-config.sh failed"
fi

if [ -f "${ATG_SRC}/GEMINI.md" ] && [ -f /root/.gemini/GEMINI.md ]; then
	if ! cmp -s "${ATG_SRC}/GEMINI.md" /root/.gemini/GEMINI.md; then
		mkdir -p /root/.gemini/config/rules
		cp -f "${ATG_SRC}/GEMINI.md" /root/.gemini/config/rules/token-guard.md
	else
		rm -f /root/.gemini/config/rules/token-guard.md
	fi
fi

if [ ! -f /root/.gitconfig ]; then
	cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF
fi
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
	gh auth setup-git || echo "[entrypoint] Warning: gh auth setup-git failed"
fi

rm -f /var/run/crond.pid /run/crond.pid
cron || true

export AGY_WORK_DIR="${AGY_WORK_DIR:-/root/workspaces}"
export AGY_ENABLE_TERMINAL="${AGY_ENABLE_TERMINAL:-true}"
export AGY_GEMINI_DIR="/root/.gemini"
export AGY_AUTH_HOME="${AGY_AUTH_HOME:-/data/agy-auth}"
export AGY_AUTH_NO_UPDATE_CHECK="1"
mkdir -p "${AGY_AUTH_HOME}" && chmod 0700 "${AGY_AUTH_HOME}" || true
export AGY_BIN="/usr/local/bin/agy-bin"
export OMNIROUTE_URL="${OMNIROUTE_URL:-}"
export OMNIROUTE_API_KEY="${OMNIROUTE_API_KEY:-}"
export OMNIROUTE_DISCOVER_ALL="${OMNIROUTE_DISCOVER_ALL:-false}"
export OMNIROUTE_MODELS="${OMNIROUTE_MODELS:-}"
export ENABLE_MODEL_BRIDGE="${ENABLE_MODEL_BRIDGE:-false}"
export LOCAL_QWEN_WAKE_URL="${LOCAL_QWEN_WAKE_URL:-}"
export LOCAL_QWEN_WAKE_TOKEN="${LOCAL_QWEN_WAKE_TOKEN:-}"
export LOCAL_QWEN_HEALTH_URL="${LOCAL_QWEN_HEALTH_URL:-}"
export LOCAL_QWEN_WAKE_TIMEOUT_S="${LOCAL_QWEN_WAKE_TIMEOUT_S:-180}"
export PROVIDER_PROBE_INTERVAL_S="${PROVIDER_PROBE_INTERVAL_S:-300}"
export AGX_URL="${AGX_URL:-}"
export AGX_API_KEY="${AGX_API_KEY:-}"
export ENABLE_AGX_RELAY="${ENABLE_AGX_RELAY:-true}"
export AGY_ENABLE_HA_HARNESS="${ENABLE_HA_HARNESS:-false}"
export INSTALL_DESIGN_SKILLS="${INSTALL_DESIGN_SKILLS:-false}"
export AGY_ENABLE_SUPERPOWERS="${AGY_ENABLE_SUPERPOWERS:-true}"
export MCPHUB_SMART_ROUTING="${MCPHUB_SMART_ROUTING:-true}"
export AGY_VECTOR_SYNC_ENABLED="${AGY_VECTOR_SYNC_ENABLED:-false}"
export AGY_VECTOR_QUERY_ENABLED="${AGY_VECTOR_QUERY_ENABLED:-true}"
export AGY_VECTOR_LEARN_LESSONS="${AGY_VECTOR_LEARN_LESSONS:-true}"
export AGY_VECTOR_PG_HOST="${AGY_VECTOR_PG_HOST:-}"
export AGY_VECTOR_PG_PORT="${AGY_VECTOR_PG_PORT:-5432}"
export AGY_VECTOR_PG_USER="${AGY_VECTOR_PG_USER:-}"
export AGY_VECTOR_PG_PASSWORD="${AGY_VECTOR_PG_PASSWORD:-}"
export AGY_VECTOR_PG_DATABASE="${AGY_VECTOR_PG_DATABASE:-hermes_memory}"
export AGY_VECTOR_EMBED_URL="${AGY_VECTOR_EMBED_URL:-}"
export SYNC_REPO_TEMPLATE_AGY="${SYNC_REPO_TEMPLATE_AGY:-${AGY_SYNC_REPO_TEMPLATE:-false}}"
export REPO_TEMPLATE_URL="${REPO_TEMPLATE_URL:-https://github.com/FaserF/repo-template.git}"
export REPO_TEMPLATE_BRANCH="${REPO_TEMPLATE_BRANCH:-main}"
if [ -x /usr/local/bin/sync-repo-template-agy ]; then
	/usr/local/bin/sync-repo-template-agy >/tmp/repo-template-sync.log 2>&1 || echo "[entrypoint] Warning: repo-template sync failed"
fi
_DESIGN_SKILLS_DIR="/opt/design-skills"
_MANAGED_DESIGN_SKILLS="emil-design-eng animate fix-layout-shift apple-design impeccable frontend-design design-taste-frontend"
if [ -d "${_DESIGN_SKILLS_DIR}" ]; then
	if [ "${INSTALL_DESIGN_SKILLS}" = "true" ]; then
		mkdir -p /root/.gemini/config/skills
		for _sk in ${_MANAGED_DESIGN_SKILLS}; do
			[ -d "${_DESIGN_SKILLS_DIR}/${_sk}" ] && rm -rf "/root/.gemini/config/skills/${_sk}" && cp -a "${_DESIGN_SKILLS_DIR}/${_sk}" "/root/.gemini/config/skills/${_sk}"
		done
	else
		for _sk in ${_MANAGED_DESIGN_SKILLS}; do
			rm -rf "/root/.gemini/config/skills/${_sk}"
		done
	fi
fi
if [ -f /usr/local/bin/entrypoint-helpers.sh ]; then
	# shellcheck disable=SC1091
	source /usr/local/bin/entrypoint-helpers.sh
	start_model_bridge_if_enabled
fi

if [ -x /usr/local/bin/setup-ha-harness.sh ]; then
	/usr/local/bin/setup-ha-harness.sh || echo "[entrypoint] Warning: setup-ha-harness.sh failed"
fi
if [ -x /usr/local/bin/setup-agy-governance.sh ]; then
	/usr/local/bin/setup-agy-governance.sh || echo "[entrypoint] Warning: setup-agy-governance.sh failed"
fi
# shellcheck disable=SC1091
[ -f /etc/profile.d/antigravity-ha.sh ] && source /etc/profile.d/antigravity-ha.sh

AGY_REMOTE_NAME="${AGY_REMOTE_NAME:-}"
if [ -z "${AGY_REMOTE_NAME}" ]; then
	if command -v python3 >/dev/null 2>&1 && python3 -c "import ha_addon_base.node_naming" >/dev/null 2>&1; then
		AGY_REMOTE_NAME="$(python3 -m ha_addon_base.node_naming --node "${AGY_NODE:-}" --runtime-target "${AGY_RUNTIME_TARGET:-}")"
	else
		_host_short="$(hostname -s 2>/dev/null || hostname 2>/dev/null || echo 'antigravity')"
		AGY_REMOTE_NAME="$(printf '%s' "${_host_short}" | sed -E 's/^[0-9a-f]{8}-//')"
	fi
fi
export AGY_REMOTE_NAME

STOPPING=0
HUB_LOOP_PID=""
TTYD_LOOP_PID=""
USAGE_LOOP_PID=""
UVICORN_PID=""
cleanup_children() {
	STOPPING=1
	echo "[antigravity-headless] Shutdown signal received; stopping child services gracefully..."
	if [ "${AUTO_START_REMOTE_CONTROL:-false}" = "true" ]; then
		timeout 10 agy remote-control stop >/dev/null 2>&1 || true
	fi
	[ -n "${UVICORN_PID}" ] && kill -TERM "${UVICORN_PID}" 2>/dev/null || true
	[ -n "${HUB_LOOP_PID}" ] && kill -TERM "${HUB_LOOP_PID}" 2>/dev/null || true
	[ -n "${TTYD_LOOP_PID}" ] && kill -TERM "${TTYD_LOOP_PID}" 2>/dev/null || true
	[ -n "${USAGE_LOOP_PID}" ] && kill -TERM "${USAGE_LOOP_PID}" 2>/dev/null || true
	pkill -TERM -f "agy --hub" 2>/dev/null || true
	pkill -TERM -x ttyd 2>/dev/null || true
	wait 2>/dev/null || true
	exit 0
}
trap cleanup_children SIGTERM SIGINT

if [ "${AUTO_START_REMOTE_CONTROL:-false}" = "true" ]; then
	if agy remote-control start --name "${AGY_REMOTE_NAME}" >/dev/null 2>&1; then
		# Avoid registering a second unnamed Remote Control instance alongside the daemon.
		tmux kill-session -t agy 2>/dev/null || true
	else
		# Never fall back to unnamed `agy --remote-control` (creates random-suffix duplicates).
		echo "[antigravity-headless] Warning: remote-control daemon start failed for '${AGY_REMOTE_NAME}'; watchdog will retry"
		tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash -l"
	fi
fi

agy --add-dir "${AGY_WORK_DIR}" server start >/tmp/agy-server.log 2>&1 || true
(
	_hub_args=(--hub --hub-port 4400 --add-dir "${AGY_WORK_DIR}")
	while [ "${STOPPING}" -eq 0 ]; do
		agy "${_hub_args[@]}" >/tmp/agy-hub.log 2>&1 || true
		[ "${STOPPING}" -eq 1 ] && break
		sleep 3
	done
) &
HUB_LOOP_PID=$!

if [ "${AGY_ENABLE_TERMINAL}" = "true" ]; then
	(
		while [ "${STOPPING}" -eq 0 ]; do
			ttyd -W -i 127.0.0.1 -p 7682 -d "${TTYD_LOG_LEVEL}" -t titleFixed="Antigravity Terminal" /usr/local/bin/terminal-entrypoint || true
			[ "${STOPPING}" -eq 1 ] && break
			sleep 2
		done
	) &
	TTYD_LOOP_PID=$!
fi

echo "[antigravity-headless] Standalone container started (node=${AGY_NODE:-standalone}, fastapi=:7681, log_level=${LOG_LEVEL})"
export AGY_USAGE_MONITOR_DIR="/usr/local/share/antigravity/usage-monitor"
export AGY_USAGE_MONITOR_URL="http://127.0.0.1:7683"
if [ -f "${AGY_USAGE_MONITOR_DIR}/sidecars/panel/standalone.mjs" ] && command -v node >/dev/null 2>&1; then
	(
		while [ "${STOPPING}" -eq 0 ]; do
			node "${AGY_USAGE_MONITOR_DIR}/sidecars/panel/standalone.mjs" --host 127.0.0.1 --port 7683 >/dev/null 2>&1 || true
			[ "${STOPPING}" -eq 1 ] && break
			sleep 3
		done
	) &
	USAGE_LOOP_PID=$!
fi

export PORT=7681
export PYTHONPATH="/opt/antigravity-api:/opt/antigravity-mobile:/usr/local/bin:/usr/lib/python3/dist-packages"
if [ -n "${AGY_API_VENV:-}" ] && [ -x "${AGY_API_VENV}/bin/python" ]; then
	PY_BIN="${AGY_API_VENV}/bin/python"
elif [ -x /opt/agy-api-venv/bin/python ]; then
	PY_BIN="/opt/agy-api-venv/bin/python"
elif [ -x "${HA_DEV_VENV:-/opt/ha-dev-venv}/bin/python" ]; then
	PY_BIN="${HA_DEV_VENV:-/opt/ha-dev-venv}/bin/python"
else
	PY_BIN="python3"
fi
cd /opt/antigravity-api
while [ "${STOPPING}" -eq 0 ]; do
	"${PY_BIN}" -m uvicorn main:app --host 0.0.0.0 --port 7681 --log-level "${UVICORN_LOG_LEVEL}" &
	UVICORN_PID=$!
	wait "${UVICORN_PID}" || true
	UVICORN_PID=""
	[ "${STOPPING}" -eq 1 ] && break
	echo "[antigravity-headless] FastAPI uvicorn exited; restarting in 2s..."
	sleep 2
done
