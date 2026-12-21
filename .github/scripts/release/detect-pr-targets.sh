#!/bin/bash
# Sourced by detect-targets.sh for pull_request merged PR detection

IS_AUTO="true"

# Check if PR was merged
if [ "$PR_MERGED" != "true" ]; then
  echo "PR was not merged, skipping."
  {
    echo "should_release=false"
    echo "Apps=[]"
    echo "is_auto=false"
    echo "version_type=patch"
  } >> "$GITHUB_OUTPUT"
  exit 0
fi

# Check for blocking labels
CLEAN_BLOCK_LABELS=$(echo "$BLOCK_LABELS" | tr '\n' ' ')
for label in $CLEAN_BLOCK_LABELS; do
  if echo "$PR_LABELS" | grep -qi "\"$label\""; then
    echo "⛔ Found blocking label: $label"
    {
      echo "should_release=false"
      echo "Apps=[]"
      echo "is_auto=true"
      echo "version_type=patch"
    } >> "$GITHUB_OUTPUT"
    exit 0
  fi
done

# Get PR Title for safe check
PR_TITLE=$(gh pr view "$PR_NUMBER" --json title --jq '.title' || echo "")

# Check for safe labels
HAS_SAFE="false"
CLEAN_SAFE_LABELS=$(echo "$SAFE_LABELS" | tr '\n' ' ')
for label in $CLEAN_SAFE_LABELS; do
  if echo "$PR_LABELS" | grep -qi "\"$label\""; then
    HAS_SAFE="true"
    break
  fi
done

if [ "$HAS_SAFE" != "true" ]; then
  # Check PR Title for safe patterns (Renovate)
  echo "DEBUG: Checking PR Title: '$PR_TITLE'"
  REGEX_DEP="^⬆️ Update dependency"
  REGEX_TAG="^⬆️ Update .* Docker tag"

  if [[ "$PR_TITLE" =~ $REGEX_DEP ]] || [[ "$PR_TITLE" =~ $REGEX_TAG ]]; then
    echo "✅ Safe PR Title detected (Renovate): $PR_TITLE"
    HAS_SAFE="true"
  else
    echo "No safe labels or safe title patterns found"
    {
      echo "should_release=false"
      echo "Apps=[]"
      echo "is_auto=true"
      echo "version_type=patch"
      echo "target_version="
    } >> "$GITHUB_OUTPUT"
    exit 0
  fi
fi

# Get changed files using PR API as primary source
echo "🔍 Fetching changed files via GitHub API..."
if CHANGED=$(gh pr view "$PR_NUMBER" --json files --jq '.files[].path' 2>/dev/null); then
  echo "✅ Successfully fetched changed files from PR API"
else
  echo "⚠️ Failed to fetch changed files from PR API (Branch might be deleted). Using git diff fallback..."
  # HEAD is the merge commit. HEAD^ is the state before the PR merge.
  CHANGED=$(git diff --name-only HEAD^ HEAD)
fi

if [ -z "$CHANGED" ]; then
  echo "❌ Error: Could not detect any changed files for verification."
  {
    echo "should_release=false"
    echo "Apps=[]"
    echo "is_auto=true"
    echo "version_type=patch"
  } >> "$GITHUB_OUTPUT"
  exit 0
fi

# Check if this is a base image update by checking PR title/description
IS_BASE_IMAGE_UPDATE="false"
# PR_TITLE is already fetched above
PR_BODY=$(gh pr view "$PR_NUMBER" --json body --jq '.body' || echo "")
if echo "$PR_TITLE $PR_BODY" | grep -qiE "(base.*image|hassio-addons/(base|debian-base|base-python)|App base images|Bailys|Homeassistant App Base|Important Update)"; then
  IS_BASE_IMAGE_UPDATE="true"
  echo "🔍 Base image update detected from PR title/description"
fi

# ----------------------------------------------------------------
# Identify affected Apps
# ----------------------------------------------------------------
# If base image update, release ALL affected Apps (not just AUTO_RELEASE_AppS)
# NOTE: .unsupported Apps are excluded - they are built locally from unsupported branch
if [ "$IS_BASE_IMAGE_UPDATE" == "true" ]; then
  echo "🔍 Base image update - releasing all affected Apps (excluding .unsupported)"
  # Find all Apps with changed Dockerfile or build.yaml
  for file in $CHANGED; do
    # Skip .unsupported and .dev Apps
    if [[ "$file" =~ ^\.unsupported/ ]] || [[ "$file" =~ ^\.dev/ ]]; then
      echo "  ⏭️ Skipping .unsupported/.dev App: $file"
      continue
    fi

    # Extract App directory from file path (only regular Apps)
    if [[ "$file" =~ ^([^/]+)/ ]]; then
      App_dir="${BASH_REMATCH[1]}"
    else
      continue
    fi

    # Check if Dockerfile or build.yaml in this App was changed
    if echo "$CHANGED" | grep -qE "^${App_dir}/(Dockerfile|build\.yaml)$"; then
      # Skip if already added
      if [[ ! ",$AppS," =~ ,"$App_dir", ]]; then
        [ -z "$AppS" ] && AppS="$App_dir" || AppS="$AppS,$App_dir"
        echo "  ✅ Added $App_dir (Dockerfile/build.yaml changed)"
      fi
    fi
  done
else
  # ----------------------------------------------------------------
  # Detect NEW Apps (config.yaml added)
  # ----------------------------------------------------------------
  echo "🔍 Checking for newly or modified Apps..."
  CLEAN_IGNORE_AppS="$(echo "$AUTO_RELEASE_IGNORE" | tr '\n' ' ')"

  # Loop through changed files to detect affected Apps
  for file in $CHANGED; do
     # Skip .unsupported and .dev
     if [[ "$file" == .unsupported/* ]] || [[ "$file" == .dev/* ]]; then
        continue
     fi

     # Extract App slug (first directory level)
     if [[ "$file" =~ ^([^/]+)/ ]]; then
        App_dir="${BASH_REMATCH[1]}"

        # Skip hidden directories (like .github, .scripts), internal folders (_images), or docs
        if [[ "$App_dir" == .* ]] || [[ "$App_dir" == _* ]] || [[ "$App_dir" == "docs" ]]; then
           continue
        fi

        # Skip if already identified as target
        if [[ ",$AppS," =~ ,"$App_dir", ]]; then
           continue
        fi

        # IMPORTANT: Verify it's actually an App directory by checking for config.yaml
        if [ ! -f "${App_dir}/config.yaml" ]; then
           continue
        fi

        # 1. Detect NEW Apps (config.yaml added)
        if [[ "$file" == "${App_dir}/config.yaml" ]] && git diff --name-status HEAD^ HEAD | grep -qE "^A.*${file}"; then
            echo "  🚀 Detected NEW App: $App_dir"
            [ -z "$AppS" ] && AppS="$App_dir" || AppS="$AppS,$App_dir"
            continue
        fi

        # 2. Detect updates for ALL Apps (except ignored)
        if [[ " $CLEAN_IGNORE_AppS " != *" $App_dir "* ]]; then
           # Skip dev/lint/test/UI/build/non-security dependency updates across all Apps
           if echo "$PR_TITLE" | grep -qiE "\b(eslint|@eslint|prettier|ruff|mypy|pytest|@types/|markdownlint|stylelint|shellcheck|hadolint|actionlint|vitest|jest|typescript|tailwindcss|vite|@vitejs/|framer-motion|motion|lucide-react|androidx\.|org\.jetbrains\.kotlin)\b"; then
             echo "  ⏭️ Skipping $App_dir auto-release (non-critical dev/UI/build dependency update: $PR_TITLE)"
             continue
           fi

           IS_VERSION_BUMP="false"
           if git diff HEAD^ HEAD -U0 "${App_dir}/config.yaml" 2>/dev/null | grep -q '^+version:'; then
             IS_VERSION_BUMP="true"
           fi

           # Skip non-security dependency-only PRs that do not touch Dockerfile/build.yaml or bump config.yaml
           IS_DEP_PR="false"
           if echo "$PR_LABELS" | grep -qi '"dependencies"' || echo "$PR_TITLE" | grep -qiE '^(⬆️ (Update|Replace) (dependency|plugin)|chore\(deps\))'; then
             IS_DEP_PR="true"
           fi
           IS_SECURITY_PR="false"
           if echo "$PR_TITLE $PR_BODY" | grep -qiE '(security|cve-[0-9]+|vulnerab|dependabot)'; then
             IS_SECURITY_PR="true"
           fi
           if [ "$IS_DEP_PR" == "true" ] && [ "$IS_BASE_IMAGE_UPDATE" != "true" ] && [ "$IS_VERSION_BUMP" != "true" ] && [ "$IS_SECURITY_PR" != "true" ]; then
             if ! echo "$CHANGED" | grep -qE "^${App_dir}/(Dockerfile|build\.yaml)$"; then
               echo "  ⏭️ Skipping $App_dir auto-release (non-security dependency update without Dockerfile/build.yaml/version change: $PR_TITLE)"
               continue
             fi
           fi

           # Skip docs/test/lockfile-only changes inside an App directory
           if ! echo "$CHANGED" | grep -E "^${App_dir}/" | grep -qvE "^${App_dir}/(.*\.md|tests/.*|.*_test\.py|test_.*\.py|package-lock\.json|yarn\.lock|pnpm-lock\.yaml|uv\.lock)$"; then
             if [ "$IS_VERSION_BUMP" != "true" ]; then
               echo "  ⏭️ Skipping $App_dir auto-release (docs/tests/lockfile-only changes)"
               continue
             fi
           fi

           # Prebuilt upstream-product Apps: only auto-release on base image, version bump, or Dockerfile/build.yaml changes
           if [ "$App_dir" == "AegisBot" ] || [ "$App_dir" == "EntraMirror" ]; then
             HAS_DOCKER_OR_BUILD="false"
             if echo "$CHANGED" | grep -qE "^${App_dir}/(Dockerfile|build\.yaml)$"; then
               HAS_DOCKER_OR_BUILD="true"
             fi
             if [ "$IS_BASE_IMAGE_UPDATE" != "true" ] && [ "$IS_VERSION_BUMP" != "true" ] && [ "$HAS_DOCKER_OR_BUILD" != "true" ]; then
               echo "  ⏭️ Skipping $App_dir auto-release (prebuilt upstream App; requirements/lockfile update only)"
               continue
             fi
           fi

           # Special rule for whatsapp: only auto-release on base image, version bump, or STABLE baileys updates
           if [ "$App_dir" == "whatsapp" ]; then
             IS_BAILEYS_UPDATE="false"
             if echo "$PR_TITLE" | grep -qiE "baileys"; then
               BAILEYS_PKG_VER=$(node -e "try{const p=JSON.parse(require('fs').readFileSync('whatsapp/app/package.json','utf8'));console.log((p.dependencies?.['@whiskeysockets/baileys']||'').replace(/^[\^~v]/,''))}catch{}" 2>/dev/null || echo "")
               if echo "$PR_TITLE $PR_LABELS $BAILEYS_PKG_VER" | grep -qiE "-(rc|alpha|beta|dev|next)|baileys-rc"; then
                 echo "  ⏭️ Skipping whatsapp auto-release (Baileys RC/pre-release update: ${BAILEYS_PKG_VER:-unknown}; stable releases only)"
               elif [[ "$BAILEYS_PKG_VER" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
                 IS_BAILEYS_UPDATE="true"
               else
                 echo "  ⏭️ Skipping whatsapp auto-release (non-stable Baileys version: ${BAILEYS_PKG_VER:-unknown})"
               fi
             fi
             if [ "$IS_BASE_IMAGE_UPDATE" != "true" ] && [ "$IS_BAILEYS_UPDATE" != "true" ] && [ "$IS_VERSION_BUMP" != "true" ]; then
               echo "  ⏭️ Skipping whatsapp auto-release (not a base image, version bump, or stable baileys update)"
               continue
             fi
           fi

           echo "  ✅ Added $App_dir (Changed file: $file)"
           [ -z "$AppS" ] && AppS="$App_dir" || AppS="$AppS,$App_dir"
        else
           echo "  ⏭️ Skipping ignored App: $App_dir"
        fi
     fi
  done
fi

# ----------------------------------------------------------------
# Check for Manual Version Bumps in PR (Manifest Version Change)
# ----------------------------------------------------------------
echo "🔍 Checking for explicit version bumps in config.yaml..."
# Check for version changes in any config.yaml
for file in $CHANGED; do
  if [[ "$file" == *"/config.yaml" ]]; then
    App_dir=$(dirname "$file")
    App_slug=$(basename "$App_dir")

    # Skip .unsupported
    if [[ "$App_dir" == .unsupported/* ]]; then continue; fi

    # Check if version field actually changed
    if git rev-parse --verify HEAD^:"$file" >/dev/null 2>&1; then
        OLD_VERSION=$(git show HEAD^:"$file" | grep "^version:" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")
    else
        OLD_VERSION=""
    fi
    NEW_VERSION=$(grep "^version:" "$file" | head -n 1 | awk '{print $2}' | tr -d '"' | tr -d "'")

    if [ "$OLD_VERSION" != "$NEW_VERSION" ] && [ -n "$NEW_VERSION" ]; then
       echo "🚀 Detected explicit version bump in $App_slug: $OLD_VERSION -> $NEW_VERSION"
       # Add to AppS if not already there
       if [[ ! ",$AppS," =~ ,"$App_slug", ]]; then
         [ -z "$AppS" ] && AppS="$App_slug" || AppS="$AppS,$App_slug"
       fi
       # Use this version instead of patch bump
       TARGET_VERSION="$NEW_VERSION"
       VERSION_TYPE="patch" # Dummy value
       IS_MANUAL_BUMP="true"
    fi
  fi
done

[ -n "$AppS" ] && SHOULD_RELEASE="true"
