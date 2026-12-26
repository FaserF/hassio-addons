# shellcheck shell=bash
# Solumati configuration and factory reset helpers.

solumati_check_factory_reset() {
	# --- FACTORY RESET CHECK (DANGEROUS!) ---
	if bashio::config.true 'factory_reset'; then
		bashio::log.warning "=================================================="
		bashio::log.warning "   ⚠️  FACTORY RESET ENABLED  ⚠️"
		bashio::log.warning "=================================================="
		bashio::log.warning "ALL DATA WILL BE PERMANENTLY DELETED!"
		bashio::log.warning "This includes:"
		bashio::log.warning "  - All user accounts"
		bashio::log.warning "  - All messages and conversations"
		bashio::log.warning "  - All uploaded images"
		bashio::log.warning "  - All settings and configurations"
		bashio::log.warning "=================================================="

		# Wait 5 seconds to give user time to cancel
		bashio::log.warning "Starting reset in 5 seconds... (Stop App NOW to abort)"
		sleep 5

		bashio::log.info "Proceeding with factory reset..."

		# Stop PostgreSQL if running
		if [ -d "$DATA_DIR" ]; then
			bashio::log.info "Stopping PostgreSQL..."
			su postgres -c "pg_ctl stop -D $DATA_DIR -m immediate" 2>/dev/null || true
		fi

		# Delete all data
		bashio::log.info "Deleting database..."
		rm -rf "$DATA_DIR"

		bashio::log.info "Deleting uploaded images..."
		rm -rf "$IMAGES_DIR"

		bashio::log.info "=================================================="
		bashio::log.info "   ✅ FACTORY RESET COMPLETE"
		bashio::log.info "=================================================="
		bashio::log.info "All data has been deleted."
		bashio::log.info "The App will now restart with a fresh database."
		bashio::log.info ""
		bashio::log.warning "IMPORTANT: Disable 'factory_reset' in the App settings!"
		bashio::log.warning "Otherwise, the database will be wiped again on next restart."
		bashio::log.info "=================================================="

		# Continue with normal startup (fresh database will be created)
	fi
}

solumati_load_config() {
	# --- READ CONFIGURATION FROM HA UI ---
	bashio::log.info "Reading configuration from Home Assistant..."

	# Log Level (convert to uppercase for Python logging)
	if ! LOG_LEVEL=$(bashio::config 'log_level' | tr '[:lower:]' '[:upper:]') || [ -z "$LOG_LEVEL" ]; then
		bashio::log.warning "Failed to fetch log_level configuration. Using default: INFO"
		LOG_LEVEL="INFO"
	fi
	# Map HA log levels to Python log levels
	case "$LOG_LEVEL" in
	TRACE | DEBUG) LOG_LEVEL="DEBUG" ;;
	NOTICE | INFO) LOG_LEVEL="INFO" ;;
	WARNING) LOG_LEVEL="WARNING" ;;
	ERROR | FATAL) LOG_LEVEL="ERROR" ;;
	*) LOG_LEVEL="INFO" ;;
	esac
	export LOG_LEVEL
	bashio::log.info "Log level set to: $LOG_LEVEL"

	# Test Mode
	if bashio::config.true 'test_mode'; then
		export TEST_MODE="true"
		bashio::log.info "Test mode: ENABLED (dummy data will be generated)"
	else
		export TEST_MODE="false"
	fi

	# Marketing Page
	if bashio::config.true 'marketing_page_enabled'; then
		export ENABLE_MARKETING_PAGE="true"
		bashio::log.info "Marketing Page: ENABLED"
	else
		export ENABLE_MARKETING_PAGE="false"
		bashio::log.info "Marketing Page: DISABLED"
	fi

	# App Base URL (for emails, links, etc.)
	if bashio::config.has_value 'app_base_url' && [ -n "$(bashio::config 'app_base_url')" ]; then
		APP_BASE_URL=$(bashio::config 'app_base_url')
		export APP_BASE_URL
		bashio::log.info "App base URL set to: $APP_BASE_URL"
	else
		# Try to auto-detect from Ingress
		if bashio::var.has_value "$(bashio::app.ingress_url)"; then
			APP_BASE_URL="$(bashio::app.ingress_url)"
			export APP_BASE_URL
			bashio::log.info "App base URL auto-detected from Ingress: $APP_BASE_URL"
		else
			export APP_BASE_URL="http://homeassistant.local:32418"
			bashio::log.info "App base URL set to default: $APP_BASE_URL"
		fi
	fi
}
