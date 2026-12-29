# shellcheck shell=bash
# AegisBot GitHub archive download and build helpers.

# Helper to check GitHub status and diagnose failures
check_github_status() {
	local http_code="$1"
	local context="${2:-GitHub request}"

	case "$http_code" in
	000)
		bashio::log.warning "⚠️ $context: Connection timeout or unreachable network (HTTP 000)."
		;;
	401)
		bashio::log.warning "⚠️ $context: Authentication failed (HTTP 401 Unauthorized). Please check your token."
		;;
	403)
		bashio::log.warning "⚠️ $context: Access forbidden or API rate limit exceeded (HTTP 403)."
		;;
	404)
		bashio::log.warning "⚠️ $context: Resource not found or repository is private without adequate permissions (HTTP 404)."
		;;
	429)
		bashio::log.warning "⚠️ $context: Too many requests / API rate limit exceeded (HTTP 429)."
		;;
	500 | 502 | 503 | 504)
		bashio::log.warning "⚠️ $context: GitHub server error (HTTP $http_code)."
		;;
	*)
		bashio::log.warning "⚠️ $context returned HTTP $http_code."
		;;
	esac

	# If server error (5xx) or connection timeout (000), check GitHub Status API
	if [[ "$http_code" =~ ^(000|500|502|503|504)$ ]]; then
		local gh_status
		gh_status=$(curl -s --connect-timeout 5 --max-time 10 "https://www.githubstatus.com/api/v2/status.json" 2>/dev/null || echo "")
		if [ -n "$gh_status" ]; then
			local indicator description
			indicator=$(echo "$gh_status" | jq -r '.status.indicator // "none"' 2>/dev/null || echo "none")
			description=$(echo "$gh_status" | jq -r '.status.description // empty' 2>/dev/null || echo "")
			if [ "$indicator" != "none" ] && [ -n "$description" ]; then
				bashio::log.error "🚨 GitHub Incident active: $description (Status: $indicator)"
				bashio::log.error "   Please check https://www.githubstatus.com for live status updates."
			fi
		fi
	fi
}

# Helper to construct Auth Header if token exists
get_auth_header() {
	local token="$1"
	if [[ -z "$token" ]]; then
		echo ""
	elif [[ "$token" == github_pat_* ]]; then
		echo "Authorization: Bearer $token"
	elif [[ "$token" == ghp_* ]]; then
		echo "Authorization: token $token"
	else
		echo "Authorization: Bearer $token"
	fi
}

# Helper to download with fallback logic
download_file() {
	local url="$1"
	local output="$2"
	local token="$3"

	bashio::log.info "Attempting download from: $url"

	# 1. Try Public Access (No Token)
	bashio::log.debug "Trying public access..."
	local pub_code
	pub_code=$(curl -sSL --connect-timeout 15 --max-time 180 -w "%{http_code}" -H "Accept: application/vnd.github.v3+json" "$url" -o "$output" 2>/dev/null)
	if [ "$pub_code" = "200" ] || [ "$pub_code" = "302" ]; then
		if [ -s "$output" ]; then
			bashio::log.info "✅ Public download successful."
			return 0
		fi
	fi

	# 2. If failed, check if we have a token and try with it
	bashio::log.info "Public access failed (HTTP $pub_code). Checking for token..."

	if [ -n "$token" ]; then
		local auth_header
		auth_header=$(get_auth_header "$token")
		bashio::log.info "Token found (length: ${#token}). Retrying with authentication..."
		bashio::log.debug "Auth header format: ${auth_header:0:20}..."

		# Try API endpoint first
		local http_code
		http_code=$(curl -sSL --connect-timeout 15 --max-time 180 -w "%{http_code}" -H "$auth_header" -H "Accept: application/vnd.github.v3+json" "$url" -o "$output" 2>/dev/null)
		if [ "$http_code" = "200" ] || [ "$http_code" = "302" ]; then
			if [ -s "$output" ]; then
				bashio::log.info "✅ Authenticated download successful."
				return 0
			fi
		fi
		check_github_status "$http_code" "API download"

		# Try raw tarball URL endpoint (Accept: application/vnd.github.raw)
		http_code=$(curl -sSL --connect-timeout 15 --max-time 180 -w "%{http_code}" -H "$auth_header" -H "Accept: application/vnd.github.raw" "$url" -o "$output" 2>/dev/null)
		if [ "$http_code" = "200" ] || [ "$http_code" = "302" ]; then
			if [ -s "$output" ]; then
				bashio::log.info "✅ Authenticated raw download successful."
				return 0
			fi
		fi

		# Try alternative: Direct GitHub archive URL (works for public / some setups)
		local direct_url
		direct_url=$(echo "$url" | sed 's|api.github.com/repos/|github.com/|' | sed 's|/tarball/|/archive/|')
		direct_url="${direct_url}.tar.gz"
		bashio::log.info "Trying direct archive URL: $direct_url"

		http_code=$(curl -sSL --connect-timeout 15 --max-time 180 -w "%{http_code}" -H "$auth_header" "$direct_url" -o "$output" 2>/dev/null)
		if [ "$http_code" = "200" ] || [ "$http_code" = "302" ]; then
			if [ -s "$output" ]; then
				bashio::log.info "✅ Direct archive download successful."
				return 0
			fi
		fi
		check_github_status "$http_code" "Direct archive download"

		bashio::log.error "❌ Download failed even with token."
		bashio::log.error "Please ensure your token has 'repo' scope (Classic) or 'Contents: Read-only' + selected repository (Fine-grained)."
		return 1
	else
		check_github_status "$pub_code" "Public download"
		bashio::log.error "❌ Public access failed and no 'github_token' is configured."
		bashio::log.error "If this is a private repository, please add a token in the configuration."
		return 1
	fi
}

# Helper: Extract, Install Backend, Build Frontend
install_from_archive() {
	local archive_path="$1"
	local extract_dir="$2"
	local github_token="${3:-${GITHUB_TOKEN:-}}"

	bashio::log.info "Extracting archive..."
	rm -rf "$extract_dir"
	mkdir -p "$extract_dir"

	# Extract Git commit from archive tarball root directory name
	local ARCHIVE_ROOT
	ARCHIVE_ROOT=$(tar -tzf "$archive_path" | head -1 | cut -d'/' -f1 2>/dev/null || echo "")
	local DETECTED_SHA=""
	if [ -n "$ARCHIVE_ROOT" ]; then
		DETECTED_SHA=$(echo "$ARCHIVE_ROOT" | awk -F'-' '{print $NF}' | cut -c1-7)
	fi

	tar -xzf "$archive_path" -C "$extract_dir" --strip-components=1

	# Copy VERSION file
	local BASE_VERSION="0.2.1"
	if [ -f "$extract_dir/VERSION" ]; then
		BASE_VERSION=$(tr -d '\r\n' <"$extract_dir/VERSION")
		cp "$extract_dir/VERSION" /app/VERSION 2>/dev/null || true
		cp "$extract_dir/VERSION" /app/backend/VERSION 2>/dev/null || true
	fi

	# Determine calculated version
	local CALCULATED_VERSION="$BASE_VERSION"
	if [ -n "$DETECTED_SHA" ]; then
		echo "$DETECTED_SHA" >/app/.git_commit 2>/dev/null || true
		echo "$DETECTED_SHA" >/app/backend/.git_commit 2>/dev/null || true
		export GIT_COMMIT="$DETECTED_SHA"
		export VITE_GIT_COMMIT="$DETECTED_SHA"
		if [[ "$BASE_VERSION" != *"-"* ]] && [[ "$BASE_VERSION" != *"b"* ]]; then
			CALCULATED_VERSION="${BASE_VERSION}-dev0+${DETECTED_SHA}"
		else
			CALCULATED_VERSION="${BASE_VERSION}+${DETECTED_SHA}"
		fi
	fi
	export APP_VERSION="$CALCULATED_VERSION"
	export VITE_APP_VERSION="$CALCULATED_VERSION"
	bashio::log.info "Resolved AegisBot Core Version: $CALCULATED_VERSION (Commit: ${DETECTED_SHA:-unknown})"

	# Install Backend
	bashio::log.info "Installing Backend..."
	if [ -d "$extract_dir/backend" ]; then
		# cp -R works for both initial (empty dest) and update (overwrite)
		cp -R "$extract_dir/backend/"* /app/backend/

		if [ -f "/app/backend/requirements.txt" ]; then
			bashio::log.info "Installing Python dependencies from requirements.txt..."
			pip3 install --no-cache-dir -r /app/backend/requirements.txt ||
				bashio::log.warning "Some Python dependencies failed to install"
		fi
	else
		bashio::log.error "Backend directory not found in repository!"
		return 1
	fi

	# Copy optional filters and hermes_plugin bundles when present
	if [ -d "$extract_dir/filters" ]; then
		mkdir -p /app/filters
		cp -R "$extract_dir/filters/." /app/filters/
	fi
	if [ -d "$extract_dir/hermes_plugin" ]; then
		mkdir -p /app/hermes_plugin
		cp -R "$extract_dir/hermes_plugin/." /app/hermes_plugin/
	fi

	# Build Frontend
	bashio::log.info "Building Frontend (this may take several minutes)..."
	if [ -d "$extract_dir/frontend" ]; then
		cd "$extract_dir/frontend" || return 1

		bashio::log.info "Running 'npm install' (with zero-token repo-template@v12 fallback)..."
		local helper_script="/usr/local/lib/aegisbot/install_frontend.sh"
		if [ ! -f "$helper_script" ]; then
			helper_script="$(dirname "${BASH_SOURCE[0]}")/install_frontend.sh"
		fi
		# shellcheck source=/dev/null
		. "$helper_script"
		if aegisbot_install_frontend_with_fallback "$extract_dir/frontend" "$github_token"; then
			bashio::log.info "Running 'npm run build' with VITE_BASE_PATH=./ VITE_APP_VERSION=$VITE_APP_VERSION..."
			if VITE_BASE_PATH="./" VITE_APP_VERSION="$CALCULATED_VERSION" VITE_GIT_COMMIT="$DETECTED_SHA" npm run build; then
				bashio::log.info "Frontend build successful. Installing..."
				if [ -d "dist" ]; then
					# Safety clear for updates
					rm -rf /app/frontend/*
					cp -R dist/* /app/frontend/
				else
					bashio::log.error "'dist' directory not found after build!"
					return 1
				fi
			else
				bashio::log.error "Frontend build failed!"
				return 1
			fi
		else
			bashio::log.error "npm install failed!"
			return 1
		fi
	else
		bashio::log.error "Frontend directory not found in repository!"
		return 1
	fi

	# Cleanup extraction dir
	cd / || return 1
	rm -rf "$extract_dir"
	return 0
}
