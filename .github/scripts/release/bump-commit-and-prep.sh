#!/bin/bash
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

bash "$SCRIPT_DIR/bump-version-and-changelog.sh"

# Debug Git Status (Post-Bump)
echo "Current directory: $(pwd)"
ls -la "${APP_NAME}"
git status
git diff
grep "version:" "${APP_NAME}/config.yaml"

bash "$SCRIPT_DIR/pull-latest-changes.sh"
bash "$SCRIPT_DIR/commit-and-push.sh"

# Get App Info (Post-Bump)
VERSION=$(yq -r '.version' "${APP_NAME}/config.yaml")
SLUG=$(yq -r '.slug' "${APP_NAME}/config.yaml")
if [ -z "$SLUG" ] || [ "$SLUG" == "null" ]; then
  SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
fi
echo "version=$VERSION" >> "$GITHUB_OUTPUT"
echo "slug=$SLUG" >> "$GITHUB_OUTPUT"

# Delete existing image version (non-fatal, matching continue-on-error: true)
bash "$SCRIPT_DIR/delete-existing-image.sh" || echo "::warning::Failed to delete existing image version (continuing)"

# Prepare build metadata
if [ "${APP_NAME}" != "sap-abap-cloud-dev" ]; then
  bash "$SCRIPT_DIR/prepare-build-metadata.sh"
fi
