# shellcheck shell=bash
# AegisBot configuration and factory reset helpers.

aegisbot_check_reset_database() {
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
		bashio::log.warning "  - All user accounts and settings"
		bashio::log.warning "  - All moderation logs and history"
		bashio::log.warning "  - All blacklist entries"
		bashio::log.warning "  - All uploaded files"
		bashio::log.warning "=================================================="

		# Create timestamped backup before deleting
		BACKUP_DIR="/data/aegisbot_backups"
		mkdir -p "$BACKUP_DIR"
		TIMESTAMP=$(date +%Y%m%d_%H%M%S)
		BACKUP_FILE="$BACKUP_DIR/aegisbot_backup_${TIMESTAMP}.tar.gz"

		if [ -d "$DATA_DIR" ]; then
			bashio::log.info "Creating backup before data reset..."
			bashio::log.info "Backup location: $BACKUP_FILE"

			if tar -czf "$BACKUP_FILE" -C "$(dirname "$DATA_DIR")" "$(basename "$DATA_DIR")" 2>/dev/null; then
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

		# Delete all data
		if [ -d "$DATA_DIR" ]; then
			bashio::log.info "Deleting all data in $DATA_DIR..."
			find "$DATA_DIR" -mindepth 1 -delete
			sync # Ensure filesystem changes are written
		fi

		# Force removal of all SQLite database files across data locations
		rm -f "$DB_DIR/aegisbot.db" "$DB_DIR/aegisbot.sqlite" "/data/aegisbot.db" "/app/backend/aegisbot.db" 2>/dev/null || true

		bashio::log.info "=================================================="
		bashio::log.info "   ✅ DATABASE RESET COMPLETE"
		bashio::log.info "=================================================="
		bashio::log.info "All data has been deleted."
		bashio::log.info "The App will now restart with a fresh database."
		bashio::log.info ""
		bashio::log.warning "IMPORTANT: Disable 'reset_database' and 'reset_database_confirm' in the App settings!"
		bashio::log.warning "Otherwise, the database will be wiped again on next restart."
		bashio::log.info "=================================================="

		# Reset database options to false to prevent repeat wipes
		# This uses the shared bashio::app.option helper for a robust update
		if bashio::app.option 'reset_database' && bashio::app.option 'reset_database_confirm'; then
			bashio::log.info "Database reset flags successfully cleared."
		else
			bashio::log.error "Failed to clear database reset flags! Loop may occur."
		fi
	fi
}

aegisbot_load_config() {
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

	# Database Configuration
	DB_TYPE=$(bashio::config 'database.type')

	if [[ "$DB_TYPE" == "postgresql" ]]; then
		PG_HOST=$(bashio::config 'database.postgresql_host')
		PG_PORT=$(bashio::config 'database.postgresql_port')
		PG_USER=$(bashio::config 'database.postgresql_user')
		PG_PASS=$(bashio::config 'database.postgresql_password')
		PG_DB=$(bashio::config 'database.postgresql_database')

		export DATABASE_URL="postgresql+asyncpg://$PG_USER:$PG_PASS@$PG_HOST:$PG_PORT/$PG_DB"
		bashio::log.info "Using PostgreSQL database at $PG_HOST:$PG_PORT"
	else
		export DATABASE_URL="sqlite+aiosqlite:///$DB_DIR/aegisbot.db"
		bashio::log.info "Using SQLite database"
	fi

	# Secret Key
	if bashio::config.has_value 'secret_key' && [ -n "$(bashio::config 'secret_key')" ]; then
		SECRET_KEY=$(bashio::config 'secret_key')
		export SECRET_KEY
		bashio::log.info "Using configured secret key"
	else
		# Generate or load secret key
		if [ ! -f "$DATA_DIR/.secret_key" ]; then
			bashio::log.info "Generating secret key..."
			python3 -c 'import secrets; print(secrets.token_urlsafe(32))' >"$DATA_DIR/.secret_key"
		fi
		SECRET_KEY=$(cat "$DATA_DIR/.secret_key")
		export SECRET_KEY
		bashio::log.info "Using auto-generated secret key"
	fi

	# Project Name
	PROJECT_NAME=$(bashio::config 'project_name')
	export PROJECT_NAME

	# Telegram Credentials
	if bashio::config.has_value 'telegram_bot_token'; then
		TELEGRAM_BOT_TOKEN=$(bashio::config 'telegram_bot_token')
		export TELEGRAM_BOT_TOKEN
	fi
	if bashio::config.has_value 'telegram_bot_username'; then
		TELEGRAM_BOT_USERNAME=$(bashio::config 'telegram_bot_username')
		export TELEGRAM_BOT_USERNAME
	fi

	# Debug Mode
	if bashio::config.true 'debug'; then
		export DEBUG="true"
		bashio::log.info "Debug mode: ENABLED"
	else
		export DEBUG="false"
	fi

	# Demo Mode
	if bashio::config.true 'demo_mode'; then
		export DEMO_MODE="True"
		bashio::log.info "Demo mode: ENABLED"
	else
		export DEMO_MODE="False"
	fi

	# Demo Mode Type
	if bashio::config.has_value 'demo_mode_type'; then
		DEMO_MODE_TYPE=$(bashio::config 'demo_mode_type')
		export DEMO_MODE_TYPE
		bashio::log.info "Demo mode type: $DEMO_MODE_TYPE"
	else
		export DEMO_MODE_TYPE="ephemeral"
	fi

	# AI & Security Configurations
	if bashio::config.has_value 'openai_api_key'; then
		OPENAI_API_KEY=$(bashio::config 'openai_api_key')
		export OPENAI_API_KEY
	fi
	if bashio::config.has_value 'openai_base_url'; then
		OPENAI_BASE_URL=$(bashio::config 'openai_base_url')
		export OPENAI_BASE_URL
	fi
	if bashio::config.has_value 'gemini_api_key'; then
		GEMINI_API_KEY=$(bashio::config 'gemini_api_key')
		export GEMINI_API_KEY
	fi
	if bashio::config.has_value 'security_scan_api_key'; then
		SECURITY_SCAN_API_KEY=$(bashio::config 'security_scan_api_key')
		export SECURITY_SCAN_API_KEY
	fi
	if bashio::config.has_value 'ai_model'; then
		AI_MODEL=$(bashio::config 'ai_model')
		export AI_MODEL
	fi
	if bashio::config.has_value 'default_locale'; then
		DEFAULT_LOCALE=$(bashio::config 'default_locale')
		export DEFAULT_LOCALE
	fi

	if bashio::config.has_value 'ai_provider'; then
		AI_PROVIDER=$(bashio::config 'ai_provider')
		export AI_PROVIDER
	fi
	if bashio::config.has_value 'release_type'; then
		RELEASE_TYPE=$(bashio::config 'release_type')
		export RELEASE_TYPE
	fi
	if bashio::config.has_value 'first_admin_password'; then
		FIRST_ADMIN_PASSWORD=$(bashio::config 'first_admin_password')
		export FIRST_ADMIN_PASSWORD
	fi
	if bashio::config.has_value 'environment'; then
		ENVIRONMENT=$(bashio::config 'environment')
		export ENVIRONMENT
	fi
	for _opt in oidc_enabled oidc_force_sso oidc_provider_name oidc_issuer_url oidc_client_id oidc_client_secret oidc_redirect_uri mcp_auth_mode mcp_resource_uri mcp_oidc_default_scope; do
		if bashio::config.has_value "${_opt}"; then
			_val=$(bashio::config "${_opt}")
			_var="${_opt^^}"
			export "${_var}=${_val}"
		fi
	done
	export API_V1_STR="/api/v1"

	# GitHub OAuth (Optional) - Removed from Env, driven by DB/UI now
	bashio::log.info "Note: Authentication settings are now configured via Web UI."

	# GitHub Repo Configuration
	if bashio::config.has_value 'github_repo' && [ -n "$(bashio::config 'github_repo')" ]; then
		GITHUB_REPO=$(bashio::config 'github_repo' | xargs)
		export GITHUB_REPO
		bashio::log.info "GitHub Repo set to: $GITHUB_REPO"
	else
		export GITHUB_REPO="FaserF/AegisBot"
		bashio::log.info "Using default GitHub Repo: $GITHUB_REPO"
	fi

	# Version Information
	export BACKEND_VERSION="${BUILD_VERSION:-dev}"
}
