#!/usr/bin/env bash
# Drop-in bashio shim for native Android 17+ (AVF Debian) runtime.
# Reads options from /etc/agy-headless/options.json (or $AGY_OPTIONS_FILE).

AGY_OPTIONS_FILE="${AGY_OPTIONS_FILE:-/etc/agy-headless/options.json}"

_bashio_jq() {
	if command -v jq >/dev/null 2>&1 && [[ -f "${AGY_OPTIONS_FILE}" ]]; then
		jq -r "$@" "${AGY_OPTIONS_FILE}" 2>/dev/null
	else
		return 1
	fi
}

bashio::config() {
	local key="$1"
	local val=""
	# shellcheck disable=SC2016
	val="$(_bashio_jq --arg k "${key}" 'if .[$k] == null then "" else .[$k] end')" || val=""
	printf '%s\n' "${val}"
}

bashio::config.exists() {
	local key="$1"
	# shellcheck disable=SC2016
	_bashio_jq -e --arg k "${key}" 'has($k) and .[$k] != null' >/dev/null 2>&1
}

bashio::config.has_value() {
	local key="$1"
	# shellcheck disable=SC2016
	_bashio_jq -e --arg k "${key}" 'has($k) and .[$k] != null and (.[$k] | tostring | length > 0)' >/dev/null 2>&1
}

bashio::config.true() {
	local val
	val="$(bashio::config "$1" | tr '[:upper:]' '[:lower:]')"
	[[ "${val}" == "true" || "${val}" == "1" || "${val}" == "yes" || "${val}" == "on" ]]
}

bashio::config.false() {
	! bashio::config.true "$1"
}

bashio::config.equals() {
	[[ "$(bashio::config "$1")" == "$2" ]]
}

bashio::log.info() { printf '[INFO] %s\n' "$*"; }
bashio::log.notice() { printf '[NOTICE] %s\n' "$*"; }
bashio::log.warning() { printf '[WARN] %s\n' "$*" >&2; }
bashio::log.error() { printf '[ERROR] %s\n' "$*" >&2; }
bashio::log.debug() {
	if [[ "${AGY_LOG_LEVEL:-info}" == "debug" || "${AGY_LOG_LEVEL:-info}" == "trace" ]]; then
		printf '[DEBUG] %s\n' "$*"
	fi
}

bashio::addon.name() { printf 'Antigravity Headless (Android 17 AVF)\n'; }
bashio::addon.version() {
	if [[ -f /opt/agy-headless/current/VERSION ]]; then
		cat /opt/agy-headless/current/VERSION
	else
		printf '1.4.0\n'
	fi
}
bashio::addon.hostname() { hostname -s 2>/dev/null || printf 'agy-android\n'; }

bashio::fs.file_exists() { [[ -f "$1" ]]; }
bashio::fs.directory_exists() { [[ -d "$1" ]]; }
