#!/usr/bin/env bash
# Shared logging level helpers for antigravity-headless entrypoints.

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

agy_configure_log_levels() {
	local lvl="${1:-info}"
	CUR_LVL="$(level_num "${lvl}")"
	case "${lvl}" in
	trace | debug) TTYD_LOG_LEVEL="7" ;;
	info | notice) TTYD_LOG_LEVEL="3" ;;
	*) TTYD_LOG_LEVEL="1" ;;
	esac
	case "${lvl}" in
	notice) UVICORN_LOG_LEVEL="info" ;;
	fatal) UVICORN_LOG_LEVEL="critical" ;;
	trace | debug | info | warning | error) UVICORN_LOG_LEVEL="${lvl}" ;;
	*) UVICORN_LOG_LEVEL="info" ;;
	esac
	export CUR_LVL TTYD_LOG_LEVEL UVICORN_LOG_LEVEL
}

log_debug() {
	if [ "${CUR_LVL:-2}" -le 1 ]; then echo "[$(date '+%H:%M:%S')] [DEBUG] $*"; fi
}
log_info() {
	if [ "${CUR_LVL:-2}" -le 2 ]; then echo "[$(date '+%H:%M:%S')] [INFO] $*"; fi
}
log_warn() {
	if [ "${CUR_LVL:-2}" -le 4 ]; then echo "[$(date '+%H:%M:%S')] [WARN] $*" >&2; fi
}
