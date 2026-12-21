# shellcheck shell=bash
# WordPress database connection and reset helpers.

wordpress_setup_ssl_and_db() {
# SSL Configuration
SSL_CERT="/ssl/$(bashio::config 'certfile')"
SSL_CERT_KEY="/ssl/$(bashio::config 'keyfile')"
export SSL_CERT SSL_CERT_KEY

# Configure database connection
if bashio::services.available "mysql"; then
    bashio::log.info "Configuring Wordpress to use the MySQL service..."
    DB_HOST=$(bashio::services "mysql" "host")
    DB_PORT=$(bashio::services "mysql" "port")
    DB_USER=$(bashio::services "mysql" "username")
    DB_PASS=$(bashio::services "mysql" "password")
    DB_NAME="wordpress"

    # Combine host and port for Wordpress config
    if bashio::var.has_value "${DB_PORT}"; then
        DB_HOST_CONFIG="${DB_HOST}:${DB_PORT}"
    else
        DB_HOST_CONFIG="${DB_HOST}"
        DB_PORT="3306"
    fi
else
    bashio::exit.nok "The 'mysql' service is not available! Please install and start the MariaDB App."
fi

# Removed insecure password check as we now auto-generate it

    # Ensure database exists and is accessible
    bashio::log.info "Checking database connection..."
    bashio::log.info "Database Host: ${DB_HOST}"
    bashio::log.info "Database Port: ${DB_PORT}"

    # Create temporary config file for secure authentication
    temp_config=$(mktemp)
    # Ensure cleanup on any exit
    trap 'rm -f "$temp_config"' EXIT
    install -m 600 /dev/null "$temp_config"
    # Use printf for safe credential handling (avoids shell interpolation issues)
    printf '[client]\npassword=%s\n' "$DB_PASS" > "$temp_config"

    # Wait for loop
    for i in {1..30}; do
        if mariadb-admin --defaults-extra-file="$temp_config" ping --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" --silent; then
            break
        fi
        bashio::log.info "Waiting for database... $i/30"
        sleep 2
    done

    # Verify connection after loop (removing --silent to see error on last failure)
    if ! mariadb-admin --defaults-extra-file="$temp_config" ping --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER"; then
        bashio::log.error "Could not connect to database after retries!"
        rm -f "$temp_config"
        exit 1
    fi

    # Create DB
    bashio::log.info "Ensuring database '$DB_NAME' exists..."
    if ! mariadb --defaults-extra-file="$temp_config" --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "USE \`$DB_NAME\`" 2>/dev/null; then
         bashio::log.info "Database '$DB_NAME' not found. Creating..."
         if ! mariadb --defaults-extra-file="$temp_config" --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci"; then
            bashio::log.error "Failed to create database '$DB_NAME'!"
            rm -f "$temp_config"
            exit 1
         fi
         bashio::log.info "Database created."
    fi

    # Cleanup
    rm -f "$temp_config"
}

wordpress_check_reset_database() {
# Database Reset Check (Two-Step)
if bashio::config.true 'reset_database'; then
	if ! bashio::config.true 'reset_database_confirm'; then
		bashio::log.error "Database reset requires both 'reset_database' and 'reset_database_confirm' to be enabled!"
		bashio::log.error "This is a DESTRUCTIVE operation that will DELETE ALL DATA!"
		bashio::log.error "Set 'reset_database_confirm: true' in your configuration to proceed."
		exit 1
	fi

	bashio::log.warning "=========================================="
	bashio::log.warning "   ⚠️  DATABASE RESET ENABLED  ⚠️"
	bashio::log.warning "=========================================="
	bashio::log.warning "ALL WORDPRESS DATA WILL BE PERMANENTLY DELETED!"
	bashio::log.warning "=========================================="

	# Create backup
	BACKUP_DIR="/data/backups"
	mkdir -p "$BACKUP_DIR"
	TIMESTAMP=$(date +%Y%m%d_%H%M%S)
	BACKUP_FILE="$BACKUP_DIR/wordpress_backup_${TIMESTAMP}.sql"

	bashio::log.info "Creating backup: $BACKUP_FILE"

	# Create temporary config file for backup
	temp_config2=$(mktemp)
	trap 'rm -f "$temp_config2"' EXIT
	install -m 600 /dev/null "$temp_config2"
	printf '[client]\\npassword=%s\\n' "$DB_PASS" > "$temp_config2"

	# Backup if database exists
	if mariadb --defaults-extra-file="$temp_config2" --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "USE \`$DB_NAME\`" 2>/dev/null; then
		if mariadb-dump --defaults-extra-file="$temp_config2" --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" "$DB_NAME" > "$BACKUP_FILE" 2>/dev/null; then
			bashio::log.info "Backup created successfully"
		else
			bashio::log.warning "Backup failed, continuing with reset..."
		fi
	else
		bashio::log.info "Database does not exist yet, skipping backup..."
	fi

	bashio::log.warning "Starting reset in 3 seconds..."
	sleep 3

	# Drop database
	mariadb --defaults-extra-file="$temp_config2" --protocol=tcp --skip-ssl -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -e "DROP DATABASE IF EXISTS \`$DB_NAME\`;" || bashio::log.warning "Failed to drop database"

	rm -f "$temp_config2"

	bashio::log.info "✅ DATABASE RESET COMPLETE"
	bashio::log.warning "IMPORTANT: Disable reset options in App settings!"

	bashio::app.option 'reset_database'
	bashio::app.option 'reset_database_confirm'
fi
}
