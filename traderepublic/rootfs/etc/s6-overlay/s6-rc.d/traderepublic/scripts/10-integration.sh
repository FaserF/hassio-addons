#!/usr/bin/with-contenv bashio
# shellcheck shell=bash disable=SC1091,SC2034
# Unified shim delegating to FaserF/repo-template 10-integration-install.sh
source /usr/lib/bashio/10-integration-install.sh
INTEGRATION_REPO="FaserF/ha-traderepublic"
INTEGRATION_DOMAIN="traderepublic"
INTEGRATION_TITLE="Trade Republic"
ZIP_ASSET_NAME="traderepublic.zip"
HA_CONFIG_ROOT="${HA_CONFIG_ROOT:-}"
ha_addon_ensure_integration
