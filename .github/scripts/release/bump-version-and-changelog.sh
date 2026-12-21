#!/bin/bash
set -eo pipefail

if [ "$IS_AUTO" == "true" ]; then
  MSG="Automatic release after dependency update"
else
  # Use custom message if provided, otherwise default
  if [ -n "${CHANGELOG_MESSAGE:-}" ]; then
    MSG="$CHANGELOG_MESSAGE"
  else
    MSG="Manual release via Orchestrator"
  fi
fi

if [ "$IS_MANUAL_BUMP" == "true" ] || [ "$CHANGELOG_ONLY" == "true" ]; then
   echo "ℹ️ Changelog-only mode: Updating Changelog without version bump."
   # Get current version from config.yaml
   CURRENT_VERSION=$(grep "^version:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
   python3 .scripts/bump_version.py "${APP_NAME}" patch --target-version "$CURRENT_VERSION" --changelog-only --message "$MSG"
else
   if [ -n "${TARGET_VERSION:-}" ] && [ "$TARGET_VERSION" != "null" ]; then
      python3 .scripts/bump_version.py "${APP_NAME}" patch --target-version "$TARGET_VERSION" --message "$MSG"
   else
      python3 .scripts/bump_version.py "${APP_NAME}" "$VERSION_TYPE" --message "$MSG"
   fi
fi

# Re-inject updated version into Dockerfile after version bump
python3 .scripts/inject_version_warning.py "${APP_NAME}"
