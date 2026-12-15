#!/usr/bin/with-contenv bashio
# shellcheck disable=SC1091,SC2155
# shellcheck shell=bash
# Shared Home Assistant custom integration installer/updater for FaserF Add-ons.
# Required variables before calling ha_addon_ensure_integration:
#   INTEGRATION_REPO   (e.g. "FaserF/ha-revera")
#   INTEGRATION_DOMAIN (e.g. "revera")
#   INTEGRATION_TITLE  (e.g. "Revera Media Hub")
#   ZIP_ASSET_NAME     (e.g. "revera.zip")
#   HA_CONFIG_ROOT     (e.g. "/homeassistant" or "/config")

ha_addon_version_gt() {
	test "$(printf '%s\n' "$@" | sort -V | head -n 1)" != "$1"
}

ha_addon_check_github_status() {
	local http_code="$1"
	local context="${2:-GitHub request}"

	case "$http_code" in
	000) bashio::log.warning "⚠️ $context: Connection timeout or unreachable network (HTTP 000)." ;;
	401) bashio::log.warning "⚠️ $context: Authentication failed (HTTP 401 Unauthorized)." ;;
	403) bashio::log.warning "⚠️ $context: Access forbidden or API rate limit exceeded (HTTP 403)." ;;
	404) bashio::log.warning "⚠️ $context: Resource not found (HTTP 404)." ;;
	429) bashio::log.warning "⚠️ $context: Too many requests / API rate limit exceeded (HTTP 429)." ;;
	500 | 502 | 503 | 504) bashio::log.warning "⚠️ $context: GitHub server error (HTTP $http_code)." ;;
	*) bashio::log.warning "⚠️ $context returned HTTP $http_code." ;;
	esac
}

ha_addon_install_integration() {
	local tag_name="$1"
	local is_update="$2"
	local integration_dir="${HA_CONFIG_ROOT}/custom_components/${INTEGRATION_DOMAIN}"
	local tmp_dir="/tmp/ha-${INTEGRATION_DOMAIN}_install"
	local tmp_zip="/tmp/${ZIP_ASSET_NAME}"

	bashio::log.info "Installing ${INTEGRATION_TITLE} integration (${tag_name:-default branch})..."
	rm -rf "$tmp_dir" "$tmp_zip"
	mkdir -p "$tmp_dir"

	local success="false"
	if [ -n "$tag_name" ]; then
		local zip_url="https://github.com/${INTEGRATION_REPO}/releases/download/${tag_name}/${ZIP_ASSET_NAME}"
		bashio::log.info "Downloading ${zip_url}..."
		local dl_code
		dl_code=$(curl -L -s --connect-timeout 10 --max-time 60 -w "%{http_code}" -o "$tmp_zip" "$zip_url" 2>/dev/null || echo "000")
		if [ "$dl_code" = "200" ] && [ -s "$tmp_zip" ]; then
			mkdir -p "${tmp_dir}/custom_components/${INTEGRATION_DOMAIN}"
			if unzip -q "$tmp_zip" -d "${tmp_dir}/custom_components/${INTEGRATION_DOMAIN}"; then
				success="true"
			else
				bashio::log.error "❌ Failed to unzip ${ZIP_ASSET_NAME}."
			fi
			rm -f "$tmp_zip"
		else
			ha_addon_check_github_status "$dl_code" "Release download"
			rm -f "$tmp_zip"
		fi
	else
		if git clone --depth 1 "https://github.com/${INTEGRATION_REPO}.git" "$tmp_dir" >/dev/null 2>&1; then
			success="true"
		else
			bashio::log.error "❌ Failed to clone ${INTEGRATION_REPO}."
		fi
	fi

	if [ "$success" = "true" ] && [ -d "${tmp_dir}/custom_components/${INTEGRATION_DOMAIN}" ]; then
		rm -rf "$integration_dir"
		mkdir -p "${HA_CONFIG_ROOT}/custom_components"
		cp -Rf "${tmp_dir}/custom_components/${INTEGRATION_DOMAIN}" "${HA_CONFIG_ROOT}/custom_components/"
		if [ -d "$integration_dir" ]; then
			bashio::log.info "✅ ${INTEGRATION_TITLE} integration installed at ${integration_dir}"
			local msg title
			if [ "$is_update" = "true" ]; then
				title="${INTEGRATION_TITLE} Integration Updated"
				msg="The ${INTEGRATION_TITLE} integration has been updated to ${tag_name}. Please restart Home Assistant."
			else
				title="${INTEGRATION_TITLE} Integration Installed"
				msg="The ${INTEGRATION_TITLE} integration has been installed. Please restart Home Assistant."
			fi
			bashio::log.warning "RESTART HOME ASSISTANT to load the changes!"
			if [ -n "${SUPERVISOR_TOKEN:-}" ]; then
				curl -s -X POST \
					-H "Authorization: Bearer ${SUPERVISOR_TOKEN}" \
					-H "Content-Type: application/json" \
					-d "{\"title\": \"${title}\", \"message\": \"${msg}\", \"notification_id\": \"${INTEGRATION_DOMAIN}_restart_required\"}" \
					http://supervisor/core/api/services/persistent_notification/create >/dev/null || true
			fi
		fi
	fi
	rm -rf "$tmp_dir"
}

ha_addon_ensure_integration() {
	local integration_dir="${HA_CONFIG_ROOT}/custom_components/${INTEGRATION_DOMAIN}"
	local addon_info slug name version channel="stable"

	addon_info=$(curl -s -f -H "Authorization: Bearer ${SUPERVISOR_TOKEN:-}" http://supervisor/addons/self/info || echo "{}")
	slug=$(echo "$addon_info" | jq -r '.data.slug // empty' 2>/dev/null || echo "")
	name=$(echo "$addon_info" | jq -r '.data.name // empty' 2>/dev/null || echo "")
	version=$(echo "$addon_info" | jq -r '.data.version // empty' 2>/dev/null || echo "")
	export ADDON_VERSION="${version}" APP_VERSION="${version}" ADDON_SLUG="${slug}" APP_SLUG="${slug}"

	if [[ "${slug}" == *"edge"* ]] || [[ "${name,,}" == *"edge"* ]] || [[ "${version}" == *"dev"* ]] || [[ "${version}" == *"git"* ]]; then
		channel="edge"
	fi

	if [ "${AUTO_INSTALL_INTEGRATION:-true}" = "false" ]; then
		bashio::log.info "Auto-installing/updating ${INTEGRATION_TITLE} integration is disabled."
		return 0
	fi

	local curl_auth=()
	if [ -n "${GITHUB_TOKEN:-}" ] && [ "${GITHUB_TOKEN}" != "null" ]; then
		curl_auth=("-H" "Authorization: Bearer ${GITHUB_TOKEN}")
	fi

	local rel_json="[]" rel_code
	rel_code=$(curl -s --connect-timeout 5 --max-time 15 -w "%{http_code}" "${curl_auth[@]}" -A "HomeAssistant-Addon" -o "/tmp/${INTEGRATION_DOMAIN}_releases.json" "https://api.github.com/repos/${INTEGRATION_REPO}/releases" 2>/dev/null || echo "000")
	if [ "$rel_code" = "200" ] && [ -s "/tmp/${INTEGRATION_DOMAIN}_releases.json" ]; then
		rel_json=$(cat "/tmp/${INTEGRATION_DOMAIN}_releases.json")
	else
		ha_addon_check_github_status "$rel_code" "Releases check"
	fi
	rm -f "/tmp/${INTEGRATION_DOMAIN}_releases.json"

	local target_tag=""
	if [ "$rel_json" != "[]" ]; then
		if [ "$channel" = "edge" ]; then
			target_tag=$(echo "$rel_json" | jq -r '.[0].tag_name // empty')
		else
			target_tag=$(echo "$rel_json" | jq -r 'map(select(.prerelease == false)) | .[0].tag_name // empty')
			[ -z "$target_tag" ] && target_tag=$(echo "$rel_json" | jq -r '.[0].tag_name // empty')
		fi
	fi

	if [ ! -d "$integration_dir" ]; then
		if [ -n "$target_tag" ]; then
			ha_addon_install_integration "$target_tag" "false"
		elif [ "$rel_code" = "000" ]; then
			bashio::log.warning "⚠️ Network unavailable during boot. Skipping ${INTEGRATION_TITLE} integration auto-install."
		else
			ha_addon_install_integration "" "false"
		fi
		return 0
	fi

	local current_version
	local is_owner="false"
	if [ -f "${integration_dir}/manifest.json" ]; then
		if jq -e --arg owner "${INTEGRATION_OWNER:-@FaserF}" --arg repo "${INTEGRATION_REPO}" \
			'((.codeowners // []) | contains([$owner])) or ((.documentation // "") | contains("FaserF")) or ((.issue_tracker // "") | contains($repo))' \
			"${integration_dir}/manifest.json" >/dev/null 2>&1; then
			is_owner="true"
		fi
	fi
	if [ "$is_owner" != "true" ]; then
		if [ -z "$target_tag" ] && [ "$rel_code" = "000" ]; then
			bashio::log.warning "⚠️ Existing ${INTEGRATION_TITLE} integration could not be verified offline. Skipping overwrite."
			return 0
		fi
		bashio::log.warning "⚠️ Existing ${INTEGRATION_TITLE} integration at ${integration_dir} does not match ${INTEGRATION_REPO}. Overwriting..."
		ha_addon_install_integration "$target_tag" "true"
		return 0
	fi
	current_version=$(jq -r '.version // "0.0.0"' "${integration_dir}/manifest.json" 2>/dev/null || echo "0.0.0")
	export INTEGRATION_VERSION="${current_version}"
	if [ -n "$target_tag" ]; then
		local curr="${current_version#v}" targ="${target_tag#v}"
		if [ "$curr" != "$targ" ] && ha_addon_version_gt "$targ" "$curr"; then
			bashio::log.info "Updating ${INTEGRATION_TITLE} integration from ${curr} to ${targ}..."
			ha_addon_install_integration "$target_tag" "true"
		fi
	fi
}
