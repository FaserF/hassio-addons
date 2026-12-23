#!/usr/bin/with-contenv bashio
# shellcheck disable=SC1091,SC2155
# shellcheck shell=bash

export INTEGRATION_REPO="FaserF/ha-smarthome-launcher"
export INTEGRATION_DOMAIN="smarthome_launcher"
export INTEGRATION_TITLE="SmartHome Launcher & Media Hub"
export ZIP_ASSET_NAME="smarthome_launcher.zip"
export INTEGRATION_OWNER="@FaserF"

# shellcheck source=/dev/null
source /usr/lib/bashio/10-integration-install.sh
ha_addon_ensure_integration
