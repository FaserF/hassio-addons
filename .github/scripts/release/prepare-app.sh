#!/bin/bash
set -eo pipefail

# Detect if unsupported
if [[ "${APP_NAME}" == .unsupported/* ]]; then
  echo "is_unsupported=true" >> "$GITHUB_OUTPUT"
  echo "📦 App is UNSUPPORTED"
else
  echo "is_unsupported=false" >> "$GITHUB_OUTPUT"
fi

# Inject Version Warning
pip install pyyaml --quiet
python3 .scripts/inject_version_warning.py "${APP_NAME}"

# Cleanup Temporary Migration Helpers
python3 .scripts/cleanup_migration_helpers.py --app "${APP_NAME}" || true

# Fix Image Field Format (if needed)
if [ "${APP_NAME}" != "sap-abap-cloud-dev" ]; then
  # Ensure image field uses correct format: ghcr.io/faserf/hassio-addons-{slug}-{arch}
  SLUG_FIELD=$(grep "^slug:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
  CORRECT_IMAGE="ghcr.io/faserf/hassio-addons-${SLUG_FIELD}-{arch}"

  if grep -q "^image:" "${APP_NAME}/config.yaml"; then
    CURRENT_IMAGE=$(grep "^image:" "${APP_NAME}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
    if [ "$CURRENT_IMAGE" != "$CORRECT_IMAGE" ]; then
      sed -i "s|^image:.*|image: ${CORRECT_IMAGE}|g" "${APP_NAME}/config.yaml"
      echo "✅ Updated image field from '$CURRENT_IMAGE' to '$CORRECT_IMAGE'"
    else
      echo "ℹ️ Image field already correct: $CORRECT_IMAGE"
    fi
  else
    # Add image field if missing
    sed -i "/^slug:.*/a image: ${CORRECT_IMAGE}" "${APP_NAME}/config.yaml"
    echo "✅ Added image field: $CORRECT_IMAGE"
  fi
fi

# Get App Info
VERSION=$(yq -r '.version' "${APP_NAME}/config.yaml")
SLUG=$(yq -r '.slug' "${APP_NAME}/config.yaml")
if [ -z "$SLUG" ] || [ "$SLUG" == "null" ]; then
  SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
fi
echo "version=$VERSION" >> "$GITHUB_OUTPUT"
echo "slug=$SLUG" >> "$GITHUB_OUTPUT"
