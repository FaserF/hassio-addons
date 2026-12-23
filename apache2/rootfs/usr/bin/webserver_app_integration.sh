#!/usr/bin/with-contenv bashio
# shellcheck shell=bash disable=SC1091,SC2034
# Unified shim delegating to FaserF/repo-template 10-integration-install.sh
source /usr/lib/bashio/10-integration-install.sh
INTEGRATION_REPO="FaserF/ha-webserver"
INTEGRATION_DOMAIN="webserver_app"
INTEGRATION_TITLE="Webserver App"
ZIP_ASSET_NAME="webserver_app.zip"
HA_CONFIG_ROOT="$([ -d /homeassistant ] && echo /homeassistant || echo /config)"
ha_addon_ensure_integration
