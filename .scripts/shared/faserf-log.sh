#!/usr/bin/env bash
# SPDX-License-Identifier: MIT
# Canonical shell logging library for @FaserF HA add-ons, apps, and Linux TV OS.
# Conforms to shared/logging/log-spec.json (levels, formats, secret redaction).

FASERF_LOG_COMPONENT="${FASERF_LOG_COMPONENT:-app}"
FASERF_LOG_LEVEL="${FASERF_LOG_LEVEL:-}"
FASERF_LOG_FORMAT="${FASERF_LOG_FORMAT:-}"
FASERF_LOG_FILE="${FASERF_LOG_FILE:-}"
FASERF_LOG_MAX_BYTES="${FASERF_LOG_MAX_BYTES:-5242880}"
FASERF_OPTIONS_FILE="${FASERF_OPTIONS_FILE:-/data/options.json}"

_faserf_has_bashio() {
  declare -F bashio::log.info >/dev/null 2>&1
}

_faserf_norm_level() {
  case "${1,,}" in
    trace)          echo "trace" ;;
    debug)          echo "debug" ;;
    info)           echo "info" ;;
    notice)         echo "notice" ;;
    warn|warning)   echo "warning" ;;
    error)          echo "error" ;;
    fatal|critical) echo "fatal" ;;
    silent|off)     echo "silent" ;;
    *)              echo "info" ;;
  esac
}

_faserf_level_rank() {
  case "$(_faserf_norm_level "$1")" in
    trace)   echo 5 ;;
    debug)   echo 10 ;;
    info)    echo 20 ;;
    notice)  echo 25 ;;
    warning) echo 30 ;;
    error)   echo 40 ;;
    fatal)   echo 50 ;;
    silent)  echo 99 ;;
  esac
}

faserf_redact() {
  local msg="$*"
  printf '%s' "$msg" | sed -E \
    -e 's/((password|passwd|pwd|secret|token|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret)[=:][[:space:]]*)[^[:space:]"&,;]+/\1[REDACTED]/gi' \
    -e 's/(Bearer[[:space:]]+)[A-Za-z0-9._~+/=-]+/\1[REDACTED]/gi' \
    -e 's/(Authorization:[[:space:]]*(Basic|Bearer)[[:space:]]+)[^[:space:]",]+/\1[REDACTED]/gi'
}

_faserf_rotate_log_file() {
  [ -n "$FASERF_LOG_FILE" ] || return 0
  [ -f "$FASERF_LOG_FILE" ] || return 0
  local sz=0
  sz="$(wc -c <"$FASERF_LOG_FILE" 2>/dev/null || echo 0)"
  if [ "$sz" -ge "$FASERF_LOG_MAX_BYTES" ]; then
    mv -f "$FASERF_LOG_FILE" "${FASERF_LOG_FILE}.1" 2>/dev/null || true
  fi
}

faserf_log_init() {
  [ $# -ge 1 ] && [ -n "$1" ] && FASERF_LOG_COMPONENT="$1"

  local lvl="${FASERF_LOG_LEVEL:-}"
  if [ -z "$lvl" ] && declare -F bashio::config >/dev/null 2>&1; then
    lvl="$(bashio::config 'log_level' 2>/dev/null || true)"
  fi
  if [ -z "$lvl" ] && [ -r "$FASERF_OPTIONS_FILE" ] && command -v jq >/dev/null 2>&1; then
    lvl="$(jq -r 'if .debug == true then "debug" elif .log_level != null and (.log_level | tostring) != "" then (.log_level | tostring) else "" end' "$FASERF_OPTIONS_FILE" 2>/dev/null || true)"
  fi
  [ -z "$lvl" ] && lvl="${LOG_LEVEL:-info}"
  FASERF_LOG_LEVEL="$(_faserf_norm_level "$lvl")"

  local fmt="${FASERF_LOG_FORMAT:-}"
  if [ -z "$fmt" ] && [ -r "$FASERF_OPTIONS_FILE" ] && command -v jq >/dev/null 2>&1; then
    fmt="$(jq -r 'if .log_format != null and (.log_format | tostring) != "" then (.log_format | tostring) else "" end' "$FASERF_OPTIONS_FILE" 2>/dev/null || true)"
  fi
  [ -z "$fmt" ] && fmt="${LOG_FORMAT:-ha}"
  case "${fmt,,}" in
    json|text|ha) FASERF_LOG_FORMAT="${fmt,,}" ;;
    *)            FASERF_LOG_FORMAT="ha" ;;
  esac

  export FASERF_LOG_COMPONENT FASERF_LOG_LEVEL FASERF_LOG_FORMAT FASERF_LOG_FILE

  if _faserf_has_bashio && declare -F bashio::log.level >/dev/null 2>&1; then
    local b_lvl="$FASERF_LOG_LEVEL"
    [ "$b_lvl" = "silent" ] && b_lvl="off"
    bashio::log.level "$b_lvl" 2>/dev/null || true
  fi
}

_faserf_log_emit() {
  local level="$(_faserf_norm_level "$1")"
  shift
  local raw_msg="$*"
  local cfg_level="${FASERF_LOG_LEVEL:-info}"
  [ "$(_faserf_level_rank "$level")" -ge "$(_faserf_level_rank "$cfg_level")" ] || return 0

  local msg
  msg="$(faserf_redact "$raw_msg")"

  if _faserf_has_bashio && [ "$FASERF_LOG_FORMAT" != "json" ]; then
    case "$level" in
      trace)   bashio::log.trace   "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      debug)   bashio::log.debug   "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      info)    bashio::log.info    "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      notice)  bashio::log.notice  "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      warning) bashio::log.warning "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      error)   bashio::log.error   "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
      fatal)   bashio::log.fatal   "[${FASERF_LOG_COMPONENT}] ${msg}" ;;
    esac
    return 0
  fi

  local ts line
  ts="$(date -u '+%Y-%m-%dT%H:%M:%SZ')"
  if [ "$FASERF_LOG_FORMAT" = "json" ]; then
    local esc_msg esc_comp
    esc_msg="${msg//\\/\\\\}"; esc_msg="${esc_msg//\"/\\\"}"
    esc_comp="${FASERF_LOG_COMPONENT//\\/\\\\}"; esc_comp="${esc_comp//\"/\\\"}"
    line="{\"ts\":\"${ts}\",\"level\":\"${level}\",\"origin\":\"backend\",\"source\":\"${esc_comp}\",\"message\":\"${esc_msg}\"}"
  else
    line="${ts} [${FASERF_LOG_COMPONENT}][${level^^}] ${msg}"
  fi

  if [ "$level" = "warning" ] || [ "$level" = "error" ] || [ "$level" = "fatal" ]; then
    printf '%s\n' "$line" >&2
  else
    printf '%s\n' "$line"
  fi
  if [ -n "$FASERF_LOG_FILE" ]; then
    mkdir -p "$(dirname "$FASERF_LOG_FILE")" 2>/dev/null || true
    _faserf_rotate_log_file
    printf '%s\n' "$line" >>"$FASERF_LOG_FILE" 2>/dev/null || true
  fi
}

faserf_log_trace()   { _faserf_log_emit trace   "$@"; }
faserf_log_debug()   { _faserf_log_emit debug   "$@"; }
faserf_log_info()    { _faserf_log_emit info    "$@"; }
faserf_log_notice()  { _faserf_log_emit notice  "$@"; }
faserf_log_warn()    { _faserf_log_emit warning "$@"; }
faserf_log_warning() { _faserf_log_emit warning "$@"; }
faserf_log_error()   { _faserf_log_emit error   "$@"; }
faserf_log_fatal()   { _faserf_log_emit fatal   "$@"; }

faserf_map_log_level() {
  local target="${1,,}"
  local lvl
  lvl="$(_faserf_norm_level "${2:-${FASERF_LOG_LEVEL:-info}}")"
  case "$target" in
    nginx)
      case "$lvl" in trace|debug) echo debug ;; info) echo info ;; notice) echo notice ;; warning) echo warn ;; error) echo error ;; fatal) echo crit ;; *) echo warn ;; esac ;;
    apache)
      case "$lvl" in trace) echo trace1 ;; debug) echo debug ;; info|notice) echo info ;; warning) echo warn ;; error) echo error ;; fatal) echo crit ;; *) echo warn ;; esac ;;
    python)
      case "$lvl" in trace|debug) echo debug ;; info|notice) echo info ;; warning) echo warning ;; error) echo error ;; fatal) echo critical ;; *) echo info ;; esac ;;
    node|go)
      case "$lvl" in trace) echo trace ;; debug) echo debug ;; info|notice) echo info ;; warning) echo warn ;; error) echo error ;; fatal) echo fatal ;; silent) echo silent ;; *) echo info ;; esac ;;
    mpv)
      case "$lvl" in trace|debug) echo all=v ;; info|notice) echo all=warn ;; warning|error) echo all=error ;; fatal|silent) echo all=no ;; *) echo all=warn ;; esac ;;
    wlroots)
      case "$lvl" in trace|debug) echo debug ;; info|notice) echo info ;; *) echo error ;; esac ;;
    *) echo "$lvl" ;;
  esac
}

faserf_select_seat_backend() {
  if [ -n "${LIBSEAT_BACKEND:-}" ]; then
    printf '%s' "$LIBSEAT_BACKEND"
  elif [ -S /run/seatd.sock ]; then
    printf 'seatd'
  elif [ -d /run/systemd/seats ] && [ -n "$(ls -A /run/systemd/seats 2>/dev/null || true)" ]; then
    printf 'logind'
  elif (exec 3<>/dev/tty0) 2>/dev/null; then
    printf 'builtin'
  else
    printf 'noop'
  fi
}
