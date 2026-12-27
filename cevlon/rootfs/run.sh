#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Unified Home Assistant OS add-on entrypoint: Cevlon Hub (:8198) + optional Wayland HDMI TV OS (:8765).
set -euo pipefail

OPTIONS_FILE="/data/options.json"
BOOTSTRAP_FILE="/etc/cevlon/bootstrap.json"
LOG_LIB="/usr/local/lib/faserf/faserf-log.sh"
mkdir -p /etc/cevlon /data/cevlon /data/cevlon/logs

export FASERF_OPTIONS_FILE="$OPTIONS_FILE"
export FASERF_LOG_FILE="${FASERF_LOG_FILE:-/data/cevlon/logs/cevlon.log}"
if [ -r "$LOG_LIB" ]; then
	# shellcheck disable=SC1090
	source "$LOG_LIB"
	faserf_log_init "cevlon"
else
	FASERF_LOG_LEVEL="${LOG_LEVEL:-info}"
	if [ -r "$OPTIONS_FILE" ] && command -v jq >/dev/null 2>&1; then
		_opt_lvl="$(jq -r 'if .log_level != null and (.log_level | tostring) != "" then (.log_level | tostring) else "" end' "$OPTIONS_FILE" 2>/dev/null || true)"
		[ -n "$_opt_lvl" ] && FASERF_LOG_LEVEL="$_opt_lvl"
	fi
	faserf_log_debug() { case "${FASERF_LOG_LEVEL,,}" in trace | debug) printf '%s [cevlon][DEBUG] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" ;; esac }
	faserf_log_info() { printf '%s [cevlon][INFO] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*"; }
	faserf_log_warn() { printf '%s [cevlon][WARNING] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >&2; }
	faserf_log_error() { printf '%s [cevlon][ERROR] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >&2; }
	faserf_select_seat_backend() {
		if [ -n "${LIBSEAT_BACKEND:-}" ]; then
			printf '%s' "$LIBSEAT_BACKEND"
		elif [ -S /run/seatd.sock ]; then
			printf 'seatd'
		elif [ -d /run/systemd/seats ] && [ -n "$(ls -A /run/systemd/seats 2>/dev/null || true)" ]; then
			printf 'logind'
		elif (exec 3<>/dev/tty0) 2>/dev/null; then
			printf 'builtin'
		else printf 'noop'; fi
	}
fi

read_opt() {
	local key="$1"
	local fallback="$2"
	if [ -r "$OPTIONS_FILE" ]; then
		jq -r --arg k "$key" --arg d "$fallback" 'if .[$k] == null then $d else (.[$k] | tostring) end' "$OPTIONS_FILE"
	else
		printf '%s' "$fallback"
	fi
}

ENABLE_HUB="$(read_opt enable_hub "true")"
ENABLE_TV_OS="$(read_opt enable_tv_os "true")"
HUB_URL="$(read_opt hub_url "")"
HUB_TOKEN="$(read_opt hub_token "")"
PRESET="$(read_opt preset "default")"
HDMI_ONLY="$(read_opt hdmi_only "true")"
MAX_HEAP_MB="$(read_opt max_heap_mb "384")"
COMPANION_PORT="$(read_opt companion_port "8765")"
LANGUAGE="$(read_opt language "auto")"
ENABLE_OOBE="$(read_opt enable_oobe "false")"
ENABLE_CEC="$(read_opt enable_cec "true")"
IDLE_SLEEP_MINUTES="$(read_opt idle_sleep_minutes "5")"

if [ "$ENABLE_HUB" != "true" ] && [ "$ENABLE_TV_OS" != "true" ]; then
	faserf_log_error "Both enable_hub and enable_tv_os are false; nothing to run."
	exit 1
fi

HUB_PID=""
TV_PID=""
PW_PID=""
WP_PID=""
SHUTTING_DOWN=0

cleanup() {
	[ "$SHUTTING_DOWN" -eq 1 ] && return 0
	SHUTTING_DOWN=1
	faserf_log_info "Stopping Cevlon services..."
	for pid in "$TV_PID" "$HUB_PID" "$WP_PID" "$PW_PID"; do
		if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
			kill -TERM "$pid" 2>/dev/null || true
		fi
	done
	for pid in "$TV_PID" "$HUB_PID" "$WP_PID" "$PW_PID"; do
		[ -n "$pid" ] && wait "$pid" 2>/dev/null || true
	done
}
trap cleanup SIGTERM SIGINT EXIT

start_hub() {
	export HUB_HOST="${HUB_HOST:-0.0.0.0}"
	export HUB_PORT="${HUB_PORT:-8198}"
	export HUB_STATIC_DIR="${HUB_STATIC_DIR:-/srv/web/dist}"
	export DATA_DIR="${DATA_DIR:-/data}"
	export HUB_ENABLE_MEDIA="$(read_opt enable_media "true")"
	export HUB_ENABLE_HERMES="$(read_opt enable_hermes "true")"
	export HUB_ENABLE_WEBHOOKS="$(read_opt enable_webhooks "true")"
	export HUB_ENABLE_CALLS="$(read_opt enable_calls "true")"
	export HUB_ENABLE_FINANCE="$(read_opt enable_finance "false")"
	export HUB_ENABLE_OCR="$(read_opt enable_ocr "false")"
	export HUB_ENABLE_SHOP="$(read_opt enable_shop "false")"
	export UPSTREAM_HUB_URL="$(read_opt upstream_hub_url "")"
	export TELEGRAM_BOT_TOKEN="$(read_opt telegram_bot_token "")"
	export TELEGRAM_ALLOWED_USER_ID="$(read_opt telegram_allowed_user_id "")"
	export LOG_LEVEL="$FASERF_LOG_LEVEL"

	faserf_log_info "Starting Cevlon Hub on ${HUB_HOST}:${HUB_PORT} (static=${HUB_STATIC_DIR}, data=${DATA_DIR})"
	(
		cd /srv
		exec python3 -m server.entrypoint
	) 2>&1 | tee -a "$FASERF_LOG_FILE" &
	HUB_PID=$!
}

start_tv_os() {
	local eff_hub_url="$HUB_URL"
	if [ -z "$eff_hub_url" ] && [ "$ENABLE_HUB" = "true" ]; then
		eff_hub_url="http://127.0.0.1:${HUB_PORT:-8198}"
	fi
	local skip_oobe="true"
	[ "$ENABLE_OOBE" = "true" ] && skip_oobe="false"
	local eff_lang="$LANGUAGE"
	[ "$eff_lang" = "auto" ] && eff_lang=""

	jq -n \
		--arg hub_url "$eff_hub_url" \
		--arg hub_token "$HUB_TOKEN" \
		--arg ha_url "http://supervisor/core" \
		--arg ha_token "${SUPERVISOR_TOKEN:-}" \
		--arg preset "$PRESET" \
		--arg language "$eff_lang" \
		--arg log_level "$FASERF_LOG_LEVEL" \
		--argjson skip_oobe "$skip_oobe" \
		--argjson enable_cec "$ENABLE_CEC" \
		--argjson idle_sleep_minutes "$IDLE_SLEEP_MINUTES" \
		'{
			hub_url: $hub_url,
			hub_token: $hub_token,
			ha_url: $ha_url,
			ha_token: $ha_token,
			preset: $preset,
			language: $language,
			log_level: $log_level,
			skip_oobe: $skip_oobe,
			enable_cec: $enable_cec,
			idle_sleep_minutes: $idle_sleep_minutes,
			allow_lan_companion: true
		}' >"$BOOTSTRAP_FILE"
	chmod 0600 "$BOOTSTRAP_FILE"

	export XDG_RUNTIME_DIR="${XDG_RUNTIME_DIR:-/tmp/xdg-cevlon}"
	mkdir -p "$XDG_RUNTIME_DIR"
	chmod 0700 "$XDG_RUNTIME_DIR"
	export SKIKO_RENDER_API=OPENGL
	export LIBVA_DRIVER_NAME=iHD
	export JAVA_TOOL_OPTIONS="-Xmx${MAX_HEAP_MB}m -XX:+UseCompactObjectHeaders"
	export _JAVA_AWT_WM_NONREPARENTING=1
	export WLR_RENDERER_ALLOW_SOFTWARE=1
	export WLR_LIBINPUT_NO_DEVICES=1
	export CEVLON_LOG_LEVEL="$FASERF_LOG_LEVEL"
	export CEVLON_ENABLE_CEC="$ENABLE_CEC"
	export CEVLON_IDLE_SLEEP_MINUTES="$IDLE_SLEEP_MINUTES"
	export CEVLON_IMAGE_MODE=0

	local dri_ok="false" tty0_ok="false" cec_status="disabled"
	(exec 3<>/dev/dri/card0) 2>/dev/null && dri_ok="true"
	(exec 3<>/dev/tty0) 2>/dev/null && tty0_ok="true"
	if [ "$ENABLE_CEC" = "true" ]; then
		if compgen -G "/dev/cec*" >/dev/null; then
			cec_status="native:$(ls /dev/cec* 2>/dev/null | head -n 1)"
		elif compgen -G "/dev/ttyACM*" >/dev/null && command -v cec-client >/dev/null 2>&1; then
			cec_status="usb-cec"
		else
			cec_status="software-bridge"
		fi
	fi

	for conn in /sys/class/drm/card*-HDMI-*/status; do
		[ -r "$conn" ] || continue
		faserf_log_info "DRM $(basename "$(dirname "$conn")"): $(cat "$conn")"
	done

	export LIBSEAT_BACKEND="$(faserf_select_seat_backend)"
	if [ "$dri_ok" = "true" ]; then
		export WLR_DRM_DEVICES="${WLR_DRM_DEVICES:-/dev/dri/card0}"
		if [ "$LIBSEAT_BACKEND" = "noop" ]; then
			export WLR_BACKENDS="${WLR_BACKENDS:-drm}"
			faserf_log_info "tty0 unavailable; using libseat=noop with direct DRM on ${WLR_DRM_DEVICES}"
		fi
	else
		faserf_log_warn "/dev/dri/card0 inaccessible (check Protection Mode OFF & video access); using headless Wayland"
		export WLR_BACKENDS=headless
	fi

	if [ ! -x /usr/bin/cevlon-launcher ]; then
		faserf_log_error "/usr/bin/cevlon-launcher is not installed in image"
		return 1
	fi

	if command -v pipewire >/dev/null 2>&1 && [ -d /dev/snd ]; then
		pipewire >/dev/null 2>&1 &
		PW_PID=$!
		sleep 0.4
		if command -v wireplumber >/dev/null 2>&1; then
			wireplumber >/dev/null 2>&1 &
			WP_PID=$!
		fi
	fi

	local -a cage_args=(-s)
	case "${FASERF_LOG_LEVEL,,}" in trace | debug) cage_args=(-d -s) ;; esac
	local -a extra_args=(--tv-os --fullscreen "--bootstrap=${BOOTSTRAP_FILE}" --data-dir /data/cevlon)
	[ "$ENABLE_OOBE" = "true" ] && extra_args+=(--oobe)

	faserf_log_info "Starting Cevlon TV OS (level=${FASERF_LOG_LEVEL}, heap=${MAX_HEAP_MB}MiB, companion=:${COMPANION_PORT}, seat=${LIBSEAT_BACKEND}, backends=${WLR_BACKENDS:-auto}, cec=${cec_status}, idle_min=${IDLE_SLEEP_MINUTES}, hdmi_only=${HDMI_ONLY}, dri=${dri_ok}, tty0=${tty0_ok})"
	(
		if [ "${FASERF_LOG_LEVEL,,}" = "debug" ] || [ "${FASERF_LOG_LEVEL,,}" = "trace" ]; then
			exec cage "${cage_args[@]}" -- /usr/bin/cevlon-launcher "${extra_args[@]}" 2>&1 | tee -a "$FASERF_LOG_FILE"
		else
			exec cage "${cage_args[@]}" -- /usr/bin/cevlon-launcher "${extra_args[@]}" 2>&1 |
				grep -vE 'Unsupported maximum keycode 708|Could not resolve keysym XF86KbdInputAssist|Errors from xkbcomp are not fatal' |
				tee -a "$FASERF_LOG_FILE"
		fi
	) &
	TV_PID=$!
}

[ "$ENABLE_HUB" = "true" ] && start_hub
[ "$ENABLE_TV_OS" = "true" ] && start_tv_os

set +e
EXIT_CODE=0
while true; do
	if [ -n "$HUB_PID" ] && ! kill -0 "$HUB_PID" 2>/dev/null; then
		wait "$HUB_PID"
		EXIT_CODE=$?
		faserf_log_error "Cevlon Hub exited with code ${EXIT_CODE}"
		break
	fi
	if [ -n "$TV_PID" ] && ! kill -0 "$TV_PID" 2>/dev/null; then
		wait "$TV_PID"
		TV_RC=$?
		faserf_log_warn "Cevlon TV OS exited with code ${TV_RC}"
		TV_PID=""
		if [ "$ENABLE_HUB" != "true" ]; then
			EXIT_CODE=$TV_RC
			break
		fi
	fi
	sleep 2
done
set -e
cleanup
exit "$EXIT_CODE"
