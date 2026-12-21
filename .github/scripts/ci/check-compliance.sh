#!/bin/bash
set -eo pipefail

set +e
# Add App name as header for report aggregation
echo "App: ${APP_NAME}" > compliance_report.txt
python3 .scripts/check_compliance.py "./${APP_NAME}" >> compliance_report.txt 2>&1
exit_code=$?
set -e

echo "::group::Compliance Report"
cat compliance_report.txt
echo "::endgroup::"

if [ "$exit_code" -ne 0 ]; then
  echo "status=failure" >> "$GITHUB_OUTPUT"
else
  echo "status=success" >> "$GITHUB_OUTPUT"
fi

# Sanitize App name for artifact naming (replace / with -)
App_SAFE=$(echo "${APP_NAME}" | tr '/' '-')
echo "App_safe=$App_SAFE" >> "$GITHUB_OUTPUT"
