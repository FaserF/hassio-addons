#!/usr/bin/env bash
# shellcheck shell=bash
# Shared frontend install helper with zero-token fallback to public FaserF/repo-template@v12.

_aegisbot_log() {
	local level="$1"
	shift
	if command -v "bashio::log.${level}" >/dev/null 2>&1; then
		"bashio::log.${level}" "$*"
	else
		printf '[%s] %s\n' "${level^^}" "$*"
	fi
}

aegisbot_install_frontend_with_fallback() {
	local frontend_dir="$1"
	local token="${2:-${NODE_AUTH_TOKEN:-}}"
	local rt_ref="${REPO_TEMPLATE_REF:-v12}"

	if [ ! -d "$frontend_dir" ]; then
		_aegisbot_log error "Frontend directory not found: ${frontend_dir}"
		return 1
	fi

	# 1. Try authenticated GitHub Packages install when a token is provided.
	if [ -n "$token" ]; then
		_aegisbot_log info "Installing frontend dependencies using provided GitHub token..."
		if NODE_AUTH_TOKEN="$token" npm --prefix "$frontend_dir" install --no-audit --no-fund --legacy-peer-deps; then
			return 0
		fi
		_aegisbot_log warning "Authenticated npm install failed (likely missing read:packages scope). Falling back to FaserF/repo-template@${rt_ref}..."
	else
		_aegisbot_log info "No NODE_AUTH_TOKEN configured. Using public FaserF/repo-template@${rt_ref} fallback for @faserf/* packages..."
	fi

	# 2. Zero-token fallback: build & pack @faserf/* packages from public repo-template@v12.
	local rt_tmp
	rt_tmp="$(mktemp -d)"
	local pkg_backup="${rt_tmp}/package.json.orig"
	local lock_backup="${rt_tmp}/package-lock.json.orig"
	local npmrc_backup="${rt_tmp}/.npmrc.orig"
	local had_lock=0
	local had_npmrc=0

	cp "${frontend_dir}/package.json" "$pkg_backup"
	if [ -f "${frontend_dir}/package-lock.json" ]; then
		cp "${frontend_dir}/package-lock.json" "$lock_backup"
		had_lock=1
	fi
	if [ -f "${frontend_dir}/.npmrc" ]; then
		cp "${frontend_dir}/.npmrc" "$npmrc_backup"
		had_npmrc=1
	fi

	_restore_and_cleanup() {
		cp "$pkg_backup" "${frontend_dir}/package.json" 2>/dev/null || true
		if [ "$had_lock" -eq 1 ]; then
			cp "$lock_backup" "${frontend_dir}/package-lock.json" 2>/dev/null || true
		else
			rm -f "${frontend_dir}/package-lock.json" 2>/dev/null || true
		fi
		if [ "$had_npmrc" -eq 1 ]; then
			cp "$npmrc_backup" "${frontend_dir}/.npmrc" 2>/dev/null || true
		else
			rm -f "${frontend_dir}/.npmrc" 2>/dev/null || true
		fi
		rm -rf "$rt_tmp"
	}

	local rt_url="https://codeload.github.com/FaserF/repo-template/tar.gz/refs/tags/${rt_ref}"
	local rt_src="${rt_tmp}/src"
	local packs_dir="${rt_tmp}/packs"
	mkdir -p "$rt_src" "$packs_dir"

	_aegisbot_log info "Fetching ${rt_url}..."
	if ! curl -fsSL --connect-timeout 15 --max-time 180 "$rt_url" -o "${rt_tmp}/rt.tar.gz"; then
		_aegisbot_log error "Failed to download FaserF/repo-template@${rt_ref}"
		_restore_and_cleanup
		return 1
	fi

	if ! tar -xz -C "$rt_src" --strip-components=1 -f "${rt_tmp}/rt.tar.gz" || [ ! -d "${rt_src}/frontend-template" ]; then
		_aegisbot_log error "Failed to extract frontend-template from FaserF/repo-template@${rt_ref}"
		_restore_and_cleanup
		return 1
	fi
	local rt_ft="${rt_src}/frontend-template"

	rm -f "${rt_ft}/.npmrc"
	if ! npm --prefix "$rt_ft" install --no-audit --no-fund --legacy-peer-deps; then
		_aegisbot_log error "Failed to install repo-template frontend workspace dependencies"
		_restore_and_cleanup
		return 1
	fi

	local ws
	for ws in update-client ui-core pwa-core addon-ui toolchain; do
		if [ -d "${rt_ft}/${ws}" ]; then
			_aegisbot_log info "Building @faserf workspace: ${ws}..."
			if ! npm --prefix "$rt_ft" --workspace="$ws" run build; then
				_aegisbot_log error "Failed to build @faserf workspace: ${ws}"
				_restore_and_cleanup
				return 1
			fi
		fi
	done

	local pkg_dir
	for pkg_dir in shared-tokens update-client ui-core pwa-core addon-ui toolchain; do
		if [ -d "${rt_ft}/${pkg_dir}" ]; then
			if ! npm pack "${rt_ft}/${pkg_dir}" --pack-destination "$packs_dir" >/dev/null; then
				_aegisbot_log error "Failed to pack @faserf package: ${pkg_dir}"
				_restore_and_cleanup
				return 1
			fi
		fi
	done

	rm -f "${frontend_dir}/.npmrc" "${frontend_dir}/package-lock.json"
	if ! FRONTEND_DIR="$frontend_dir" PACKS_DIR="$packs_dir" node -e '
const fs = require("fs");
const path = require("path");
const frontendDir = process.env.FRONTEND_DIR;
const packsDir = process.env.PACKS_DIR;
const pkgPath = path.join(frontendDir, "package.json");
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const map = {};
for (const file of fs.readdirSync(packsDir)) {
  if (!file.endsWith(".tgz")) continue;
  if (file.startsWith("faserf-tokens-")) map["@faserf/tokens"] = "file:" + path.join(packsDir, file);
  else if (file.startsWith("faserf-update-client-")) map["@faserf/update-client"] = "file:" + path.join(packsDir, file);
  else if (file.startsWith("faserf-ui-core-")) map["@faserf/ui-core"] = "file:" + path.join(packsDir, file);
  else if (file.startsWith("faserf-pwa-core-")) map["@faserf/pwa-core"] = "file:" + path.join(packsDir, file);
  else if (file.startsWith("faserf-addon-ui-")) map["@faserf/addon-ui"] = "file:" + path.join(packsDir, file);
  else if (file.startsWith("faserf-toolchain-")) map["@faserf/toolchain"] = "file:" + path.join(packsDir, file);
}
for (const section of ["dependencies", "devDependencies"]) {
  if (!pkg[section]) continue;
  for (const [name, ref] of Object.entries(map)) {
    if (Object.prototype.hasOwnProperty.call(pkg[section], name)) {
      pkg[section][name] = ref;
    }
  }
}
pkg.overrides = Object.assign({}, pkg.overrides || {}, map);
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");
'; then
		_aegisbot_log error "Failed to rewrite ephemeral package.json overrides"
		_restore_and_cleanup
		return 1
	fi

	local install_rc=0
	if ! npm --prefix "$frontend_dir" install --no-audit --no-fund --legacy-peer-deps; then
		_aegisbot_log error "Frontend npm install failed even with repo-template@${rt_ref} fallback"
		install_rc=1
	fi

	_restore_and_cleanup
	return "$install_rc"
}

if [ "${BASH_SOURCE[0]}" = "${0}" ] && [ "$#" -ge 1 ]; then
	set -euo pipefail
	aegisbot_install_frontend_with_fallback "$@"
fi
