# shellcheck shell=bash
# ShieldDNS environment, SSL, port, OIDC, and Corefile helpers.

shielddns_configure_env() {
	# ------------------------------------------------------------------------------
	# 1. Environment Detection & Configuration
	# ------------------------------------------------------------------------------
	if [ -f "/data/options.json" ] && [ -n "$(command -v bashio::config)" ]; then
		bashio::log.info "ℹ️  Home Assistant Addon environment detected."

		CERT_FILE=$(bashio::config 'certfile')
		KEY_FILE=$(bashio::config 'keyfile')
		if ! LOG_LEVEL=$(bashio::config 'log_level') || [ -z "$LOG_LEVEL" ]; then
			bashio::log.warning "Failed to fetch log_level configuration. Using default: info"
			LOG_LEVEL="info"
		fi
		bashio::log.level "${LOG_LEVEL}"
		DOT_PORT=$(bashio::config 'dot_port')
		DOH_PORT=$(bashio::config 'doh_port')
		DATABASE_TYPE=$(bashio::config 'database_type' 'sqlite')
		[ -z "$DATABASE_TYPE" ] || [ "$DATABASE_TYPE" = "null" ] && DATABASE_TYPE="sqlite"
		CUSTOM_DATABASE_URL=""
		if bashio::config.has_value 'database_url'; then
			CUSTOM_DATABASE_URL=$(bashio::config 'database_url')
		fi
		export DATA_DIR="/data"
		export SHIELDDNS_DATA_DIR="/data"
		if bashio::config.has_value 'vault_key'; then
			export SHIELDDNS_VAULT_KEY="$(bashio::config 'vault_key')"
		fi

		# Database Backend Configuration (Advanced: mariadb / external)
		if [ "$DATABASE_TYPE" = "mariadb" ]; then
			if ! bashio::services.available "mysql"; then
				bashio::log.error "❌ Database type is set to 'mariadb', but the official MariaDB service is not available!"
				bashio::exit.nok "Please install and start the official MariaDB addon or switch database_type back to 'sqlite'."
			fi
			DB_HOST=$(bashio::services "mysql" "host")
			DB_PORT=$(bashio::services "mysql" "port")
			DB_USER=$(bashio::services "mysql" "username")
			DB_PASS=$(bashio::services "mysql" "password")
			[ -z "$DB_PORT" ] || [ "$DB_PORT" = "null" ] && DB_PORT="3306"

			# Resolve DB_HOST to numeric IP if possible so DNS changes never break MySQL connectivity
			RESOLVED_IP=$(getent hosts "$DB_HOST" 2>/dev/null | awk '{print $1}' | head -n 1)
			if [ -n "$RESOLVED_IP" ]; then
				bashio::log.info "ℹ️  Resolved MariaDB host '${DB_HOST}' to IP ${RESOLVED_IP}."
				DB_HOST="$RESOLVED_IP"
			fi

			# With host_network: true, core-mariadb may not resolve via container DNS; fallback to 127.0.0.1 and 172.30.32.1
			if ! nc -z "$DB_HOST" "$DB_PORT" 2>/dev/null; then
				if nc -z 127.0.0.1 "$DB_PORT" 2>/dev/null; then
					bashio::log.info "ℹ️  Host '${DB_HOST}' unreachable; using 127.0.0.1:${DB_PORT} for MariaDB."
					DB_HOST="127.0.0.1"
				elif nc -z 172.30.32.1 "$DB_PORT" 2>/dev/null; then
					bashio::log.info "ℹ️  Host '${DB_HOST}' unreachable; using 172.30.32.1:${DB_PORT} for MariaDB."
					DB_HOST="172.30.32.1"
				fi
			fi

			MYSQL_CLI=$(command -v mariadb || command -v mysql || true)
			if [ -n "$MYSQL_CLI" ]; then
				bashio::log.info "🗄️  Ensuring 'shielddns' database exists in MariaDB (${DB_HOST}:${DB_PORT})..."
				for attempt in $(seq 1 15); do
					if "$MYSQL_CLI" -h "$DB_HOST" -P "$DB_PORT" -u "$DB_USER" -p"$DB_PASS" -e "CREATE DATABASE IF NOT EXISTS \`shielddns\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>/dev/null; then
						break
					fi
					if [ "$attempt" -eq 15 ]; then
						bashio::log.warning "⚠️  Could not auto-create 'shielddns' database in MariaDB; attempting startup anyway."
					else
						sleep 2
					fi
				done
			else
				bashio::log.warning "⚠️  mariadb-client not found; assuming 'shielddns' database already exists."
			fi

			ENC_USER=$(jq -rn --arg v "$DB_USER" '$v|@uri')
			ENC_PASS=$(jq -rn --arg v "$DB_PASS" '$v|@uri')
			export DATABASE_URL="mariadb://${ENC_USER}:${ENC_PASS}@${DB_HOST}:${DB_PORT}/shielddns"
			bashio::log.info "✅ MariaDB backend configured (${DB_HOST}:${DB_PORT}/shielddns)."
		elif [ "$DATABASE_TYPE" = "external" ] && [ -n "$CUSTOM_DATABASE_URL" ] && [ "$CUSTOM_DATABASE_URL" != "null" ]; then
			export DATABASE_URL="$CUSTOM_DATABASE_URL"
			bashio::log.info "✅ External database backend configured."
		else
			bashio::log.info "🗄️  Using default embedded SQLite database backend."
		fi

		# Prepend /ssl/ to cert paths if they are just filenames
		if [[ "$CERT_FILE" != /* ]]; then CERT_FILE="/ssl/$CERT_FILE"; fi
		if [[ "$KEY_FILE" != /* ]]; then KEY_FILE="/ssl/$KEY_FILE"; fi
	else
		echo "ℹ️  Standard Docker environment detected."
		CERT_FILE=${CERT_FILE:-"/ssl/fullchain.pem"}
		KEY_FILE=${KEY_FILE:-"/ssl/privkey.pem"}
		LOG_LEVEL=${LOG_LEVEL:-"info"}
		DOT_PORT=${DOT_PORT:-853}
		DOH_PORT=${DOH_PORT:-443}
	fi
}

shielddns_setup_ssl_fallback() {
	# ------------------------------------------------------------------------------
	# 1.5. SSL Fallback Check
	# ------------------------------------------------------------------------------
	if [ ! -f "$CERT_FILE" ] || [ ! -f "$KEY_FILE" ]; then
		bashio::log.warning "⚠️  WARNING: SSL Certificates not found at ${CERT_FILE} or ${KEY_FILE}!"
		bashio::log.info "⚙️  Generating self-signed fallback certificate..."

		mkdir -p /data/ssl
		FALLBACK_CERT="/data/ssl/selfsigned.crt"
		FALLBACK_KEY="/data/ssl/selfsigned.key"

		if [ ! -f "$FALLBACK_CERT" ]; then
			openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
				-keyout "$FALLBACK_KEY" -out "$FALLBACK_CERT" \
				-subj "/C=DE/ST=ShieldDNS/L=ShieldDNS/O=ShieldDNS/OU=ShieldDNS/CN=shielddns.local" \
				2>/dev/null
		fi

		CERT_FILE="$FALLBACK_CERT"
		KEY_FILE="$FALLBACK_KEY"
		bashio::log.info "✅  ShieldDNS will continue with self-signed certificates (Insecure)."
	fi
}

# ------------------------------------------------------------------------------
# 2. Port Conflict & Availability Checks
# ------------------------------------------------------------------------------
is_port_busy() {
	local PORT=$1
	if [ -n "$PORT" ] && [ "$PORT" != "null" ]; then
		if nc -z 127.0.0.1 "$PORT" 2>/dev/null; then return 0; fi
	fi
	return 1
}

shielddns_check_ports() {
	DNS_PORT="53"
	if is_port_busy "${DNS_PORT}"; then
		echo "⚠️  Port 53 is BUSY. Switching DNS to Fallback Port: 10053"
		DNS_PORT="10053"
	fi

	if is_port_busy "${DOT_PORT}"; then
		if [ "${DOT_PORT}" = "853" ]; then
			bashio::log.warning "⚠️  Port 853 is BUSY. Switching DoT to Fallback Port: 8853"
			DOT_PORT="8853"
		fi
	fi

	if is_port_busy "${DOH_PORT}"; then
		if [ "${DOH_PORT}" = "443" ]; then
			bashio::log.warning "⚠️  Port 443 is BUSY. Switching DoH to Fallback Port: 3443"
			DOH_PORT="3443"
		fi
	fi

	# ------------------------------------------------------------------------------
	# 3. Port Configuration (DoH + Admin UI)
	# ------------------------------------------------------------------------------
	bashio::log.info "🌍 Unifying DoH and Admin UI on Port ${DOH_PORT}..."
	bashio::log.info "🔗 Ingress (Home Assistant) active on Port 8099 (Plain HTTP)"
}

shielddns_configure_oidc() {
	# UI Authentication & Native OIDC Single Sign-On
	UI_AUTH_MODE=$(bashio::config 'ui_auth_mode' 'oidc')
	[ "$UI_AUTH_MODE" = "null" ] || [ -z "$UI_AUTH_MODE" ] && UI_AUTH_MODE="oidc"
	if [ "$UI_AUTH_MODE" = "oidc" ] || [ "$UI_AUTH_MODE" = "both" ]; then
		export OIDC_ENABLED="true"
	else
		export OIDC_ENABLED="false"
	fi
	if bashio::config.true 'oidc_force_sso'; then
		export OIDC_FORCE_SSO="true"
	else
		export OIDC_FORCE_SSO="false"
	fi
	OIDC_PROVIDER_NAME=$(bashio::config 'oidc_provider_name' 'SSO via OIDC')
	[ "$OIDC_PROVIDER_NAME" = "null" ] && OIDC_PROVIDER_NAME="SSO via OIDC"
	OIDC_ISSUER_URL=$(bashio::config 'oidc_issuer_url' '')
	[ "$OIDC_ISSUER_URL" = "null" ] && OIDC_ISSUER_URL=""
	OIDC_CLIENT_ID=$(bashio::config 'oidc_client_id' '')
	[ "$OIDC_CLIENT_ID" = "null" ] && OIDC_CLIENT_ID=""
	OIDC_CLIENT_SECRET=$(bashio::config 'oidc_client_secret' '')
	[ "$OIDC_CLIENT_SECRET" = "null" ] && OIDC_CLIENT_SECRET=""
	OIDC_REDIRECT_URI=$(bashio::config 'oidc_redirect_uri' '')
	[ "$OIDC_REDIRECT_URI" = "null" ] && OIDC_REDIRECT_URI=""
	OIDC_ALLOWED_USERS=$(bashio::config 'oidc_allowed_users' '')
	[ "$OIDC_ALLOWED_USERS" = "null" ] && OIDC_ALLOWED_USERS=""
	OIDC_USER_MAPPING=$(bashio::config 'oidc_user_mapping' '')
	[ "$OIDC_USER_MAPPING" = "null" ] && OIDC_USER_MAPPING=""
	export OIDC_PROVIDER_NAME OIDC_ISSUER_URL OIDC_CLIENT_ID OIDC_CLIENT_SECRET OIDC_REDIRECT_URI OIDC_ALLOWED_USERS OIDC_USER_MAPPING
}

shielddns_ensure_corefile() {
	# Initial Corefile (if backend hasn't generated one yet)
	if [ ! -f "$COREFILE_PATH" ]; then
		cat <<EOF >"$COREFILE_PATH"
.:${DNS_PORT} {
    bind 0.0.0.0
    forward . 1.1.1.1 8.8.8.8
    log
    errors
}
tls://.:${DOT_PORT} {
    tls ${CERT_FILE} ${KEY_FILE}
    forward . 1.1.1.1 8.8.8.8
    log
    errors
}
https://.:${ADMIN_PORT} {
    tls ${CERT_FILE} ${KEY_FILE}
    forward . 1.1.1.1 8.8.8.8
    log
    errors
}
EOF
	fi
}
