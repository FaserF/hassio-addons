#!/bin/bash
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Get App Info
SLUG=$(yq -r '.slug' "${APP_NAME}/config.yaml")
if [ -z "$SLUG" ] || [ "$SLUG" == "null" ]; then
  SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
fi
# Docker/GHCR requires lowercase repository names
IMAGE=$(echo "ghcr.io/${REPO_OWNER}/amd64-hassio-addons-$SLUG" | tr '[:upper:]' '[:lower:]')
{
  echo "slug=$SLUG"
  echo "image=$IMAGE"
  echo "version=${VERSION:-}"
} >> "$GITHUB_OUTPUT"

# Inject Version Warning
pip install pyyaml --quiet
python3 .scripts/inject_version_warning.py "${APP_NAME}"

# Detect Private Upstream Repo
if [ "${APP_NAME}" != "sap-abap-cloud-dev" ]; then
  bash "$SCRIPT_DIR/../detect-upstream-repo.sh"
fi
