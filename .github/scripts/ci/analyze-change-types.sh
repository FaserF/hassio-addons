#!/bin/bash
set -eo pipefail

# Get all changed files in this push/PR
if [ "$EVENT_NAME" = "pull_request" ]; then
  CHANGED_FILES=$({ git diff --name-only "$BASE_SHA" "$HEAD_SHA" 2>/dev/null || git diff --name-only HEAD~1 2>/dev/null || git ls-tree -r HEAD --name-only; })
else
  CHANGED_FILES=$({ git diff --name-only HEAD~1 2>/dev/null || git ls-tree -r HEAD --name-only; })
fi

echo "Changed files:"
echo "$CHANGED_FILES"

# Categorize changes
docs_only="true"
needs_build="false"

for file in $CHANGED_FILES; do
  # Check if file requires build (Dockerfile, config, scripts, dependencies, etc.)
  if [[ "$file" == */Dockerfile ]] || \
     [[ "$file" == */build.yaml ]] || \
     [[ "$file" == */build.json ]] || \
     [[ "$file" == */config.yaml ]] || \
     [[ "$file" == */config.json ]] || \
     [[ "$file" == *run.sh ]] || \
     [[ "$file" == *.py ]] || \
     [[ "$file" == *requirements*.txt ]] || \
     [[ "$file" == *package*.json ]] || \
     [[ "$file" == *package-lock.json ]] || \
     [[ "$file" == *pyproject.toml ]] || \
     [[ "$file" == *uv.lock ]] || \
     [[ "$file" == *yarn.lock ]] || \
     [[ "$file" == */rootfs/* ]] || \
     [[ "$file" == */root/* ]]; then
    needs_build="true"
    docs_only="false"
  # Check if it's NOT a documentation/workflow file
  elif [[ "$file" != *.md ]] && \
       [[ "$file" != *.MD ]] && \
       [[ "$file" != .github/workflows/* ]] && \
       [[ "$file" != .github/*.md ]] && \
       [[ "$file" != LICENSE* ]] && \
       [[ "$file" != */CHANGELOG* ]] && \
       [[ "$file" != .gitignore ]] && \
       [[ "$file" != .editorconfig ]]; then
    docs_only="false"
  fi
done

# Check for Manual Triggers in Commit Message or PR Title
COMMIT_MSG=$(git log -1 --pretty=format:"%s")
# PR_TITLE is passed via env
SEARCH_TEXT="$COMMIT_MSG $PR_TITLE"
echo "Run Trigger Check on: $SEARCH_TEXT"

force_supervisor="false"
if [[ "$SEARCH_TEXT" == *"[supervisor]"* ]] || [[ "$SEARCH_TEXT" == *"[test-supervisor]"* ]]; then
   echo "✅ Found [supervisor] trigger!"
   force_supervisor="true"
   needs_build="true"
   # If we force supervisor test, we treat it as if code changed so build runs
fi

if [[ "$SEARCH_TEXT" == *"[build]"* ]] || [[ "$SEARCH_TEXT" == *"[force build]"* ]]; then
   echo "✅ Found [build] trigger!"
   needs_build="true"
fi

# Determine if we should skip heavy supervisor tests based on change volume vs complexity
# Threshold: more than 5 Apps, and all changes are minor (doc/changelog/formatting)
App_COUNT=$(echo "$FILTER_CHANGES" | jq '. | length' 2>/dev/null || echo "0")
skip_supervisor="false"
if [ "$App_COUNT" -gt 5 ] && [ "$docs_only" == "true" ]; then
   echo "🚀 Large docs-only PR detected ($App_COUNT Apps). Skipping heavy tests."
   skip_supervisor="true"
fi

{
  echo "docs_only=$docs_only"
  echo "needs_build=$needs_build"
  echo "force_supervisor=$force_supervisor"
  echo "skip_supervisor=$skip_supervisor"
} >> "$GITHUB_OUTPUT"
echo "Results: docs_only=$docs_only, needs_build=$needs_build, skip_supervisor=$skip_supervisor"
