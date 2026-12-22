#!/usr/bin/env bash
# shellcheck shell=bash
# Automatic Wiki.js v2 (MariaDB) -> v3 (PostgreSQL) backup & migration wrapper

MIGRATION_SENTINEL="/data/.migrated_from_v2"
BACKUP_DIR="/config/backups"

detect_v2_mariadb() {
	if [ -f "$MIGRATION_SENTINEL" ]; then
		return 1
	fi
	if [ -z "${SUPERVISOR_TOKEN:-}" ]; then
		bashio::log.info "No Supervisor context detected; skipping automatic MariaDB discovery."
		return 1
	fi
	if ! bashio::services.available "mysql" 2>/dev/null; then
		bashio::log.info "No MariaDB service detected; skipping v2 -> v3 migration check."
		return 1
	fi

	V2_DB_HOST=$(bashio::services "mysql" "host" 2>/dev/null || echo "")
	V2_DB_PORT=$(bashio::services "mysql" "port" 2>/dev/null || echo "3306")
	V2_DB_USER=$(bashio::services "mysql" "username" 2>/dev/null || echo "")
	V2_DB_PASS=$(bashio::services "mysql" "password" 2>/dev/null || echo "")
	V2_DB_NAME="wiki"

	if [ -z "$V2_DB_HOST" ] || [ -z "$V2_DB_USER" ]; then
		return 1
	fi

	local has_pages
	has_pages=$(MYSQL_PWD="$V2_DB_PASS" mariadb -h "$V2_DB_HOST" -P "$V2_DB_PORT" -u "$V2_DB_USER" --skip-ssl -N -B \
		-e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${V2_DB_NAME}' AND table_name = 'pages';" 2>/dev/null || echo "0")

	if [ "${has_pages:-0}" -ge 1 ]; then
		export V2_DB_HOST V2_DB_PORT V2_DB_USER V2_DB_PASS V2_DB_NAME
		return 0
	fi
	bashio::log.info "MariaDB is available, but no Wiki.js v2 'wiki.pages' table was found; skipping migration."
	return 1
}

backup_v2_mariadb() {
	mkdir -p "$BACKUP_DIR"
	local ts backup_file
	ts=$(date +%Y%m%d_%H%M%S)
	backup_file="${BACKUP_DIR}/wiki_v2_mariadb_${ts}.sql"
	bashio::log.info "Creating full Wiki.js v2 MariaDB backup at ${backup_file}..."
	if MYSQL_PWD="$V2_DB_PASS" mysqldump -h "$V2_DB_HOST" -P "$V2_DB_PORT" -u "$V2_DB_USER" --skip-ssl "$V2_DB_NAME" >"$backup_file"; then
		bashio::log.info "MariaDB v2 backup saved successfully (${backup_file})."
		return 0
	fi
	bashio::log.error "Failed to back up Wiki.js v2 MariaDB database. Aborting automatic migration."
	return 1
}

run_v2_migration_after_init() {
	local ts report_file
	ts=$(date +%Y%m%d_%H%M%S)
	report_file="${BACKUP_DIR}/wiki_v2_migration_report_${ts}.json"

	bashio::log.info "Waiting for Wiki.js v3 schema ('${DB_SCHEMA}.sites') to initialize..."
	local pgsslmode="prefer"
	[ "$DB_SSL" = "true" ] && pgsslmode="require"

	local ready=0
	for _ in $(seq 1 60); do
		local count
		count=$(PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" /usr/lib/postgresql/18/bin/psql \
			-h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -tAc \
			"SELECT COUNT(*) FROM \"${DB_SCHEMA}\".sites;" 2>/dev/null || echo "0")
		if [ "${count:-0}" -ge 1 ]; then
			ready=1
			break
		fi
		sleep 2
	done

	if [ "$ready" -ne 1 ]; then
		bashio::log.warning "Wiki.js v3 schema was not ready in time. Migration will retry on next restart."
		return 1
	fi

	bashio::log.info "Starting automated Wiki.js v2 (MariaDB) -> v3 (PostgreSQL) migration..."
	if MIGRATION_REPORT_FILE="$report_file" node /usr/local/lib/wikijs/migrate_v2.mjs; then
		printf 'migrated_at=%s\nreport=%s\n' "$(date -Iseconds)" "$report_file" >"$MIGRATION_SENTINEL"
		bashio::log.info "Automated Wiki.js v2 -> v3 migration completed! Report: ${report_file}"
		return 0
	fi
	bashio::log.error "Automated Wiki.js v2 -> v3 migration failed. MariaDB backup is preserved in ${BACKUP_DIR}. Migration will retry on next restart."
	return 1
}
