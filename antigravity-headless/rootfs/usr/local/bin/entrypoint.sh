#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"
if [ -d /config ] && [ -w /config ]; then
	GEMINI_DIR="/config/.gemini"
	if [ -d /data/root/.gemini ] && [ ! -e "${GEMINI_DIR}/antigravity-cli" ]; then
		mkdir -p "${GEMINI_DIR}"
		cp -a /data/root/.gemini/. "${GEMINI_DIR}/" || true
	fi
else
	GEMINI_DIR="/data/root/.gemini"
fi
GH_DIR="/data/root/.config/gh"
WORKSPACE_DIR="/data/workspaces"
mkdir -p "${GEMINI_DIR}/config/plugins/apt-package-persistence/rules" "${GH_DIR}" "${WORKSPACE_DIR}" /root/.config
ln -sfn "${WORKSPACE_DIR}" /root/GitHub

if [ ! -L /root/.gemini ]; then
	rm -rf /root/.gemini
	ln -s "${GEMINI_DIR}" /root/.gemini
fi

if [ ! -L /root/.config/gh ]; then
	rm -rf /root/.config/gh
	ln -s "${GH_DIR}" /root/.config/gh
fi

AUTO_RC="false"
AUTO_RESUME="true"
AUTO_INSTALL_INT="true"
ENABLE_HA_DEV="false"
HA_DEV_PORT="8124"
HA_DEV_DIR="/data/ha-dev-test"
WORK_DIR_OPT="/homeassistant"
EXEC_MODE_OPT="default"
ALLOW_TURBO_OPT="false"
ENABLE_HOOKS_OPT="true"
AUTO_BACKUP_OPT="true"
ENABLE_HA_MCP_OPT="true"
HA_MCP_URL_OPT=""
HA_MCP_TOKEN_OPT=""
ENABLE_TERMINAL_OPT="true"
GEMINI_API_KEY_OPT=""
CONFIG_SYNC_REPO=""
CONFIG_SYNC_SUBPATH=""
LOG_LEVEL="info"
CHECK_UPDATE_ON_START="true"
AUTO_UPDATE_ON_START="false"

if [ -f "${OPTIONS_FILE}" ]; then
	AUTO_RC="$(jq -r '.auto_start_remote_control // false' "${OPTIONS_FILE}")"
	AUTO_RESUME="$(jq -r '.auto_resume_tasks // true' "${OPTIONS_FILE}")"
	AUTO_INSTALL_INT="$(jq -r '.auto_install_integration // true' "${OPTIONS_FILE}")"
	ENABLE_HA_DEV="$(jq -r '.enable_ha_dev_instance // false' "${OPTIONS_FILE}")"
	HA_DEV_PORT="$(jq -r '.ha_dev_port // 8124' "${OPTIONS_FILE}")"
	HA_DEV_DIR="$(jq -r '.ha_dev_config_dir // "/data/ha-dev-test"' "${OPTIONS_FILE}")"
	WORK_DIR_OPT="$(jq -r '.working_directory // "/homeassistant"' "${OPTIONS_FILE}")"
	EXEC_MODE_OPT="$(jq -r '.execution_mode // "auto"' "${OPTIONS_FILE}")"
	ALLOW_TURBO_OPT="$(jq -r '.allow_turbo_mode // false' "${OPTIONS_FILE}")"
	ENABLE_HOOKS_OPT="$(jq -r '.enable_safety_hooks // true' "${OPTIONS_FILE}")"
	AUTO_BACKUP_OPT="$(jq -r '.auto_backup_before_edit // true' "${OPTIONS_FILE}")"
	ENABLE_HA_MCP_OPT="$(jq -r '.enable_ha_mcp // true' "${OPTIONS_FILE}")"
	HA_MCP_URL_OPT="$(jq -r '.ha_mcp_url // ""' "${OPTIONS_FILE}")"
	HA_MCP_TOKEN_OPT="$(jq -r '.ha_mcp_token // ""' "${OPTIONS_FILE}")"
	AUTO_SYNC_INT_OPT="$(jq -r '.auto_sync_integrations // true' "${OPTIONS_FILE}")"
	MCPHUB_URL_OPT="$(jq -r '.mcphub_url // ""' "${OPTIONS_FILE}")"
	MCPHUB_API_KEY_OPT="$(jq -r '.mcphub_api_key // ""' "${OPTIONS_FILE}")"
	PASEO_URL_OPT="$(jq -r '.paseo_url // ""' "${OPTIONS_FILE}")"
	PASEO_API_KEY_OPT="$(jq -r '.paseo_api_key // ""' "${OPTIONS_FILE}")"
	OMNIROUTE_URL_OPT="$(jq -r '.omniroute_url // ""' "${OPTIONS_FILE}")"
	OMNIROUTE_API_KEY_OPT="$(jq -r '.omniroute_api_key // ""' "${OPTIONS_FILE}")"
	OMNIROUTE_DISCOVER_ALL_OPT="$(jq -r '.omniroute_discover_all // false' "${OPTIONS_FILE}")"
	OMNIROUTE_MODELS_OPT="$(jq -c '.omniroute_models // []' "${OPTIONS_FILE}")"
	ENABLE_MODEL_BRIDGE_OPT="$(jq -r '.enable_model_bridge // false' "${OPTIONS_FILE}")"
	LOCAL_QWEN_WAKE_URL_OPT="$(jq -r '.local_qwen_wake_url // ""' "${OPTIONS_FILE}")"
	LOCAL_QWEN_WAKE_TOKEN_OPT="$(jq -r '.local_qwen_wake_token // ""' "${OPTIONS_FILE}")"
	LOCAL_QWEN_HEALTH_URL_OPT="$(jq -r '.local_qwen_health_url // ""' "${OPTIONS_FILE}")"
	LOCAL_QWEN_WAKE_TIMEOUT_S_OPT="$(jq -r '.local_qwen_wake_timeout_s // 180' "${OPTIONS_FILE}")"
	PROVIDER_PROBE_INTERVAL_S_OPT="$(jq -r '.provider_probe_interval_s // 300' "${OPTIONS_FILE}")"
	AGX_URL_OPT="$(jq -r '.agx_url // ""' "${OPTIONS_FILE}")"
	AGX_API_KEY_OPT="$(jq -r '.agx_api_key // ""' "${OPTIONS_FILE}")"
	ENABLE_AGX_RELAY_OPT="$(jq -r '.enable_agx_relay // true' "${OPTIONS_FILE}")"
	ENABLE_HA_HARNESS_OPT="$(jq -r '.enable_ha_harness // true' "${OPTIONS_FILE}")"
	INSTALL_DESIGN_SKILLS_OPT="$(jq -r 'if has("install_design_skills") then (.install_design_skills | tostring) else "false" end' "${OPTIONS_FILE}")"
	MCPHUB_SMART_ROUTING_OPT="$(jq -r '.mcphub_smart_routing // true' "${OPTIONS_FILE}")"
	GITHUB_TOKEN_OPT="$(jq -r '.github_token // ""' "${OPTIONS_FILE}")"
	ENABLE_TERMINAL_OPT="$(jq -r '.enable_terminal_tab // true' "${OPTIONS_FILE}")"
	GEMINI_API_KEY_OPT="$(jq -r '.gemini_api_key // ""' "${OPTIONS_FILE}")"
	DB_BACKEND_OPT="$(jq -r '.db_backend // "auto"' "${OPTIONS_FILE}")"
	MARIADB_HOST_OPT="$(jq -r '.mariadb_host // ""' "${OPTIONS_FILE}")"
	MARIADB_PORT_OPT="$(jq -r '.mariadb_port // 3306' "${OPTIONS_FILE}")"
	MARIADB_USER_OPT="$(jq -r '.mariadb_user // ""' "${OPTIONS_FILE}")"
	MARIADB_PASS_OPT="$(jq -r '.mariadb_password // ""' "${OPTIONS_FILE}")"
	MARIADB_DB_OPT="$(jq -r '.mariadb_database // "antigravity_headless"' "${OPTIONS_FILE}")"
	CLUSTER_PEERS_OPT="$(jq -r '.cluster_peers // ""' "${OPTIONS_FILE}")"
	CONFIG_SYNC_REPO="$(jq -r '.config_sync_repo // ""' "${OPTIONS_FILE}")"
	CONFIG_SYNC_SUBPATH="$(jq -r '.config_sync_subpath // ""' "${OPTIONS_FILE}")"
	VECTOR_SYNC_ENABLED_OPT="$(jq -r '.vector_sync_enabled // false' "${OPTIONS_FILE}")"
	VECTOR_QUERY_ENABLED_OPT="$(jq -r '.vector_query_enabled // true' "${OPTIONS_FILE}")"
	VECTOR_LEARN_LESSONS_OPT="$(jq -r '.vector_learn_lessons // true' "${OPTIONS_FILE}")"
	VECTOR_PG_HOST_OPT="$(jq -r '.vector_pg_host // ""' "${OPTIONS_FILE}")"
	VECTOR_PG_PORT_OPT="$(jq -r '.vector_pg_port // 5432' "${OPTIONS_FILE}")"
	VECTOR_PG_USER_OPT="$(jq -r '.vector_pg_user // ""' "${OPTIONS_FILE}")"
	VECTOR_PG_PASSWORD_OPT="$(jq -r '.vector_pg_password // ""' "${OPTIONS_FILE}")"
	VECTOR_PG_DB_OPT="$(jq -r '.vector_pg_database // "hermes_memory"' "${OPTIONS_FILE}")"
	VECTOR_EMBED_URL_OPT="$(jq -r '.vector_embed_url // ""' "${OPTIONS_FILE}")"
	AGY_AUTH_HOME_OPT="$(jq -r '.agy_auth_home // "/data/agy-auth"' "${OPTIONS_FILE}")"
	INFISICAL_URL_OPT="$(jq -r '.infisical_url // ""' "${OPTIONS_FILE}")"
	INFISICAL_TOKEN_OPT="$(jq -r '.infisical_token // ""' "${OPTIONS_FILE}")"
	INFISICAL_PROJECT_ID_OPT="$(jq -r '.infisical_project_id // ""' "${OPTIONS_FILE}")"
	INFISICAL_ENV_OPT="$(jq -r '.infisical_env // "prod"' "${OPTIONS_FILE}")"
	INFISICAL_AGY_KEY_SECRET_NAME_OPT="$(jq -r '.infisical_key_secret_name // "AGY_AUTH_ENCRYPTION_KEY"' "${OPTIONS_FILE}")"
	SYNC_REPO_TEMPLATE_AGY_OPT="$(jq -r '.sync_repo_template_agy // false' "${OPTIONS_FILE}")"
	REPO_TEMPLATE_URL_OPT="$(jq -r '.repo_template_url // ""' "${OPTIONS_FILE}")"
	REPO_TEMPLATE_BRANCH_OPT="$(jq -r '.repo_template_branch // "main"' "${OPTIONS_FILE}")"
	ENABLE_SSH_CONFIG_MAP_OPT="$(jq -r '.enable_ssh_config_map // false' "${OPTIONS_FILE}")"
	SSH_CONFIG_SOURCE_DIR_OPT="$(jq -r '.ssh_config_source_dir // ""' "${OPTIONS_FILE}")"
	SSH_MAP_KEYS_OPT="$(jq -r '.ssh_map_keys // false' "${OPTIONS_FILE}")"
	[ "${CONFIG_SYNC_REPO}" = "null" ] && CONFIG_SYNC_REPO=""
	[ "${CONFIG_SYNC_SUBPATH}" = "null" ] && CONFIG_SYNC_SUBPATH=""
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

case "${LOG_LEVEL}" in
notice) UVICORN_LOG_LEVEL="info" ;;
fatal) UVICORN_LOG_LEVEL="critical" ;;
trace | debug | info | warning | error) UVICORN_LOG_LEVEL="${LOG_LEVEL}" ;;
*) UVICORN_LOG_LEVEL="info" ;;
esac

export AGY_LOG_LEVEL="${LOG_LEVEL}"
export CHECK_UPDATE_ON_START
export AUTO_UPDATE_ON_START
if [ "${CHECK_UPDATE_ON_START}" = "true" ] && command -v python3 >/dev/null 2>&1; then
	(
		PYTHONPATH="/opt/antigravity-api:/usr/local/bin" python3 -c "import os, cli_updater; r = cli_updater.check_cli_update_on_start(auto_install=os.environ.get('AUTO_UPDATE_ON_START','false')=='true'); print('[UPDATE]', r)" >/tmp/agy-update-check.log 2>&1 || true
	) &
fi
export AUTO_START_REMOTE_CONTROL="${AUTO_RC}"
export AGY_AUTO_RESUME="${AUTO_RESUME}"

cat <<'EOF' >/root/.gitconfig
[user]
	name = faserf-hermes-agent[bot]
	email = 342667397+faserf-hermes-agent[bot]@users.noreply.github.com
[safe]
	directory = *
EOF
if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
	gh auth setup-git || log_warn "gh auth setup-git failed"
fi

# Configure yuhuan-dev/antigravity-usage-monitor CLI statusLine
UM_PANEL="/usr/local/share/antigravity/usage-monitor/sidecars/panel"
CLI_SETTINGS="${GEMINI_DIR}/antigravity-cli/settings.json"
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
	python3 "${ATG_SRC}/install.py" --target "${GEMINI_DIR}" --no-statusline --skip-tests >/dev/null 2>&1 || log_warn "antigravity-token-guard install failed"
	log_debug "Installed antigravity-token-guard -> ${GEMINI_DIR}"
fi

# Sync optional external config_sync_repo
if [ -n "${CONFIG_SYNC_REPO}" ]; then
	SYNC_DIR="/data/config-sync-repo"
	_SYNC_CLONE_URL="${CONFIG_SYNC_REPO}"
	if [ -n "${GITHUB_TOKEN:-}" ] && grep -qi '^https://github\.com/' <<<"${_SYNC_CLONE_URL}"; then
		_SYNC_CLONE_URL="$(printf '%s' "${_SYNC_CLONE_URL}" | sed -E "s|^https://github\.com/|https://x-access-token:${GITHUB_TOKEN}@github.com/|I")"
	fi
	if [ -d "${SYNC_DIR}/.git" ]; then
		git -C "${SYNC_DIR}" pull --ff-only >/dev/null 2>&1 || log_debug "config_sync_repo pull skipped (${CONFIG_SYNC_REPO})"
	else
		rm -rf "${SYNC_DIR}"
		git clone --depth 1 "${_SYNC_CLONE_URL}" "${SYNC_DIR}" >/dev/null 2>&1 || log_debug "config_sync_repo clone skipped (${CONFIG_SYNC_REPO})"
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
			[ -d "${SRC_DIR}/rules" ] && cp -Rf "${SRC_DIR}/rules/." "${GEMINI_DIR}/config/rules/"
			[ -d "${SRC_DIR}/skills" ] && cp -Rf "${SRC_DIR}/skills/." "${GEMINI_DIR}/config/skills/"
			[ -d "${SRC_DIR}/plugins" ] && cp -Rf "${SRC_DIR}/plugins/." "${GEMINI_DIR}/config/plugins/"
		fi
		log_info "Synced config from ${CONFIG_SYNC_REPO}"
	fi
elif [ -x /opt/antigravity-config/sync-config.sh ]; then
	/opt/antigravity-config/sync-config.sh || log_warn "local /opt/antigravity-config/sync-config.sh failed"
fi

# Preserve token-guard rules as a global rule if config_sync_repo customized GEMINI.md
if [ -f "${ATG_SRC}/GEMINI.md" ] && [ -f "${GEMINI_DIR}/GEMINI.md" ]; then
	if ! cmp -s "${ATG_SRC}/GEMINI.md" "${GEMINI_DIR}/GEMINI.md"; then
		mkdir -p "${GEMINI_DIR}/config/rules"
		cp -f "${ATG_SRC}/GEMINI.md" "${GEMINI_DIR}/config/rules/token-guard.md"
	else
		rm -f "${GEMINI_DIR}/config/rules/token-guard.md"
	fi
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

export AGY_WORK_DIR="${WORK_DIR_OPT}"
export AGY_DEFAULT_MODE="${EXEC_MODE_OPT}"
export AGY_ALLOW_TURBO="${ALLOW_TURBO_OPT}"
export AGY_ENABLE_SAFETY_HOOKS="${ENABLE_HOOKS_OPT}"
export HA_AUTO_BACKUP="${AUTO_BACKUP_OPT}"
export AGY_ENABLE_HA_MCP="${ENABLE_HA_MCP_OPT}"
export HA_MCP_URL="${HA_MCP_URL_OPT}"
export HA_MCP_TOKEN="${HA_MCP_TOKEN_OPT}"
export AGY_AUTO_SYNC_INTEGRATIONS="${AUTO_SYNC_INT_OPT:-true}"
export MCPHUB_URL="${MCPHUB_URL_OPT:-}"
export MCPHUB_API_KEY="${MCPHUB_API_KEY_OPT:-}"
export PASEO_URL="${PASEO_URL_OPT:-}"
export PASEO_API_KEY="${PASEO_API_KEY_OPT:-}"
export AGY_VECTOR_SYNC_ENABLED="${VECTOR_SYNC_ENABLED_OPT:-${AGY_VECTOR_SYNC_ENABLED:-false}}"
export AGY_VECTOR_QUERY_ENABLED="${VECTOR_QUERY_ENABLED_OPT:-${AGY_VECTOR_QUERY_ENABLED:-true}}"
export AGY_VECTOR_LEARN_LESSONS="${VECTOR_LEARN_LESSONS_OPT:-${AGY_VECTOR_LEARN_LESSONS:-true}}"
export AGY_VECTOR_PG_HOST="${VECTOR_PG_HOST_OPT:-${AGY_VECTOR_PG_HOST:-}}"
export AGY_VECTOR_PG_PORT="${VECTOR_PG_PORT_OPT:-${AGY_VECTOR_PG_PORT:-5432}}"
export AGY_VECTOR_PG_USER="${VECTOR_PG_USER_OPT:-${AGY_VECTOR_PG_USER:-}}"
export AGY_VECTOR_PG_PASSWORD="${VECTOR_PG_PASSWORD_OPT:-${AGY_VECTOR_PG_PASSWORD:-}}"
export AGY_VECTOR_PG_DATABASE="${VECTOR_PG_DB_OPT:-${AGY_VECTOR_PG_DATABASE:-hermes_memory}}"
export AGY_VECTOR_EMBED_URL="${VECTOR_EMBED_URL_OPT:-${AGY_VECTOR_EMBED_URL:-}}"
export OMNIROUTE_URL="${OMNIROUTE_URL_OPT:-${OMNIROUTE_URL:-}}"
export OMNIROUTE_API_KEY="${OMNIROUTE_API_KEY_OPT:-${OMNIROUTE_API_KEY:-}}"
export OMNIROUTE_DISCOVER_ALL="${OMNIROUTE_DISCOVER_ALL_OPT:-${OMNIROUTE_DISCOVER_ALL:-false}}"
export OMNIROUTE_MODELS="${OMNIROUTE_MODELS_OPT:-${OMNIROUTE_MODELS:-}}"
export ENABLE_MODEL_BRIDGE="${ENABLE_MODEL_BRIDGE_OPT:-${ENABLE_MODEL_BRIDGE:-false}}"
export LOCAL_QWEN_WAKE_URL="${LOCAL_QWEN_WAKE_URL_OPT:-${LOCAL_QWEN_WAKE_URL:-}}"
export LOCAL_QWEN_WAKE_TOKEN="${LOCAL_QWEN_WAKE_TOKEN_OPT:-${LOCAL_QWEN_WAKE_TOKEN:-}}"
export LOCAL_QWEN_HEALTH_URL="${LOCAL_QWEN_HEALTH_URL_OPT:-${LOCAL_QWEN_HEALTH_URL:-}}"
export LOCAL_QWEN_WAKE_TIMEOUT_S="${LOCAL_QWEN_WAKE_TIMEOUT_S_OPT:-${LOCAL_QWEN_WAKE_TIMEOUT_S:-180}}"
export PROVIDER_PROBE_INTERVAL_S="${PROVIDER_PROBE_INTERVAL_S_OPT:-${PROVIDER_PROBE_INTERVAL_S:-300}}"
export AGX_URL="${AGX_URL_OPT:-${AGX_URL:-}}"
export AGX_API_KEY="${AGX_API_KEY_OPT:-${AGX_API_KEY:-}}"
export ENABLE_AGX_RELAY="${ENABLE_AGX_RELAY_OPT:-${ENABLE_AGX_RELAY:-true}}"
export AGY_ENABLE_HA_HARNESS="${ENABLE_HA_HARNESS_OPT:-${AGY_ENABLE_HA_HARNESS:-true}}"
export INSTALL_DESIGN_SKILLS="${INSTALL_DESIGN_SKILLS_OPT:-${INSTALL_DESIGN_SKILLS:-false}}"
export MCPHUB_SMART_ROUTING="${MCPHUB_SMART_ROUTING_OPT:-${MCPHUB_SMART_ROUTING:-true}}"
export SYNC_REPO_TEMPLATE_AGY="${SYNC_REPO_TEMPLATE_AGY_OPT:-${SYNC_REPO_TEMPLATE_AGY:-false}}"
export REPO_TEMPLATE_URL="${REPO_TEMPLATE_URL_OPT:-${REPO_TEMPLATE_URL:-https://github.com/FaserF/repo-template.git}}"
export REPO_TEMPLATE_BRANCH="${REPO_TEMPLATE_BRANCH_OPT:-${REPO_TEMPLATE_BRANCH:-main}}"
if [ -x /usr/local/bin/sync-repo-template-agy ]; then
	/usr/local/bin/sync-repo-template-agy >/tmp/repo-template-sync.log 2>&1 || log_warn "repo-template sync exited non-zero"
fi
_DESIGN_SKILLS_DIR="/opt/design-skills"
_MANAGED_DESIGN_SKILLS="emil-design-eng animate fix-layout-shift apple-design impeccable frontend-design design-taste-frontend"
if [ -d "${_DESIGN_SKILLS_DIR}" ]; then
	if [ "${INSTALL_DESIGN_SKILLS}" = "true" ]; then
		mkdir -p "${GEMINI_DIR}/config/skills"
		for _sk in ${_MANAGED_DESIGN_SKILLS}; do
			[ -d "${_DESIGN_SKILLS_DIR}/${_sk}" ] && rm -rf "${GEMINI_DIR}/config/skills/${_sk}" && cp -a "${_DESIGN_SKILLS_DIR}/${_sk}" "${GEMINI_DIR}/config/skills/${_sk}"
		done
		log_info "Installed managed design-engineering skills into ${GEMINI_DIR}/config/skills/"
	else
		for _sk in ${_MANAGED_DESIGN_SKILLS}; do
			rm -rf "${GEMINI_DIR}/config/skills/${_sk}"
		done
		log_info "Removed managed design-engineering skills (install_design_skills=false)"
	fi
fi
if [ -n "${GITHUB_TOKEN_OPT:-}" ] && [ "${GITHUB_TOKEN_OPT}" != "null" ]; then
	if curl -fsS -m 5 -H "Authorization: Bearer ${GITHUB_TOKEN_OPT}" https://api.github.com/user >/dev/null 2>&1; then
		export GH_TOKEN="${GITHUB_TOKEN_OPT}"
		export GITHUB_TOKEN="${GITHUB_TOKEN_OPT}"
	else
		log_warn "Configured github_token failed validation (HTTP != 200); withholding GH_TOKEN"
	fi
fi
export AGY_ENABLE_TERMINAL="${ENABLE_TERMINAL_OPT}"
export AGY_DB_BACKEND="${DB_BACKEND_OPT:-auto}"
export AGY_MARIADB_HOST="${MARIADB_HOST_OPT:-}"
export AGY_MARIADB_PORT="${MARIADB_PORT_OPT:-3306}"
export AGY_MARIADB_USER="${MARIADB_USER_OPT:-}"
export AGY_MARIADB_PASSWORD="${MARIADB_PASS_OPT:-}"
export AGY_MARIADB_DATABASE="${MARIADB_DB_OPT:-antigravity_headless}"
export CLUSTER_PEERS="${CLUSTER_PEERS_OPT:-}"
[ -n "${GEMINI_API_KEY_OPT}" ] && [ "${GEMINI_API_KEY_OPT}" != "null" ] && export GEMINI_API_KEY="${GEMINI_API_KEY_OPT}"
export AGY_GEMINI_DIR="${GEMINI_DIR}"
export AGY_OAUTH_FILE="${GEMINI_DIR}/antigravity-cli/antigravity-oauth-token"
export AGY_ACCOUNTS_DIR="${GEMINI_DIR}/antigravity-cli/accounts"
export AGY_CLI_DATA_DIR="${GEMINI_DIR}/antigravity-cli"
export AGY_AUTH_HOME="${AGY_AUTH_HOME_OPT:-${AGY_AUTH_HOME:-/data/agy-auth}}"
export AGY_AUTH_NO_UPDATE_CHECK="1"
export INFISICAL_URL="${INFISICAL_URL_OPT:-${INFISICAL_URL:-}}"
export INFISICAL_TOKEN="${INFISICAL_TOKEN_OPT:-${INFISICAL_TOKEN:-}}"
export INFISICAL_PROJECT_ID="${INFISICAL_PROJECT_ID_OPT:-${INFISICAL_PROJECT_ID:-}}"
export INFISICAL_ENV="${INFISICAL_ENV_OPT:-${INFISICAL_ENV:-prod}}"
export INFISICAL_AGY_KEY_SECRET_NAME="${INFISICAL_AGY_KEY_SECRET_NAME_OPT:-${INFISICAL_AGY_KEY_SECRET_NAME:-AGY_AUTH_ENCRYPTION_KEY}}"
export AGY_USAGE_MONITOR_DIR="/usr/local/share/antigravity/usage-monitor"
export AGY_USAGE_MONITOR_URL="http://127.0.0.1:7683"
export AGY_BIN="/usr/local/bin/agy-bin"
export OMNIROUTE_URL="${OMNIROUTE_URL}"
export OMNIROUTE_API_KEY="${OMNIROUTE_API_KEY}"
export FREE_ANTIGRAVITY_HOME="${FREE_ANTIGRAVITY_HOME:-}"
if [ -f "${AGY_USAGE_MONITOR_DIR}/sidecars/panel/standalone.mjs" ] && command -v node >/dev/null 2>&1; then
	(
		while true; do
			node "${AGY_USAGE_MONITOR_DIR}/sidecars/panel/standalone.mjs" --host 127.0.0.1 --port 7683 >>/data/usage-monitor.log 2>&1 || true
			sleep 3
		done
	) &
fi
QUOTANAP_ENABLED="$(jq -r '.quotanap_enabled // true' /data/options.json 2>/dev/null || echo true)"; export QUOTANAP_ENABLED
QUOTANAP_MAX_TURN_PCT="$(jq -r '.quotanap_max_turn_pct // 8' /data/options.json 2>/dev/null || echo 8)"; export QUOTANAP_MAX_TURN_PCT
QUOTANAP_MAX_SESSION_WEEKLY_PCT="$(jq -r '.quotanap_max_session_weekly_pct // 15' /data/options.json 2>/dev/null || echo 15)"; export QUOTANAP_MAX_SESSION_WEEKLY_PCT
QUOTANAP_MAX_BURN_RATE_PCT_HR="$(jq -r '.quotanap_max_burn_rate_pct_hr // 75' /data/options.json 2>/dev/null || echo 75)"; export QUOTANAP_MAX_BURN_RATE_PCT_HR
QUOTANAP_CARBON_BURN_RATE_PCT_HR="$(jq -r '.quotanap_carbon_burn_rate_pct_hr // 45' /data/options.json 2>/dev/null || echo 45)"; export QUOTANAP_CARBON_BURN_RATE_PCT_HR
QUOTANAP_AUTO_GIT_WIP="$(jq -r '.quotanap_auto_git_wip // true' /data/options.json 2>/dev/null || echo true)"; export QUOTANAP_AUTO_GIT_WIP
GITHUB_PROJECTS_ENABLED="$(jq -r '.github_projects_enabled // false' /data/options.json 2>/dev/null || echo false)"; export GITHUB_PROJECTS_ENABLED
GITHUB_PROJECTS_OWNER="$(jq -r '.github_projects_owner // ""' /data/options.json 2>/dev/null || echo '')"; export GITHUB_PROJECTS_OWNER
GITHUB_PROJECTS_NUMBER="$(jq -r '.github_projects_number // 0' /data/options.json 2>/dev/null || echo 0)"; export GITHUB_PROJECTS_NUMBER
GITHUB_PROJECTS_TITLE="$(jq -r '.github_projects_title // "FaserF Fleet Scrum"' /data/options.json 2>/dev/null || echo 'FaserF Fleet Scrum')"; export GITHUB_PROJECTS_TITLE
GITHUB_PROJECTS_TOKEN="$(jq -r '.github_projects_token // ""' /data/options.json 2>/dev/null || echo '')"; export GITHUB_PROJECTS_TOKEN
SCRUM_QUOTANAP_GATE="$(jq -r '.scrum_quotanap_gate // true' /data/options.json 2>/dev/null || echo true)"; export SCRUM_QUOTANAP_GATE
SCRUM_FLEET_ROUTING="$(jq -r '.scrum_fleet_routing // true' /data/options.json 2>/dev/null || echo true)"; export SCRUM_FLEET_ROUTING
SCRUM_PASEO_ROUTING="$(jq -r '.scrum_paseo_routing // true' /data/options.json 2>/dev/null || echo true)"; export SCRUM_PASEO_ROUTING
SCRUM_AUTO_INTAKE_GITHUB="$(jq -r '.scrum_auto_intake_github // false' /data/options.json 2>/dev/null || echo false)"; export SCRUM_AUTO_INTAKE_GITHUB
AGY_ENABLE_SUPERPOWERS="$(jq -r 'if has("enable_superpowers") then (.enable_superpowers | tostring) else "true" end' /data/options.json 2>/dev/null || echo true)"; export AGY_ENABLE_SUPERPOWERS
AGY_ENABLE_SCRUM_PLUGIN="$(jq -r 'if has("enable_scrum_plugin") then (.enable_scrum_plugin | tostring) else "true" end' /data/options.json 2>/dev/null || echo true)"; export AGY_ENABLE_SCRUM_PLUGIN
ALLOW_TURBO_MODE="$(jq -r '.allow_turbo_mode // false' /data/options.json 2>/dev/null || echo false)"; export ALLOW_TURBO_MODE
AGY_WEBHOOK_ENABLED="$(jq -r '.webhooks_enabled // true' /data/options.json 2>/dev/null || echo true)"; export AGY_WEBHOOK_ENABLED
AGY_WEBHOOK_URLS="$(jq -c '.webhook_urls // []' /data/options.json 2>/dev/null || echo '[]')"; export AGY_WEBHOOK_URLS
AGY_WEBHOOK_SECRET="$(jq -r '.webhook_secret // ""' /data/options.json 2>/dev/null || echo '')"; export AGY_WEBHOOK_SECRET
AGY_WEBHOOK_EVENTS="$(jq -r '.webhook_events // ""' /data/options.json 2>/dev/null || echo '')"; export AGY_WEBHOOK_EVENTS

# Auto-discover companions (oidc_provider, mcphub, paseo, ssh/vscode terminals) via ha_addon_base
if command -v python3 >/dev/null 2>&1; then
	python3 -m ha_addon_base.companion_bootstrap \
		--addon-slug "antigravity-headless" \
		--service-name "agy_headless" \
		--port 7681 \
		--mcp-config "${GEMINI_DIR}/mcp_config.json" \
		--out-file "/data/discovered_companions.json" || true
fi

if [ -x /usr/local/bin/setup-ha-harness.sh ]; then
	/usr/local/bin/setup-ha-harness.sh || log_warn "setup-ha-harness.sh failed"
fi
if [ -x /usr/local/bin/setup-agy-governance.sh ]; then
	/usr/local/bin/setup-agy-governance.sh || log_warn "setup-agy-governance.sh failed"
fi
export ENABLE_SSH_CONFIG_MAP="${ENABLE_SSH_CONFIG_MAP_OPT:-false}"
export SSH_CONFIG_SOURCE_DIR="${SSH_CONFIG_SOURCE_DIR_OPT:-/config/.ssh}"
export SSH_MAP_KEYS="${SSH_MAP_KEYS_OPT:-false}"
if [ -x /usr/local/bin/setup-ssh-config.sh ]; then
	/usr/local/bin/setup-ssh-config.sh || log_warn "setup-ssh-config.sh failed"
fi
# shellcheck disable=SC1091
source /usr/local/bin/entrypoint-helpers.sh
write_antigravity_profile_env "${GEMINI_DIR}"
start_model_bridge_if_enabled

AGY_REMOTE_NAME="${AGY_REMOTE_NAME:-}"
if [ -z "${AGY_REMOTE_NAME}" ]; then
	if command -v python3 >/dev/null 2>&1 && python3 -c "import ha_addon_base.node_naming" >/dev/null 2>&1; then
		AGY_REMOTE_NAME="$(python3 -m ha_addon_base.node_naming --node "${AGY_NODE:-}" --runtime-target "${AGY_RUNTIME_TARGET:-}")"
	else
		_host_short="$(hostname -s 2>/dev/null || hostname 2>/dev/null || echo 'antigravity')"
		_host_clean="$(printf '%s' "${_host_short}" | sed -E 's/^[0-9a-f]{8}-//')"
		if [ -n "${AGY_NODE:-}" ] && [ "${AGY_NODE}" = "ha" ]; then
			AGY_REMOTE_NAME="Home Assistant"
		elif [ -n "${AGY_NODE:-}" ] && [ "${AGY_NODE}" != "standalone" ]; then
			AGY_REMOTE_NAME="${AGY_NODE}"
		else
			AGY_REMOTE_NAME="${_host_clean}"
		fi
	fi
fi
export AGY_REMOTE_NAME

if [ "${AUTO_RC}" = "true" ]; then
	if agy remote-control start --name "${AGY_REMOTE_NAME}" >/dev/null 2>&1; then
		# Keep tmux as a plain shell to avoid spawning an empty interactive TUI chat.
		tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash -l"
	else
		# Never fall back to unnamed `agy --remote-control` (creates random-suffix duplicates).
		log_warn "remote-control daemon start failed for '${AGY_REMOTE_NAME}'; watchdog will retry"
		tmux has-session -t agy 2>/dev/null || tmux new-session -d -s agy "bash -l"
	fi
fi

STOPPING=0
HUB_LOOP_PID=""
TTYD_LOOP_PID=""
UVICORN_PID=""
cleanup_children() {
	STOPPING=1
	log_info "Shutdown signal received; stopping child services gracefully..."
	if [ "${AUTO_RC}" = "true" ]; then
		timeout 10 agy remote-control stop >/dev/null 2>&1 || true
	fi
	[ -n "${UVICORN_PID}" ] && kill -TERM "${UVICORN_PID}" 2>/dev/null || true
	[ -n "${HUB_LOOP_PID}" ] && kill -TERM "${HUB_LOOP_PID}" 2>/dev/null || true
	[ -n "${TTYD_LOOP_PID}" ] && kill -TERM "${TTYD_LOOP_PID}" 2>/dev/null || true
	pkill -TERM -f "agy --hub" 2>/dev/null || true
	pkill -TERM -x ttyd 2>/dev/null || true
	wait 2>/dev/null || true
	exit 0
}
trap cleanup_children SIGTERM SIGINT
# Start shared Antigravity 1.6.0 local CLI server and native --hub Web UI (:4400)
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
python3_bin="${HA_DEV_VENV:-/opt/ha-dev-venv}/bin/python"
[ -x "${python3_bin}" ] || python3_bin="python3"
if [ "${ENABLE_TERMINAL_OPT}" = "true" ]; then
	(
		while [ "${STOPPING}" -eq 0 ]; do
			ttyd -W -i 127.0.0.1 -p 7682 -d "${TTYD_LOG_LEVEL}" -t titleFixed="Antigravity Terminal" /usr/local/bin/terminal-entrypoint || true
			[ "${STOPPING}" -eq 1 ] && break
			sleep 2
		done
	) &
	TTYD_LOOP_PID=$!
fi
log_info "Antigravity Headless HA App started (FastAPI=:7681, log_level=${LOG_LEVEL}, mode=${EXEC_MODE_OPT}, terminal=${ENABLE_TERMINAL_OPT})"
log_debug "HA Dev Tools: ruff, mypy, pytest, yamllint, shellcheck, ha-dev"
export PORT=7681
export PYTHONPATH="/opt/antigravity-api:/opt/antigravity-mobile:/usr/local/bin"
cd /opt/antigravity-api
while [ "${STOPPING}" -eq 0 ]; do
	"${python3_bin}" -m uvicorn main:app --host 0.0.0.0 --port 7681 --log-level "${UVICORN_LOG_LEVEL}" &
	UVICORN_PID=$!
	wait "${UVICORN_PID}" || true
	UVICORN_PID=""
	[ "${STOPPING}" -eq 1 ] && break
	log_warn "FastAPI uvicorn exited; restarting in 2s..."
	sleep 2
done
