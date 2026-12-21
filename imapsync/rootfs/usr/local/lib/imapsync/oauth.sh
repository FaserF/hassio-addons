# shellcheck shell=bash
# Imapsync OAuth2 token refresh helpers.

# Function to refresh OAuth2 tokens
refresh_oauth2_token() {
    local provider="$1"
    local client_id="$2"
    local client_secret="$3"
    local refresh_token="$4"
    local tenant_id="$5"
    local token_endpoint=""

    if [[ "$provider" == "google" ]]; then
        token_endpoint="https://oauth2.googleapis.com/token"
    elif [[ "$provider" == "microsoft" ]]; then
        tenant_id="${tenant_id:-common}"
        token_endpoint="https://login.microsoftonline.com/${tenant_id}/oauth2/v2.0/token"
    else
        bashio::log.error "Unknown OAuth2 provider: $provider"
        return 1
    fi

    local data_file
    data_file=$(mktemp)
    chmod 600 "$data_file"

    if [[ "$provider" == "google" ]]; then
        cat <<EOF > "$data_file"
client_id=${client_id}
client_secret=${client_secret}
refresh_token=${refresh_token}
grant_type=refresh_token
EOF
    else
        cat <<EOF > "$data_file"
client_id=${client_id}
client_secret=${client_secret}
refresh_token=${refresh_token}
grant_type=refresh_token
scope=https://outlook.office.com/IMAP.AccessAsUser.All offline_access
EOF
    fi

    local response
    response=$(curl -s -X POST "$token_endpoint" --data "@${data_file}")
    rm -f "$data_file"

    if echo "$response" | jq -e '.access_token' >/dev/null 2>&1; then
        echo "$response" | jq -r '.access_token'
        return 0
    else
        local err
        err=$(echo "$response" | jq -r '.error_description // .error // "Unknown error"' 2>/dev/null)
        bashio::log.error "Failed to refresh OAuth2 token for $provider: ${err}"
        return 1
    fi
}
