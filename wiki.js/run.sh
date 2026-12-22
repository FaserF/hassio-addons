#!/usr/bin/env bash
# shellcheck shell=bash
# shellcheck source=/dev/null
set -euo pipefail

# Load bashio library explicitly (container uses tini, not s6 with-contenv)
if [ -f /usr/lib/bashio/bashio.sh ]; then
	. /usr/lib/bashio/bashio.sh
fi

# <App_BANNER_INJECTION>
_show_app_banner() {
	local VERSION="${APP_VERSION:-unknown}"
	if [ -n "${SUPERVISOR_TOKEN:-}" ]; then
		VERSION=$(bashio::app.version 2>/dev/null || echo "${APP_VERSION:-unknown}")
	fi
	[ -z "$VERSION" ] && VERSION="${APP_VERSION:-unknown}"
	bashio::log.blue "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
	bashio::log.info " App: Wiki.JS (v3 PostgreSQL)"
	bashio::log.info " Version: ${VERSION} (Wiki.js ${WIKIJS_VERSION:-3.11.0})"
	bashio::log.info " Issues: https://github.com/FaserF/hassio-addons/issues"
	bashio::log.info " Maintained by: FaserF"
	bashio::log.blue "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
}

if type bashio::log.blue >/dev/null 2>&1; then
	_show_app_banner
fi
# </App_BANNER_INJECTION>

. /usr/lib/bashio/app.sh
. /usr/local/lib/wikijs/config.sh
. /usr/local/lib/wikijs/postgres.sh
. /usr/local/lib/wikijs/migrate.sh

load_wikijs_config
write_wikijs_config
setup_git_support

WIKI_PID=""
cleanup() {
	if [ -n "$WIKI_PID" ] && kill -0 "$WIKI_PID" 2>/dev/null; then
		bashio::log.info "Stopping Wiki.js v3 gracefully..."
		kill -TERM "$WIKI_PID" 2>/dev/null || true
		wait "$WIKI_PID" 2>/dev/null || true
	fi
	stop_internal_postgres
}
trap cleanup SIGTERM SIGINT EXIT

if [ "$DB_MODE" = "internal" ]; then
	start_internal_postgres
else
	verify_external_postgres
fi

SHOULD_MIGRATE=0
if detect_v2_mariadb; then
	if backup_v2_mariadb; then
		SHOULD_MIGRATE=1
	fi
fi

bashio::log.info "Starting Wiki.JS v3 (node --no-experimental-webstorage backend)..."
cd /wiki
node --no-experimental-webstorage backend &
WIKI_PID=$!

if [ "$SHOULD_MIGRATE" -eq 1 ]; then
	run_v2_migration_after_init &
fi

wait "$WIKI_PID"
