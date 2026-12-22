# shellcheck shell=bash
# Pterodactyl Panel Laravel .env and cache setup helpers.

pterodactyl_configure_env() {
	# Fixed permissions early to ensure nginx user can read/write
	bashio::log.info "Fixing permissions..."
	chown -R nginx:nginx storage bootstrap/cache
	chown nginx:nginx .env 2>/dev/null || true

	echo "[setup] Comparing environment settings file from /share/pterodactyl/.env"
	setup_user=false
	if [ ! -d /share/pterodactyl/ ]; then
		mkdir -p /share/pterodactyl/
	fi
	if [ ! -f /share/pterodactyl/.env ]; then
		echo "No old config file found, starting first setup of pterodactyl"
		echo "[setup] Generating Application Key..."

		# Generate key manually to avoid boot errors
		APP_KEY="base64:$(openssl rand -base64 32)"
		hostname="localhost"
		echo "REDIS_HOST=$hostname" >>.env

		# Check if APP_KEY exists in .env, replace or append
		if grep -q "^APP_KEY=" .env; then
			sed -i "s|^APP_KEY=.*|APP_KEY=$APP_KEY|" .env
		else
			echo "APP_KEY=$APP_KEY" >>.env
		fi

		echo "[setup] Application Key Generated"
		cp .env /share/pterodactyl/.env
		# shellcheck disable=SC2034
		setup_user=true
	else
		echo "Config file exists, skipping first setup of pterodactyl and using existing config from /share/pterodactyl/.env"
		cp /share/pterodactyl/.env .env
	fi

	# Ensure APP_KEY exists (for recovery)
	if ! grep -q "^APP_KEY=base64:" .env; then
		echo "[setup] Application Key missing or invalid, generating..."
		APP_KEY="base64:$(openssl rand -base64 32)"

		if grep -q "^APP_KEY=" .env; then
			sed -i "s|^APP_KEY=.*|APP_KEY=$APP_KEY|" .env
		else
			echo "APP_KEY=$APP_KEY" >>.env
		fi

		cp .env /share/pterodactyl/.env
	fi

	# Ensure correct permissions on .env (again, just in case)
	chown nginx:nginx .env

	echo "[setup] Setting APP_URL..."
	# Use configured app_url if available, otherwise fall back to Ingress URL
	if bashio::config.has_value 'app_url' && [ -n "$(bashio::config 'app_url')" ]; then
		APP_URL=$(bashio::config 'app_url')
		bashio::log.info "Using configured APP_URL: $APP_URL"
	elif bashio::var.has_value "$(bashio::app.ingress_url)"; then
		APP_URL="$(bashio::app.ingress_url)"
		bashio::log.info "No app_url configured, using Ingress URL for APP_URL: $APP_URL"
	else
		APP_URL="http://pterodactyl.local"
		bashio::log.warning "No APP_URL configured and Ingress not available, using default: $APP_URL"
	fi

	if grep -q "^APP_URL=" .env; then
		sed -i "s|^APP_URL=.*|APP_URL=$APP_URL|" .env
	else
		echo "APP_URL=$APP_URL" >>.env
	fi

	# Force HTTPS if APP_URL uses HTTPS (for Cloudflare Tunnel or reverse proxies)
	if [[ "$APP_URL" == https://* ]]; then
		bashio::log.info "APP_URL uses HTTPS, ensuring secure session cookies..."
		# Set session secure flag if not already set
		if ! grep -q "^SESSION_SECURE_COOKIE=" .env; then
			echo "SESSION_SECURE_COOKIE=true" >>.env
		fi
	fi

	# Configure trusted proxies for reverse proxy/ingress setup
	# Pterodactyl needs to trust the proxy headers when behind Home Assistant Ingress
	if ! grep -q "^TRUSTED_PROXIES=" .env; then
		echo "TRUSTED_PROXIES=*" >>.env
		bashio::log.info "Configured TRUSTED_PROXIES=* for reverse proxy support"
	fi

	# Ensure session domain is not set (let Laravel use default)
	# This helps with cookie issues behind reverse proxies
	if grep -q "^SESSION_DOMAIN=" .env; then
		sed -i "s|^SESSION_DOMAIN=.*|#SESSION_DOMAIN=|" .env
		bashio::log.info "Removed SESSION_DOMAIN to allow Laravel to handle it automatically"
	fi

	# Ensure session driver is set to file (default, but make sure it's set)
	if ! grep -q "^SESSION_DRIVER=" .env; then
		echo "SESSION_DRIVER=file" >>.env
		bashio::log.info "Set SESSION_DRIVER=file"
	fi

	sed -i "s|^APP_ENV=.*|APP_ENV=production|" .env

	# Map log_level to APP_DEBUG
	if ! log_level=$(bashio::config 'log_level') || [ -z "$log_level" ]; then
		bashio::log.warning "Failed to fetch log_level configuration. Using default: info"
		log_level="info"
	fi
	bashio::log.level "${log_level}"
	case "${log_level}" in
	trace | debug) app_debug="true" ;;
	info | notice | warning | warn | error | fatal) app_debug="false" ;;
	*) app_debug="false" ;;
	esac
	if [ "$app_debug" = "true" ]; then
		bashio::log.warning "APP_DEBUG enabled (log_level: $log_level)"
	fi

	if ! grep -q "^APP_DEBUG=" .env; then
		echo "APP_DEBUG=$app_debug" >>.env
	else
		sed -i "s|^APP_DEBUG=.*|APP_DEBUG=$app_debug|" .env
	fi

	echo ""
	echo "[setup] Clearing cache/views..."

	# Run cache clearing as nginx user to avoid root-owned files
	su-exec nginx php artisan view:clear
	su-exec nginx php artisan config:clear

	echo ""
	echo "[setup] Setup database credentials..."
	# shellcheck disable=SC2154
	echo "MariaDB informations: ${host} ${port}"
	# shellcheck disable=SC2154
	su-exec nginx php artisan p:environment:database --host "${host}" --port "${port}" --username "pterodactyl" --password "${password_mariadb}" --no-interaction

	# Disable SSL for database connection (MariaDB core App doesn't support SSL)
	# Remove any SSL-related database configuration
	if grep -q "^DB_SSL_CA=" .env; then
		sed -i "s|^DB_SSL_CA=.*|#DB_SSL_CA=|" .env
		bashio::log.info "Disabled DB_SSL_CA"
	fi
	if grep -q "^DB_SSL_CERT=" .env; then
		sed -i "s|^DB_SSL_CERT=.*|#DB_SSL_CERT=|" .env
		bashio::log.info "Disabled DB_SSL_CERT"
	fi
	if grep -q "^DB_SSL_KEY=" .env; then
		sed -i "s|^DB_SSL_KEY=.*|#DB_SSL_KEY=|" .env
		bashio::log.info "Disabled DB_SSL_KEY"
	fi
	# Ensure SSL is explicitly disabled
	if ! grep -q "^DB_SSL=" .env; then
		echo "DB_SSL=false" >>.env
		bashio::log.info "Set DB_SSL=false to disable SSL for database connection"
	else
		sed -i "s|^DB_SSL=.*|DB_SSL=false|" .env
		bashio::log.info "Updated DB_SSL=false to disable SSL for database connection"
	fi

	# Check if database tables exist by querying the users table
	echo "[setup] Checking if database tables exist..."
	export MYSQL_PWD="${password_mariadb}"
	TABLE_COUNT=$(mariadb -h "${host}" -P "${port}" -u "pterodactyl" "${db}" -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '${db}' AND table_name = 'users';" 2>/dev/null | tail -n 1 || echo "0")
	unset MYSQL_PWD

	# Clear config cache again after database SSL settings were updated
	su-exec nginx php artisan config:clear
}
