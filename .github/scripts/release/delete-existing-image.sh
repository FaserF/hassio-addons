#!/bin/bash
set -eo pipefail

# Extract version from config.yaml
VERSION=$(grep "^version:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")

# Get package name from config.yaml image field
# Format: ghcr.io/faserf/hassio-addons-{slug}-{arch}
IMAGE_FROM_CONFIG=$(grep "^image:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'" || echo "")

if [ -z "$IMAGE_FROM_CONFIG" ]; then
  # Fallback: use slug
  SLUG=$(grep "^slug:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'" || echo "")
  PACKAGE_NAME="hassio-addons-${SLUG}"
else
  # Extract package name: remove ghcr.io/faserf/ prefix
  PACKAGE_NAME=$(echo "$IMAGE_FROM_CONFIG" | sed 's|ghcr.io/faserf/||' | sed 's/-{arch}$//' | sed 's/-amd64$//' | sed 's/-aarch64$//' | sed 's/-armhf$//' | sed 's/-armv7$//' | sed 's/-i386$//')
fi

OWNER="${REPO_OWNER}"

echo "🔍 Checking for existing image: $PACKAGE_NAME:$VERSION"

# Get GitHub API token
TOKEN="${GITHUB_TOKEN}"

# Function to delete version from a package
delete_version() {
  local pkg_name=$1
  local version=$2
  local base_url=$3

  RESPONSE=$(curl -s -w "\n%{http_code}" -H "Authorization: Bearer ${TOKEN}" -H "Accept: application/vnd.github.v3+json" "$base_url")
  HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
  VERSIONS_JSON=$(echo "$RESPONSE" | sed '$d')

  if [ "$HTTP_CODE" = "200" ]; then
    # Find version ID for the specific version tag
    VERSION_ID=$(echo "$VERSIONS_JSON" | jq -r ".[] | select(.metadata.container.tags[]? == \"$version\") | .id" | head -n1)

    if [ -n "$VERSION_ID" ] && [ "$VERSION_ID" != "null" ]; then
      echo "🗑️ Found existing version $version (ID: $VERSION_ID) for $pkg_name, deleting..."
      DELETE_URL="${base_url}/${VERSION_ID}"
      DELETE_RESPONSE=$(curl -s -w "\n%{http_code}" -X DELETE -H "Authorization: Bearer ${TOKEN}" -H "Accept: application/vnd.github.v3+json" "$DELETE_URL")
      DELETE_CODE=$(echo "$DELETE_RESPONSE" | tail -n1)

      if [ "$DELETE_CODE" = "204" ]; then
        echo "✅ Successfully deleted existing version $version for $pkg_name"
        return 0
      else
        echo "⚠️ Failed to delete version (HTTP $DELETE_CODE)"
        return 1
      fi
    fi
  fi
  return 1
}

# Try org endpoint first, then user endpoint
ORG_URL="https://api.github.com/orgs/${OWNER}/packages/container/${PACKAGE_NAME}/versions"
USER_URL="https://api.github.com/users/${OWNER}/packages/container/${PACKAGE_NAME}/versions"

if ! delete_version "$PACKAGE_NAME" "$VERSION" "$ORG_URL"; then
  if ! delete_version "$PACKAGE_NAME" "$VERSION" "$USER_URL"; then
    echo "ℹ️ No existing version $VERSION found for $PACKAGE_NAME, proceeding with build"
  fi
fi
