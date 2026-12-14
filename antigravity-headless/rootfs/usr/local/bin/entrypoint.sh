#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"
GEMINI_DIR="/data/root/.gemini"
WORKSPACE_DIR="/data/workspaces"
mkdir -p "${GEMINI_DIR}/config/plugins/apt-package-persistence/rules" "${WORKSPACE_DIR}"
ln -sfn "${WORKSPACE_DIR}" /root/GitHub

if [ ! -L /root/.gemini ]; then
	rm -rf /root/.gemini
	ln -s "${GEMINI_DIR}" /root/.gemini
fi

AUTO_RC="true"
AUTO_RESUME="true"
AUTO_INSTALL_INT="true"
ENABLE_HA_DEV="false"
HA_DEV_PORT="8124"
HA_DEV_DIR="/data/ha-dev-test"
CONFIG_SYNC_REPO=""
CONFIG_SYNC_SUBPATH=""
LOG_LEVEL="info"

if [ -f "${OPTIONS_FILE}" ]; then
	AUTO_RC="$(jq -r '.auto_start_remote_control // true' "${OPTIONS_FILE}")"
	AUTO_RESUME="$(jq -r '.auto_resume_tasks // true' "${OPTIONS_FILE}")"
	AUTO_INSTALL_INT="$(jq -r '.auto_install_integration // true' "${OPTIONS_FILE}")"
	ENABLE_HA_DEV="$(jq -r '.enable_ha_dev_instance // false' "${OPTIONS_FILE}")"
	HA_DEV_PORT="$(jq -r '.ha_dev_port // 8124' "${OPTIONS_FILE}")"
	HA_DEV_DIR="$(jq -r '.ha_dev_config_dir // "/data/ha-dev-test"' "${OPTIONS_FILE}")"
	CONFIG_SYNC_REPO="$(jq -r '.config_sync_repo // ""' "${OPTIONS_FILE}")"
	CONFIG_SYNC_SUBPATH="$(jq -r '.config_sync_subpath // ""' "${OPTIONS_FILE}")"
	LOG_LEVEL="$(jq -r '.log_level // "info"' "${OPTIONS_FILE}" | tr '[:upper:]' '[:lower:]')"
	PKGS_FILE="${GEMINI_DIR}/config/plugins/apt-package-persistence/packages.txt"
	touch "${PKGS_FILE}"
	jq -r '.additional_packages[]? // empty' "${OPTIONS_FILE}" | while IFS= read -r pkg; do
		[ -n "${pkg}" ] && ! grep -Fxq "${pkg}" "${PKGS_FILE}" && echo "${pkg}" >>"${PKGS_FILE}"
	done
fi

level_num() {
	case "$1" in
	trace) echo 0 ;;
	debug) echo 1 ;;
	info) echo 2 ;;
	notice) echo 3 ;;
	warning) echo 4 ;;
	error) echo 5 ;;
	fatal) echo 6 ;;
	*) echo 2 ;;
	esac
}

CUR_LVL="$(level_num "${LOG_LEVEL}")"
log_debug() { [ "${CUR_LVL}" -le 1 ] && echo "[$(date '+%H:%M:%S')] [DEBUG] $*" || true; }
log_info() { [ "${CUR_LVL}" -le 2 ] && echo "[$(date '+%H:%M:%S')] [INFO] $*" || true; }
log_warn() { [ "${CUR_LVL}" -le 4 ] && echo "[$(date '+%H:%M:%S')] [WARN] $*" >&2 || true; }

case "${LOG_LEVEL}" in
trace | debug) TTYD_LOG_LEVEL="7" ;;
info | notice) TTYD_LOG_LEVEL="3" ;;
*) TTYD_LOG_LEVEL="1" ;;
esac

export AGY_LOG_LEVEL="${LOG_LEVEL}"
export AUTO_START_REMOTE_CONTROL="${AUTO_RC}"
export AGY_AUTO_RESUME="${AUTO_RESUME}"

cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF

# Seed blx10/AGY-Context-Plugin (tui/context-tui)
CTX_SRC="/usr/local/share/antigravity/plugins/context-tui"
CTX_DST="${GEMINI_DIR}/config/plugins/context-tui"
if [ -d "${CTX_SRC}" ]; then
	mkdir -p "${CTX_DST}"
	cp -af "${CTX_SRC}/." "${CTX_DST}/"
	log_debug "Seeded AGY-Context-Plugin -> ${CTX_DST}"
fi

# Configure agy CLI statusLine if not already configured
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
if [ -d "${CTX_DST}" ] && [ ! -f "${CLI_SETTINGS}" ]; then
	mkdir -p "$(dirname "${CLI_SETTINGS}")"
	RUNTIME_BIN="$(command -v bun || command -v node || true)"
	if [ -n "${RUNTIME_BIN}" ]; then
		jq -nc --arg cmd "${RUNTIME_BIN} ${CTX_DST}/bin/context-tui.mjs --statusline" \
			'{statusLine: {command: $cmd, stack_with_default: true}}' >"${CLI_SETTINGS}"
	fi
fi

# Sync optional external config_sync_repo
if [ -n "${CONFIG_SYNC_REPO}" ]; then
	SYNC_DIR="/data/config-sync-repo"
	if [ -d "${SYNC_DIR}/.git" ]; then
		git -C "${SYNC_DIR}" pull --ff-only >/dev/null 2>&1 || log_warn "config_sync_repo pull failed (${CONFIG_SYNC_REPO})"
	else
		rm -rf "${SYNC_DIR}"
		git clone --depth 1 "${CONFIG_SYNC_REPO}" "${SYNC_DIR}" >/dev/null 2>&1 || log_warn "config_sync_repo clone failed (${CONFIG_SYNC_REPO})"
	fi
	SRC_DIR="${SYNC_DIR}"
	if [ -n "${CONFIG_SYNC_SUBPATH}" ] && [ -d "${SYNC_DIR}/${CONFIG_SYNC_SUBPATH}" ]; then
		SRC_DIR="${SYNC_DIR}/${CONFIG_SYNC_SUBPATH}"
	elif [ -d "${SYNC_DIR}/fleet/antigravity-config" ]; then
		SRC_DIR="${SYNC_DIR}/fleet/antigravity-config"
	fi
	if [ -d "${SRC_DIR}" ]; then
		if [ -x "${SRC_DIR}/sync-config.sh" ]; then
			AGY_CONFIG_SRC="${SRC_DIR}" "${SRC_DIR}/sync-config.sh" >/dev/null 2>&1 || log_warn "sync-config.sh exited non-zero"
		else
			mkdir -p "${GEMINI_DIR}/config/rules" "${GEMINI_DIR}/config/skills" "${GEMINI_DIR}/config/plugins"
			[ -f "${SRC_DIR}/AGENTS.md" ] && cp -f "${SRC_DIR}/AGENTS.md" "${GEMINI_DIR}/config/rules/FLEET_AGENTS.md"
			[ -f "${SRC_DIR}/GEMINI.md" ] && cp -f "${SRC_DIR}/GEMINI.md" "${GEMINI_DIR}/GEMINI.md"
			[ -f "${SRC_DIR}/settings.json" ] && cp -f "${SRC_DIR}/settings.json" "${GEMINI_DIR}/config/fleet-settings.json"
			[ -f "${SRC_DIR}/gitconfig" ] && cp -f "${SRC_DIR}/gitconfig" /root/.gitconfig
			[ -d "${SRC_DIR}/rules" ] && cp -rf "${SRC_DIR}/rules/." "${GEMINI_DIR}/config/rules/"
			[ -d "${SRC_DIR}/skills" ] && cp -rf "${SRC_DIR}/skills/." "${GEMINI_DIR}/config/skills/"
			[ -d "${SRC_DIR}/plugins" ] && cp -rf "${SRC_DIR}/plugins/." "${GEMINI_DIR}/config/plugins/"
		fi
		log_info "Synced config from ${CONFIG_SYNC_REPO}"
	fi
elif [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || log_warn "local /opt/antigravity-config/sync-config.sh failed"
fi

rm -f /var/run/crond.pid /run/crond.pid
cron || true

if [ "${AUTO_INSTALL_INT}" = "true" ] && [ -x /usr/local/bin/install-integration.sh ]; then
	/usr/local/bin/install-integration.sh || log_warn "integration auto-install failed"
fi

if [ -x /usr/local/bin/register-discovery.sh ]; then
	/usr/local/bin/register-discovery.sh || true
fi

if [ "${ENABLE_HA_DEV}" = "true" ]; then
	/usr/local/bin/ha-dev dev-start "${HA_DEV_DIR}" "${HA_DEV_PORT}" || log_warn "HA dev test instance failed to start"
fi

if [ "${AUTO_RC}" = "true" ]; then
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "agy --remote-control"
else
	tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash"
fi

python3 -u /usr/local/bin/agy-status-server.py &

log_info "Antigravity Headless HA App started (log_level=${LOG_LEVEL}, ttyd_debug=${TTYD_LOG_LEVEL})"
log_debug "HA Dev Tools: ruff, mypy, pytest, yamllint, shellcheck, ha-dev"

exec ttyd -W -p 7681 -d "${TTYD_LOG_LEVEL}" -t titleFixed="Antigravity Headless" /usr/local/bin/agy-attach
