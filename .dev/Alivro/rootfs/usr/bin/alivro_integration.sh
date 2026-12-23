#!/usr/bin/with-contenv bashio
# shellcheck shell=bash disable=SC1091,SC2034
# Unified shim delegating to FaserF/repo-template 10-integration-install.sh
source /usr/lib/bashio/10-integration-install.sh
INTEGRATION_REPO="FaserF/Alivro"
INTEGRATION_DOMAIN="alivro"
INTEGRATION_TITLE="Alivro"
ZIP_ASSET_NAME="alivro.zip"
HA_CONFIG_ROOT="$([ -d /homeassistant ] && echo /homeassistant || echo /config)"
ha_addon_ensure_integration
