#!/bin/bash
set -eo pipefail

git config user.name "faserf-hermes-agent[bot]"
git config user.email "342667397+faserf-hermes-agent[bot]@users.noreply.github.com"

# Defensive fallback: commit any remaining changes under ${APP_NAME} locally first
HAS_CHANGES="${HAS_RELEASE_COMMIT:-false}"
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
fi

git fetch origin master
AHEAD=$(git rev-list --count origin/master..HEAD)
if [ "$AHEAD" -eq 0 ]; then
	echo "Nothing to push (HEAD is up to date with origin/master)"
	exit 0
fi

if [ "$HAS_CHANGES" != "true" ] && [[ "$(git log -1 --pretty=%s)" == "🚀 release("* ]]; then
	HAS_CHANGES="true"
fi

MAX_RETRIES=5

for ((i = 1; i <= MAX_RETRIES; i++)); do
	echo "Attempt $i of $MAX_RETRIES..."

	git fetch origin master
	if ! git rebase -X theirs origin/master; then
		echo "⚠️ Rebase failed."
		git rebase --abort 2>/dev/null || true
		if [ "$i" -lt "$MAX_RETRIES" ]; then
			JITTER=$(((RANDOM % 10) + 5))
			echo "Waiting ${JITTER}s before retry..."
			sleep "$JITTER"
			continue
		fi
		echo "❌ Failed to rebase after $MAX_RETRIES attempts"
		exit 1
	fi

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
		JITTER=$(((RANDOM % 10) + 5))
		echo "Waiting ${JITTER}s before retry..."
		sleep "$JITTER"
	fi
done
echo "❌ Failed to push after $MAX_RETRIES attempts"
exit 1
