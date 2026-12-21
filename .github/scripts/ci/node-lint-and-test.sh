#!/bin/bash
set -eo pipefail

# Find directory with package.json (root or app/)
LINT_DIR=""
if [ -f "./${APP_NAME}/package.json" ]; then
  LINT_DIR="./${APP_NAME}"
elif [ -f "./${APP_NAME}/app/package.json" ]; then
  LINT_DIR="./${APP_NAME}/app"
fi

if [ -n "$LINT_DIR" ]; then
  echo "🔍 Processing Node.js project in $LINT_DIR"
  cd "$LINT_DIR"
  npm ci --prefer-offline || npm install

  if npm run | grep -q "lint"; then
    echo "::group::🔍 Running ESLint"
    npm run lint -- --format stylish
    echo "::endgroup::"
  else
    echo "⏭️ No lint script found in package.json, skipping."
  fi

  if npm run | grep -q "test"; then
    echo "::group::🧪 Running Tests"
    npm test
    echo "::endgroup::"
  fi
else
  echo "⏭️ No package.json found, skipping ESLint."
fi
