#!/bin/bash
set -eo pipefail

echo "Starting failure monitor for 'all' release..."
echo "Will cancel remaining jobs if 3 failures are detected."
echo "Will also cancel remaining jobs after 5 successful skipped Apps."
echo ""

MAX_FAILURES=3
MAX_SKIPPED_SUCCESS=5
CHECK_INTERVAL=30  # Check every 30 seconds
MAX_WAIT_TIME=3600  # Maximum wait time: 1 hour
ELAPSED=0

# Wait for jobs to populate first
echo "Waiting for release jobs to be registered by GitHub Actions..."
while true; do
  JOBS=$(gh api "repos/${GH_REPOSITORY}/actions/runs/${GH_RUN_ID}/jobs" --paginate --jq '.jobs[] | select(.name | startswith("🚀 Release"))' || echo "")
  TOTAL_COUNT=$(echo "$JOBS" | jq -r '.name' | grep -c . || true)
  if [ "$TOTAL_COUNT" -gt 0 ]; then
    echo "✅ Found $TOTAL_COUNT release jobs. Starting monitor loop."
    break
  fi
  if [ $ELAPSED -ge 300 ]; then
    echo "⚠️ Timeout waiting for release jobs to populate. Exiting monitor."
    exit 0
  fi
  sleep 10
  ELAPSED=$((ELAPSED + 10))
done

ELAPSED=0
while [ $ELAPSED -lt $MAX_WAIT_TIME ]; do
  # Get all release jobs for this workflow run
  JOBS=$(gh api "repos/${GH_REPOSITORY}/actions/runs/${GH_RUN_ID}/jobs" --paginate --jq '.jobs[] | select(.name | startswith("🚀 Release"))' || echo "[]")

  # Count failed jobs
  FAILED_COUNT=$(echo "$JOBS" | jq -r 'select(.conclusion == "failure" or .conclusion == "cancelled" or .conclusion == "timed_out") | .name' | grep -c . || true)
  FAILED_COUNT=$((FAILED_COUNT + 0)) # Ensure integer

  # Count successful skipped jobs
  SKIPPED_COUNT=$(echo "$JOBS" | jq -r 'select(.conclusion == "success" and (.name | contains("skipped") or contains("Skipped"))) | .name' | grep -c . || true)
  SKIPPED_COUNT=$((SKIPPED_COUNT + 0)) # Ensure integer

  TOTAL_COUNT=$(echo "$JOBS" | jq -r '.name' | grep -c . || true)
  TOTAL_COUNT=$((TOTAL_COUNT + 0)) # Ensure integer

  RUNNING_COUNT=$(echo "$JOBS" | jq -r 'select(.status != "completed") | .name' | grep -c . || true)
  RUNNING_COUNT=$((RUNNING_COUNT + 0)) # Ensure integer

  echo "[$(date +'%H:%M:%S')] Status: $FAILED_COUNT failed, $SKIPPED_COUNT skipped (successful), $RUNNING_COUNT running, $TOTAL_COUNT total"

  # Check if skipped threshold reached
  if [ "$SKIPPED_COUNT" -ge "$MAX_SKIPPED_SUCCESS" ]; then
    echo ""
    echo "✅ Threshold reached: $SKIPPED_COUNT successful skipped Apps (threshold: $MAX_SKIPPED_SUCCESS)"
    echo "ℹ️  Most Apps are likely working. Stopping monitor (builds will continue running)."
    echo ""
    echo "✅ Monitor completed early: $SKIPPED_COUNT successful skipped Apps detected. Remaining releases will continue."
    exit 0
  fi

  # Check if failure threshold reached
  if [ "$FAILED_COUNT" -ge "$MAX_FAILURES" ]; then
    echo ""
    echo "❌ Threshold reached: $FAILED_COUNT failures (threshold: $MAX_FAILURES)"
    echo "⚠️  WARNING: Too many Apps have failed. Cancelling remaining release jobs..."

    # Get all release jobs that are not completed
    RUNNING_JOBS=$(echo "$JOBS" | jq -r 'select(.status != "completed") | .id')

    if [ -z "$RUNNING_JOBS" ] || [ "$RUNNING_JOBS" = "" ]; then
      echo "ℹ️  No remaining jobs to cancel"
    else
      CANCELLED_COUNT=0
      while IFS= read -r JOB_ID; do
        if [ -n "$JOB_ID" ] && [ "$JOB_ID" != "null" ]; then
          echo "Cancelling job ID: $JOB_ID"
          gh api "repos/${GH_REPOSITORY}/actions/jobs/$JOB_ID" -X POST -f state=cancelled 2>/dev/null || echo "  (Job $JOB_ID may have already completed)"
          ((CANCELLED_COUNT++)) || true
        fi
      done <<< "$RUNNING_JOBS"

      echo "✅ Cancelled $CANCELLED_COUNT remaining release job(s)"
    fi

    echo ""
    echo "⚠️  WARNING: Too many Apps failed ($FAILED_COUNT/$MAX_FAILURES threshold). Remaining releases have been cancelled."
    exit 0
  fi

  # If no more running jobs, exit
  if [ "$RUNNING_COUNT" -eq 0 ]; then
    echo ""
    echo "✅ All release jobs completed. Final status: $FAILED_COUNT failed, $SKIPPED_COUNT skipped (successful) out of $TOTAL_COUNT total"
    exit 0
  fi

  # Wait before next check
  sleep $CHECK_INTERVAL
  ELAPSED=$((ELAPSED + CHECK_INTERVAL))
done

echo ""
echo "⏱️  Monitor timeout reached. Jobs may still be running."
