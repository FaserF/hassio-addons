# shellcheck shell=bash
# AegisBot code bootstrap, dev mode, and backend .env helpers.

aegisbot_ensure_code() {
	# --- INITIAL CODE DOWNLOAD ---
	# Check if code has been downloaded yet
	if [ ! -f "/app/backend/app/main.py" ] || [ ! -f "/app/frontend/index.html" ]; then
		bashio::log.info "==================================================="
		bashio::log.info "   📦 INITIAL CODE DOWNLOAD REQUIRED"
		bashio::log.info "==================================================="
		bashio::log.info "This is the first start or code is missing."
		bashio::log.info "Attempting to download AegisBot core..."

		# Get GitHub Token from config (optional)
		GITHUB_TOKEN=""
		if bashio::config.has_value 'github_token'; then
			TOKEN_VALUE=$(bashio::config 'github_token')
			# Remove any trailing/leading whitespace
			TOKEN_VALUE=$(echo "$TOKEN_VALUE" | xargs)
			if [ -n "$TOKEN_VALUE" ] && [ "$TOKEN_VALUE" != "null" ]; then
				GITHUB_TOKEN="$TOKEN_VALUE"
				bashio::log.info "✅ GitHub Token is configured (length: ${#GITHUB_TOKEN} chars)."
			else
				bashio::log.info "ℹ️ GitHub Token field is empty or null."
			fi
		else
			bashio::log.info "ℹ️ No GitHub Token configured."
		fi

		# Determine version to download
		DOWNLOAD_VERSION="$VERSION"

		# Get GitHub Repo from config or use default
		GITHUB_REPO_CONFIG="${GITHUB_REPO:-FaserF/AegisBot}"

		if [ "$DOWNLOAD_VERSION" = "latest" ]; then
			bashio::log.info "Fetching latest release information for $GITHUB_REPO_CONFIG..."

			# We need to fetch the tag name. Logic similar to download: try public, then private.
			LATEST_RELEASE_TAG=""
			if [ -f /usr/lib/bashio/faserf_github_api.sh ]; then
				# shellcheck source=/dev/null
				source /usr/lib/bashio/faserf_github_api.sh 2>/dev/null || true
			fi
			if command -v faserf_github_api_get >/dev/null 2>&1; then
				api_code=$(faserf_github_api_get "/repos/${GITHUB_REPO_CONFIG}/releases/latest" /tmp/latest_release.json "" 20)
				if [ "$api_code" = "200" ]; then
					bashio::log.info "✅ GitHub API request successful."
					LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
				else
					check_github_status "$api_code" "Releases check"
				fi
			else
				# 1. Try Public API
				pub_api_code=$(curl -s --connect-timeout 10 --max-time 20 -w "%{http_code}" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
				if [ "$pub_api_code" = "200" ]; then
					LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
				elif [ -n "$GITHUB_TOKEN" ]; then
					AUTH_HEADER=$(get_auth_header "$GITHUB_TOKEN")
					auth_api_code=$(curl -s --connect-timeout 10 --max-time 20 -w "%{http_code}" -H "$AUTH_HEADER" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
					if [ "$auth_api_code" = "200" ]; then
						LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
					else
						check_github_status "$auth_api_code" "Authenticated releases check"
					fi
				else
					check_github_status "$pub_api_code" "Public releases check"
				fi
			fi

			# Cleanup temp file
			rm -f /tmp/latest_release.json

			if [ -n "$LATEST_RELEASE_TAG" ]; then
				DOWNLOAD_VERSION="$LATEST_RELEASE_TAG"
				bashio::log.info "👉 Latest release identified: $DOWNLOAD_VERSION"
			else
				bashio::log.warning "⚠️ Could not identify latest release (or access denied)."
				bashio::log.warning "👉 Defaulting to 'main' branch as fallback."
				DOWNLOAD_VERSION="main"
			fi
		fi

		# Prepare Download URL
		if [ "$DOWNLOAD_VERSION" = "main" ]; then
			DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"
		else
			DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/$DOWNLOAD_VERSION"
		fi

		bashio::log.info "Downloading version: $DOWNLOAD_VERSION"

		# Download
		cd /tmp || exit 1
		if download_file "$DOWNLOAD_URL" "aegisbot.tar.gz" "$GITHUB_TOKEN"; then
			if install_from_archive "aegisbot.tar.gz" "/tmp/aegisbot-src" "$GITHUB_TOKEN"; then
				rm -f /tmp/aegisbot.tar.gz

				bashio::log.info "==================================================="
				bashio::log.info "   ✅ CODE DOWNLOAD COMPLETE"
				bashio::log.info "==================================================="
				# Mark that we just did initial download - skip developer_mode re-download
				INITIAL_DOWNLOAD_DONE="true"
			else
				bashio::log.error "Installation failed!"
				exit 1
			fi
		else
			bashio::log.error "Download failed! Please check your network or token settings."
			# If a specific version was requested and failed, try falling back to main branch
			if [ "$VERSION" != "latest" ] && [ "$VERSION" != "main" ]; then
				bashio::log.warning "⚠️ Requested version '$VERSION' not available."
				bashio::log.warning "👉 Falling back to 'main' branch..."
				DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"
				if download_file "$DOWNLOAD_URL" "aegisbot.tar.gz" "$GITHUB_TOKEN"; then
					bashio::log.info "✅ Fallback to main branch successful."
					if install_from_archive "aegisbot.tar.gz" "/tmp/aegisbot-src" "$GITHUB_TOKEN"; then
						rm -f /tmp/aegisbot.tar.gz

						bashio::log.info "==================================================="
						bashio::log.info "   ✅ CODE DOWNLOAD COMPLETE (MAIN BRANCH)"
						bashio::log.info "==================================================="
						# Mark that we just did initial download - skip developer_mode re-download
						INITIAL_DOWNLOAD_DONE="true"
					else
						bashio::log.error "Installation failed during fallback!"
						exit 1
					fi
				else
					bashio::log.error "❌ Fallback to main branch also failed!"
					exit 1
				fi
			else
				exit 1
			fi
		fi
	else
		BASE_VERSION="0.2.1"
		if [ -f "/app/VERSION" ]; then
			BASE_VERSION=$(tr -d '\r\n' <"/app/VERSION")
		elif [ -f "/app/backend/VERSION" ]; then
			BASE_VERSION=$(tr -d '\r\n' <"/app/backend/VERSION")
		fi
		DETECTED_SHA=""
		if [ -f "/app/.git_commit" ]; then
			DETECTED_SHA=$(tr -d '\r\n' <"/app/.git_commit")
		elif [ -f "/app/backend/.git_commit" ]; then
			DETECTED_SHA=$(tr -d '\r\n' <"/app/backend/.git_commit")
		fi
		export APP_VERSION="$BASE_VERSION"
		export BACKEND_VERSION="$BASE_VERSION"
		if [ -n "$DETECTED_SHA" ]; then
			export GIT_COMMIT="$DETECTED_SHA"
		fi
		bashio::log.info "Using pre-packaged AegisBot core version: $APP_VERSION (Commit: ${DETECTED_SHA:-unknown})"
	fi

	# --- DEV MODE: USE MAIN BRANCH ---
	# Skip if we just did initial download (to avoid downloading twice)
	if bashio::config.true 'developer_mode' && [ "${INITIAL_DOWNLOAD_DONE:-false}" != "true" ]; then
		bashio::log.warning "=================================================="
		bashio::log.warning "   ⚠️  DEVELOPER MODE ENABLED  ⚠️"
		bashio::log.warning "=================================================="
		bashio::log.warning "Using latest code from 'main' branch."
		bashio::log.warning "Downloading and rebuilding..."

		# Get GitHub Token (Optional) - use same logic as main download
		GITHUB_TOKEN=""
		if bashio::config.has_value 'github_token'; then
			TOKEN_VALUE=$(bashio::config 'github_token')
			TOKEN_VALUE=$(echo "$TOKEN_VALUE" | xargs)
			if [ -n "$TOKEN_VALUE" ] && [ "$TOKEN_VALUE" != "null" ]; then
				GITHUB_TOKEN="$TOKEN_VALUE"
			fi
		fi

		# Download main branch with fallback
		cd /tmp || exit 1
		GITHUB_REPO_CONFIG="${GITHUB_REPO:-FaserF/AegisBot}"
		DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"

		if download_file "$DOWNLOAD_URL" "main.tar.gz" "$GITHUB_TOKEN"; then
			if install_from_archive "main.tar.gz" "/tmp/aegisbot-main" "$GITHUB_TOKEN"; then
				rm -f /tmp/main.tar.gz

				bashio::log.info "=================================================="
				bashio::log.info "   ✅ DEV MODE UPDATE COMPLETE"
				bashio::log.info "=================================================="
			else
				bashio::log.error "Dev mode update failed!"
			fi
		else
			bashio::log.error "Failed to download main branch from GitHub!"
		fi
	else
		bashio::log.info "Production Mode: Using existing/packaged version."
	fi
}

aegisbot_write_env() {
	# --- CREATE .ENV FILE FOR BACKEND ---
	bashio::log.info "Creating .env file for backend..."
	local _addon_ver=""
	if command -v bashio::app.version >/dev/null 2>&1; then
		_addon_ver=$(bashio::app.version 2>/dev/null || echo "")
	fi
	if [ -z "$_addon_ver" ] && command -v bashio::addon.version >/dev/null 2>&1; then
		_addon_ver=$(bashio::addon.version 2>/dev/null || echo "")
	fi
	if [ -z "$_addon_ver" ] && [ -f "/config.yaml" ]; then
		_addon_ver=$(grep -E '^version:' /config.yaml | head -1 | sed 's/version:[[:space:]]*["'"'"']\?\([^"'"'"']*\)["'"'"']\?/\1/')
	fi
	_addon_ver="${_addon_ver:-0.8.4}"

	local _app_ver="${APP_VERSION:-}"
	if [ -z "$_app_ver" ] && [ -f "/app/VERSION" ]; then
		_app_ver=$(tr -d '\r\n' </app/VERSION)
	fi
	if [ -z "$_app_ver" ] && [ -f "/app/backend/VERSION" ]; then
		_app_ver=$(tr -d '\r\n' </app/backend/VERSION)
	fi
	if [ "$_app_ver" = "$_addon_ver" ] && [ -f "/app/VERSION" ]; then
		_app_ver=$(tr -d '\r\n' </app/VERSION)
	fi
	_app_ver="${_app_ver:-0.2.1}"
	{
		echo "SECRET_KEY=${SECRET_KEY:-}"
		echo "DATABASE_URL=${DATABASE_URL:-}"
		[ -n "${POSTGRES_HOST:-}" ] && echo "POSTGRES_HOST=${POSTGRES_HOST}"
		[ -n "${POSTGRES_PORT:-}" ] && echo "POSTGRES_PORT=${POSTGRES_PORT}"
		[ -n "${POSTGRES_USER:-}" ] && echo "POSTGRES_USER=${POSTGRES_USER}"
		[ -n "${POSTGRES_PASSWORD:-}" ] && echo "POSTGRES_PASSWORD=${POSTGRES_PASSWORD}"
		[ -n "${POSTGRES_DB:-}" ] && echo "POSTGRES_DB=${POSTGRES_DB}"
		echo "PORT=${PORT:-8077}"
		echo "LOG_FILE_PATH=${LOG_FILE_PATH:-/data/aegisbot/logs/aegisbot.log}"
		echo "LOG_LEVEL=${LOG_LEVEL:-INFO}"
		echo "PROJECT_NAME=${PROJECT_NAME:-AegisBot}"
		echo "DEFAULT_LOCALE=${DEFAULT_LOCALE:-en}"
		echo "MCP_ENABLED=${MCP_ENABLED:-true}"
		echo "GITHUB_REPO=${GITHUB_REPO:-FaserF/AegisBot}"
		echo "DEBUG=${DEBUG:-false}"
		echo "DEMO_MODE=${DEMO_MODE:-False}"
		echo "DEMO_MODE_TYPE=${DEMO_MODE_TYPE:-ephemeral}"
		[ -n "${TELEGRAM_BOT_TOKEN:-}" ] && echo "TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN}"
		[ -n "${TELEGRAM_BOT_USERNAME:-}" ] && echo "TELEGRAM_BOT_USERNAME=${TELEGRAM_BOT_USERNAME}"
		[ -n "${OMNIROUTE_BASE_URL:-}" ] && echo "OMNIROUTE_BASE_URL=${OMNIROUTE_BASE_URL}"
		[ -n "${OMNIROUTE_API_KEY:-}" ] && echo "OMNIROUTE_API_KEY=${OMNIROUTE_API_KEY}"
		[ -n "${OPENAI_API_KEY:-}" ] && echo "OPENAI_API_KEY=${OPENAI_API_KEY}"
		[ -n "${OPENAI_BASE_URL:-}" ] && echo "OPENAI_BASE_URL=${OPENAI_BASE_URL}"
		[ -n "${SECURITY_SCAN_API_KEY:-}" ] && echo "SECURITY_SCAN_API_KEY=${SECURITY_SCAN_API_KEY}"
		[ -n "${AI_MODEL:-}" ] && echo "AI_MODEL=${AI_MODEL}"
		echo "AI_CASCADE_FAST=${AI_CASCADE_FAST:-auto/fast}"
		echo "AI_CASCADE_SMART=${AI_CASCADE_SMART:-auto/smart}"
		echo "AI_CASCADE_REASONING=${AI_CASCADE_REASONING:-reasoning-latest}"
		echo "AI_CASCADE_CODING=${AI_CASCADE_CODING:-auto/coding}"
		echo "AI_CASCADE_SECURITY=${AI_CASCADE_SECURITY:-security-threat-cascade}"
		echo "AI_CASCADE_VISION=${AI_CASCADE_VISION:-vision-cascade}"
		echo "AI_CASCADE_STT=${AI_CASCADE_STT:-stt-latest}"
		echo "AI_CASCADE_EMBED=${AI_CASCADE_EMBED:-embed-latest}"
		[ -n "${RELEASE_TYPE:-}" ] && echo "RELEASE_TYPE=${RELEASE_TYPE}"
		[ -n "${FIRST_ADMIN_PASSWORD:-}" ] && echo "FIRST_ADMIN_PASSWORD=${FIRST_ADMIN_PASSWORD}"
		[ -n "${OIDC_ENABLED:-}" ] && echo "OIDC_ENABLED=${OIDC_ENABLED}"
		[ -n "${OIDC_FORCE_SSO:-}" ] && echo "OIDC_FORCE_SSO=${OIDC_FORCE_SSO}"
		[ -n "${OIDC_PROVIDER_NAME:-}" ] && echo "OIDC_PROVIDER_NAME=${OIDC_PROVIDER_NAME}"
		[ -n "${OIDC_ISSUER_URL:-}" ] && echo "OIDC_ISSUER_URL=${OIDC_ISSUER_URL}"
		[ -n "${OIDC_CLIENT_ID:-}" ] && echo "OIDC_CLIENT_ID=${OIDC_CLIENT_ID}"
		[ -n "${OIDC_CLIENT_SECRET:-}" ] && echo "OIDC_CLIENT_SECRET=${OIDC_CLIENT_SECRET}"
		[ -n "${OIDC_REDIRECT_URI:-}" ] && echo "OIDC_REDIRECT_URI=${OIDC_REDIRECT_URI}"
		[ -n "${MCP_AUTH_MODE:-}" ] && echo "MCP_AUTH_MODE=${MCP_AUTH_MODE}"
		[ -n "${MCP_RESOURCE_URI:-}" ] && echo "MCP_RESOURCE_URI=${MCP_RESOURCE_URI}"
		[ -n "${MCP_OIDC_DEFAULT_SCOPE:-}" ] && echo "MCP_OIDC_DEFAULT_SCOPE=${MCP_OIDC_DEFAULT_SCOPE}"
		echo "ENVIRONMENT=${ENVIRONMENT:-production}"
		echo "API_V1_STR=${API_V1_STR:-/api/v1}"
		echo "ADDON_VERSION=${_addon_ver}"
		echo "APP_VERSION=${_app_ver}"
		[ -n "${GIT_COMMIT:-}" ] && echo "GIT_COMMIT=${GIT_COMMIT}"
	} >/app/backend/.env
	chmod 600 /app/backend/.env
}
