#!/usr/bin/with-contenv bashio
# shellcheck disable=SC1091,SC2155
# shellcheck shell=bash

export INTEGRATION_REPO="FaserF/ha-revera"
export INTEGRATION_DOMAIN="revera"
export INTEGRATION_TITLE="Revera Media Hub"
export ZIP_ASSET_NAME="revera.zip"
export INTEGRATION_OWNER="@FaserF"

# shellcheck source=/dev/null
source /usr/lib/bashio/10-integration-install.sh
ha_addon_ensure_integration
