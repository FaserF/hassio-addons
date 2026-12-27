#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Home Assistant OS add-on entrypoint reusing centralized Cevlon logging & seat selection.
set -euo pipefail

OPTIONS_FILE="/data/options.json"
BOOTSTRAP_FILE="/etc/cevlon/bootstrap.json"
LOG_LIB="/usr/local/lib/cevlon/cevlon-log.sh"
mkdir -p /etc/cevlon /data/cevlon /data/cevlon/logs

export CEVLON_LOG_COMPONENT="ha-addon"
export CEVLON_LOG_FILE="${CEVLON_LOG_FILE:-/data/cevlon/logs/cevlon.log}"
if [ -r "$LOG_LIB" ]; then
  # shellcheck disable=SC1090
  source "$LOG_LIB"
else
  _cevlon_emit() {
    local lvl="$1"; shift
    local line
    line="$(date -u '+%Y-%m-%dT%H:%M:%SZ') [cevlon][${lvl^^}][ha-addon] $*"
    if [ "$lvl" = "error" ] || [ "$lvl" = "warn" ]; then printf '%s\n' "$line" >&2; else printf '%s\n' "$line"; fi
    printf '%s\n' "$line" >>"$CEVLON_LOG_FILE" 2>/dev/null || true
  }
  cevlon_log_info()  { _cevlon_emit info  "$@"; }
  cevlon_log_warn()  { _cevlon_emit warn  "$@"; }
  cevlon_log_error() { _cevlon_emit error "$@"; }
  cevlon_select_seat_backend() {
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
  --argjson skip_oobe "$SKIP_OOBE" \
  '{
    hub_url: $hub_url,
    hub_token: $hub_token,
    ha_url: $ha_url,
    ha_token: $ha_token,
    preset: $preset,
    language: $language,
    skip_oobe: $skip_oobe,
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

DRI_OK="false"
TTY0_OK="false"
(exec 3<>/dev/dri/card0) 2>/dev/null && DRI_OK="true"
(exec 3<>/dev/tty0) 2>/dev/null && TTY0_OK="true"

for conn in /sys/class/drm/card*-HDMI-*/status; do
  [ -r "$conn" ] || continue
  cevlon_log_info "DRM $(basename "$(dirname "$conn")"): $(cat "$conn")"
done

export LIBSEAT_BACKEND="$(cevlon_select_seat_backend)"
if [ "$DRI_OK" = "true" ]; then
  export WLR_DRM_DEVICES="${WLR_DRM_DEVICES:-/dev/dri/card0}"
  if [ "$LIBSEAT_BACKEND" = "noop" ]; then
    # HA OS blocks /dev/tty0 (major 4) via DeviceCgroupRules; noop + drm renders directly on HDMI without VT switching.
    export WLR_BACKENDS="${WLR_BACKENDS:-drm}"
    cevlon_log_info "tty0 unavailable; using libseat=noop with direct DRM backend on ${WLR_DRM_DEVICES}"
  fi
else
  cevlon_log_warn "/dev/dri/card0 inaccessible (check Protection Mode OFF & video access); falling back to headless Wayland"
  export WLR_BACKENDS=headless
fi

if [ ! -x /usr/bin/cevlon-launcher ]; then
  cevlon_log_error "/usr/bin/cevlon-launcher is not installed in image"
  exit 1
fi

# Start PipeWire directly inside container (no systemd required).
if command -v pipewire >/dev/null 2>&1 && [ -d /dev/snd ]; then
  pipewire >/dev/null 2>&1 &
  sleep 0.4
  if command -v wireplumber >/dev/null 2>&1; then
    wireplumber >/dev/null 2>&1 &
  fi
fi

EXTRA_ARGS=(--tv-os --fullscreen "--bootstrap=${BOOTSTRAP_FILE}" --data-dir /data/cevlon)
[ "$ENABLE_OOBE" = "true" ] && EXTRA_ARGS+=(--oobe)

cevlon_log_info "starting Cevlon TV OS (heap=${MAX_HEAP_MB}MiB, companion=:${COMPANION_PORT}, seat=${LIBSEAT_BACKEND}, backends=${WLR_BACKENDS:-auto}, hdmi_only=${HDMI_ONLY}, dri=${DRI_OK}, tty0=${TTY0_OK}, log=${CEVLON_LOG_FILE})"

set +e
cage -s -- /usr/bin/cevlon-launcher "${EXTRA_ARGS[@]}" 2>&1 | tee -a "$CEVLON_LOG_FILE"
RC="${PIPESTATUS[0]}"
set -e
cevlon_log_error "cage exited with code ${RC}"
exit "$RC"
