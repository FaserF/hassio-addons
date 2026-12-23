#!/usr/bin/with-contenv bashio
# shellcheck shell=bash disable=SC1091,SC2034
# Unified shim delegating to FaserF/repo-template 10-integration-install.sh
source /usr/lib/bashio/10-integration-install.sh
INTEGRATION_REPO="FaserF/ha-shielddns"
INTEGRATION_DOMAIN="shielddns"
INTEGRATION_TITLE="ShieldDNS"
ZIP_ASSET_NAME="shielddns.zip"
HA_CONFIG_ROOT="$([ -d /homeassistant ] && echo /homeassistant || echo /config)"
ha_addon_ensure_integration
