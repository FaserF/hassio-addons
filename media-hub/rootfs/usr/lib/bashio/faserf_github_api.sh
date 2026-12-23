#!/usr/bin/env bash
# AUTO-GENERATED canonical source: FaserF/repo-template shared/update/bash/faserf_github_api.sh
# Unified read-only GitHub API helper for Home Assistant add-ons.
# Precedence:
#   1. Local github_token ($GITHUB_TOKEN -> bashio::config 'github_token' -> /data/options.json)
#   2. HA Sentinel HTTP proxy (http://supervisor/core/api/ha_sentinel/github_proxy via $SUPERVISOR_TOKEN)
#   3. Unauthenticated direct https://api.github.com
# Source-safe: never sets global shell options or caller traps.

FASERF_GITHUB_API_BASE="${FASERF_GITHUB_API_BASE:-https://api.github.com}"
FASERF_SENTINEL_PROXY_URL="${FASERF_SENTINEL_PROXY_URL:-http://supervisor/core/api/ha_sentinel/github_proxy}"
FASERF_GITHUB_UA="${FASERF_GITHUB_UA:-faserf-github-api/8.4.0 (ha-addon)}"

faserf_github_resolve_token() {
  local tok="${GITHUB_TOKEN:-}"
  if [ -n "$tok" ]; then
    printf '%s' "$tok"
    return 0
  fi
  if command -v bashio::config >/dev/null 2>&1; then
    tok="$(bashio::config 'github_token' 2>/dev/null || true)"
    if [ -n "$tok" ] && [ "$tok" != "null" ]; then
      printf '%s' "$tok"
      return 0
    fi
  fi
  if [ -f /data/options.json ] && command -v jq >/dev/null 2>&1; then
    tok="$(jq -r '.github_token // empty' /data/options.json 2>/dev/null || true)"
    if [ -n "$tok" ]; then
      printf '%s' "$tok"
      return 0
    fi
  fi
  return 1
}

_faserf_urlencode() {
  local s="$1" out="" i ch hex
  local len=${#s}
  for ((i = 0; i < len; i++)); do
    ch="${s:i:1}"
    case "$ch" in
      [a-zA-Z0-9.~_-]) out+="$ch" ;;
      *)
        printf -v hex '%%%02X' "'$ch"
        out+="$hex"
        ;;
    esac
  done
  printf '%s' "$out"
}

_faserf_extract_etag() {
  local hdr_file="$1" etag_file="$2"
  [ -f "$hdr_file" ] && [ -n "$etag_file" ] || return 0
  local etag
  etag="$(awk 'tolower($1)=="etag:"{sub(/^[^:]+:[[:space:]]*/,""); sub(/\r$/,""); print; exit}' "$hdr_file" 2>/dev/null || true)"
  if [ -n "$etag" ]; then
    mkdir -p "$(dirname "$etag_file")" 2>/dev/null || true
    printf '%s' "$etag" >"$etag_file"
  fi
}

# Usage: faserf_github_api_get <api_path> <out_file> [etag_file] [max_time]
# Echoes HTTP status code (e.g. 200, 304, 403, 000).
faserf_github_api_get() {
  local api_path="${1:-}" out_file="${2:-}" etag_file="${3:-}" max_time="${4:-15}"
  [ -n "$api_path" ] && [ -n "$out_file" ] || { echo "000"; return 1; }
  case "$api_path" in
    https://api.github.com/*) api_path="${api_path#https://api.github.com}" ;;
    http://api.github.com/*) api_path="${api_path#http://api.github.com}" ;;
    /*) ;;
    *) api_path="/${api_path}" ;;
  esac

  local hdr_tmp=""
  hdr_tmp="$(mktemp 2>/dev/null || printf '/tmp/faserf_gh_hdr.%s' "$$")"
  local old_etag=""
  if [ -n "$etag_file" ] && [ -f "$etag_file" ]; then
    old_etag="$(cat "$etag_file" 2>/dev/null || true)"
  fi

  local -a base_args=(
    -sSL
    --connect-timeout 10
    --max-time "$max_time"
    -A "$FASERF_GITHUB_UA"
    -H "Accept: application/vnd.github+json"
    -H "X-GitHub-Api-Version: 2022-11-28"
    -D "$hdr_tmp"
    -o "$out_file"
    -w "%{http_code}"
  )
  if [ -n "$old_etag" ]; then
    base_args+=(-H "If-None-Match: ${old_etag}")
  fi

  local token="" code="000"
  token="$(faserf_github_resolve_token 2>/dev/null || true)"
  if [ -n "$token" ]; then
    code="$(curl "${base_args[@]}" -H "Authorization: Bearer ${token}" "${FASERF_GITHUB_API_BASE}${api_path}" 2>/dev/null || echo "000")"
    if [ "$code" = "200" ]; then
      _faserf_extract_etag "$hdr_tmp" "$etag_file"
    fi
    rm -f "$hdr_tmp"
    printf '%s\n' "$code"
    return 0
  fi

  local sup_token="${SUPERVISOR_TOKEN:-}"
  if [ -n "$sup_token" ]; then
    local encoded
    encoded="$(_faserf_urlencode "$api_path")"
    local -a proxy_args=(
      -sSL
      --connect-timeout 5
      --max-time "$max_time"
      -H "Authorization: Bearer ${sup_token}"
      -H "Accept: application/vnd.github+json"
      -D "$hdr_tmp"
      -o "$out_file"
      -w "%{http_code}"
    )
    if [ -n "$old_etag" ]; then
      proxy_args+=(-H "If-None-Match: ${old_etag}")
    fi
    code="$(curl "${proxy_args[@]}" "${FASERF_SENTINEL_PROXY_URL}?path=${encoded}" 2>/dev/null || echo "000")"
    local sentinel_hdr=""
    if [ -f "$hdr_tmp" ]; then
      sentinel_hdr="$(awk 'tolower($1)=="x-sentinel-auth:"{sub(/^[^:]+:[[:space:]]*/,""); sub(/\r$/,""); print tolower($0); exit}' "$hdr_tmp" 2>/dev/null || true)"
    fi
    if [ "$sentinel_hdr" = "ha_sentinel" ] || { [ "$code" = "200" ] || [ "$code" = "304" ]; }; then
      if [ "$code" = "200" ]; then
        _faserf_extract_etag "$hdr_tmp" "$etag_file"
      fi
      rm -f "$hdr_tmp"
      printf '%s\n' "$code"
      return 0
    fi
  fi

  code="$(curl "${base_args[@]}" "${FASERF_GITHUB_API_BASE}${api_path}" 2>/dev/null || echo "000")"
  if [ "$code" = "200" ]; then
    _faserf_extract_etag "$hdr_tmp" "$etag_file"
  fi
  rm -f "$hdr_tmp"
  printf '%s\n' "$code"
}
