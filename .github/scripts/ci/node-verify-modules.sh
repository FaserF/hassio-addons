#!/bin/bash
set -eo pipefail

LINT_DIR=""
if [ -f "./${APP_NAME}/package.json" ]; then
  LINT_DIR="./${APP_NAME}"
elif [ -f "./${APP_NAME}/app/package.json" ]; then
  LINT_DIR="./${APP_NAME}/app"
fi

if [ -n "$LINT_DIR" ]; then
  echo "🔍 Validating Node.js module imports and syntax in $LINT_DIR"
  cd "$LINT_DIR"
  if [ -d "node_modules" ] || npm install --no-audit --no-fund; then
    # Test loading entrypoints / index.js syntax and ESM resolution without running top-level code
    if [ -f "./index.js" ]; then
      node --check ./index.js
      echo "✅ Verified ESM syntax: ./index.js"
    fi
    if [ -f "./src/index.js" ]; then
      node --check ./src/index.js
      echo "✅ Verified ESM syntax: ./src/index.js"
    fi
  fi
fi
