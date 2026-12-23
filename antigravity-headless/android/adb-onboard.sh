#!/usr/bin/env bash
# ADB-compatible autonomous onboarding & cluster-join helper for Android 17+ (AVF Debian).
# ZERO DOCKER / ZERO CONTAINERS. Runs on the host workstation with `adb`.
set -euo pipefail

SERIAL="${AGY_ADB_SERIAL:-}"
INSTALLER=""
HA_URL="${AGY_HA_URL:-}"
CLUSTER_TOKEN="${AGY_CLUSTER_TOKEN:-}"
NODE_ID="${AGY_NODE_ID:-}"
ADB_PROXY_SSH="${AGY_ADB_PROXY_SSH:-}"
ADB_FALLBACK_HOST="${AGY_ADB_FALLBACK_HOST:-}"
DRY_RUN=false
JSON_LOGS=false
MIN_BATTERY_PCT=15

while [[ $# -gt 0 ]]; do
	case "$1" in
	--serial)
		SERIAL="$2"
		shift 2
		;;
	--installer)
		INSTALLER="$2"
		shift 2
		;;
	--ha-url)
		HA_URL="$2"
		shift 2
		;;
	--cluster-token)
		CLUSTER_TOKEN="$2"
		shift 2
		;;
	--node-id)
		NODE_ID="$2"
		shift 2
		;;
	--adb-proxy-ssh)
		ADB_PROXY_SSH="$2"
		shift 2
		;;
	--adb-fallback-host)
		ADB_FALLBACK_HOST="$2"
		shift 2
		;;
	--min-battery)
		MIN_BATTERY_PCT="$2"
		shift 2
		;;
	--dry-run)
		DRY_RUN=true
		shift
		;;
	--json-logs)
		JSON_LOGS=true
		shift
		;;
	*) shift ;;
	esac
done

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
INSTALLER="${INSTALLER:-${SCRIPT_DIR}/../dist/agy-headless-android.sh}"
SHA_FILE="${INSTALLER}.sha256"

if [[ -n "${ADB_PROXY_SSH}" ]]; then
	ADB_CMD=(ssh -o BatchMode=yes -o ConnectTimeout=5 "${ADB_PROXY_SSH}" adb)
	[[ -n "${SERIAL}" ]] && ADB_CMD+=(-s "${SERIAL}")
	if ! "${ADB_CMD[@]}" get-state >/dev/null 2>&1 && [[ -n "${ADB_FALLBACK_HOST}" ]]; then
		ADB_CMD=(adb -s "${ADB_FALLBACK_HOST}")
	fi
else
	ADB_CMD=(adb)
	[[ -n "${SERIAL}" ]] && ADB_CMD+=(-s "${SERIAL}")
fi

log() {
	local level="$1"
	shift
	local msg="$*"
	if [[ "${JSON_LOGS}" == "true" ]]; then
		printf '{"level":"%s","msg":"%s"}\n' "${level}" "${msg//\"/\\\"}"
	else
		printf '[%s] %s\n' "${level}" "${msg}"
	fi
}

if [[ ! -f "${INSTALLER}" ]]; then
	log ERR "Installer not found: ${INSTALLER}"
	exit 1
fi

BAT_RAW="$("${ADB_CMD[@]}" shell "dumpsys battery | grep -E 'level|powered'" 2>/dev/null || true)"
BAT_PCT="$(printf '%s\n' "${BAT_RAW}" | awk -F: '/level:/ {gsub(/[^0-9]/,"",$2); print $2; exit}')"
CHARGING="false"
printf '%s\n' "${BAT_RAW}" | grep -qE "(AC|USB|Wireless|Dock) powered: true" && CHARGING="true"

log INFO "Target battery=${BAT_PCT:-unknown}% charging=${CHARGING}"
if [[ -n "${BAT_PCT:-}" && "${CHARGING}" == "false" ]] && ((BAT_PCT < MIN_BATTERY_PCT)); then
	log ERR "Battery ${BAT_PCT}% < ${MIN_BATTERY_PCT}% while discharging; aborting safely"
	exit 2
fi

if [[ "${DRY_RUN}" == "true" ]]; then
	log SKIP "Dry-run: would push ${INSTALLER} and run android_host staging"
	exit 0
fi

STAGE_DIR="/sdcard/Download/.agy-bootstrap"
"${ADB_CMD[@]}" shell "mkdir -p ${STAGE_DIR}"
"${ADB_CMD[@]}" push "${INSTALLER}" "${STAGE_DIR}/agy-headless-android.sh" >/dev/null
if [[ -f "${SHA_FILE}" ]]; then
	"${ADB_CMD[@]}" push "${SHA_FILE}" "${STAGE_DIR}/agy-headless-android.sh.sha256" >/dev/null
	"${ADB_CMD[@]}" shell "cd ${STAGE_DIR} && sha256sum -c agy-headless-android.sh.sha256"
fi

HOST_ARGS=(--json-logs --adb-bootstrap)
[[ -n "${HA_URL}" ]] && HOST_ARGS+=(--ha-url "${HA_URL}")
[[ -n "${CLUSTER_TOKEN}" ]] && HOST_ARGS+=(--cluster-token "${CLUSTER_TOKEN}")
[[ -n "${NODE_ID}" ]] && HOST_ARGS+=(--node-id "${NODE_ID}")

"${ADB_CMD[@]}" shell "sh ${STAGE_DIR}/agy-headless-android.sh ${HOST_ARGS[*]} < /dev/null"
log OK "Host staging complete. Launcher ready at /mnt/shared/Download/.agy-bootstrap/run-guest.sh"
log INFO "Polling ${STAGE_DIR}/status.json for guest completion (no inbound VM ports required)..."
if "${ADB_CMD[@]}" shell "test -f ${STAGE_DIR}/status.json" >/dev/null 2>&1; then
	"${ADB_CMD[@]}" shell "cat ${STAGE_DIR}/status.json"
fi
