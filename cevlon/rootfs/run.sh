#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Home Assistant OS add-on entrypoint using canonical faserf-log.sh, HDMI-CEC, and low-power idle config.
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
  faserf_log_debug() { case "${FASERF_LOG_LEVEL,,}" in trace|debug) printf '%s [cevlon][DEBUG] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" ;; esac; }
  faserf_log_info()  { printf '%s [cevlon][INFO] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*"; }
  faserf_log_warn()  { printf '%s [cevlon][WARNING] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >&2; }
  faserf_log_error() { printf '%s [cevlon][ERROR] %s\n' "$(date -u '+%Y-%m-%dT%H:%M:%SZ')" "$*" >&2; }
  faserf_select_seat_backend() {
    if [ -n "${LIBSEAT_BACKEND:-}" ]; then printf '%s' "$LIBSEAT_BACKEND"
    elif [ -S /run/seatd.sock ]; then printf 'seatd'
    elif [ -d /run/systemd/seats ] && [ -n "$(ls -A /run/systemd/seats 2>/dev/null || true)" ]; then printf 'logind'
    elif (exec 3<>/dev/tty0) 2>/dev/null; then printf 'builtin'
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

SKIP_OOBE="true"
[ "$ENABLE_OOBE" = "true" ] && SKIP_OOBE="false"
[ "$LANGUAGE" = "auto" ] && LANGUAGE=""

jq -n \
  --arg hub_url "$HUB_URL" \
  --arg hub_token "$HUB_TOKEN" \
  --arg ha_url "http://supervisor/core" \
  --arg ha_token "${SUPERVISOR_TOKEN:-}" \
  --arg preset "$PRESET" \
  --arg language "$LANGUAGE" \
  --arg log_level "$FASERF_LOG_LEVEL" \
  --argjson skip_oobe "$SKIP_OOBE" \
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

DRI_OK="false"
TTY0_OK="false"
(exec 3<>/dev/dri/card0) 2>/dev/null && DRI_OK="true"
(exec 3<>/dev/tty0) 2>/dev/null && TTY0_OK="true"

CEC_STATUS="disabled"
if [ "$ENABLE_CEC" = "true" ]; then
  if compgen -G "/dev/cec*" >/dev/null; then
    CEC_STATUS="native:$(ls /dev/cec* 2>/dev/null | head -n 1)"
  elif compgen -G "/dev/ttyACM*" >/dev/null && command -v cec-client >/dev/null 2>&1; then
    CEC_STATUS="usb-cec"
  else
    CEC_STATUS="software-bridge"
  fi
fi

for conn in /sys/class/drm/card*-HDMI-*/status; do
  [ -r "$conn" ] || continue
  faserf_log_info "DRM $(basename "$(dirname "$conn")"): $(cat "$conn")"
done

export LIBSEAT_BACKEND="$(faserf_select_seat_backend)"
if [ "$DRI_OK" = "true" ]; then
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
  exit 1
fi

if command -v pipewire >/dev/null 2>&1 && [ -d /dev/snd ]; then
  pipewire >/dev/null 2>&1 &
  sleep 0.4
  command -v wireplumber >/dev/null 2>&1 && wireplumber >/dev/null 2>&1 &
fi

CAGE_ARGS=(-s)
case "${FASERF_LOG_LEVEL,,}" in
  trace|debug) CAGE_ARGS=(-d -s) ;;
esac

EXTRA_ARGS=(--tv-os --fullscreen "--bootstrap=${BOOTSTRAP_FILE}" --data-dir /data/cevlon)
[ "$ENABLE_OOBE" = "true" ] && EXTRA_ARGS+=(--oobe)

faserf_log_info "starting Cevlon TV OS (level=${FASERF_LOG_LEVEL}, heap=${MAX_HEAP_MB}MiB, companion=:${COMPANION_PORT}, seat=${LIBSEAT_BACKEND}, backends=${WLR_BACKENDS:-auto}, cec=${CEC_STATUS}, idle_min=${IDLE_SLEEP_MINUTES}, hdmi_only=${HDMI_ONLY}, dri=${DRI_OK}, tty0=${TTY0_OK})"
faserf_log_debug "cage args: ${CAGE_ARGS[*]} -- /usr/bin/cevlon-launcher ${EXTRA_ARGS[*]}"

set +e
if [ "${FASERF_LOG_LEVEL,,}" = "debug" ] || [ "${FASERF_LOG_LEVEL,,}" = "trace" ]; then
  cage "${CAGE_ARGS[@]}" -- /usr/bin/cevlon-launcher "${EXTRA_ARGS[@]}" 2>&1 | tee -a "$FASERF_LOG_FILE"
else
  cage "${CAGE_ARGS[@]}" -- /usr/bin/cevlon-launcher "${EXTRA_ARGS[@]}" 2>&1 \
    | grep -vE 'Unsupported maximum keycode 708|Could not resolve keysym XF86KbdInputAssist|Errors from xkbcomp are not fatal' \
    | tee -a "$FASERF_LOG_FILE"
fi
RC="${PIPESTATUS[0]}"
set -e
faserf_log_error "cage exited with code ${RC}"
exit "$RC"
