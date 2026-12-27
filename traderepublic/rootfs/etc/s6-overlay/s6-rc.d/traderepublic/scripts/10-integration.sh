#!/usr/bin/with-contenv bashio
# shellcheck shell=bash disable=SC1091,SC2034
# Unified shim delegating to FaserF/repo-template 10-integration-install.sh
source /usr/lib/bashio/10-integration-install.sh
INTEGRATION_REPO="FaserF/ha-finance-hub"
INTEGRATION_DOMAIN="finance_hub"
INTEGRATION_TITLE="Finance & Banking Hub"
ZIP_ASSET_NAME="finance_hub.zip"
HA_CONFIG_ROOT="${HA_CONFIG_ROOT:-}"
ha_addon_ensure_integration
