# shellcheck shell=bash
# Pterodactyl Panel database provisioning and admin user helpers.

# Function to ensure admin user exists and has a valid password
ensure_admin_user() {
	local db_host="$1"
	local db_port="$2"
	local db_user="$3"
	local db_name="$4"
	local db_pass="$5"
	local admin_pass="$6"

	bashio::log.info "Checking admin user status..."

	export MYSQL_PWD="$db_pass"

	# Check if admin user exists
	local user_exists
	user_exists=$(mariadb -h "$db_host" -P "$db_port" -u "$db_user" "$db_name" -N -e "SELECT COUNT(*) FROM users WHERE email = 'admin@example.com';" 2>/dev/null || echo "0")

	# Check if existing password hash is valid (BCrypt)
	local current_hash=""
	if [ "$user_exists" != "0" ]; then
		current_hash=$(mariadb -h "$db_host" -P "$db_port" -u "$db_user" "$db_name" -N -e "SELECT password FROM users WHERE email = 'admin@example.com';" 2>/dev/null)
	fi

	# Determine if we need to create or update
	local action="none"
	if [ "$user_exists" = "0" ]; then
		action="create"
		bashio::log.info "Admin user not found. Creating..."
	elif [[ ! "$current_hash" =~ ^\$2y\$ ]]; then
		action="update"
		bashio::log.warning "Admin user exists but has invalid/legacy password hash. Resetting password..."
	else
		bashio::log.info "Admin user exists with valid password hash. Skipping modification."
		return 0
	fi

	# Generate Hash safely using PHP and Environment Variable
	export ADMIN_PASS="$admin_pass"
	local hashed_pass
	hashed_pass=$(cd /var/www/html && su-exec nginx php -r 'echo password_hash(getenv("ADMIN_PASS"), PASSWORD_BCRYPT);' 2>/dev/null || echo "")

	if [ -z "$hashed_pass" ]; then
		bashio::log.error "Failed to generate password hash! Admin user cannot be configured."
		return 1
	fi

	local external_id
	external_id=$(openssl rand -hex 16)
	local uuid
	uuid=$(cd /var/www/html && su-exec nginx php -r "require '/var/www/html/vendor/autoload.php'; echo Ramsey\Uuid\Uuid::uuid4()->toString();" 2>/dev/null || echo "")
	if [ -z "$uuid" ]; then
		uuid=$(openssl rand -hex 16 | sed 's/\(........\)\(....\)\(....\)\(....\)\(............\)/\1-\2-\3-\4-\5/')
	fi

	if [ "$action" = "create" ]; then
		if mariadb -h "$db_host" -P "$db_port" -u "$db_user" "$db_name" <<EOF 2>&1; then
INSERT INTO users (external_id, root_admin, language, use_totp, totp_secret, email, username, name_first, name_last, password, uuid, updated_at, created_at)
VALUES ('${external_id}', 1, 'en', 0, NULL, 'admin@example.com', 'admin', 'Default', 'Admin', '${hashed_pass}', '${uuid}', NOW(), NOW());
EOF
			bashio::log.info "✓ Admin user created successfully."
			echo "For the first login use admin@example.com / admin as user and your database password to sign in."
		else
			bashio::log.error "Failed to create admin user."
		fi
	elif [ "$action" = "update" ]; then
		if mariadb -h "$db_host" -P "$db_port" -u "$db_user" "$db_name" -e "UPDATE users SET password = '${hashed_pass}' WHERE email = 'admin@example.com';" 2>/dev/null; then
			bashio::log.info "✓ Admin user password reset successfully."
		else
			bashio::log.error "Failed to reset admin password."
		fi
	fi

	unset MYSQL_PWD
	unset ADMIN_PASS
}

pterodactyl_prepare_database() {
	SSL_CERT="/ssl/$(bashio::config 'certfile')"
	SSL_CERT_KEY="/ssl/$(bashio::config 'keyfile')"
	export SSL_CERT SSL_CERT_KEY
	password_mariadb=$(bashio::config 'password')
	db=panel

	echo "This App requires the MariaDB core App 2.0 or newer!"

	host=$(bashio::services "mysql" "host")
	password=$(bashio::services "mysql" "password")
	port=$(bashio::services "mysql" "port")
	username=$(bashio::services "mysql" "username")

	if bashio::config.true 'reset_database'; then
		if ! bashio::config.true 'reset_database_confirm'; then
			bashio::log.error "Database reset requires both 'reset_database' and 'reset_database_confirm' to be enabled!"
			bashio::log.error "This is a DESTRUCTIVE operation that will DELETE ALL DATA!"
			bashio::log.error "Set 'reset_database_confirm: true' in your configuration to proceed."
			exit 1
		fi

		bashio::log.warning "=========================================="
		bashio::log.warning "WARNING: DESTRUCTIVE DATABASE OPERATION"
		bashio::log.warning "=========================================="
		bashio::log.warning "This will DROP the entire '${db}' database!"
		bashio::log.warning "All data will be permanently lost!"
		bashio::log.warning "=========================================="

		# Create timestamped backup before dropping
		BACKUP_DIR="/share/pterodactyl/backups"
		mkdir -p "$BACKUP_DIR"
		TIMESTAMP=$(date +%Y%m%d_%H%M%S)
		BACKUP_FILE="$BACKUP_DIR/${db}_backup_${TIMESTAMP}.sql"

		bashio::log.info "Creating backup before database reset..."
		bashio::log.info "Backup location: $BACKUP_FILE"

		# Create backup using mariadb-dump with MYSQL_PWD for security
		export MYSQL_PWD="${password}"
		if mariadb-dump -h "${host}" -P "${port}" -u "${username}" --skip-ssl "${db}" >"$BACKUP_FILE" 2>/dev/null; then
			bashio::log.info "Backup created successfully: $BACKUP_FILE"
		else
			bashio::log.warning "Backup failed (database may not exist yet), continuing with reset..."
		fi
		unset MYSQL_PWD

		bashio::log.warning 'Recreating database (dropping existing if present)...'
		echo "DROP DATABASE IF EXISTS ${db};" |
			MYSQL_PWD="${password}" mariadb -h "${host}" -P "${port}" -u "${username}" || {
			bashio::log.error "Failed to drop database ${db}"
			exit 1
		}

		#Remove reset_database options
		bashio::app.option 'reset_database'
		bashio::app.option 'reset_database_confirm'
	fi

	echo "preparing database ${db}"

	echo "CREATE DATABASE IF NOT EXISTS ${db};" |
		MYSQL_PWD="${password}" mariadb -h "${host}" -P "${port}" -u "${username}" || {
		bashio::log.error "Failed to create database ${db}"
		exit 1
	}
	if [ -z "$password_mariadb" ]; then
		if [ -f .env ]; then
			password_mariadb=$(grep "^DB_PASSWORD=" .env | cut -d'=' -f2)
		fi
		if [ -z "$password_mariadb" ]; then
			password_mariadb=$(openssl rand -base64 12)
			bashio::log.warning "No database password set in configuration! Generating random password: ${password_mariadb}"
			bashio::log.warning "Please save this password if you need direct database access."
		fi
	fi

	echo "GRANT ALL PRIVILEGES ON ${db}.* TO 'pterodactyl' IDENTIFIED BY '${password_mariadb}' WITH GRANT OPTION;" |
		MYSQL_PWD="${password}" mariadb -h "${host}" -P "${port}" -u "${username}" || {
		bashio::log.error "Failed to grant privileges on database ${db}"
		exit 1
	}

	if [ "$host" = "localhost" ]; then
		host=127.0.0.1
	fi

	# Ensure we are in the web root
	cd /var/www/html/ || {
		bashio::log.error "Could not find web root directory!"
		exit 1
	}
}
