#!/usr/bin/env bash
# Helper functions for Cevlon HDMI/DRM detection, OOM diagnostics, status JSON, and notices.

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
	local drm_dir="${CEVLON_DRM_CLASS_DIR:-/sys/class/drm}"
	local dri_dir="${CEVLON_DRI_DIR:-/dev/dri}"
	local conn cname
	for conn in "${drm_dir}"/card*-HDMI-*/status "${drm_dir}"/card*-*/status; do
		if [ ! -r "$conn" ] || [ "$(cat "$conn" 2>/dev/null || true)" != "connected" ]; then continue; fi
		cname="${dri_dir}/$(basename "$(dirname "$conn")" | cut -d- -f1)"
		if (exec 3<>"$cname") 2>/dev/null; then
			printf '%s' "$cname"
			return 0
		fi
	done
	if (exec 3<>"${dri_dir}/card0") 2>/dev/null; then
		printf '%s' "${dri_dir}/card0"
		return 0
	fi
	printf ''
}

cevlon_mem_snapshot() {
	local meminfo="${CEVLON_MEMINFO_PATH:-/proc/meminfo}"
	local cgroup_events="${CEVLON_CGROUP_EVENTS_PATH:-/sys/fs/cgroup/memory.events}"
	local mem_avail_mb="-1" swap_free_mb="-1" oom_kills="-1"
	if [ -r "$meminfo" ]; then
		mem_avail_mb="$(awk '/^MemAvailable:/ {print int($2/1024); f=1; exit} END {if (!f) print -1}' "$meminfo" 2>/dev/null || printf '%s' '-1')"
		swap_free_mb="$(awk '/^SwapFree:/ {print int($2/1024); f=1; exit} END {if (!f) print -1}' "$meminfo" 2>/dev/null || printf '%s' '-1')"
	fi
	if [ -r "$cgroup_events" ]; then
		oom_kills="$(awk '/^oom_kill / {print $2; f=1; exit} END {if (!f) print -1}' "$cgroup_events" 2>/dev/null || printf '%s' '-1')"
	fi
	[[ "$mem_avail_mb" =~ ^-?[0-9]+$ ]] || mem_avail_mb="-1"
	[[ "$swap_free_mb" =~ ^-?[0-9]+$ ]] || swap_free_mb="-1"
	[[ "$oom_kills" =~ ^-?[0-9]+$ ]] || oom_kills="-1"
	printf '%s %s %s\n' "$mem_avail_mb" "$swap_free_mb" "$oom_kills"
}

cevlon_check_oom_event() {
	local exit_code="${1:-0}" prev_oom="${2:--1}"
	local mem_avail_mb="-1" swap_free_mb="-1" oom_kills="-1" oom_delta=0
	read -r mem_avail_mb swap_free_mb oom_kills < <(cevlon_mem_snapshot)
	[[ "$exit_code" =~ ^[0-9]+$ ]] || exit_code=0
	if [[ "$oom_kills" =~ ^[0-9]+$ ]] && [[ "$prev_oom" =~ ^[0-9]+$ ]] && [ "$oom_kills" -gt "$prev_oom" ]; then
		oom_delta=$((oom_kills - prev_oom))
	fi
	local reasons="" dmesg_hits=""
	[ "$exit_code" -eq 137 ] && reasons="exit_137"
	if [ "$oom_delta" -gt 0 ]; then
		reasons="${reasons:+${reasons},}cgroup_oom_delta(+${oom_delta})"
	fi
	if command -v dmesg >/dev/null 2>&1; then
		dmesg_hits="$(dmesg 2>/dev/null | tail -n 200 | grep -iE 'Out of memory|oom-kill|Killed process' | tail -n 3 || true)"
		[ -n "$dmesg_hits" ] && reasons="${reasons:+${reasons},}dmesg_oom"
	fi
	if [ -n "$reasons" ]; then
		faserf_log_error "OOM event detected: exit_code=${exit_code} reasons=${reasons} mem_avail_mb=${mem_avail_mb} swap_free_mb=${swap_free_mb} oom_kill_count=${oom_kills} oom_delta=${oom_delta} hint=\"Check max_heap_mb, host RAM headroom, and running add-ons.\""
		if [ -n "$dmesg_hits" ]; then
			local dline
			while IFS= read -r dline; do
				[ -n "$dline" ] && faserf_log_error "[dmesg] ${dline}"
			done <<<"$dmesg_hits"
		fi
		return 0
	fi
	return 1
}

cevlon_classify_tv_exit() {
	local exit_code="${1:-0}" oom_detected="${2:-false}" dri_ok="${3:-false}" protected_mode="${4:-unknown}"
	[[ "$exit_code" =~ ^[0-9]+$ ]] || exit_code=1
	if [ "$oom_detected" = "true" ] || [ "$exit_code" -eq 137 ]; then
		printf 'oom_killed'
	elif [ "$exit_code" -eq 0 ] || [ "$exit_code" -eq 143 ]; then
		printf 'clean_stop'
	elif [ "$dri_ok" != "true" ] || [ "$protected_mode" = "true" ]; then
		printf 'drm_or_seat_error'
	elif [ "$exit_code" -gt 128 ]; then
		printf 'signal'
	else
		printf 'compositor_crash'
	fi
}

cevlon_log_hdmi_diagnostics() {
	local dri_card="${1:-none}" dri_ok="${2:-false}" tty0_ok="${3:-false}"
	local protected_mode="${4:-unknown}" libseat_backend="${5:-unknown}" cec_status="${6:-unknown}"
	local drm_dir="${CEVLON_DRM_CLASS_DIR:-/sys/class/drm}"
	local dri_dir="${CEVLON_DRI_DIR:-/dev/dri}"
	local mem_avail_mb="-1" swap_free_mb="-1" oom_kills="-1"
	read -r mem_avail_mb swap_free_mb oom_kills < <(cevlon_mem_snapshot)
	local tty1_state="missing"
	if [ -e /dev/tty1 ]; then
		if [ -r /dev/tty1 ] && [ -w /dev/tty1 ]; then
			tty1_state="rw"
		elif [ -w /dev/tty1 ]; then
			tty1_state="w"
		else tty1_state="ro"; fi
	fi
	faserf_log_info "HDMI diagnostics: dri_card=${dri_card:-none} dri_ok=${dri_ok} protected=${protected_mode} libseat=${libseat_backend} tty0=${tty0_ok} tty1=${tty1_state} WLR_DRM_DEVICES=${WLR_DRM_DEVICES:-unset} WLR_BACKENDS=${WLR_BACKENDS:-auto} cec=${cec_status} mem_avail_mb=${mem_avail_mb} swap_free_mb=${swap_free_mb} oom_kill_count=${oom_kills}"
	local conn conn_dir conn_name c_status c_mode
	for conn in "${drm_dir}"/card*-*/status; do
		[ -r "$conn" ] || continue
		conn_dir="$(dirname "$conn")"
		conn_name="$(basename "$conn_dir")"
		c_status="$(tr -d '\r\n' <"$conn" 2>/dev/null || printf 'unknown')"
		c_mode="none"
		if [ -r "${conn_dir}/mode" ]; then
			c_mode="$(head -n 1 "${conn_dir}/mode" 2>/dev/null || printf 'none')"
		elif [ -r "${conn_dir}/modes" ]; then
			c_mode="$(head -n 1 "${conn_dir}/modes" 2>/dev/null || printf 'none')"
		fi
		faserf_log_info "DRM connector ${conn_name}: status=${c_status} mode=${c_mode:-none}"
	done
	local dri_perms
	dri_perms="$(stat -c '%A %U:%G %n' "${dri_dir}"/* 2>/dev/null | tr '\n' ';' || true)"
	faserf_log_info "DRI devices: ${dri_perms:-none}"
}

cevlon_write_hdmi_status_json() {
	local state="${1:-unknown}" exit_code="${2:-}" oom_detected="${3:-false}"
	local drm_card="${4:-}" restart_count="${5:-0}" last_error="${6:-}"
	local status_file="${CEVLON_HDMI_STATUS_FILE:-/data/cevlon/hdmi-status.json}"
	local drm_dir="${CEVLON_DRM_CLASS_DIR:-/sys/class/drm}"
	command -v jq >/dev/null 2>&1 || return 0

	local mem_avail_mb="-1" swap_free_mb="-1" _oom_kills="-1"
	read -r mem_avail_mb swap_free_mb _oom_kills < <(cevlon_mem_snapshot)
	local oom_json="false"
	[ "$oom_detected" = "true" ] && oom_json="true"
	local exit_json="null"
	[[ "$exit_code" =~ ^-?[0-9]+$ ]] && exit_json="$exit_code"
	[[ "$restart_count" =~ ^[0-9]+$ ]] || restart_count=0

	local conns_json="[]" conn c_name c_status
	for conn in "${drm_dir}"/card*-HDMI-*/status; do
		[ -r "$conn" ] || continue
		c_name="$(basename "$(dirname "$conn")")"
		c_status="$(tr -d '\r\n' <"$conn" 2>/dev/null || printf 'unknown')"
		conns_json="$(jq -c --arg c "$c_name" --arg s "$c_status" '. + [{connector:$c,status:$s}]' <<<"$conns_json")"
	done

	local status_dir tmp_file updated_at
	status_dir="$(dirname "$status_file")"
	mkdir -p "$status_dir"
	updated_at="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
	tmp_file="$(mktemp "${status_dir}/.hdmi-status.json.XXXXXX")"
	if jq -n \
		--arg state "$state" \
		--argjson last_exit_code "$exit_json" \
		--argjson oom_detected "$oom_json" \
		--arg drm_card "$drm_card" \
		--argjson hdmi_connectors "$conns_json" \
		--argjson mem_avail_mb "$mem_avail_mb" \
		--argjson swap_free_mb "$swap_free_mb" \
		--argjson restart_count "$restart_count" \
		--arg last_error "$last_error" \
		--arg updated_at "$updated_at" \
		'{state:$state,last_exit_code:$last_exit_code,oom_detected:$oom_detected,drm_card:$drm_card,hdmi_connectors:$hdmi_connectors,mem_avail_mb:$mem_avail_mb,swap_free_mb:$swap_free_mb,restart_count:$restart_count,last_error:$last_error,updated_at:$updated_at}' \
		>"$tmp_file"; then
		chmod 0644 "$tmp_file"
		mv -f "$tmp_file" "$status_file"
	else
		rm -f "$tmp_file"
		return 1
	fi
}

cevlon_log_recent_tv_tail() {
	local lines="${1:-30}"
	local log_file="${FASERF_LOG_FILE:-/data/cevlon/logs/cevlon.log}"
	[ -r "$log_file" ] && [ -s "$log_file" ] || return 0
	local tail_out line
	tail_out="$(tail -n "$lines" "$log_file" 2>/dev/null || true)"
	[ -n "$tail_out" ] || return 0
	faserf_log_error "--- Recent Cevlon log tail (last ${lines} lines from ${log_file}) ---"
	while IFS= read -r line; do
		faserf_log_error "[tail] ${line}"
	done <<<"$tail_out"
	faserf_log_error "--- End of recent Cevlon log tail ---"
}

cevlon_backoff_delay() {
	case "${1:-1}" in
	1) printf '5' ;;
	2) printf '15' ;;
	3) printf '30' ;;
	4) printf '60' ;;
	*) printf '120' ;;
	esac
}

cevlon_tv_crash_notice() {
	local reason="$1" exit_code="$2" mem_avail_mb="$3" swap_free_mb="$4" action_msg="$5"
	local -a lines=(
		"TV OS exited unexpectedly (reason=${reason}, code=${exit_code})."
		"Host memory at exit: MemAvailable=${mem_avail_mb} MiB, SwapFree=${swap_free_mb} MiB."
		"${action_msg}"
		"Recovery: check add-on logs, lower max_heap_mb, or free host RAM/add-ons."
	)
	cevlon_write_hdmi_notice "${lines[@]}"
}

cevlon_detect_cec_status() {
	local enable_cec="${1:-false}"
	if [ "$enable_cec" != "true" ]; then
		printf 'disabled'
	elif compgen -G "/dev/cec*" >/dev/null; then
		local -a cec_devs=(/dev/cec*)
		printf 'native:%s' "${cec_devs[0]}"
	elif compgen -G "/dev/ttyACM*" >/dev/null && command -v cec-client >/dev/null 2>&1; then
		printf 'usb-cec'
	else
		printf 'software-bridge'
	fi
}

cevlon_handle_tv_exit() {
	local tv_rc="$1" uptime_s="$2" prev_oom="$3" dri_ok="$4" protected_mode="$5" drm_card="$6"
	local enable_hub="$7" max_restarts="$8" now_ts="$9"
	local oom_detected="false" tv_reason mem_avail swap_free _oom_now last_err delay_s st_name
	TV_HANDLE_ACTION="continue"
	# shellcheck disable=SC2034
	TV_PENDING_RESTART_AT=0

	if [ "$tv_rc" -eq 0 ] || [ "$tv_rc" -eq 143 ]; then
		faserf_log_info "Cevlon TV OS stopped cleanly (code=${tv_rc}, uptime=${uptime_s}s)"
		cevlon_write_hdmi_status_json "stopped" "$tv_rc" "false" "$drm_card" "$TV_RESTART_COUNT" "" || true
		[ "$enable_hub" != "true" ] && TV_HANDLE_ACTION="exit"
		return 0
	fi
	cevlon_check_oom_event "$tv_rc" "$prev_oom" && oom_detected="true"
	tv_reason="$(cevlon_classify_tv_exit "$tv_rc" "$oom_detected" "$dri_ok" "$protected_mode")"
	read -r mem_avail swap_free _oom_now < <(cevlon_mem_snapshot)
	faserf_log_error "Cevlon TV OS exited unexpectedly (reason=${tv_reason}, code=${tv_rc}, oom=${oom_detected}, uptime=${uptime_s}s, restart=${TV_RESTART_COUNT}/${max_restarts}, mem_avail_mb=${mem_avail}, swap_free_mb=${swap_free})"
	cevlon_log_recent_tv_tail 30
	TV_RESTART_COUNT=$((TV_RESTART_COUNT + 1))
	last_err="${tv_reason}:exit_${tv_rc}"
	if [ "$TV_RESTART_COUNT" -gt "$max_restarts" ]; then
		cevlon_tv_crash_notice "$tv_reason" "$tv_rc" "$mem_avail" "$swap_free" "Max restart attempts (${max_restarts}) exhausted; TV OS halted."
		if [ "$enable_hub" = "true" ]; then
			faserf_log_error "Entering safe Hub-only degraded mode after ${max_restarts} consecutive TV OS failures."
			cevlon_write_hdmi_status_json "degraded_hub_only" "$tv_rc" "$oom_detected" "$drm_card" "$TV_RESTART_COUNT" "$last_err" || true
			# shellcheck disable=SC2034
			TV_DEGRADED_HUB_ONLY=1
		else
			cevlon_write_hdmi_status_json "failed" "$tv_rc" "$oom_detected" "$drm_card" "$TV_RESTART_COUNT" "$last_err" || true
			# shellcheck disable=SC2034
			TV_HANDLE_ACTION="exit"
		fi
		return 0
	fi
	delay_s="$(cevlon_backoff_delay "$TV_RESTART_COUNT")"
	st_name="restarting"
	[ "$oom_detected" = "true" ] && st_name="oom_killed"
	cevlon_tv_crash_notice "$tv_reason" "$tv_rc" "$mem_avail" "$swap_free" "Restart ${TV_RESTART_COUNT}/${max_restarts} scheduled in ${delay_s}s."
	cevlon_write_hdmi_status_json "$st_name" "$tv_rc" "$oom_detected" "$drm_card" "$TV_RESTART_COUNT" "$last_err" || true
	TV_PENDING_RESTART_AT=$((now_ts + delay_s))
	faserf_log_warn "Scheduling Cevlon TV OS restart ${TV_RESTART_COUNT}/${max_restarts} in ${delay_s}s (reason=${tv_reason})"
}

cevlon_tv_restart_ready() {
	local now_ts="$1" drm_card="$2" restart_count="$3"
	local mem_avail _swap_free _oom_now
	read -r mem_avail _swap_free _oom_now < <(cevlon_mem_snapshot)
	if [ "$mem_avail" -ge 0 ] && [ "$mem_avail" -lt 256 ]; then
		TV_PENDING_RESTART_AT=$((now_ts + 30))
		faserf_log_warn "Deferring TV OS restart: MemAvailable=${mem_avail} MiB (<256 MiB threshold); retrying in 30s to avoid OOM storm."
		cevlon_write_hdmi_status_json "degraded" "" "true" "$drm_card" "$restart_count" "deferred_low_memory:${mem_avail}MiB" || true
		return 1
	fi
	# shellcheck disable=SC2034
	TV_PENDING_RESTART_AT=0
	return 0
}

cevlon_export_hub_env() {
	local opt_reader="$1"
	HUB_ENABLE_MEDIA="$("$opt_reader" enable_media "true")"
	HUB_ENABLE_HERMES="$("$opt_reader" enable_hermes "true")"
	HUB_ENABLE_WEBHOOKS="$("$opt_reader" enable_webhooks "true")"
	HUB_ENABLE_CALLS="$("$opt_reader" enable_calls "true")"
	HUB_ENABLE_FINANCE="$("$opt_reader" enable_finance "false")"
	HUB_ENABLE_OCR="$("$opt_reader" enable_ocr "false")"
	HUB_ENABLE_SHOP="$("$opt_reader" enable_shop "false")"
	SWITCHCRAFT_ENABLED="$("$opt_reader" enable_switchcraft "false")"
	MORPHE_ENABLED="$("$opt_reader" enable_morphe "false")"
	NEXSCORE_ENABLED="$("$opt_reader" enable_nexscore "false")"
	HUB_UPSTREAM_URL="$("$opt_reader" upstream_hub_url "")"
	TELEGRAM_BOT_TOKEN="$("$opt_reader" telegram_bot_token "")"
	TELEGRAM_ALLOWED_USER_ID="$("$opt_reader" telegram_allowed_user_id "")"
	export HUB_ENABLE_MEDIA HUB_ENABLE_HERMES HUB_ENABLE_WEBHOOKS HUB_ENABLE_CALLS HUB_ENABLE_FINANCE HUB_ENABLE_OCR HUB_ENABLE_SHOP SWITCHCRAFT_ENABLED MORPHE_ENABLED NEXSCORE_ENABLED HUB_UPSTREAM_URL TELEGRAM_BOT_TOKEN TELEGRAM_ALLOWED_USER_ID
	export LOG_LEVEL="$FASERF_LOG_LEVEL"
	case "${FASERF_LOG_LEVEL,,}" in trace | debug) export HTTPX_LOG_LEVEL="DEBUG" ;; *) export HTTPX_LOG_LEVEL="WARNING" ;; esac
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
		if mkdir -p /share/cevlon && cp "$tok_file" /share/cevlon/.api_token; then chmod 0600 /share/cevlon/.api_token || true; fi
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
		--argjson skip_oobe "$skip_oobe" --argjson enable_cec "${ENABLE_CEC:-true}" \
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
