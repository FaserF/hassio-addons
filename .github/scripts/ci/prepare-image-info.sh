#!/bin/bash
set -eo pipefail

VERSION=$(yq -r '.version' "${APP_NAME}/config.yaml")
SLUG=$(yq -r '.slug' "${APP_NAME}/config.yaml")
if [ -z "$SLUG" ] || [ "$SLUG" == "null" ]; then
  SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
fi
# Docker/GHCR requires lowercase repository names
IMAGE=$(echo "ghcr.io/${REPO_OWNER}/amd64-hassio-addons-$SLUG" | tr '[:upper:]' '[:lower:]')

# Extract build_from from build.yaml (legacy format) or Dockerfile ARG BUILD_FROM
BUILD_FROM=""
if [ -f "${APP_NAME}/build.yaml" ]; then
  BUILD_FROM=$(yq -r '.build_from.amd64' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  if [ "$BUILD_FROM" == "null" ] || [ -z "$BUILD_FROM" ]; then
    BUILD_FROM=$(yq -r '.build_from' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  fi
fi
if [ "$BUILD_FROM" == "null" ] || [ -z "$BUILD_FROM" ]; then
  BUILD_FROM=$(grep -E '^ARG[[:space:]]+BUILD_FROM=' "${APP_NAME}/Dockerfile" | head -n 1 | cut -d'=' -f2- | tr -d '"' | tr -d "'" | xargs || echo "")
fi
if [ "$BUILD_FROM" == "null" ]; then
  BUILD_FROM=""
fi

{
  echo "slug=$SLUG"
  echo "version=$VERSION"
  echo "image=$IMAGE"
  echo "build_from=$BUILD_FROM"
} >> "$GITHUB_OUTPUT"
