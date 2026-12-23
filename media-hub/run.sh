#!/usr/bin/env bash
set -euo pipefail

OPTIONS_FILE="/data/options.json"

read_opt() {
  local key="$1"
  local default="${2:-}"
  if [ -f "$OPTIONS_FILE" ]; then
    python3 -c "import json,sys; d=json.load(open('$OPTIONS_FILE')); v=d.get('$key'); print('' if v is None else str(v).lower() if isinstance(v, bool) else str(v))" 2>/dev/null || echo "$default"
  else
    echo "$default"
  fi
}

export HUB_ENABLE_MEDIA="$(read_opt enable_media true)"
export HUB_ENABLE_HERMES="$(read_opt enable_hermes true)"
export HUB_ENABLE_WEBHOOKS="$(read_opt enable_webhooks true)"
export HUB_ENABLE_CALLS="$(read_opt enable_calls true)"
export HUB_ENABLE_FINANCE="$(read_opt enable_finance false)"
export HUB_ENABLE_OCR="$(read_opt enable_ocr false)"
export HUB_ENABLE_SHOP="$(read_opt enable_shop false)"
export LOG_LEVEL="$(read_opt log_level info)"
export PUBLIC_URL="$(read_opt public_url "")"
export JELLYFIN_URL="$(read_opt jellyfin_url "")"
export JELLYFIN_API_KEY="$(read_opt jellyfin_api_key "")"
export SEERR_URL="$(read_opt seerr_url "")"
export SEERR_API_KEY="$(read_opt seerr_api_key "")"
export OIDC_ENABLED="$(read_opt oidc_enabled false)"
export OIDC_ISSUER_URL="$(read_opt oidc_issuer_url "")"
export OIDC_CLIENT_ID="$(read_opt oidc_client_id "")"
export OIDC_CLIENT_SECRET="$(read_opt oidc_client_secret "")"
export TELEGRAM_BOT_TOKEN="$(read_opt telegram_bot_token "")"
export TELEGRAM_ALLOWED_USER_ID="$(read_opt telegram_allowed_user_id "")"
export HUB_PORT="8198"
export DATA_DIR="/data"

exec python3 -m server.entrypoint
