# shellcheck shell=bash
# Solumati PostgreSQL setup helpers.

solumati_setup_postgres() {
	# Generate random password for database
	bashio::log.debug "Generating random database password..."
	DB_PASS=$(
		set +o pipefail
		tr -dc A-Za-z0-9 </dev/urandom | head -c 32
		set -o pipefail
		echo ''
	)
	bashio::log.debug "Database password generated successfully."

	# --- POSTGRESQL SETUP ---
	if [ ! -d "$DATA_DIR" ]; then
		bashio::log.info "Initializing PostgreSQL data directory in $DATA_DIR..."
		mkdir -p "$DATA_DIR"
		chown postgres:postgres "$DATA_DIR"

		# Initialize DB
		su postgres -c "initdb -D $DATA_DIR"
	fi

	# Ensure Postgres directories permissions are correct (in case of restore/restart)
	mkdir -p /run/postgresql
	chown -R postgres:postgres /run/postgresql
	chown -R postgres:postgres "$DATA_DIR"

	# Start Postgres in background
	bashio::log.info "Starting PostgreSQL service..."
	if ! su postgres -c "pg_ctl start -D $DATA_DIR -l /var/lib/postgresql/log.log"; then
		bashio::log.error "Failed to start PostgreSQL service"
		exit 1
	fi

	# Wait for DB to be ready
	bashio::log.info "Waiting for database to be ready..."
	until su postgres -c "pg_isready"; do
		sleep 1
	done

	# --- IDEMPOTENT DB CONFIGURATION ---
	# Run this every time to ensure user exists even if first setup crashed
	bashio::log.info "Ensuring database user and schema exist..."
	su postgres -c "createuser -s $DB_USER" || true
	su postgres -c "createdb -O $DB_USER $DB_NAME" || true
	echo "ALTER USER $DB_USER WITH PASSWORD '$DB_PASS';" | su postgres -c "psql"
}
