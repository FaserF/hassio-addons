# shellcheck shell=bash
# EntraMirror code bootstrap, dev mode, and backend .env helpers.

entramirror_ensure_code() {
	# --- INITIAL CODE DOWNLOAD ---
	if [ ! -f "/app/backend/app/main.py" ] || [ ! -f "/app/frontend/index.html" ]; then
		bashio::log.info "==================================================="
		bashio::log.info "   📦 INITIAL CODE DOWNLOAD REQUIRED"
		bashio::log.info "==================================================="
		bashio::log.info "This is the first start or code is missing."
		bashio::log.info "Attempting to download EntraMirror core..."

		GITHUB_TOKEN=""
		if bashio::config.has_value 'github_token'; then
			TOKEN_VALUE=$(bashio::config 'github_token')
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

		DOWNLOAD_VERSION="$VERSION"
		GITHUB_REPO_CONFIG="${GITHUB_REPO:-FaserF/EntraMirror}"

		if [ "$DOWNLOAD_VERSION" = "latest" ]; then
			bashio::log.info "Fetching latest release information for $GITHUB_REPO_CONFIG..."
			LATEST_RELEASE_TAG=""

			bashio::log.info "1. Trying public GitHub API..."
			pub_api_code=$(curl -sSL --connect-timeout 10 --max-time 20 -w "%{http_code}" -A "HomeAssistant-Addon" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
			if [ "$pub_api_code" = "200" ]; then
				bashio::log.info "✅ Public API request successful."
				LATEST_RELEASE_TAG=$(grep '"tag_name":' /tmp/latest_release.json | sed -E 's/.*"tag_name": "([^"]+)".*/\1/')
			else
				bashio::log.info "⚠️ Public API request failed (HTTP $pub_api_code)."
				if [ -n "$GITHUB_TOKEN" ]; then
					bashio::log.info "2. Retrying with provided GitHub Token (${#GITHUB_TOKEN} chars)..."
					AUTH_HEADER=$(get_auth_header "$GITHUB_TOKEN")
					auth_api_code=$(curl -sSL --connect-timeout 10 --max-time 20 -w "%{http_code}" -A "HomeAssistant-Addon" -H "$AUTH_HEADER" -o /tmp/latest_release.json "https://api.github.com/repos/${GITHUB_REPO_CONFIG}/releases/latest" 2>/dev/null)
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

		if [ "$DOWNLOAD_VERSION" = "main" ]; then
			DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"
		else
			DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/$DOWNLOAD_VERSION"
		fi

		bashio::log.info "Downloading version: $DOWNLOAD_VERSION"

		cd /tmp || exit 1
		if download_file "$DOWNLOAD_URL" "entramirror.tar.gz" "$GITHUB_TOKEN"; then
			if install_from_archive "entramirror.tar.gz" "/tmp/entramirror-src"; then
				rm -f /tmp/entramirror.tar.gz
				bashio::log.info "==================================================="
				bashio::log.info "   ✅ CODE DOWNLOAD COMPLETE"
				bashio::log.info "==================================================="
				INITIAL_DOWNLOAD_DONE="true"
			else
				bashio::log.error "Installation failed!"
				exit 1
			fi
		else
			bashio::log.error "Download failed! Please check your network or token settings."
			if [ "$VERSION" != "latest" ] && [ "$VERSION" != "main" ]; then
				bashio::log.warning "⚠️ Requested version '$VERSION' not available."
				bashio::log.warning "👉 Falling back to 'main' branch..."
				DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"
				if download_file "$DOWNLOAD_URL" "entramirror.tar.gz" "$GITHUB_TOKEN"; then
					bashio::log.info "✅ Fallback to main branch successful."
					if install_from_archive "entramirror.tar.gz" "/tmp/entramirror-src"; then
						rm -f /tmp/entramirror.tar.gz
						bashio::log.info "==================================================="
						bashio::log.info "   ✅ CODE DOWNLOAD COMPLETE (MAIN BRANCH)"
						bashio::log.info "==================================================="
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
		fi
		DETECTED_SHA=""
		if [ -f "/app/.git_commit" ]; then
			DETECTED_SHA=$(tr -d '\r\n' <"/app/.git_commit")
		fi
		export APP_VERSION="$BASE_VERSION"
		if [ -n "$DETECTED_SHA" ]; then
			export GIT_COMMIT="$DETECTED_SHA"
		fi
		bashio::log.info "Using pre-packaged EntraMirror core version: $APP_VERSION (Commit: ${DETECTED_SHA:-unknown})"
	fi

	# --- DEV MODE: USE MAIN BRANCH ---
	if bashio::config.true 'developer_mode' && [ "${INITIAL_DOWNLOAD_DONE:-false}" != "true" ]; then
		bashio::log.warning "=================================================="
		bashio::log.warning "   ⚠️  DEVELOPER MODE ENABLED  ⚠️"
		bashio::log.warning "=================================================="
		bashio::log.warning "Using latest code from 'main' branch."
		bashio::log.warning "Downloading and rebuilding..."

		GITHUB_TOKEN=""
		if bashio::config.has_value 'github_token'; then
			TOKEN_VALUE=$(bashio::config 'github_token')
			TOKEN_VALUE=$(echo "$TOKEN_VALUE" | xargs)
			if [ -n "$TOKEN_VALUE" ] && [ "$TOKEN_VALUE" != "null" ]; then
				GITHUB_TOKEN="$TOKEN_VALUE"
			fi
		fi

		cd /tmp || exit 1
		GITHUB_REPO_CONFIG="${GITHUB_REPO:-FaserF/EntraMirror}"
		DOWNLOAD_URL="https://api.github.com/repos/${GITHUB_REPO_CONFIG}/tarball/main"

		if download_file "$DOWNLOAD_URL" "main.tar.gz" "$GITHUB_TOKEN"; then
			if install_from_archive "main.tar.gz" "/tmp/entramirror-main"; then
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

entramirror_write_env() {
	# --- CREATE .ENV FILE FOR BACKEND ---
	bashio::log.info "Creating .env file for backend..."
	{
		echo "ENTRAMIRROR_SECRET_KEY=${ENTRAMIRROR_SECRET_KEY:-}"
		echo "ENTRAMIRROR_DATABASE_URL=sqlite+aiosqlite:////data/entramirror.db"
		echo "ENTRAMIRROR_DATA_DIR=/data"
		echo "ENTRAMIRROR_PORT=8001"
		echo "ENTRAMIRROR_LOG_LEVEL=${LOG_LEVEL:-INFO}"
		echo "ENTRAMIRROR_SSO_ENABLED=${ENTRAMIRROR_SSO_ENABLED:-false}"
		[ -n "${ENTRAMIRROR_SSO_CLIENT_ID:-}" ] && echo "ENTRAMIRROR_SSO_CLIENT_ID=${ENTRAMIRROR_SSO_CLIENT_ID}"
		[ -n "${ENTRAMIRROR_SSO_TENANT_ID:-}" ] && echo "ENTRAMIRROR_SSO_TENANT_ID=${ENTRAMIRROR_SSO_TENANT_ID}"
		[ -n "${ENTRAMIRROR_OIDC_ENABLED:-}" ] && echo "ENTRAMIRROR_OIDC_ENABLED=${ENTRAMIRROR_OIDC_ENABLED}"
		[ -n "${ENTRAMIRROR_OIDC_FORCE_SSO:-}" ] && echo "ENTRAMIRROR_OIDC_FORCE_SSO=${ENTRAMIRROR_OIDC_FORCE_SSO}"
		[ -n "${ENTRAMIRROR_OIDC_SEAMLESS_SSO:-}" ] && echo "ENTRAMIRROR_OIDC_SEAMLESS_SSO=${ENTRAMIRROR_OIDC_SEAMLESS_SSO}"
		[ -n "${ENTRAMIRROR_OIDC_PROVIDER_NAME:-}" ] && echo "ENTRAMIRROR_OIDC_PROVIDER_NAME=${ENTRAMIRROR_OIDC_PROVIDER_NAME}"
		[ -n "${ENTRAMIRROR_OIDC_ISSUER_URL:-}" ] && echo "ENTRAMIRROR_OIDC_ISSUER_URL=${ENTRAMIRROR_OIDC_ISSUER_URL}"
		[ -n "${ENTRAMIRROR_OIDC_CLIENT_ID:-}" ] && echo "ENTRAMIRROR_OIDC_CLIENT_ID=${ENTRAMIRROR_OIDC_CLIENT_ID}"
		[ -n "${ENTRAMIRROR_OIDC_CLIENT_SECRET:-}" ] && echo "ENTRAMIRROR_OIDC_CLIENT_SECRET=${ENTRAMIRROR_OIDC_CLIENT_SECRET}"
		[ -n "${ENTRAMIRROR_OIDC_REDIRECT_URI:-}" ] && echo "ENTRAMIRROR_OIDC_REDIRECT_URI=${ENTRAMIRROR_OIDC_REDIRECT_URI}"
		[ -n "${ENTRAMIRROR_MCP_AUTH_MODE:-}" ] && echo "ENTRAMIRROR_MCP_AUTH_MODE=${ENTRAMIRROR_MCP_AUTH_MODE}"
		[ -n "${ENTRAMIRROR_MCP_RESOURCE_URI:-}" ] && echo "ENTRAMIRROR_MCP_RESOURCE_URI=${ENTRAMIRROR_MCP_RESOURCE_URI}"
		[ -n "${ENTRAMIRROR_MCP_OIDC_DEFAULT_SCOPE:-}" ] && echo "ENTRAMIRROR_MCP_OIDC_DEFAULT_SCOPE=${ENTRAMIRROR_MCP_OIDC_DEFAULT_SCOPE}"
		[ -n "${ENTRAMIRROR_FIRST_ADMIN_PASSWORD:-}" ] && echo "ENTRAMIRROR_FIRST_ADMIN_PASSWORD=${ENTRAMIRROR_FIRST_ADMIN_PASSWORD}"
		echo "APP_VERSION=${APP_VERSION:-0.1.0-dev}"
		echo "ADDON_VERSION=${APP_VERSION:-0.1.0-dev}"
		[ -n "${GIT_COMMIT:-}" ] && echo "GIT_COMMIT=${GIT_COMMIT}"
	} >/app/backend/.env
}
