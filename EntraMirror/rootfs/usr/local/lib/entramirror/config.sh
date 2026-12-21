# shellcheck shell=bash
# EntraMirror configuration and factory reset helpers.

entramirror_check_reset_database() {
	# --- FACTORY RESET CHECK (DANGEROUS!) ---
	if bashio::config.true 'reset_database'; then
		if ! bashio::config.true 'reset_database_confirm'; then
			bashio::log.error "Database reset requires both 'reset_database' and 'reset_database_confirm' to be enabled!"
			bashio::log.error "This is a DESTRUCTIVE operation that will DELETE ALL DATA!"
			bashio::log.error "Set 'reset_database_confirm: true' in your configuration to proceed."
			exit 1
		fi

		bashio::log.warning "=================================================="
		bashio::log.warning "   ⚠️  DATABASE RESET ENABLED  ⚠️"
		bashio::log.warning "=================================================="
		bashio::log.warning "ALL DATA WILL BE PERMANENTLY DELETED!"
		bashio::log.warning "This includes:"
		bashio::log.warning "  - All tenant configurations and credentials"
		bashio::log.warning "  - All backups and snapshot archives"
		bashio::log.warning "  - All schedules and audit history"
		bashio::log.warning "=================================================="

		# Create timestamped backup before deleting
		BACKUP_DIR="/data/entramirror_backups"
		mkdir -p "$BACKUP_DIR"
		TIMESTAMP=$(date +%Y%m%d_%H%M%S)
		BACKUP_FILE="$BACKUP_DIR/entramirror_backup_${TIMESTAMP}.tar.gz"

		if [ -f "$DATA_DIR/entramirror.db" ] || [ -d "$SNAPSHOTS_DIR" ]; then
			bashio::log.info "Creating backup before data reset..."
			bashio::log.info "Backup location: $BACKUP_FILE"

			if tar -czf "$BACKUP_FILE" -C "$DATA_DIR" entramirror.db snapshots secrets 2>/dev/null; then
				bashio::log.info "Backup created successfully: $BACKUP_FILE"
			else
				bashio::log.warning "Backup failed, continuing with reset..."
			fi
		else
			bashio::log.info "No existing data directory found, skipping backup..."
		fi

		# Wait 5 seconds to give user time to cancel
		bashio::log.warning "Starting reset in 5 seconds... (Stop App NOW to abort)"
		sleep 5

		bashio::log.info "Proceeding with database reset..."

		# Delete database and secrets
		rm -f "$DATA_DIR/entramirror.db" "$DATA_DIR/entramirror.sqlite" 2>/dev/null || true
		rm -rf "${SECRETS_DIR:?}"/* 2>/dev/null || true
		rm -rf "${SNAPSHOTS_DIR:?}"/* 2>/dev/null || true
		sync

		bashio::log.info "=================================================="
		bashio::log.info "   ✅ DATABASE RESET COMPLETE"
		bashio::log.info "=================================================="
		bashio::log.info "All data has been deleted."
		bashio::log.info "The App will now restart with a fresh database."
		bashio::log.info ""
		bashio::log.warning "IMPORTANT: Disable 'reset_database' and 'reset_database_confirm' in the App settings!"
		bashio::log.warning "Otherwise, the database will be wiped again on next restart."
		bashio::log.info "=================================================="

		if bashio::app.option 'reset_database' && bashio::app.option 'reset_database_confirm'; then
			bashio::log.info "Database reset flags successfully cleared."
		else
			bashio::log.error "Failed to clear database reset flags! Loop may occur."
		fi
	fi
}

entramirror_load_config() {
	# --- READ CONFIGURATION FROM HA UI ---
	bashio::log.info "Reading configuration from Home Assistant..."

	# Version
	VERSION=$(bashio::config 'version' | xargs)
	bashio::log.info "Target Version: $VERSION"

	# Log Level
	if ! LOG_LEVEL=$(bashio::config 'log_level') || [ -z "$LOG_LEVEL" ]; then
		bashio::log.warning "Failed to fetch log_level configuration. Using default: info"
		LOG_LEVEL="info"
	fi
	bashio::log.level "${LOG_LEVEL}"
	LOG_LEVEL=$(echo "$LOG_LEVEL" | tr '[:lower:]' '[:upper:]')
	case "$LOG_LEVEL" in
	TRACE | DEBUG) LOG_LEVEL="DEBUG" ;;
	INFO | NOTICE) LOG_LEVEL="INFO" ;;
	WARNING | WARN) LOG_LEVEL="WARNING" ;;
	ERROR | FATAL) LOG_LEVEL="ERROR" ;;
	*) LOG_LEVEL="INFO" ;;
	esac
	export LOG_LEVEL
	bashio::log.info "Log level set to: $LOG_LEVEL"

	# Database URL
	export ENTRAMIRROR_DATABASE_URL="sqlite+aiosqlite:////data/entramirror.db"

	# Secret Key
	if bashio::config.has_value 'secret_key' && [ -n "$(bashio::config 'secret_key')" ]; then
		SECRET_KEY=$(bashio::config 'secret_key')
		export ENTRAMIRROR_SECRET_KEY="$SECRET_KEY"
		bashio::log.info "Using configured secret key"
	else
		if [ ! -f "$DATA_DIR/.secret_key" ]; then
			bashio::log.info "Generating secret key..."
			python3 -c 'import secrets; print(secrets.token_urlsafe(32))' >"$DATA_DIR/.secret_key"
		fi
		SECRET_KEY=$(cat "$DATA_DIR/.secret_key")
		export ENTRAMIRROR_SECRET_KEY="$SECRET_KEY"
		bashio::log.info "Using auto-generated secret key"
	fi

	# Debug Mode
	if bashio::config.true 'debug'; then
		export DEBUG="true"
		bashio::log.info "Debug mode: ENABLED"
	else
		export DEBUG="false"
	fi

	# SSO Configuration
	if bashio::config.true 'sso_enabled'; then
		export ENTRAMIRROR_SSO_ENABLED="true"
		if bashio::config.has_value 'sso_client_id'; then
			ENTRAMIRROR_SSO_CLIENT_ID=$(bashio::config 'sso_client_id')
			export ENTRAMIRROR_SSO_CLIENT_ID
		fi
		if bashio::config.has_value 'sso_tenant_id'; then
			ENTRAMIRROR_SSO_TENANT_ID=$(bashio::config 'sso_tenant_id')
			export ENTRAMIRROR_SSO_TENANT_ID
		fi
		bashio::log.info "SSO Mode: ENABLED (Tenant: ${ENTRAMIRROR_SSO_TENANT_ID:-common})"
	else
		export ENTRAMIRROR_SSO_ENABLED="false"
	fi

	for _opt in oidc_enabled oidc_force_sso oidc_seamless_sso oidc_provider_name oidc_issuer_url oidc_client_id oidc_client_secret oidc_redirect_uri mcp_auth_mode mcp_resource_uri mcp_oidc_default_scope; do
		if bashio::config.has_value "${_opt}"; then
			_val=$(bashio::config "${_opt}")
			_var="ENTRAMIRROR_${_opt^^}"
			export "${_var}=${_val}"
		fi
	done

	# First Admin Password (if provided)
	if bashio::config.has_value 'first_admin_password'; then
		FIRST_ADMIN_PASSWORD=$(bashio::config 'first_admin_password')
		export ENTRAMIRROR_FIRST_ADMIN_PASSWORD="$FIRST_ADMIN_PASSWORD"
	fi

	# GitHub Repo Configuration
	if bashio::config.has_value 'github_repo' && [ -n "$(bashio::config 'github_repo')" ]; then
		GITHUB_REPO=$(bashio::config 'github_repo' | xargs)
		export GITHUB_REPO
		bashio::log.info "GitHub Repo set to: $GITHUB_REPO"
	else
		export GITHUB_REPO="FaserF/EntraMirror"
		bashio::log.info "Using default GitHub Repo: $GITHUB_REPO"
	fi

	# Version Information
	export APP_VERSION="${BUILD_VERSION:-0.1.0-dev}"
}
