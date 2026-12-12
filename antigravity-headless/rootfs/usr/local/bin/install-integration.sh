#!/usr/bin/env bash
# Auto-install or update FaserF/ha-agy-headless into /homeassistant/custom_components/agy_headless
set -euo pipefail

REPO="FaserF/ha-agy-headless"
DOMAIN="agy_headless"
HA_ROOT="/homeassistant"
[ -d "/config" ] && HA_ROOT="/config"
TARGET_DIR="${HA_ROOT}/custom_components/${DOMAIN}"
TMP_DIR="/tmp/ha-agy-headless-install"

rm -rf "${TMP_DIR}"
mkdir -p "${TMP_DIR}" "${HA_ROOT}/custom_components"

if git clone --depth 1 "https://github.com/${REPO}.git" "${TMP_DIR}" >/dev/null 2>&1; then
  rm -rf "${TARGET_DIR}"
  cp -a "${TMP_DIR}/custom_components/${DOMAIN}" "${TARGET_DIR}"
  echo "[integration] Installed/updated ${DOMAIN} -> ${TARGET_DIR}"
elif curl -fsSL "https://github.com/${REPO}/archive/refs/heads/main.tar.gz" -o "${TMP_DIR}/main.tar.gz"; then
  tar -xzf "${TMP_DIR}/main.tar.gz" -C "${TMP_DIR}"
  SRC_DIR="$(find "${TMP_DIR}" -maxdepth 2 -type d -name "${DOMAIN}" | head -n 1)"
  if [ -n "${SRC_DIR}" ]; then
    rm -rf "${TARGET_DIR}"
    cp -a "${SRC_DIR}" "${TARGET_DIR}"
    echo "[integration] Installed/updated ${DOMAIN} via archive -> ${TARGET_DIR}"
  fi
else
  echo "[integration] Warning: could not download ${REPO}"
fi

rm -rf "${TMP_DIR}"
