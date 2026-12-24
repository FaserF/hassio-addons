#!/usr/bin/env bash
# Opt-in helper to install host-mapped SSH config, known_hosts, and optional keys
# from a read-only staging directory into ~/.ssh with strict permissions.
set -euo pipefail

ENABLED="$(echo "${ENABLE_SSH_CONFIG_MAP:-false}" | tr '[:upper:]' '[:lower:]')"
if [ "${ENABLED}" != "true" ] && [ "${ENABLED}" != "1" ] && [ "${ENABLED}" != "yes" ]; then
	exit 0
fi

SRC_DIR="${SSH_CONFIG_SOURCE_DIR:-/run/secrets/ssh}"
TARGET_DIR="${SSH_TARGET_DIR:-/root/.ssh}"
MAP_KEYS="$(echo "${SSH_MAP_KEYS:-false}" | tr '[:upper:]' '[:lower:]')"
FALLBACK_KEY="${SSH_HOST_KEY_FALLBACK:-${HOST_SSH_KEY:-/run/secrets/host_ssh_key}}"

mkdir -p "${TARGET_DIR}"
chmod 700 "${TARGET_DIR}"

copied=0
if [ -d "${SRC_DIR}" ]; then
	if [ -f "${SRC_DIR}/config" ]; then
		cp -f "${SRC_DIR}/config" "${TARGET_DIR}/config"
		chmod 600 "${TARGET_DIR}/config"
		copied=$((copied + 1))
	fi

	if [ -f "${SRC_DIR}/known_hosts" ]; then
		cp -f "${SRC_DIR}/known_hosts" "${TARGET_DIR}/known_hosts"
		chmod 600 "${TARGET_DIR}/known_hosts"
		copied=$((copied + 1))
	fi

	if [ "${MAP_KEYS}" = "true" ] || [ "${MAP_KEYS}" = "1" ] || [ "${MAP_KEYS}" = "yes" ]; then
		for f in "${SRC_DIR}"/id_*; do
			[ -f "${f}" ] || continue
			base="$(basename "${f}")"
			case "${base}" in
			authorized_keys* | config* | known_hosts*) continue ;;
			*.pub)
				cp -f "${f}" "${TARGET_DIR}/${base}"
				chmod 644 "${TARGET_DIR}/${base}"
				;;
			*)
				cp -f "${f}" "${TARGET_DIR}/${base}"
				chmod 600 "${TARGET_DIR}/${base}"
				;;
			esac
			copied=$((copied + 1))
		done
	fi
else
	echo "[ssh-map] Source directory not found: ${SRC_DIR}" >&2
fi

if [ ! -e "${TARGET_DIR}/id_ed25519" ] && [ -f "${FALLBACK_KEY}" ]; then
	ln -sfn "${FALLBACK_KEY}" "${TARGET_DIR}/id_ed25519"
	echo "[ssh-map] Linked fallback key to ${TARGET_DIR}/id_ed25519"
fi

echo "[ssh-map] Done (source=${SRC_DIR}, target=${TARGET_DIR}, map_keys=${MAP_KEYS}, files=${copied})"
