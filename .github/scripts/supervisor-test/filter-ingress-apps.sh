#!/bin/bash
set -eo pipefail

# Parse input - handle both JSON array (from workflow_call) and comma-separated (from dispatch)
INPUT="$INPUT_APPS"

# Check if it's a JSON array
if echo "$INPUT" | jq -e 'type == "array"' > /dev/null 2>&1; then
  AppS=$(echo "$INPUT" | jq -r '.[]')
elif [ "$INPUT" = "ingress" ]; then
  # Find all Apps with ingress: true
  AppS=""
  while IFS= read -r config_file; do
    App_dir=$(dirname "$config_file")
    App_name=$(basename "$App_dir")
    # Skip .unsupported and .dev Apps - they are built locally from unsupported/dev branches
    # Skip CI-excluded Apps (heavy/long-running, only test on release)
    if [ "$App_name" != "homeassistant-test-instance" ] && [ "$App_name" != ".unsupported" ] && [ "$App_name" != ".dev" ] && [ "$App_name" != "sap-abap-cloud-dev" ] && [ "$App_name" != "netboot-xyz" ] && [[ "$App_dir" != ./.unsupported/* ]] && [[ "$App_dir" != ./.dev/* ]]; then
      AppS="${AppS}${App_name}"$'\n'
    fi
  done < <(find . -maxdepth 2 -name "config.yaml" -not -path "./.unsupported/*" -not -path "./.dev/*" -exec grep -l "^ingress: true" {} +)
else
  # Comma-separated list
  AppS=$(echo "$INPUT" | tr ',' '\n')
fi

echo "Input Apps:"
echo "$AppS"

# Filter to only ingress-enabled Apps
# NOTE: .unsupported and .dev Apps are excluded
INGRESS_AppS=""
while IFS= read -r App || [ -n "$App" ]; do
  App=$(echo "$App" | xargs)  # trim whitespace
  [ -z "$App" ] && continue

  # Skip CI-excluded Apps (heavy/long-running or require host/privileged protection mode disabled)
  if [ "$App" = "homeassistant-test-instance" ] || [ "$App" = "sap-abap-cloud-dev" ] || [ "$App" = "netboot-xyz" ]; then
    echo "⏭️ $App is excluded from Supervisor CI tests - skipping"
    continue
  fi

  # Skip .unsupported and .dev Apps - they are built locally or dev submodules
  if [[ "$App" == .unsupported/* ]] || [[ "$App" == .unsupported* ]] || [ -f "./.unsupported/$App/config.yaml" ] || [[ "$App" == .dev/* ]] || [[ "$App" == .dev* ]] || [ -f "./.dev/$App/config.yaml" ]; then
    echo "⏭️ $App is unsupported or dev - skipping (built locally or dev submodule)"
    continue
  fi

  config_file=""

  if [ -f "./$App/config.yaml" ]; then
    config_file="./$App/config.yaml"
  else
    echo "⏭️ $App not found - skipping"
    continue
  fi

  if [ -n "$config_file" ] && grep -q "^ingress: true" "$config_file" 2>/dev/null; then
    echo "✅ $App has ingress enabled"
    if [ -n "$INGRESS_AppS" ]; then
      INGRESS_AppS="$INGRESS_AppS,$App"
    else
      INGRESS_AppS="$App"
    fi
  else
    echo "⏭️ $App does not have ingress - skipping"
  fi
done <<< "$AppS"

# Resource optimization: If full 'apache2' is included, skip minimal variants
if echo ",$INGRESS_AppS," | grep -q ",apache2,"; then
  OPTIMIZED_APPS=""
  IFS=',' read -ra ADDR <<< "$INGRESS_AppS"
  for app in "${ADDR[@]}"; do
    if [[ "$app" == "apache2-minimal" || "$app" == "apache2-minimal-mariadb" ]]; then
      echo "::notice title=Resource Optimization::Skipping Supervisor test for $app because full 'apache2' add-on is tested in this CI run."
    else
      if [ -n "$OPTIMIZED_APPS" ]; then
        OPTIMIZED_APPS="$OPTIMIZED_APPS,$app"
      else
        OPTIMIZED_APPS="$app"
      fi
    fi
  done
  INGRESS_AppS="$OPTIMIZED_APPS"
fi

# Mass update optimization: When Renovate or a mass bump touches >4 ingress apps,
# test a representative sample of up to 4 apps on PR runs to prevent runner timeouts.
if [ -n "$INGRESS_AppS" ]; then
  IFS=',' read -ra ALL_INGRESS <<< "$INGRESS_AppS"
  if [ "${#ALL_INGRESS[@]}" -gt 4 ] && [ "$EVENT_NAME" = "pull_request" ]; then
    echo "::notice title=PR Batch Optimization::Mass update detected (${#ALL_INGRESS[@]} ingress apps). Sampling up to 4 apps for PR verification."
    INGRESS_AppS="${ALL_INGRESS[0]},${ALL_INGRESS[1]},${ALL_INGRESS[2]},${ALL_INGRESS[3]}"
  fi
fi

if [ -z "$INGRESS_AppS" ]; then
  echo "No ingress-enabled Apps to test"
  {
    echo "ingress_Apps="
    echo "has_Apps=false"
  } >> "$GITHUB_OUTPUT"
else
  echo "Ingress Apps to test: $INGRESS_AppS"
  {
    echo "ingress_Apps=$INGRESS_AppS"
    echo "has_Apps=true"
  } >> "$GITHUB_OUTPUT"
fi
