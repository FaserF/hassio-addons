#!/bin/bash
set -eo pipefail

git config user.name "faserf-hermes-agent[bot]"
git config user.email "342667397+faserf-hermes-agent[bot]@users.noreply.github.com"

# Store local changes for this App
App_FILES="."
if [ -n "$(git status --porcelain)" ]; then
  echo "📦 Stashing local changes for ${APP_NAME}..."
  git stash push -u -m "temp-stash-${APP_NAME}" || echo "No changes to stash"
fi

# Fetch and update to latest master
git fetch origin master
git reset --hard origin/master

# Restore and reapply local changes
if git stash list | grep -q "temp-stash-${APP_NAME}"; then
  STASH_ENTRY=$(git stash list | grep "temp-stash-${APP_NAME}" | head -n1 | cut -d: -f1)
  if [ -n "$STASH_ENTRY" ]; then
    # Apply stash (don't pop, in case of conflicts)
    git stash apply "$STASH_ENTRY" || {
      echo "⚠️ Merge conflict detected, resolving..."
      # If there's a conflict, resolve by taking our version (the App files)
      git checkout --ours -- "$App_FILES" 2>/dev/null || true
      git add "$App_FILES"
      # Clean up the stash
      git stash drop "$STASH_ENTRY" 2>/dev/null || true
    }
  fi
fi

# Ensure we're on the latest master (handle any merge state)
git merge --abort 2>/dev/null || true
git rebase --abort 2>/dev/null || true
git rebase --abort 2>/dev/null || true

# Reapply changes one more time if needed
if [ -n "$(git status --porcelain "$App_FILES")" ]; then
  echo "✅ Local changes preserved for ${APP_NAME}"
fi
