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
