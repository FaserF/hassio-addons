#!/usr/bin/with-contenv bashio
# shellcheck disable=SC1091,SC2155
# shellcheck shell=bash

# Shared integration installer/updater (synced from .scripts/shared/10-integration-install.sh)
export INTEGRATION_REPO="FaserF/ha-whatsapp"
export INTEGRATION_DOMAIN="whatsapp"
export INTEGRATION_TITLE="WhatsApp"
export ZIP_ASSET_NAME="whatsapp.zip"
export INTEGRATION_OWNER="@FaserF"

# shellcheck source=/dev/null
source /usr/lib/bashio/10-integration-install.sh
ha_addon_ensure_integration
