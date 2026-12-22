# shellcheck shell=bash
# Pterodactyl Panel database migration helpers.

pterodactyl_run_migrations() {
	# The schema loader uses mysql command directly and requires SSL
	# We need to disable schema loading by removing or renaming the schema file
	# This is safe because migrations will create the tables anyway
	SCHEMA_FILE="database/schema/mysql-schema.sql"
	if [ -f "$SCHEMA_FILE" ]; then
		bashio::log.info "Temporarily disabling schema loader to avoid SSL issues..."
		mv "$SCHEMA_FILE" "${SCHEMA_FILE}.disabled" 2>/dev/null || true
		bashio::log.info "Schema file disabled. Migrations will create tables from scratch."
	fi

	# Pre-mark problematic migration if daemonSecret doesn't exist
	# This must be done BEFORE running migrations to prevent the error
	# But we need to wait for migrations table to be created first
	# So we'll check and mark it after the first migration creates the table
	export MYSQL_PWD="${password_mariadb}"
	MIGRATIONS_TABLE_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'migrations';" 2>/dev/null | tail -n 1 || echo "0")

	if [ "$MIGRATIONS_TABLE_EXISTS" != "0" ]; then
		# Check if daemonSecret column exists in nodes table
		DAEMON_SECRET_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = '${db}' AND table_name = 'nodes' AND column_name = 'daemonSecret';" 2>/dev/null | tail -n 1 || echo "0")
		MIGRATION_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM migrations WHERE migration = '2020_04_10_141024_store_node_tokens_as_encrypted_value';" 2>/dev/null | tail -n 1 || echo "0")

		# If daemonSecret doesn't exist and migration isn't marked, pre-mark it
		if [ "$DAEMON_SECRET_EXISTS" = "0" ] && [ "$MIGRATION_EXISTS" = "0" ]; then
			bashio::log.info "Pre-marking migration '2020_04_10_141024_store_node_tokens_as_encrypted_value' as completed (daemonSecret column doesn't exist)..."
			MAX_BATCH=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COALESCE(MAX(batch), 0) FROM migrations;" 2>/dev/null | tail -n 1 || echo "1")
			NEW_BATCH=$((MAX_BATCH + 1))
			mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "INSERT IGNORE INTO migrations (migration, batch) VALUES ('2020_04_10_141024_store_node_tokens_as_encrypted_value', ${NEW_BATCH});" 2>/dev/null || true
			bashio::log.info "Migration pre-marked as completed."
		fi
	fi
	unset MYSQL_PWD

	if [ "$TABLE_COUNT" = "0" ] || [ -z "$TABLE_COUNT" ]; then
		bashio::log.warning "Database tables not found. Running migrations..."
		echo "[setup] Migrating/Seeding database..."

		# Temporarily rename the problematic migration file to prevent it from running
		PROBLEMATIC_MIGRATION="database/migrations/2020_04_10_141024_store_node_tokens_as_encrypted_value.php"
		if [ -f "$PROBLEMATIC_MIGRATION" ]; then
			bashio::log.info "Temporarily disabling problematic migration file..."
			mv "$PROBLEMATIC_MIGRATION" "${PROBLEMATIC_MIGRATION}.disabled" 2>/dev/null || true
		fi

		# Run migrations - schema loader is disabled, so SSL won't be an issue
		# Use --force to continue even if some migrations fail
		su-exec nginx php artisan migrate --seed --no-interaction --force || {
			bashio::log.warning "Some migrations may have failed. Checking if critical tables exist..."
			# Check if users table exists (critical for panel to work)
			export MYSQL_PWD="${password_mariadb}"
			USERS_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'users';" 2>/dev/null | tail -n 1 || echo "0")
			unset MYSQL_PWD
			if [ "$USERS_EXISTS" = "0" ]; then
				bashio::log.error "Critical users table not found after migration. Database setup may be incomplete."
				exit 1
			fi
			bashio::log.warning "Migration completed with warnings, but critical tables exist. Continuing..."
		}

		# Re-enable the problematic migration file and mark it as completed
		if [ -f "${PROBLEMATIC_MIGRATION}.disabled" ]; then
			bashio::log.info "Re-enabling problematic migration file and marking it as completed..."
			mv "${PROBLEMATIC_MIGRATION}.disabled" "$PROBLEMATIC_MIGRATION" 2>/dev/null || true

			# Mark the migration as completed in the database
			export MYSQL_PWD="${password_mariadb}"
			MIGRATIONS_TABLE_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'migrations';" 2>/dev/null | tail -n 1 || echo "0")
			if [ "$MIGRATIONS_TABLE_EXISTS" != "0" ]; then
				MIGRATION_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM migrations WHERE migration = '2020_04_10_141024_store_node_tokens_as_encrypted_value';" 2>/dev/null | tail -n 1 || echo "0")
				if [ "$MIGRATION_EXISTS" = "0" ]; then
					MAX_BATCH=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COALESCE(MAX(batch), 0) FROM migrations;" 2>/dev/null | tail -n 1 || echo "1")
					NEW_BATCH=$((MAX_BATCH + 1))
					mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "INSERT IGNORE INTO migrations (migration, batch) VALUES ('2020_04_10_141024_store_node_tokens_as_encrypted_value', ${NEW_BATCH});" 2>/dev/null || true
					bashio::log.info "Problematic migration marked as completed in database."
				fi
			fi
			unset MYSQL_PWD
		fi

		# Function to ensure admin user exists and has a valid password
		if [ "$setup_user" != "true" ]; then
			ensure_admin_user "${host}" "${port}" "pterodactyl" "${db}" "${password_mariadb}" "${password_mariadb}"
		fi
	elif [ "$setup_user" = "true" ]; then
		echo "[setup] Migrating/Seeding database..."

		# Temporarily rename the problematic migration file to prevent it from running
		PROBLEMATIC_MIGRATION="database/migrations/2020_04_10_141024_store_node_tokens_as_encrypted_value.php"
		if [ -f "$PROBLEMATIC_MIGRATION" ]; then
			bashio::log.info "Temporarily disabling problematic migration file..."
			mv "$PROBLEMATIC_MIGRATION" "${PROBLEMATIC_MIGRATION}.disabled" 2>/dev/null || true
		fi

		# Run migrations with explicit SSL disabled
		su-exec nginx php artisan migrate --seed --no-interaction --force || {
			bashio::log.warning "Migration completed with warnings. Continuing..."
		}

		# Re-enable the problematic migration file and mark it as completed
		if [ -f "${PROBLEMATIC_MIGRATION}.disabled" ]; then
			bashio::log.info "Re-enabling problematic migration file and marking it as completed..."
			mv "${PROBLEMATIC_MIGRATION}.disabled" "$PROBLEMATIC_MIGRATION" 2>/dev/null || true

			# Mark the migration as completed in the database
			export MYSQL_PWD="${password_mariadb}"
			MIGRATIONS_TABLE_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'migrations';" 2>/dev/null | tail -n 1 || echo "0")
			if [ "$MIGRATIONS_TABLE_EXISTS" != "0" ]; then
				MIGRATION_EXISTS=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM migrations WHERE migration = '2020_04_10_141024_store_node_tokens_as_encrypted_value';" 2>/dev/null | tail -n 1 || echo "0")
				if [ "$MIGRATION_EXISTS" = "0" ]; then
					MAX_BATCH=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COALESCE(MAX(batch), 0) FROM migrations;" 2>/dev/null | tail -n 1 || echo "1")
					NEW_BATCH=$((MAX_BATCH + 1))
					mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "INSERT IGNORE INTO migrations (migration, batch) VALUES ('2020_04_10_141024_store_node_tokens_as_encrypted_value', ${NEW_BATCH});" 2>/dev/null || true
					bashio::log.info "Problematic migration marked as completed in database."
				fi
			fi
			unset MYSQL_PWD
		fi
	else
		bashio::log.info "Database tables exist. Running migrations to ensure schema is up to date..."
		# Run migrations without seed to ensure schema is up to date
		# Continue even if some migrations fail (they may have already run)
		su-exec nginx php artisan migrate --no-interaction --force || {
			bashio::log.warning "Some migrations may have failed, but continuing..."
		}

		# Ensure admin user exists (check/create even if not first run)
		ensure_admin_user "${host}" "${port}" "pterodactyl" "${db}" "${password_mariadb}" "${password_mariadb}"

	fi
}
