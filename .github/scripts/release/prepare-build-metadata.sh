#!/bin/bash
set -eo pipefail

# Read architectures from config.yaml safely with yq
ARCHS=$(yq -r '.arch[]' "${APP_NAME}/config.yaml" 2>/dev/null | tr '\n' ' ' | xargs || echo "")

# Default to amd64 and aarch64 if no arches found
if [ -z "$ARCHS" ]; then
  ARCHS="amd64 aarch64"
fi

echo "🔍 Detected architectures: $ARCHS"

# Build builder args based on supported architectures (only amd64 and aarch64)
# Note: armhf, armv7, and i386 are not supported by this repo
BUILDER_ARGS=""
for arch in $ARCHS; do
  case "$arch" in
    amd64)
      BUILDER_ARGS="${BUILDER_ARGS}--amd64 \\\\n            "
      ;;
    aarch64)
      BUILDER_ARGS="${BUILDER_ARGS}--aarch64 \\\\n            "
      ;;
    armhf|armv7|i386)
      echo "⚠️ Skipping unsupported architecture: $arch"
      ;;
  esac
done

# Remove trailing backslash and newline
BUILDER_ARGS=$(echo -e "$BUILDER_ARGS" | sed 's/\\\\n[[:space:]]*$//')

# Ensure at least amd64 and aarch64 are built
if [ -z "$BUILDER_ARGS" ]; then
  BUILDER_ARGS="--amd64 \\\\n            --aarch64"
  BUILDER_ARGS=$(echo -e "$BUILDER_ARGS" | sed 's/\\\\n[[:space:]]*$//')
fi

# Extraction and normalization
VERSION=$(grep "^version:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'" || echo "")
IMAGE_FROM_CONFIG=$(grep "^image:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'" || echo "")

if [ -z "$IMAGE_FROM_CONFIG" ]; then
  SLUG=$(grep "^slug:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'" || echo "")
  if [ -z "$SLUG" ]; then
      SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
  fi
  IMAGE_NAME="hassio-addons-${SLUG}"
else
  # Remove registry and {arch} suffix, then lowercase
  # shellcheck disable=SC2001
  IMAGE_NAME=$(echo "$IMAGE_FROM_CONFIG" | sed 's|ghcr.io/faserf/||' | sed 's/-{arch}//')
fi

# Docker/GHCR requires lowercase repository names
IMAGE_NAME=$(echo "$IMAGE_NAME" | tr '[:upper:]' '[:lower:]')
OWNER=$(echo "${REPO_OWNER}" | tr '[:upper:]' '[:lower:]')

# Detected architectures
{
  echo "ARCHS=$ARCHS"
  # Convert space-separated ARCHS to JSON array for publish-multi-arch-manifest
  # shellcheck disable=SC2001
  ARCH_JSON=$(echo "$ARCHS" | jq -R -c 'split(" ")')
  echo "ARCH_JSON=$ARCH_JSON"
  echo "IMAGE_NAME=$IMAGE_NAME"
  echo "OWNER=$OWNER"
  echo "VERSION=$VERSION"
} >> "$GITHUB_ENV"

# Extract build_from from build.yaml (legacy format) or Dockerfile ARG BUILD_FROM
BUILD_FROM_AMD64=""
BUILD_FROM_AARCH64=""
if [ -f "${APP_NAME}/build.yaml" ]; then
  BUILD_FROM_AMD64=$(yq -r '.build_from.amd64' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  if [ "$BUILD_FROM_AMD64" == "null" ] || [ -z "$BUILD_FROM_AMD64" ]; then
    BUILD_FROM_AMD64=$(yq -r '.build_from' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  fi
  if [ "$BUILD_FROM_AMD64" == "null" ]; then
    BUILD_FROM_AMD64=""
  fi

  BUILD_FROM_AARCH64=$(yq -r '.build_from.aarch64' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  if [ "$BUILD_FROM_AARCH64" == "null" ] || [ -z "$BUILD_FROM_AARCH64" ]; then
    BUILD_FROM_AARCH64=$(yq -r '.build_from' "${APP_NAME}/build.yaml" 2>/dev/null || echo "")
  fi
  if [ "$BUILD_FROM_AARCH64" == "null" ]; then
    BUILD_FROM_AARCH64=""
  fi
fi
DOCKERFILE_BUILD_FROM=$(grep -E '^ARG[[:space:]]+BUILD_FROM=' "${APP_NAME}/Dockerfile" | head -n 1 | cut -d'=' -f2- | tr -d '"' | tr -d "'" | xargs || echo "")
if [ -z "$BUILD_FROM_AMD64" ] && [ -n "$DOCKERFILE_BUILD_FROM" ]; then
  BUILD_FROM_AMD64="$DOCKERFILE_BUILD_FROM"
fi
if [ -z "$BUILD_FROM_AARCH64" ] && [ -n "$DOCKERFILE_BUILD_FROM" ]; then
  BUILD_FROM_AARCH64="$DOCKERFILE_BUILD_FROM"
fi

BUILD_DESCRIPTION=$(yq -r '.description' "${APP_NAME}/config.yaml" 2>/dev/null || echo "")
BUILD_NAME=$(yq -r '.name' "${APP_NAME}/config.yaml" 2>/dev/null || echo "")
BUILD_URL=$(yq -r '.url' "${APP_NAME}/config.yaml" 2>/dev/null || echo "https://github.com/FaserF/hassio-addons")

{
  echo "BUILD_FROM_AMD64=$BUILD_FROM_AMD64"
  echo "BUILD_FROM_AARCH64=$BUILD_FROM_AARCH64"
  echo "BUILD_DESCRIPTION=$BUILD_DESCRIPTION"
  echo "BUILD_NAME=$BUILD_NAME"
  echo "BUILD_URL=$BUILD_URL"
} >> "$GITHUB_ENV"
