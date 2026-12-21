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

			# Use temp file to avoid subshell exit code issues with set -e
			# 1. Try Public API
			bashio::log.info "1. Trying public GitHub API..."
			pub_api_code=$(curl -s --connect-timeout 10 --max-time 20 -w "%{http_code}" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
			if [ "$pub_api_code" = "200" ]; then
				# Extract tag
				bashio::log.info "✅ Public API request successful."
				LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
			else
				# 2. Try with Token if available
				bashio::log.info "⚠️ Public API request failed (HTTP $pub_api_code)."
				if [ -n "$GITHUB_TOKEN" ]; then
					bashio::log.info "2. Retrying with provided GitHub Token (${#GITHUB_TOKEN} chars)..."
					AUTH_HEADER=$(get_auth_header "$GITHUB_TOKEN")
					auth_api_code=$(curl -s --connect-timeout 10 --max-time 20 -w "%{http_code}" -H "$AUTH_HEADER" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
					if [ "$auth_api_code" = "200" ]; then
						bashio::log.info "✅ Authenticated API request successful."
						LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
					else
						check_github_status "$auth_api_code" "Authenticated releases check"
						bashio::log.warning "❌ Authenticated API request failed (HTTP $auth_api_code). Please check token permissions."
						bashio::log.warning "   Required scopes for private repos: 'repo' (Classic) or 'contents:read' (Fine-grained)"
					fi
				else
					check_github_status "$pub_api_code" "Public releases check"
					bashio::log.warning "⚠️ No GitHub Token available for authenticated retry."
					bashio::log.info "   If this is a private repository, please configure 'github_token'."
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
			if install_from_archive "aegisbot.tar.gz" "/tmp/aegisbot-src"; then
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
					if install_from_archive "aegisbot.tar.gz" "/tmp/aegisbot-src"; then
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
		BASE_VERSION="0.1.0"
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
			if install_from_archive "main.tar.gz" "/tmp/aegisbot-main"; then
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
	{
		echo "SECRET_KEY=${SECRET_KEY:-}"
		echo "DATABASE_URL=${DATABASE_URL:-}"
		echo "DEBUG=${DEBUG:-}"
		echo "DEMO_MODE=${DEMO_MODE:-}"
		echo "DEMO_MODE_TYPE=${DEMO_MODE_TYPE:-}"
		[ -n "${TELEGRAM_BOT_TOKEN:-}" ] && echo "TELEGRAM_BOT_TOKEN=${TELEGRAM_BOT_TOKEN:-}"
		[ -n "${TELEGRAM_BOT_USERNAME:-}" ] && echo "TELEGRAM_BOT_USERNAME=${TELEGRAM_BOT_USERNAME:-}"
		[ -n "${OPENAI_API_KEY:-}" ] && echo "OPENAI_API_KEY=${OPENAI_API_KEY:-}"
		[ -n "${OPENAI_BASE_URL:-}" ] && echo "OPENAI_BASE_URL=${OPENAI_BASE_URL:-}"
		[ -n "${GEMINI_API_KEY:-}" ] && echo "GEMINI_API_KEY=${GEMINI_API_KEY:-}"
		[ -n "${SECURITY_SCAN_API_KEY:-}" ] && echo "SECURITY_SCAN_API_KEY=${SECURITY_SCAN_API_KEY:-}"
		[ -n "${AI_MODEL:-}" ] && echo "AI_MODEL=${AI_MODEL:-}"
		[ -n "${RELEASE_TYPE:-}" ] && echo "RELEASE_TYPE=${RELEASE_TYPE:-}"
		[ -n "${FIRST_ADMIN_PASSWORD:-}" ] && echo "FIRST_ADMIN_PASSWORD=${FIRST_ADMIN_PASSWORD:-}"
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
		echo "ADDON_VERSION=${APP_VERSION:-${VERSION:-0.6.1}}"
		echo "APP_VERSION=${APP_VERSION:-${VERSION:-0.6.1}}"
		[ -n "${GIT_COMMIT:-}" ] && echo "GIT_COMMIT=${GIT_COMMIT}"
	} >/app/backend/.env
}
