#!/bin/bash
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

AppS=""
SHOULD_RELEASE="false"
IS_AUTO="false"
VERSION_TYPE="patch"
TARGET_VERSION=""
IS_ALL="false"

# ----------------------------------------------------------------
# MANUAL DISPATCH
# ----------------------------------------------------------------
if [ "$EVENT_NAME" == "workflow_dispatch" ]; then
  IS_AUTO="false"
  VERSION_TYPE="${INPUT_VERSION:-patch}"
  TARGET_VERSION="${INPUT_CUSTOM_VERSION}"

  if [ -n "$TARGET_VERSION" ]; then
      echo "🔍 Custom target version provided: $TARGET_VERSION"
      VERSION_TYPE="patch" # Dummy value for increment arg
  fi

  echo "🔍 Manual dispatch detected"
  echo "  INPUT_App: '$INPUT_App'"
  echo "  INPUT_VERSION: '$INPUT_VERSION'"

  if [ "$INPUT_App" == "all" ]; then
    IS_ALL="true"
    # Find all Apps (matching Python script logic)
    echo "🔍 Finding all Apps..."
    SKIP_AppS="homeassistant-test-instance"

    # Regular Apps (top-level directories with config.yaml)
    # NOTE: .unsupported Apps are excluded - they are built locally from unsupported branch
    for item in */; do
      item_name="${item%/}"
      if [ -f "${item}config.yaml" ] && [ ! "${item_name#.}" != "$item_name" ] && [ ! "${item_name#_}" != "$item_name" ]; then
        # Skip test Apps
        skip=false
        for skip_item in $SKIP_AppS; do
          if [ "$item_name" == "$skip_item" ]; then
            skip=true
            break
          fi
        done
        if [ "$skip" == "false" ]; then
          [ -z "$AppS" ] && AppS="$item_name" || AppS="$AppS,$item_name"
        fi
      fi
    done

    # .unsupported Apps are NOT included - they are built locally from unsupported branch
    echo "ℹ️ Skipping .unsupported Apps (built locally from unsupported branch)"

    SHOULD_RELEASE="true"
    echo "📦 Found Apps: $AppS"
    echo "Count: $(echo "$AppS" | tr ',' '\n' | wc -l)"
  elif [ -n "$INPUT_App" ] && [ "$INPUT_App" != "detect" ]; then
    IS_ALL="false"
    # Handle comma-separated list
    IFS=',' read -ra INPUT_AppS_ARRAY <<< "$INPUT_App"
    VALID_AppS=""

    for App in "${INPUT_AppS_ARRAY[@]}"; do
        App=$(echo "$App" | xargs) # trim whitespace

        # Resolve directory name case-insensitively if exact match doesn't exist
        if [ ! -d "$App" ]; then
            REAL_DIR=$(find . -maxdepth 1 -mindepth 1 -type d -iname "$App" -exec basename {} \; | head -n 1)
            if [ -n "$REAL_DIR" ]; then
                echo "ℹ️ Resolved '$App' to actual directory '$REAL_DIR'"
                App="$REAL_DIR"
            fi
        fi

        # Check if it exists (basic check, though dynamic check happens later too)
        if [ ! -d "$App" ]; then
            echo "⚠️ Warning: App directory '$App' does not exist. Skipping."
            continue
        fi

        # Check unsupported and in-development
        if [[ "$App" == .unsupported/* ]] || [[ "$App" == .unsupported* ]] || [[ "$App" == .dev/* ]] || [[ "$App" == .dev* ]]; then
          echo "❌ Error: .unsupported and .dev Apps cannot be released as pre-built stable images"
          echo "   They are built locally from their respective branches (unsupported/dev/edge)"
          echo "   Skipping $App"
          continue
        fi

        [ -z "$VALID_AppS" ] && VALID_AppS="$App" || VALID_AppS="$VALID_AppS,$App"
    done

    if [ -n "$VALID_AppS" ]; then
        AppS="$VALID_AppS"
        SHOULD_RELEASE="true"
        echo "📦 Apps to release: $AppS"
    else
        echo "❌ No valid Apps found to release from input: '$INPUT_App'"
        SHOULD_RELEASE="false"
    fi
  elif [ "$INPUT_App" == "detect" ]; then
    IS_ALL="false"
    echo "🔍 Auto-detection triggered manually (checking HEAD^ vs HEAD)"

    # Get list of changed files
    CHANGED_FILES=$(git diff --name-only HEAD^ HEAD)

    for file in $CHANGED_FILES; do
      # Skip .unsupported and .dev Apps
      if [[ "$file" == .unsupported/* ]] || [[ "$file" == .dev/* ]]; then
        echo "⏭️ Skipping .unsupported/.dev App: $file"
        continue
      fi

      if [[ "$file" == *"/config.yaml" ]]; then
        App_dir=$(dirname "$file")
        App_name=$(basename "$App_dir")

        # Check if version changed
        # Get old version (handle new file case)
        if git rev-parse --verify HEAD^:"$file" >/dev/null 2>&1; then
            OLD_VERSION=$(git show HEAD^:"$file" | grep "^version:" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
        else
            OLD_VERSION=""
            echo "  ℹ️ New file detected (no old version)"
        fi
        # Get new version
        NEW_VERSION=$(grep "^version:" "$file" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")

        if [ "$OLD_VERSION" != "$NEW_VERSION" ] && [ -n "$NEW_VERSION" ]; then
           echo "🚀 Detected version bump in $App_name: $OLD_VERSION -> $NEW_VERSION"
           [ -z "$AppS" ] && AppS="$App_name" || AppS="$AppS,$App_name"
           SHOULD_RELEASE="true"
           IS_MANUAL_BUMP="true"
           TARGET_VERSION="$NEW_VERSION"
           VERSION_TYPE="patch" # Dummy value
        fi
      fi
    done

    if [ -z "$AppS" ]; then
      echo "ℹ️ No version bumps detected in last commit."
    fi
  else
    IS_ALL="false"
    echo "⚠️ Invalid or missing App input: '$INPUT_App'"
    SHOULD_RELEASE="false"
  fi

# ----------------------------------------------------------------
# REPOSITORY DISPATCH
# ----------------------------------------------------------------
elif [ "$EVENT_NAME" == "repository_dispatch" ]; then
  IS_AUTO="true"
  VERSION_TYPE="${DISPATCH_VERSION:-patch}"

  if [ -n "$DISPATCH_App" ]; then
    AppS="$DISPATCH_App"
    SHOULD_RELEASE="true"
  fi

# ----------------------------------------------------------------
# MERGED PR (Auto-release)
# ----------------------------------------------------------------
elif [ "$EVENT_NAME" == "pull_request" ]; then
  # shellcheck source=detect-pr-targets.sh
  source "$SCRIPT_DIR/detect-pr-targets.sh"

# ----------------------------------------------------------------
# PUSH TO MASTER (Manual Version Bump Detection or release(all) trigger)
# ----------------------------------------------------------------
elif [ "$EVENT_NAME" == "push" ]; then
   IS_AUTO="false"

   # Check for "release(all)" in commit message
   COMMIT_MSG="$HEAD_COMMIT_MSG"
   if echo "$COMMIT_MSG" | grep -qi "release(all)"; then
     echo "🚀 Detected 'release(all)' in commit message - releasing all Apps"
     SKIP_AppS="homeassistant-test-instance sap-abap-cloud-dev"

     # Regular Apps (top-level directories with config.yaml)
     # NOTE: .unsupported Apps are excluded - they are built locally from unsupported branch
     for item in */; do
       item_name="${item%/}"
       if [ -f "${item}config.yaml" ] && [ ! "${item_name#.}" != "$item_name" ] && [ ! "${item_name#_}" != "$item_name" ]; then
         # Skip test Apps
         skip=false
         for skip_item in $SKIP_AppS; do
           if [ "$item_name" == "$skip_item" ]; then
             skip=true
             break
           fi
         done
         if [ "$skip" == "false" ]; then
           [ -z "$AppS" ] && AppS="$item_name" || AppS="$AppS,$item_name"
         fi
       fi
     done

     # .unsupported Apps are NOT included - they are built locally from unsupported branch
     echo "ℹ️ Skipping .unsupported Apps (built locally from unsupported branch)"

     SHOULD_RELEASE="true"
     VERSION_TYPE="patch" # Default for release(all)
     echo "📦 Found Apps: $AppS"
   else
     IS_ALL="false"
     # Original logic: Detect manual version bumps
     # NOTE: .unsupported Apps are excluded - they are built locally from unsupported branch
     # Get list of changed files across the entire push range (not just HEAD^ HEAD)
     if [ -n "${EVENT_BEFORE:-}" ] && [ "${EVENT_BEFORE}" != "0000000000000000000000000000000000000000" ] && git cat-file -e "${EVENT_BEFORE}^{commit}" 2>/dev/null; then
       DIFF_BASE="${EVENT_BEFORE}"
     else
       DIFF_BASE="HEAD^"
     fi
     CHANGED_FILES=$(git diff --name-only "${DIFF_BASE}" "${EVENT_SHA:-HEAD}")

     for file in $CHANGED_FILES; do
       # Skip .unsupported Apps - they are built locally from unsupported branch
       if [[ "$file" == .unsupported/* ]]; then
         echo "⏭️ Skipping .unsupported App: $file (built locally from unsupported branch)"
         continue
       fi

       if [[ "$file" == *"/config.yaml" ]]; then
         App_dir=$(dirname "$file")
         App_name=$(basename "$App_dir")

         # Check if version changed
         # Get old version (handle new file case)
         if git rev-parse --verify "${DIFF_BASE}:${file}" >/dev/null 2>&1; then
             OLD_VERSION=$(git show "${DIFF_BASE}:${file}" | grep "^version:" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
         else
             OLD_VERSION=""
             echo "  ℹ️ New file detected (no old version)"
         fi
         # Get new version
         NEW_VERSION=$(grep "^version:" "$file" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")

         if [ "$OLD_VERSION" != "$NEW_VERSION" ] && [ -n "$NEW_VERSION" ]; then
            echo "🚀 Detected version bump in $App_name: $OLD_VERSION -> $NEW_VERSION"
            [ -z "$AppS" ] && AppS="$App_name" || AppS="$AppS,$App_name"
            SHOULD_RELEASE="true"
            IS_MANUAL_BUMP="true"
            TARGET_VERSION="$NEW_VERSION"
            VERSION_TYPE="patch" # Dummy value
         fi
       fi
     done

     # Retroactive self-heal: if any regular App has a config.yaml version missing from CHANGELOG.md,
     # queue it for --changelog-only generation so changelogs never stay out of sync.
     for item in */; do
       item_name="${item%/}"
       [[ "$item_name" == .* ]] || [[ "$item_name" == _* ]] && continue
       [ -f "${item_name}/config.yaml" ] && [ -f "${item_name}/CHANGELOG.md" ] || continue
       CUR_VER=$(grep "^version:" "${item_name}/config.yaml" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
       [ -z "$CUR_VER" ] && continue
       if ! grep -qE "^## \[?v?${CUR_VER//./\\.}(\]| |\$)" "${item_name}/CHANGELOG.md"; then
         if [[ ! ",$AppS," =~ ,"$item_name", ]]; then
           echo "🩹 Retroactive changelog fix queued for $item_name (missing $CUR_VER in CHANGELOG.md)"
           [ -z "$AppS" ] && AppS="$item_name" || AppS="$AppS,$item_name"
           SHOULD_RELEASE="true"
           IS_MANUAL_BUMP="true"
           [ -z "$TARGET_VERSION" ] && TARGET_VERSION="$CUR_VER"
           VERSION_TYPE="patch"
         fi
       fi
     done
   fi

fi

# shellcheck source=sort-and-filter-apps.sh
source "$SCRIPT_DIR/sort-and-filter-apps.sh"
