#!/bin/bash
# Sourced by detect-targets.sh to filter unchanged apps, sort by priority, and emit outputs

# Skip apps with 0 non-release commits since their last release (unless custom_version, manual bump, or changelog_only)
if [ -n "$AppS" ] && [ -z "$TARGET_VERSION" ] && [ "${IS_MANUAL_BUMP:-false}" != "true" ] && [ "${INPUT_CHANGELOG_ONLY:-false}" != "true" ]; then
  FILTERED_AppS=""
  IFS=','
  for App in $AppS; do
    App=$(echo "$App" | xargs)
    [ -z "$App" ] && continue
    LAST_REL=$(git log -n 1 --format=%H --grep="release(${App}):" -- "${App}/" || true)
    if [ -n "$LAST_REL" ]; then
      NON_REL_COMMITS=$(git log "${LAST_REL}..HEAD" --format="%s" -- "${App}/" | grep -Ecv '^(🚀 release\(|📝 release\()' || true)
      if [ "$NON_REL_COMMITS" -eq 0 ]; then
        echo "⏭️ Skipping ${App}: 0 changes since last release (${LAST_REL:0:7})"
        continue
      fi
    fi
    [ -z "$FILTERED_AppS" ] && FILTERED_AppS="$App" || FILTERED_AppS="$FILTERED_AppS,$App"
  done
  unset IFS
  AppS="$FILTERED_AppS"
  if [ -z "$AppS" ]; then
    SHOULD_RELEASE="false"
    echo "ℹ️ All candidate apps had 0 changes since their last release; skipping release."
  fi
fi

# Sort Apps by priority (only if multiple Apps are affected)
if [ -n "$AppS" ]; then
  App_COUNT=$(echo "$AppS" | tr ',' '\n' | wc -l | tr -d ' ')
  if [ "$App_COUNT" -gt 1 ]; then
    echo "📋 Sorting Apps by priority (multiple Apps detected)..."

    # Split into categories
    NORMAL_AppS=""
    SWITCH_LAN_PLAY_AppS=""
    PTERODACTYL_WINGS_AppS=""
    PTERODACTYL_PANEL_AppS=""
    ANTIGRAVITY_App=""
    SAP_App=""
    UNSUPPORTED_AppS=""

    # Process each App
    IFS=','
    for App in $AppS; do
      App=$(echo "$App" | xargs)  # trim whitespace

      # Check category
      if [[ "$App" == .unsupported/* ]]; then
        # Unsupported Apps go last
        [ -z "$UNSUPPORTED_AppS" ] && UNSUPPORTED_AppS="$App" || UNSUPPORTED_AppS="$UNSUPPORTED_AppS,$App"
      elif [[ "$App" == "sap-abap-cloud-dev" ]]; then
         # SAP goes second-to-last (after antigravity, before unsupported)
        SAP_App="$App"
      elif [[ "$App" == "antigravity-headless" ]]; then
        # antigravity-headless goes third-to-last
        ANTIGRAVITY_App="$App"
      elif [[ "$App" == pterodactyl-panel* ]]; then
         # pterodactyl panel goes fourth-to-last
         [ -z "$PTERODACTYL_PANEL_AppS" ] && PTERODACTYL_PANEL_AppS="$App" || PTERODACTYL_PANEL_AppS="$PTERODACTYL_PANEL_AppS,$App"
      elif [[ "$App" == pterodactyl-wings* ]]; then
         # pterodactyl wings goes fifth-to-last
         [ -z "$PTERODACTYL_WINGS_AppS" ] && PTERODACTYL_WINGS_AppS="$App" || PTERODACTYL_WINGS_AppS="$PTERODACTYL_WINGS_AppS,$App"
      elif [[ "$App" == switch_lan_play* ]]; then
        # switch_lan_play Apps go sixth-to-last
        [ -z "$SWITCH_LAN_PLAY_AppS" ] && SWITCH_LAN_PLAY_AppS="$App" || SWITCH_LAN_PLAY_AppS="$SWITCH_LAN_PLAY_AppS,$App"
      else
        # Normal Apps go first
        [ -z "$NORMAL_AppS" ] && NORMAL_AppS="$App" || NORMAL_AppS="$NORMAL_AppS,$App"
      fi
    done
    unset IFS

    # Rebuild in correct order
    SORTED_AppS=""
    [ -n "$NORMAL_AppS" ] && SORTED_AppS="$NORMAL_AppS"
    [ -n "$SWITCH_LAN_PLAY_AppS" ] && {
      [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$SWITCH_LAN_PLAY_AppS" || SORTED_AppS="$SWITCH_LAN_PLAY_AppS"
    }
    [ -n "$PTERODACTYL_WINGS_AppS" ] && {
        [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$PTERODACTYL_WINGS_AppS" || SORTED_AppS="$PTERODACTYL_WINGS_AppS"
    }
    [ -n "$PTERODACTYL_PANEL_AppS" ] && {
        [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$PTERODACTYL_PANEL_AppS" || SORTED_AppS="$PTERODACTYL_PANEL_AppS"
    }
    [ -n "$ANTIGRAVITY_App" ] && {
      [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$ANTIGRAVITY_App" || SORTED_AppS="$ANTIGRAVITY_App"
    }
    [ -n "$SAP_App" ] && {
      [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$SAP_App" || SORTED_AppS="$SAP_App"
    }
    [ -n "$UNSUPPORTED_AppS" ] && {
      [ -n "$SORTED_AppS" ] && SORTED_AppS="$SORTED_AppS,$UNSUPPORTED_AppS" || SORTED_AppS="$UNSUPPORTED_AppS"
    }

    AppS="$SORTED_AppS"
    echo "✅ Sorted Apps: $AppS"
  fi
fi

# Convert to JSON array (compact format for GitHub Actions output)
if [ -n "$AppS" ]; then
  JSON="$(echo "$AppS" | tr ',' '\n' | jq -R . | jq -s -c .)"
else
  JSON="[]"
fi

echo "Apps: $AppS"
echo "Should release: $SHOULD_RELEASE"
echo "Is auto: $IS_AUTO"
echo "Version type: $VERSION_TYPE"
echo "Is manual bump: ${IS_MANUAL_BUMP:-false}"
echo "Is all: ${IS_ALL:-false}"

# Output as compact JSON (single line) to avoid formatting issues
# shellcheck disable=SC2129
printf "Apps=%s\n" "$JSON" >> "$GITHUB_OUTPUT"
printf "should_release=%s\n" "$SHOULD_RELEASE" >> "$GITHUB_OUTPUT"
printf "is_auto=%s\n" "$IS_AUTO" >> "$GITHUB_OUTPUT"
printf "version_type=%s\n" "$VERSION_TYPE" >> "$GITHUB_OUTPUT"
# shellcheck disable=SC2154
printf "target_version=%s\n" "$TARGET_VERSION" >> "$GITHUB_OUTPUT"
# shellcheck disable=SC2154
printf "is_manual_bump=%s\n" "${IS_MANUAL_BUMP:-false}" >> "$GITHUB_OUTPUT"
printf "is_all=%s\n" "${IS_ALL:-false}" >> "$GITHUB_OUTPUT"
