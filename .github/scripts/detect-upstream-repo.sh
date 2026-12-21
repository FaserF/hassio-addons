#!/bin/bash
set -eo pipefail

NEEDS_TOKEN="false"
OWNER=""
REPO_NAME=""
if [ -f "${APP_NAME}/Dockerfile" ] && grep -q 'id=github_token' "${APP_NAME}/Dockerfile"; then
  NEEDS_TOKEN="true"
  UPSTREAM=$(yq -r '.options.github_repo // ""' "${APP_NAME}/config.yaml" 2>/dev/null || echo "")
  if [ -z "$UPSTREAM" ] || [ "$UPSTREAM" = "null" ]; then
    URL=$(yq -r '.url // ""' "${APP_NAME}/config.yaml" 2>/dev/null || echo "")
    CANDIDATE=$(echo "$URL" | sed -nE 's#^https?://github\.com/([^/]+/[^/#]+).*#\1#p')
    if [[ "$CANDIDATE" != */hassio-addons ]]; then
      UPSTREAM="$CANDIDATE"
    fi
  fi
  if [ -z "$UPSTREAM" ] || [ "$UPSTREAM" = "null" ]; then
    UPSTREAM=$(grep -Eo 'https://(api\.)?github\.com/(repos/)?[^/]+/[^/"]+' "${APP_NAME}/Dockerfile" | grep -v 'hassio-addons' | head -n 1 | sed -E 's#^https://(api\.)?github\.com/(repos/)?##' || echo "")
  fi
  if [[ "$UPSTREAM" == */* ]]; then
    OWNER="${UPSTREAM%%/*}"
    REPO_NAME="${UPSTREAM#*/}"
  fi
fi
{
  echo "needs_token=$NEEDS_TOKEN"
  echo "owner=$OWNER"
  echo "repo=$REPO_NAME"
} >> "$GITHUB_OUTPUT"
