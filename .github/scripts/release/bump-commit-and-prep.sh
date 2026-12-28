#!/bin/bash
set -eo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

bash "$SCRIPT_DIR/bump-version-and-changelog.sh"

# Debug Git Status (Post-Bump)
echo "Current directory: $(pwd)"
ls -la "${APP_NAME}"
git status
git diff
grep "version:" "${APP_NAME}/config.yaml"

bash "$SCRIPT_DIR/pull-latest-changes.sh"

# Commit locally only — push happens in commit-and-push.sh AFTER all GHCR images are verified
git config user.name "faserf-hermes-agent[bot]"
git config user.email "342667397+faserf-hermes-agent[bot]@users.noreply.github.com"

HAS_RELEASE_COMMIT="false"
if [ -n "$(git status --porcelain "${APP_NAME}")" ]; then
	git add "${APP_NAME}"
	if [ "${CHANGELOG_ONLY:-false}" = "true" ]; then
		COMMIT_MSG="📝 release(${APP_NAME}): update changelog [skip-tests]"
	else
		COMMIT_MSG="🚀 release(${APP_NAME}): version bump [skip-tests]"
	fi
	if git commit -m "$COMMIT_MSG" --author="FaserF <12374134+FaserF@users.noreply.github.com>"; then
		HAS_RELEASE_COMMIT="true"
		echo "✅ Committed locally (deferred push until GHCR images are verified)"
	fi
else
	echo "Nothing to commit (or already committed)"
fi

# Get App Info (Post-Bump)
VERSION=$(yq -r '.version' "${APP_NAME}/config.yaml")
SLUG=$(yq -r '.slug' "${APP_NAME}/config.yaml")
if [ -z "$SLUG" ] || [ "$SLUG" == "null" ]; then
	SLUG=$(echo "${APP_NAME}" | tr '[:upper:]' '[:lower:]')
fi
{
	echo "version=$VERSION"
	echo "slug=$SLUG"
	echo "has_release_commit=$HAS_RELEASE_COMMIT"
} >>"$GITHUB_OUTPUT"

# Delete existing image version (non-fatal, matching continue-on-error: true)
bash "$SCRIPT_DIR/delete-existing-image.sh" || echo "::warning::Failed to delete existing image version (continuing)"

# Prepare build metadata
if [ "${APP_NAME}" != "sap-abap-cloud-dev" ]; then
	bash "$SCRIPT_DIR/prepare-build-metadata.sh"
fi
