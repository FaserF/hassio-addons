#!/usr/bin/env bash
# shellcheck shell=bash
# Internal & external PostgreSQL lifecycle management for Wiki.js v3

PGDATA="/data/postgresql"
PG_BIN="/usr/lib/postgresql/18/bin"
PG_RUN_DIR="/run/postgresql"

_pg_escape_ident() {
	printf '"%s"' "${1//\"/\"\"}"
}

_pg_escape_literal() {
	printf "'%s'" "${1//\'/\'\'}"
}

start_internal_postgres() {
	bashio::log.info "Configuring internal PostgreSQL 18 (${PGDATA})..."
	mkdir -p "$PGDATA" "$PG_RUN_DIR"
	chown -R postgres:postgres "$PGDATA" "$PG_RUN_DIR"
	chmod 700 "$PGDATA"
	chmod 2775 "$PG_RUN_DIR"

	if [ ! -f "${PGDATA}/PG_VERSION" ]; then
		bashio::log.info "Initializing internal PostgreSQL 18 cluster..."
		gosu postgres "${PG_BIN}/initdb" -D "$PGDATA" --encoding=UTF8 --locale=C.UTF-8
		{
			echo "listen_addresses = '127.0.0.1'"
			echo "port = 5432"
			echo "unix_socket_directories = '${PG_RUN_DIR}'"
		} >>"${PGDATA}/postgresql.conf"
		cat >"${PGDATA}/pg_hba.conf" <<'EOF'
local   all             postgres                                peer
local   all             all                                     scram-sha-256
host    all             all             127.0.0.1/32            scram-sha-256
host    all             all             ::1/128                 scram-sha-256
EOF
		chown postgres:postgres "${PGDATA}/postgresql.conf" "${PGDATA}/pg_hba.conf"
		bashio::log.info "Internal PostgreSQL 18 cluster initialized."
	fi

	# Start PostgreSQL server cleanly using pg_ctl (stop in trap)
	gosu postgres "${PG_BIN}/pg_ctl" -D "$PGDATA" -l "${PGDATA}/postgres.log" -o "-c unix_socket_directories=${PG_RUN_DIR}" start

	local ready=0
	for _ in $(seq 1 30); do
		if gosu postgres "${PG_BIN}/pg_isready" -h 127.0.0.1 -p 5432 -q; then
			ready=1
			break
		fi
		sleep 1
	done

	if [ "$ready" -ne 1 ]; then
		bashio::log.error "Internal PostgreSQL failed to become ready! Last log lines:"
		tail -n 30 "${PGDATA}/postgres.log" 2>/dev/null || true
		exit 1
	fi
	bashio::log.info "Internal PostgreSQL 18 is ready."

	# Ensure role, password, database, schema, and required extensions exist
	local db_ident user_ident schema_ident pass_lit
	db_ident=$(_pg_escape_ident "$DB_NAME")
	user_ident=$(_pg_escape_ident "$DB_USER")
	schema_ident=$(_pg_escape_ident "$DB_SCHEMA")
	pass_lit=$(_pg_escape_literal "$DB_PASS")

	local role_exists
	role_exists=$(gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -tAc "SELECT 1 FROM pg_roles WHERE rolname = $(_pg_escape_literal "$DB_USER")")
	if [ "$role_exists" != "1" ]; then
		gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -c "CREATE ROLE ${user_ident} LOGIN PASSWORD ${pass_lit};"
	else
		gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -c "ALTER ROLE ${user_ident} WITH LOGIN PASSWORD ${pass_lit};"
	fi

	handle_reset_database_internal

	local db_exists
	db_exists=$(gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -tAc "SELECT 1 FROM pg_database WHERE datname = $(_pg_escape_literal "$DB_NAME")")
	if [ "$db_exists" != "1" ]; then
		gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE ${db_ident} OWNER ${user_ident};"
	fi

	gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d "$DB_NAME" -v ON_ERROR_STOP=1 \
		-c "CREATE EXTENSION IF NOT EXISTS ltree SCHEMA pg_catalog;" \
		-c "CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA pg_catalog;" \
		-c "DO \$\$ BEGIN IF EXISTS (SELECT 1 FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace WHERE e.extname = 'ltree' AND n.nspname <> 'pg_catalog') THEN ALTER EXTENSION ltree SET SCHEMA pg_catalog; END IF; IF EXISTS (SELECT 1 FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace WHERE e.extname = 'pg_trgm' AND n.nspname <> 'pg_catalog') THEN ALTER EXTENSION pg_trgm SET SCHEMA pg_catalog; END IF; END \$\$;" \
		-c "CREATE SCHEMA IF NOT EXISTS ${schema_ident} AUTHORIZATION ${user_ident};" \
		-c "ALTER ROLE ${user_ident} SET search_path TO ${schema_ident}, public;" \
		-c "GRANT ALL PRIVILEGES ON DATABASE ${db_ident} TO ${user_ident};" \
		-c "GRANT ALL PRIVILEGES ON SCHEMA ${schema_ident} TO ${user_ident};"
	bashio::log.info "Internal PostgreSQL database '${DB_NAME}' (schema '${DB_SCHEMA}') and extensions (ltree, pg_trgm) verified."
}

stop_internal_postgres() {
	if [ "$DB_MODE" = "internal" ] && [ -f "${PGDATA}/postmaster.pid" ]; then
		bashio::log.info "Stopping internal PostgreSQL 18 gracefully..."
		gosu postgres "${PG_BIN}/pg_ctl" -D "$PGDATA" -m fast stop || true
	fi
}

verify_external_postgres() {
	bashio::log.info "Connecting to external PostgreSQL at ${DB_HOST}:${DB_PORT}/${DB_NAME} (ssl=${DB_SSL})..."
	local pgsslmode="prefer"
	[ "$DB_SSL" = "true" ] && pgsslmode="require"

	local ready=0
	for i in $(seq 1 30); do
		if PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/pg_isready" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -q; then
			ready=1
			break
		fi
		bashio::log.debug "Waiting for external PostgreSQL (${i}/30)..."
		sleep 2
	done

	if [ "$ready" -ne 1 ]; then
		bashio::log.error "External PostgreSQL at ${DB_HOST}:${DB_PORT}/${DB_NAME} is not reachable."
		exit 1
	fi

	handle_reset_database_external "$pgsslmode"

	local schema_ident
	schema_ident=$(_pg_escape_ident "$DB_SCHEMA")
	# Create schema and extensions if permitted; log a clear warning if user lacks SUPERUSER
	PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/psql" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
		-c "CREATE SCHEMA IF NOT EXISTS ${schema_ident};" >/dev/null 2>&1 ||
		bashio::log.warning "Could not auto-create schema '${DB_SCHEMA}'. Ensure it exists and '${DB_USER}' owns it."

	local missing_ext
	missing_ext=$(PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/psql" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -tAc \
		"SELECT string_agg(ext, ',') FROM (VALUES ('ltree'),('pg_trgm')) AS v(ext) WHERE NOT EXISTS (SELECT 1 FROM pg_extension e WHERE e.extname = v.ext);" 2>/dev/null || echo "")

	if [ -n "$missing_ext" ]; then
		PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/psql" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
			-c "CREATE EXTENSION IF NOT EXISTS ltree SCHEMA pg_catalog;" \
			-c "CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA pg_catalog;" >/dev/null 2>&1 ||
			bashio::log.warning "Missing PostgreSQL extensions (${missing_ext}). Run as superuser on '${DB_NAME}': CREATE EXTENSION IF NOT EXISTS ltree SCHEMA pg_catalog; CREATE EXTENSION IF NOT EXISTS pg_trgm SCHEMA pg_catalog;"
	else
		PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/psql" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
			-c "DO \$\$ BEGIN IF EXISTS (SELECT 1 FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace WHERE e.extname = 'ltree' AND n.nspname <> 'pg_catalog') THEN ALTER EXTENSION ltree SET SCHEMA pg_catalog; END IF; IF EXISTS (SELECT 1 FROM pg_extension e JOIN pg_namespace n ON n.oid = e.extnamespace WHERE e.extname = 'pg_trgm' AND n.nspname <> 'pg_catalog') THEN ALTER EXTENSION pg_trgm SET SCHEMA pg_catalog; END IF; END \$\$;" >/dev/null 2>&1 || true
	fi
	bashio::log.info "External PostgreSQL connection verified."
}

_confirm_reset_database() {
	if ! _cfg_true 'reset_database'; then
		return 1
	fi
	if ! _cfg_true 'reset_database_confirm'; then
		bashio::log.error "Database reset requires both 'reset_database' and 'reset_database_confirm' to be true!"
		exit 1
	fi
	return 0
}

handle_reset_database_internal() {
	_confirm_reset_database || return 0
	local backup_dir="/config/backups"
	local backup_file
	backup_file="${backup_dir}/wiki_pg_backup_$(date +%Y%m%d_%H%M%S).sql"
	mkdir -p "$backup_dir"

	bashio::log.warning "DESTRUCTIVE: Backing up and dropping internal database '${DB_NAME}'..."
	gosu postgres "${PG_BIN}/pg_dump" -h "$PG_RUN_DIR" "$DB_NAME" >"$backup_file" 2>/dev/null ||
		bashio::log.warning "Backup skipped (database may not exist yet)."
	gosu postgres "${PG_BIN}/psql" -h "$PG_RUN_DIR" -d postgres -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS $(_pg_escape_ident "$DB_NAME");"
	rm -f /data/.migrated_from_v2
	bashio::app.option 'reset_database' false || true
	bashio::app.option 'reset_database_confirm' false || true
	rm -rf /config/git/ssh/* /config/git/repo/* 2>/dev/null || true
}

handle_reset_database_external() {
	local pgsslmode="$1"
	_confirm_reset_database || return 0
	local backup_dir="/config/backups"
	local backup_file
	backup_file="${backup_dir}/wiki_pg_backup_$(date +%Y%m%d_%H%M%S).sql"
	mkdir -p "$backup_dir"

	bashio::log.warning "DESTRUCTIVE: Backing up and resetting external schema '${DB_SCHEMA}' in '${DB_NAME}'..."
	PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/pg_dump" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -n "$DB_SCHEMA" "$DB_NAME" >"$backup_file" 2>/dev/null ||
		bashio::log.warning "Backup skipped (schema may not exist yet)."
	PGPASSWORD="$DB_PASS" PGSSLMODE="$pgsslmode" "${PG_BIN}/psql" -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" \
		-c "DROP SCHEMA IF EXISTS $(_pg_escape_ident "$DB_SCHEMA") CASCADE;" \
		-c "CREATE SCHEMA $(_pg_escape_ident "$DB_SCHEMA");"
	rm -f /data/.migrated_from_v2
	bashio::app.option 'reset_database' false || true
	bashio::app.option 'reset_database_confirm' false || true
	rm -rf /config/git/ssh/* /config/git/repo/* 2>/dev/null || true
}
