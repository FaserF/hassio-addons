#!/usr/bin/env bash
# Cohesive profile export & free-antigravity model bridge startup helpers for entrypoint.sh

write_antigravity_profile_env() {
	local gemini_dir="${1}"
	cat >>/etc/profile.d/antigravity-ha.sh <<EOF
export HOME="/root"
export AGY_GEMINI_DIR="${gemini_dir}"
export AGY_OAUTH_FILE="${gemini_dir}/antigravity-cli/antigravity-oauth-token"
export AGY_ACCOUNTS_DIR="${gemini_dir}/antigravity-cli/accounts"
export AGY_CLI_DATA_DIR="${gemini_dir}/antigravity-cli"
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
export LOCAL_QWEN_WAKE_URL="${LOCAL_QWEN_WAKE_URL:-}"
export LOCAL_QWEN_WAKE_TOKEN="${LOCAL_QWEN_WAKE_TOKEN:-}"
export LOCAL_QWEN_HEALTH_URL="${LOCAL_QWEN_HEALTH_URL:-}"
export LOCAL_QWEN_WAKE_TIMEOUT_S="${LOCAL_QWEN_WAKE_TIMEOUT_S:-180}"
export PROVIDER_PROBE_INTERVAL_S="${PROVIDER_PROBE_INTERVAL_S:-300}"
export FREE_ANTIGRAVITY_HOME="${FREE_ANTIGRAVITY_HOME:-}"
EOF
	# shellcheck disable=SC1091
	[ -f /etc/profile.d/antigravity-ha.sh ] && source /etc/profile.d/antigravity-ha.sh
}

start_model_bridge_if_enabled() {
	if [ "${ENABLE_MODEL_BRIDGE}" = "true" ] && command -v python3 >/dev/null 2>&1 && [ -x /usr/local/bin/sync_omniroute_models.py ]; then
		python3 /usr/local/bin/sync_omniroute_models.py >/dev/null 2>&1 || true
		local _probe_interval="${PROVIDER_PROBE_INTERVAL_S:-300}"
		case "${_probe_interval}" in
		'' | *[!0-9]*) _probe_interval=300 ;;
		esac
		[ "${_probe_interval}" -lt 60 ] && _probe_interval=60
		(
			while true; do
				sleep "${_probe_interval}"
				python3 /usr/local/bin/sync_omniroute_models.py --probe-only >/dev/null 2>&1 || true
			done
		) &
	fi
	if [ "${ENABLE_MODEL_BRIDGE}" = "true" ] && [ -x /usr/local/bin/free-antigravity-proxy.mjs ] && command -v node >/dev/null 2>&1; then
		local _fac_home=""
		local _cand
		for _cand in "/tmp/.free-antigravity-runtime" "${FREE_ANTIGRAVITY_HOME:-}" "/config/free-antigravity" "/data/free-antigravity" "/root/.free-antigravity"; do
			if [ -n "${_cand}" ] && [ -s "${_cand}/models.json" ] && jq -e '(.models | type == "array") and (.models | length > 0)' "${_cand}/models.json" >/dev/null 2>&1; then
				_fac_home="${_cand}"
				break
			fi
		done
		if [ -n "${_fac_home}" ]; then
			if grep -qE '\$\{(OMNIROUTE|AGX)_(API_KEY|URL)\}' "${_fac_home}/models.json" 2>/dev/null; then
				local _rt_dir="/tmp/.free-antigravity-runtime"
				mkdir -p "${_rt_dir}" && chmod 700 "${_rt_dir}"
				jq --arg url "${OMNIROUTE_URL%/}" --arg key "${OMNIROUTE_API_KEY:-}" --arg aurl "${AGX_URL%/}" --arg akey "${AGX_API_KEY:-}" \
					'walk(if type == "string" then gsub("\\$\\{OMNIROUTE_URL\\}"; $url) | gsub("\\$\\{OMNIROUTE_API_KEY\\}"; $key) | gsub("\\$\\{AGX_URL\\}"; $aurl) | gsub("\\$\\{AGX_API_KEY\\}"; $akey) else . end)' \
					"${_fac_home}/models.json" >"${_rt_dir}/models.json" && chmod 600 "${_rt_dir}/models.json"
				[ -f "${_fac_home}/agent-models.json" ] && cp -f "${_fac_home}/agent-models.json" "${_rt_dir}/agent-models.json" && chmod 600 "${_rt_dir}/agent-models.json"
				[ -f "${_fac_home}/.credentials-key" ] && cp -f "${_fac_home}/.credentials-key" "${_rt_dir}/.credentials-key" && chmod 600 "${_rt_dir}/.credentials-key"
				_fac_home="${_rt_dir}"
			fi
			export FREE_ANTIGRAVITY_HOME="${_fac_home}"
			(
				while true; do
					FREE_ANTIGRAVITY_HOME="${_fac_home}" AGY_BIN="/usr/local/bin/agy-bin" /usr/local/bin/free-antigravity-proxy.mjs --serve >/tmp/free-antigravity-proxy.log 2>&1 || true
					sleep 2
				done
			) &
			sleep 0.5
		fi
	fi
}
