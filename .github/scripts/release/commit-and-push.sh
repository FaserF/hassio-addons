#!/bin/bash
set -eo pipefail

git config user.name "faserf-hermes-agent[bot]"
git config user.email "342667397+faserf-hermes-agent[bot]@users.noreply.github.com"

MAX_RETRIES=5

for ((i=1; i<=MAX_RETRIES; i++)); do
  echo "Attempt $i of $MAX_RETRIES..."

  # 1. Check status and Commit
  HAS_CHANGES="false"
  if [ -n "$(git status --porcelain "${APP_NAME}")" ]; then
    git add "${APP_NAME}"
    if [ "${CHANGELOG_ONLY:-false}" = "true" ]; then
      COMMIT_MSG="📝 release(${APP_NAME}): update changelog [skip-tests]"
    else
      COMMIT_MSG="🚀 release(${APP_NAME}): version bump [skip-tests]"
    fi
    if git commit -m "$COMMIT_MSG" --author="FaserF <12374134+FaserF@users.noreply.github.com>"; then
      HAS_CHANGES="true"
    fi
  else
    echo "Nothing to commit (or already committed)"
  fi

  # 2. Push
  if git push origin master; then
    echo "✅ Push successful!"
    if [ "$HAS_CHANGES" = "true" ] && [ "${CHANGELOG_ONLY:-false}" != "true" ]; then
      echo "🔄 Triggering Orchestrator Edge Sync for ${APP_NAME}..."
      gh workflow run orchestrator-edge-sync.yaml --ref master -f app="${APP_NAME}" || echo "⚠️ Failed to trigger edge sync workflow"
    fi
    exit 0
  fi

  echo "⚠️ Push failed."
  if [ "$i" -lt "$MAX_RETRIES" ]; then
    # Random jitter (5-14 seconds)
    JITTER=$(( ( RANDOM % 10 )  + 5 ))
    echo "Waiting ${JITTER}s before retry..."
    sleep $JITTER

    echo "🔄 Pulling latest changes (rebase)..."
    git pull --rebase origin master || {
      echo "Rebase failed, trying merge..."
      git rebase --abort 2>/dev/null || true
      git pull origin master --no-rebase || echo "Merge failed"
    }
  fi
done
echo "❌ Failed to push after $MAX_RETRIES attempts"
exit 1
