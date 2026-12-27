#!/usr/bin/env bash
# AUTO-GENERATED canonical source: FaserF/repo-template shared/update/bash/faserf_integration_install.sh
# Unified companion HA integration installer:
# - Uses faserf_github_api_get (local github_token -> HA Sentinel proxy -> anonymous)
# - ETag + persisted cache + rate-limit backoff + Atom fallback
# - Prerelease-aware SemVer comparison via awk (no `sort -V`)
# - SHA-256 verification (GitHub asset digest or SHA256SUMS.txt basename match)
# - Staged extraction + atomic mv swap + rollback backup
# - Ownership guard (never overwrites non-FaserF custom integrations)
# - Safe jq-encoded Supervisor persistent notifications
# - Source-safe: never sets global shell options or caller traps

FASERF_CACHE_DIR="${FASERF_CACHE_DIR:-/data/.faserf_update}"
FASERF_TTL_SECONDS="${FASERF_TTL_SECONDS:-86400}"
FASERF_UA="faserf-update/8.4.0 (ha-addon-installer)"
if [ -f /usr/lib/bashio/faserf_github_api.sh ]; then
	# shellcheck source=/dev/null
	source /usr/lib/bashio/faserf_github_api.sh
fi

faserf_log() {
	local level="$1"
	shift
	echo "[faserf-update] [$level] $*" >&2
}

faserf_notify() {
	local title="$1" msg="$2" notif_id="${3:-faserf_integration_update}"
	local token="${SUPERVISOR_TOKEN:-}"
	[ -z "$token" ] && return 0
	local payload
	payload=$(jq -n --arg t "$title" --arg m "$msg" --arg id "$notif_id" \
		'{title:$t,message:$m,notification_id:$id}') || return 0
	curl -fsS -X POST "http://supervisor/core/api/services/persistent_notification/create" \
		-H "Authorization: Bearer ${token}" \
		-H "Content-Type: application/json" \
		-d "$payload" >/dev/null 2>&1 || true
}

# Normalize version string per update-check-spec.md section 5.
faserf_normalize_ver() {
	awk -v v="${1:-}" 'BEGIN {
    gsub(/[[:space:]]*[\(\[][^\)\]]*[\)\]]/, "", v)
    sub(/^[[:space:]]+/, "", v); sub(/[[:space:]]+$/, "", v)
    sub(/\+.*/, "", v)
    while (v !~ /^[vV]?[0-9]/ && v !~ /^[Dd][Ee][Vv]-[0-9a-fA-F]{4,}$/ && v ~ /^[a-zA-Z][a-zA-Z0-9._]*-/) {
      sub(/^[a-zA-Z][a-zA-Z0-9._]*-/, "", v)
    }
    if (v ~ /^[vV][0-9]/) v = substr(v, 2)
    sub(/-(alpine|slim|bookworm|bullseye|jammy|noble)$/, "", v)
    print v
  }'
}

faserf_is_mutable() {
	case "$(printf '%s' "${1:-}" | tr '[:upper:]' '[:lower:]')" in
	latest | main | master | edge | nightly | snapshot | canary | dev) return 0 ;;
	*) return 1 ;;
	esac
}

# Echo -1 (a<b), 0 (a==b), 1 (a>b), or empty if incomparable.
faserf_cmp_ver() {
	local a b
	a="$(faserf_normalize_ver "$1")"
	b="$(faserf_normalize_ver "$2")"
	faserf_is_mutable "$1" && return 0
	faserf_is_mutable "$2" && return 0
	[ -z "$a" ] || [ -z "$b" ] && return 0

	awk -v a="$a" -v b="$b" '
  function stage_rank(s) {
    s = tolower(s)
    if (s == "a") s = "alpha"
    if (s == "b") s = "beta"
    if (s == "dev") return 0
    if (s == "alpha") return 1
    if (s == "beta") return 2
    if (s == "rc") return 3
    if (s == "post") return 5
    return -1
  }
  function tok_push(arr, idx, s,    tmp, ch, buf, isd, j, n, low) {
    buf = ""; isd = -1
    for (j = 1; j <= length(s); j++) {
      ch = substr(s, j, 1)
      if (ch ~ /[0-9]/) {
        if (isd == 0) { low = tolower(buf); if (low=="a") low="alpha"; if (low=="b") low="beta"; arr[++idx] = "S:" low; buf = "" }
        buf = buf ch; isd = 1
      } else if (ch ~ /[a-zA-Z]/) {
        if (isd == 1) { arr[++idx] = "N:" buf; buf = "" }
        buf = buf ch; isd = 0
      } else {
        if (buf != "") {
          if (isd == 1) arr[++idx] = "N:" buf
          else { low = tolower(buf); if (low=="a") low="alpha"; if (low=="b") low="beta"; arr[++idx] = "S:" low }
          buf = ""; isd = -1
        }
      }
    }
    if (buf != "") {
      if (isd == 1) arr[++idx] = "N:" buf
      else { low = tolower(buf); if (low=="a") low="alpha"; if (low=="b") low="beta"; arr[++idx] = "S:" low }
    }
    return idx
  }
  BEGIN {
    if (!match(a, /^[0-9]+(\.[0-9]+)*/)) exit 0
    acore = substr(a, 1, RLENGTH); apre = substr(a, RLENGTH + 1)
    if (!match(b, /^[0-9]+(\.[0-9]+)*/)) exit 0
    bcore = substr(b, 1, RLENGTH); bpre = substr(b, RLENGTH + 1)
    na = split(acore, ac, "."); nb = split(bcore, bc, ".")
    m = (na > nb ? na : nb)
    for (i = 1; i <= m; i++) {
      va = (i <= na ? ac[i] + 0 : 0); vb = (i <= nb ? bc[i] + 0 : 0)
      if (va < vb) { print -1; exit 0 }
      if (va > vb) { print 1; exit 0 }
    }
    apn = tok_push(ap, 0, apre); bpn = tok_push(bp, 0, bpre)
    if (apn == 0 && bpn == 0) { print 0; exit 0 }
    if (apn == 0) { print (bp[1] == "S:post" ? -1 : 1); exit 0 }
    if (bpn == 0) { print (ap[1] == "S:post" ? 1 : -1); exit 0 }
    if (substr(ap[1],1,2)=="S:" && substr(bp[1],1,2)=="S:") {
      ra = stage_rank(substr(ap[1],3)); rb = stage_rank(substr(bp[1],3))
      if (ra >= 0 && rb >= 0 && ra != rb) { print (ra < rb ? -1 : 1); exit 0 }
    }
    mp = (apn < bpn ? apn : bpn)
    for (i = 1; i <= mp; i++) {
      if (ap[i] == bp[i]) continue
      ta = substr(ap[i], 1, 1); tb = substr(bp[i], 1, 1)
      va = substr(ap[i], 3); vb = substr(bp[i], 3)
      if (ta == "N" && tb == "N") { print (va+0 < vb+0 ? -1 : 1); exit 0 }
      if (ta == "N" && tb == "S") { print -1; exit 0 }
      if (ta == "S" && tb == "N") { print 1; exit 0 }
      print (va < vb ? -1 : 1); exit 0
    }
    if (apn < bpn) { print -1; exit 0 }
    if (apn > bpn) { print 1; exit 0 }
    print 0
  }'
}

faserf_is_owned_integration() {
	local dir="$1"
	[ ! -d "$dir" ] && return 0
	local manifest="${dir}/manifest.json"
	[ ! -f "$manifest" ] && return 0
	jq -e '((.codeowners // []) | map(ascii_downcase) | any(contains("faserf"))) or ((.documentation // "") | ascii_downcase | contains("github.com/faserf/"))' "$manifest" >/dev/null 2>&1
}

faserf_fetch_releases() {
	local repo="$1" out_json="$2"
	local safe_key="${repo//\//_}"
	mkdir -p "$FASERF_CACHE_DIR"
	local cache_json="${FASERF_CACHE_DIR}/${safe_key}.releases.json"
	local meta_file="${FASERF_CACHE_DIR}/${safe_key}.meta"
	local hdr_tmp="${FASERF_CACHE_DIR}/${safe_key}.hdr"
	local body_tmp="${FASERF_CACHE_DIR}/${safe_key}.body"

	local etag="" fetched_at=0 next_allowed=0
	if [ -f "$meta_file" ]; then
		# shellcheck source=/dev/null
		source "$meta_file" || true
	fi
	local now
	now=$(date +%s)
	if [ -f "$cache_json" ] && { [ "$now" -lt "${next_allowed:-0}" ] || [ $((now - ${fetched_at:-0})) -lt "$FASERF_TTL_SECONDS" ]; }; then
		cp "$cache_json" "$out_json"
		return 0
	fi

	local code="000"
	local etag_file="${FASERF_CACHE_DIR}/${safe_key}.etag"
	[ -n "$etag" ] && printf '%s' "$etag" >"$etag_file"
	if command -v faserf_github_api_get >/dev/null 2>&1; then
		local api_path="/repos/${repo}/releases?per_page=30"
		local tok=""
		tok="$(faserf_github_resolve_token 2>/dev/null || true)"
		local curl_args=(-sSL -m 10 -D "$hdr_tmp" -o "$body_tmp" -w "%{http_code}"
			-H "Accept: application/vnd.github+json"
			-H "X-GitHub-Api-Version: 2022-11-28"
			-H "User-Agent: ${FASERF_UA}")
		[ -n "$etag" ] && curl_args+=(-H "If-None-Match: ${etag}")
		if [ -n "$tok" ]; then
			code=$(curl "${curl_args[@]}" -H "Authorization: Bearer ${tok}" "https://api.github.com${api_path}" 2>/dev/null || echo "000")
		elif [ -n "${SUPERVISOR_TOKEN:-}" ]; then
			local encoded
			encoded="$(_faserf_urlencode "$api_path")"
			local proxy_args=(-sSL --connect-timeout 5 -m 10 -D "$hdr_tmp" -o "$body_tmp" -w "%{http_code}"
				-H "Authorization: Bearer ${SUPERVISOR_TOKEN}"
				-H "Accept: application/vnd.github+json")
			[ -n "$etag" ] && proxy_args+=(-H "If-None-Match: ${etag}")
			code=$(curl "${proxy_args[@]}" "${FASERF_SENTINEL_PROXY_URL:-http://supervisor/core/api/ha_sentinel/github_proxy}?path=${encoded}" 2>/dev/null || echo "000")
			local shdr=""
			[ -f "$hdr_tmp" ] && shdr=$(awk -F': ' 'tolower($1)=="x-sentinel-auth"{gsub(/\r/,"",$2); print tolower($2); exit}' "$hdr_tmp")
			if [ "$shdr" != "ha_sentinel" ] && [ "$code" != "200" ] && [ "$code" != "304" ]; then
				code=$(curl "${curl_args[@]}" "https://api.github.com${api_path}" 2>/dev/null || echo "000")
			fi
		else
			code=$(curl "${curl_args[@]}" "https://api.github.com${api_path}" 2>/dev/null || echo "000")
		fi
	else
		local curl_args=(-sS -m 10 -D "$hdr_tmp" -o "$body_tmp" -w "%{http_code}"
			-H "Accept: application/vnd.github+json"
			-H "X-GitHub-Api-Version: 2022-11-28"
			-H "User-Agent: ${FASERF_UA}")
		[ -n "$etag" ] && curl_args+=(-H "If-None-Match: ${etag}")
		code=$(curl "${curl_args[@]}" "https://api.github.com/repos/${repo}/releases?per_page=30" 2>/dev/null || echo "000")
	fi
	if [ "$code" = "304" ] && [ -f "$cache_json" ]; then
		printf 'etag=%q\nfetched_at=%s\nnext_allowed=0\n' "$etag" "$now" >"$meta_file"
		cp "$cache_json" "$out_json"
		return 0
	fi
	if [ "$code" = "200" ] && jq -e 'type=="array"' "$body_tmp" >/dev/null 2>&1; then
		local new_etag
		new_etag=$(awk -F': ' 'tolower($1)=="etag"{gsub(/\r/,"",$2); print $2; exit}' "$hdr_tmp")
		[ -z "$new_etag" ] && new_etag="$etag"
		mv "$body_tmp" "$cache_json"
		printf 'etag=%q\nfetched_at=%s\nnext_allowed=0\n' "$new_etag" "$now" >"$meta_file"
		cp "$cache_json" "$out_json"
		return 0
	fi
	if [ "$code" = "403" ] || [ "$code" = "429" ]; then
		local reset
		reset=$(awk -F': ' 'tolower($1)=="x-ratelimit-reset"{gsub(/\r/,"",$2); print $2; exit}' "$hdr_tmp")
		if [[ "${reset:-}" =~ ^[0-9]+$ ]]; then
			next_allowed="$reset"
		else
			next_allowed=$((now + 3600))
		fi
		faserf_log WARN "Rate limited (${code}) for ${repo}; backing off until ${next_allowed}"
		printf 'etag=%q\nfetched_at=%s\nnext_allowed=%s\n' "$etag" "${fetched_at:-0}" "$next_allowed" >"$meta_file"
	fi
	# Atom fallback (discover newest tag)
	if curl -fsSL -m 10 -H "User-Agent: ${FASERF_UA}" "https://github.com/${repo}/releases.atom" -o "$body_tmp" 2>/dev/null; then
		local atom_tags
		atom_tags=$(grep -oE '/releases/tag/[^"/?#]+' "$body_tmp" | sed 's|/releases/tag/||' | awk '!seen[$0]++' | head -n 15 || true)
		if [ -n "$atom_tags" ]; then
			printf '%s\n' "$atom_tags" | jq -R '{tag_name: ., name: ., prerelease: (test("-(alpha|a|beta|b|rc|dev)";"i")), draft: false, assets: []}' | jq -s '.' >"$out_json"
			return 0
		fi
	fi
	if [ -f "$cache_json" ]; then
		faserf_log WARN "Using stale cached releases for ${repo}"
		cp "$cache_json" "$out_json"
		return 0
	fi
	return 1
}

faserf_install_integration() (
	set -euo pipefail
	local repo="$1" domain="$2"
	local asset_name="${3:-${domain}.zip}" channel="${4:-stable}"
	local root="${HA_CONFIG_ROOT:-}"
	if [ -z "$root" ]; then
		if [ -d "/homeassistant" ] && { [ -f "/homeassistant/configuration.yaml" ] || [ -d "/homeassistant/custom_components" ]; }; then
			root="/homeassistant"
		else
			root="/config"
		fi
	fi
	local target_dir="${root}/custom_components/${domain}"
	local tmp_dir
	tmp_dir=$(mktemp -d)
	# shellcheck disable=SC2064
	trap "rm -rf '$tmp_dir'" EXIT

	if ! faserf_is_owned_integration "$target_dir"; then
		faserf_log WARN "Refusing to overwrite non-FaserF integration at ${target_dir}"
		exit 0
	fi

	local installed_ver=""
	if [ -f "${target_dir}/manifest.json" ]; then
		installed_ver=$(jq -r '.version // ""' "${target_dir}/manifest.json")
	fi

	local rel_json="${tmp_dir}/releases.json"
	if ! faserf_fetch_releases "$repo" "$rel_json"; then
		faserf_log WARN "Could not fetch releases for ${repo}"
		exit 0
	fi

	local chosen_tag="" chosen_url="" chosen_sha="" sums_url=""
	while IFS=$'\t' read -r tag pre url dig surl; do
		faserf_is_mutable "$tag" && continue
		local is_dev="false"
		[[ "$tag" =~ (^|[-.])dev([-.]|[0-9]|$) ]] && is_dev="true"
		case "$channel" in
		stable) [ "$pre" = "true" ] || [ "$is_dev" = "true" ] && continue ;;
		beta) [ "$is_dev" = "true" ] && continue ;;
		dev) ;;
		esac
		if [ -n "$installed_ver" ]; then
			local cmp
			cmp="$(faserf_cmp_ver "$tag" "$installed_ver")"
			[ "$cmp" != "1" ] && continue
		fi
		if [ -z "$chosen_tag" ] || [ "$(faserf_cmp_ver "$tag" "$chosen_tag")" = "1" ]; then
			chosen_tag="$tag"
			chosen_url="$url"
			chosen_sha="${dig#sha256:}"
			sums_url="$surl"
		fi
	done < <(jq -r --arg a "$asset_name" '
    .[] | select(.draft != true) |
    .tag_name as $t | .prerelease as $p |
    ((.assets // []) | map(select(.name == $a)) | .[0]) as $asset |
    ((.assets // []) | map(select((.name|ascii_upcase)=="SHA256SUMS.TXT")) | .[0]) as $s |
    select($asset != null) |
    [$t, ($p|tostring), ($asset.browser_download_url // ""), ($asset.digest // ""), ($s.browser_download_url // "")] | @tsv
  ' "$rel_json")

	[ -z "$chosen_tag" ] && {
		faserf_log INFO "${domain} is up to date (${installed_ver:-none})"
		exit 0
	}

	if [ -z "$chosen_sha" ] && [ -n "$sums_url" ]; then
		if curl -fsSL -m 10 "$sums_url" -o "${tmp_dir}/SHA256SUMS.txt"; then
			chosen_sha=$(awk -v target="$asset_name" '{
        p=$2; sub(/^\*/, "", p); n=split(p, a, "/");
        if (tolower(a[n]) == tolower(target)) { print tolower($1); exit }
      }' "${tmp_dir}/SHA256SUMS.txt")
		fi
	fi
	if [ -z "$chosen_sha" ] || [ ${#chosen_sha} -ne 64 ]; then
		faserf_log WARN "Refusing install of ${domain} ${chosen_tag}: missing valid SHA-256"
		exit 1
	fi

	local zip_path="${tmp_dir}/${asset_name}"
	curl -fsSL -m 120 -H "User-Agent: ${FASERF_UA}" "$chosen_url" -o "$zip_path"
	local actual_sha
	actual_sha=$(sha256sum "$zip_path" | awk '{print tolower($1)}')
	if [ "$actual_sha" != "$(printf '%s' "$chosen_sha" | tr '[:upper:]' '[:lower:]')" ]; then
		faserf_log ERROR "SHA-256 mismatch for ${domain} ${chosen_tag}"
		exit 1
	fi

	local stage="${tmp_dir}/stage"
	mkdir -p "$stage"
	unzip -q "$zip_path" -d "$stage"
	local src_dir=""
	if [ -f "${stage}/custom_components/${domain}/manifest.json" ]; then
		src_dir="${stage}/custom_components/${domain}"
	elif [ -f "${stage}/${domain}/manifest.json" ]; then
		src_dir="${stage}/${domain}"
	elif [ -f "${stage}/manifest.json" ]; then
		src_dir="${stage}"
	else
		faserf_log ERROR "Archive for ${domain} missing manifest.json"
		exit 1
	fi

	local rollback="${root}/.faserf_update/${domain}/rollback"
	mkdir -p "$(dirname "$rollback")" "${root}/custom_components"
	[ -d "$rollback" ] && rm -rf "$rollback"
	if [ -d "$target_dir" ]; then
		mv "$target_dir" "$rollback"
	fi
	if ! mv "$src_dir" "$target_dir"; then
		[ -d "$rollback" ] && mv "$rollback" "$target_dir"
		faserf_log ERROR "Atomic swap failed for ${domain}; rolled back"
		exit 1
	fi
	faserf_log INFO "Updated ${domain} ${installed_ver:-none} -> ${chosen_tag}"
	faserf_notify "${domain} updated" "Updated ${domain} to ${chosen_tag}. Please restart Home Assistant." "faserf_${domain}_updated"
)

ha_addon_ensure_integration() {
	local auto_install="${AUTO_INSTALL_INTEGRATION:-}"
	if [ -z "$auto_install" ]; then
		if type bashio::config.false >/dev/null 2>&1 && bashio::config.false 'auto_install_integration'; then
			auto_install="false"
		else
			auto_install="true"
		fi
	fi
	if [ "${auto_install}" = "false" ]; then
		faserf_log INFO "auto_install_integration is disabled; skipping companion integration sync."
		return 0
	fi
	if [ -z "${INTEGRATION_REPO:-}" ] || [ -z "${INTEGRATION_DOMAIN:-}" ]; then
		faserf_log WARN "INTEGRATION_REPO or INTEGRATION_DOMAIN unset; skipping companion integration sync."
		return 0
	fi
	faserf_install_integration \
		"${INTEGRATION_REPO}" \
		"${INTEGRATION_DOMAIN}" \
		"${ZIP_ASSET_NAME:-${INTEGRATION_DOMAIN}.zip}" \
		"${INTEGRATION_CHANNEL:-stable}" || {
		faserf_log WARN "Integration sync failed (non-fatal); continuing add-on startup."
		return 0
	}
}

if [ "${BASH_SOURCE[0]}" = "${0}" ] && [ "$#" -ge 2 ]; then
	set -euo pipefail
	faserf_install_integration "$@"
fi
