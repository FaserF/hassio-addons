#!/usr/bin/env bash
# Helper functions for Cevlon HDMI/DRM detection, Protection Mode checks, and user-facing notices.

cevlon_is_protected_mode() {
	if [ -n "${SUPERVISOR_TOKEN:-}" ] && command -v curl >/dev/null 2>&1 && command -v jq >/dev/null 2>&1; then
		local val
		val="$(curl -fsS --max-time 2 -H "Authorization: Bearer ${SUPERVISOR_TOKEN}" \
			"http://supervisor/addons/self/info" 2>/dev/null |
			jq -r 'if .data.protected == null then "unknown" else (.data.protected | tostring) end' 2>/dev/null || true)"
		if [ "$val" = "true" ] || [ "$val" = "false" ]; then
			printf '%s' "$val"
			return 0
		fi
	fi
	printf 'unknown'
}

cevlon_detect_drm_card() {
	local conn cname
	for conn in /sys/class/drm/card*-HDMI-*/status /sys/class/drm/card*-*/status; do
		[ -r "$conn" ] && [ "$(cat "$conn" 2>/dev/null || true)" = "connected" ] || continue
		cname="/dev/dri/$(basename "$(dirname "$conn")" | cut -d- -f1)"
		if (exec 3<>"$cname") 2>/dev/null; then
			printf '%s' "$cname"
			return 0
		fi
	done
	if (exec 3<>/dev/dri/card0) 2>/dev/null; then
		printf '/dev/dri/card0'
		return 0
	fi
	printf ''
}

cevlon_write_hdmi_notice() {
	local target=""
	if [ -w /dev/tty1 ]; then
		target="/dev/tty1"
	elif [ -w /dev/console ]; then
		target="/dev/console"
	fi
	[ -n "$target" ] || return 0
	{
		printf '\n=================================================================\n'
		printf '  CEVLON TV OS - NOTICE\n'
		printf '=================================================================\n'
		for line in "$@"; do
			printf '  %s\n' "$line"
		done
		printf '=================================================================\n\n'
	} >"$target" 2>/dev/null || true
}

cevlon_log_protection_notice() {
	local severity="$1" mode_desc="$2"
	local -a lines=(
		"Home Assistant Protection Mode is still ENABLED."
		"${mode_desc}"
		"To enable full HDMI TV OS output, VT/input access and DRM control:"
		"  1. Open Home Assistant -> Settings -> Apps (Add-ons) -> Cevlon"
		"  2. Disable 'Protection mode' on the Info tab"
		"  3. Restart the Cevlon add-on"
		"Optional: set 'hdmi_only: false' to run the Linux client headless without HDMI."
	)
	if [ "$severity" = "error" ]; then
		faserf_log_error "================================================================="
		for line in "${lines[@]}"; do faserf_log_error "$line"; done
		faserf_log_error "================================================================="
	else
		faserf_log_warn "================================================================="
		for line in "${lines[@]}"; do faserf_log_warn "$line"; done
		faserf_log_warn "================================================================="
	fi
	cevlon_write_hdmi_notice "${lines[@]}"
}

cevlon_ensure_addon_api_token() {
	local tok_file="${DATA_DIR:-/data}/.api_token"
	if [ ! -s "$tok_file" ]; then
		mkdir -p "${DATA_DIR:-/data}"
		if [ -s /share/media-hub/.api_token ]; then
			cp /share/media-hub/.api_token "$tok_file"
		elif [ -s /share/cevlon/.api_token ]; then
			cp /share/cevlon/.api_token "$tok_file"
		elif command -v python3 >/dev/null 2>&1; then
			python3 -c "import secrets; print(secrets.token_hex(32))" >"$tok_file"
		else head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n' >"$tok_file"; fi
		chmod 0600 "$tok_file"
	fi
	if [ -d /share ]; then
		mkdir -p /share/cevlon && cp "$tok_file" /share/cevlon/.api_token && chmod 0600 /share/cevlon/.api_token || true
	fi
	ADDON_API_TOKEN="$(tr -d '\r\n' <"$tok_file")"
	export ADDON_API_TOKEN
}

cevlon_write_bootstrap_json() {
	local out="$1" eff_hub_url="$2" eff_lang="$3" skip_oobe="$4"
	jq -n \
		--arg hub_url "$eff_hub_url" --arg hub_token "$HUB_TOKEN" \
		--arg ha_url "http://supervisor/core" --arg ha_token "${SUPERVISOR_TOKEN:-}" \
		--arg preset "$PRESET" --arg language "$eff_lang" --arg log_level "$FASERF_LOG_LEVEL" \
		--argjson skip_oobe "$skip_oobe" --argjson enable_cec "$ENABLE_CEC" \
		--argjson idle_sleep_minutes "$IDLE_SLEEP_MINUTES" \
		--argjson cast_only_mode "$CAST_ONLY_MODE" \
		--argjson enable_spotify_connect "$ENABLE_SPOTIFY_CONNECT" \
		--argjson enable_youtube_lounge "$ENABLE_YOUTUBE_LOUNGE" \
		--argjson enable_dlna_dmr "$ENABLE_DLNA_DMR" \
		--argjson enable_airplay "$ENABLE_AIRPLAY" \
		'{hub_url:$hub_url,hub_token:$hub_token,ha_url:$ha_url,ha_token:$ha_token,preset:$preset,language:$language,log_level:$log_level,skip_oobe:$skip_oobe,enable_cec:$enable_cec,idle_sleep_minutes:$idle_sleep_minutes,cast_only_mode:$cast_only_mode,enable_spotify_connect:$enable_spotify_connect,enable_youtube_lounge:$enable_youtube_lounge,enable_dlna_dmr:$enable_dlna_dmr,enable_airplay:$enable_airplay,allow_lan_companion:true}' \
		>"$out"
	chmod 0600 "$out"
}
