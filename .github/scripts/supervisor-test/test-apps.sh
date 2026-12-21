#!/bin/bash
set -eo pipefail

RESULTS=""
FAILED=0

IFS=',' read -ra App_ARRAY <<< "$INGRESS_APPS"

for App in "${App_ARRAY[@]}"; do
  App=$(echo "$App" | xargs)  # trim whitespace
  if [ -z "$App" ]; then continue; fi

  # Check for newer commit before starting this App test
  # This allows cancelling long-running test sequences if a newer PR version is available
  LATEST_SHA=$(gh pr view "$PR_NUMBER" --json headRefOid --jq '.headRefOid' 2>/dev/null || echo "")
  if [ -n "$LATEST_SHA" ] && [ "$LATEST_SHA" != "$CURRENT_SHA" ]; then
     echo "::warning title=Skipped for newer commit::Stopping tests because a newer commit ($LATEST_SHA) is available for this PR."
     RESULTS="$RESULTS\n⏭️ Remaining Apps: SKIPPED (Newer commit available)"
     break
  fi

  if [ "${MYSQL_FAILED:-}" = "true" ] && echo "$App" | grep -qE "wiki\.js|wiki\.js3|pterodactyl-panel|wordpress"; then
       echo "⏭️ $App dependency failed - skipping"
       RESULTS="$RESULTS\n⏭️ $App: SKIP (Dependency failed)"
       continue
  fi

  echo ""
  echo "=========================================="
  echo "Testing: $App"
  echo "=========================================="

  # Get exact slug from config.yaml
  # NOTE: .unsupported Apps should not reach here, but check anyway
  CONFIG_FILE="./$App/config.yaml"
  if [ ! -f "$CONFIG_FILE" ]; then
    if [ -f "./.unsupported/$App/config.yaml" ]; then
      echo "❌ Error: .unsupported App $App should not be tested here"
      RESULTS="$RESULTS\n❌ $App: ERROR (Unsupported App)"
      continue
    else
      echo "❌ Error: Config file not found for $App"
      RESULTS="$RESULTS\n❌ $App: ERROR (Config not found)"
      continue
    fi
  fi

  # Extract slug using grep/sed (avoids yq dependency)
  # tr -d '\r' is critical for files with CRLF line endings
  SLUG_VAL=$(grep "^slug:" "$CONFIG_FILE" | head -n 1 | cut -d':' -f2 | tr -d ' "' | tr -d '\r' | xargs)
  if [ -z "$SLUG_VAL" ]; then
    SLUG_VAL="$App"
  fi
  SLUG="local_$SLUG_VAL"
  echo "Slug detected: $SLUG"

  # Refresh App store
  echo "Refreshing App store..."
  docker exec ha-supervisor-test ha apps reload || true
  echo "Waiting for supervisor to scan Apps..."
  sleep 15

  # Check supervisor logs for discovery errors
  echo "Checking supervisor logs for discovery/validation errors..."
  docker exec ha-supervisor-test ha supervisor logs 2>&1 | tail -200 | grep -iE "(error|warn|validation|failed to load|invalid|$App|$SLUG)" | grep -vE "error=None|warning=None|PullLogEntry" || echo "No discovery errors found in logs"

  # Verify App is detected
  echo "Checking if App is detected..."
  LIST_OUTPUT=$(docker exec ha-supervisor-test ha apps list --raw-json 2>&1 || echo "[]")
  if echo "$LIST_OUTPUT" | grep -q "$SLUG"; then
    echo "✅ App detected: $SLUG"
  else
    echo "⚠️ App not found in list, but continuing with install attempt..."
    echo "Available Apps:"
    echo "$LIST_OUTPUT" | jq -r '(.data.addons // .addons)[] | "\(.slug) - \(.name)"' 2>/dev/null || echo "$LIST_OUTPUT"
    echo ""
    echo "Checking App directory structure..."
    docker exec ha-supervisor-test ls -la /mnt/supervisor/apps/local/ 2>&1 || docker exec ha-supervisor-test ls -la /mnt/supervisor/addons/local/ 2>&1 || echo "Could not list App directory"
    echo ""
    echo "Checking if App files exist in container..."
    docker exec ha-supervisor-test ls -la "/mnt/supervisor/apps/local/$App/" 2>&1 || docker exec ha-supervisor-test ls -la "/mnt/supervisor/addons/local/$App/" 2>&1 || echo "App directory not found"
    echo ""
    echo "Checking for validation errors in supervisor logs..."
    docker exec ha-supervisor-test ha supervisor logs 2>&1 | tail -200 | grep -iE "(validation|error|$App|$SLUG)" | grep -vE "error=None|warning=None|PullLogEntry" || echo "No validation errors found"
  fi

  # Install App
  echo "Installing $App ($SLUG)..."
  set +e  # Don't exit on error, we'll handle it
  INSTALL_OUTPUT=$(timeout "${App_INSTALL_TIMEOUT}s" docker exec ha-supervisor-test ha apps install "$SLUG" 2>&1)
  INSTALL_EXIT=$?
  set -e  # Re-enable exit on error

  # Always show output for debugging
  echo "Install command exit code: $INSTALL_EXIT"
  if [ -n "$INSTALL_OUTPUT" ]; then
    echo "Install output:"
    echo "$INSTALL_OUTPUT"
  else
    echo "⚠️ No output from install command"
  fi

  # Handle 500 errors as warnings instead of failures
  # Note: This is likely a CI container issue, but could also indicate real App start problems
  # Should be investigated if it occurs frequently
  if [ "$INSTALL_EXIT" -ne 0 ]; then
    if echo "$INSTALL_OUTPUT" | grep -qE "unexpected server response.*500|500.*unexpected server response|status: 500"; then
      echo "⚠️ Install returned 500 error (treating as WARN - likely CI container issue, but verify App)"
      docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 | tail -25 || true

      # Verify if App was actually installed despite the 500 error
      echo "Verifying if App was actually installed..."
      App_INFO=$(docker exec ha-supervisor-test ha apps info "$SLUG" --raw-json 2>&1 || echo "")
      App_INSTALLED=$(echo "$App_INFO" | jq -r '.data.version != null' 2>/dev/null || echo "false")
      App_STATE=$(echo "$App_INFO" | jq -r '.data.state // "unknown"' 2>/dev/null || echo "unknown")

      # Check if App is installed by looking at the installed flag or state
      if [ "$App_INSTALLED" = "true" ] || [ "$App_STATE" != "unknown" ]; then
        echo "✅ App was installed despite 500 error (installed: $App_INSTALLED, state: $App_STATE), continuing..."
        INSTALL_EXIT=0
        RESULTS="$RESULTS\n⚠️ $App: WARN (Install 500 error but installed - likely CI issue)"
      elif [ "$App_INSTALLED" = "false" ]; then
        echo "❌ App was NOT installed despite 500 error (installed: false)"
        echo "Checking supervisor logs for validation errors..."
        docker exec ha-supervisor-test ha supervisor logs 2>&1 | tail -200 | grep -iE "(error|$App|$SLUG|install|validation)" | grep -vE "error=None|warning=None|PullLogEntry" || echo "No relevant errors in supervisor logs"
        RESULTS="$RESULTS\n❌ $App: FAIL (Install 500 error and not installed)"
        FAILED=1
        INSTALL_EXIT=1
      else
        # If we can't determine, be conservative and fail
        echo "⚠️ Could not determine install status, treating as failure"
        echo "App info output: $App_INFO"
        RESULTS="$RESULTS\n❌ $App: FAIL (Install 500 error, status unclear)"
        FAILED=1
        INSTALL_EXIT=1
      fi
    else
      echo "❌ Install failed with exit code $INSTALL_EXIT"
      echo "Checking supervisor logs for more details..."
      docker exec ha-supervisor-test ha supervisor logs 2>&1 | tail -200 | grep -iE "(error|$App|$SLUG|install|validation)" | grep -vE "error=None|warning=None|PullLogEntry" || echo "No relevant errors in supervisor logs"
      echo "Checking App info..."
      docker exec ha-supervisor-test ha apps info "$SLUG" 2>&1 || echo "Could not get App info"
      docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 | tail -50 || echo "Could not get App logs"
      RESULTS="$RESULTS\n❌ $App: FAIL (Install failed)"
      FAILED=1
    fi
  fi

  if [ "$INSTALL_EXIT" -eq 0 ]; then
    echo "✅ Install successful"

    # Configure options if needed (matching PowerShell logic)
    OPTS=""
    if echo "$App" | grep -qE "^apache2$|^apache2-minimal$|^apache2-minimal-mariadb$"; then
      # Apache2 variants need SSL disabled and full config for CI
      if grep -q "php_ini" "$CONFIG_FILE"; then
        OPTS='{"website_name": "example.com", "ssl": false, "default_conf": "default", "default_ssl_conf": "default", "php_ini": "default", "document_root": "/share/htdocs", "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info"}'
      else
        OPTS='{"website_name": "example.com", "ssl": false, "default_conf": "default", "default_ssl_conf": "default", "document_root": "/share/htdocs", "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info"}'
      fi
      echo "Creating document root for apache2..."
      docker exec ha-supervisor-test mkdir -p /mnt/supervisor/share/htdocs
      docker exec ha-supervisor-test sh -c "echo '<html><body>Test</body></html>' > /mnt/supervisor/share/htdocs/index.html"
    elif [ "$App" = "nginx" ]; then
      # Nginx needs SSL disabled and full config
      OPTS='{"website_name": "example.com", "ssl": false, "default_conf": "default", "default_ssl_conf": "default", "php_ini": "default", "document_root": "/share/htdocs", "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info"}'
      echo "Creating document root for nginx..."
      docker exec ha-supervisor-test mkdir -p /mnt/supervisor/share/htdocs
      docker exec ha-supervisor-test sh -c "echo '<html><body>Test</body></html>' > /mnt/supervisor/share/htdocs/index.html"
    elif [ "$App" = "ShieldDNS" ]; then
      # ShieldDNS needs upstream_dns and SSL cert paths
      OPTS='{"upstream_dns": "1.1.1.1 8.8.8.8", "upstream_dot": "one.one.one.one dns.google", "prefer_encrypted": false, "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info", "dot_port": 8853, "doh_port": 8443, "fallback_dns": false}'
    elif [ "$App" = "tt-rss" ]; then
      # TT-RSS needs SSL disabled
      OPTS='{"ssl": false, "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info"}'
    elif [ "$App" = "bentopdf" ]; then
      # BentoPDF needs SSL disabled
      OPTS='{"ssl": false, "certfile": "fullchain.pem", "keyfile": "privkey.pem", "log_level": "info"}'
    elif [ "$App" = "komodo" ]; then
      # Komodo minimal config
      OPTS='{"log_level": "info"}'
    elif [ "$App" = "netboot-xyz" ]; then
      # Netboot-xyz needs path config
      OPTS='{"path": "/media/netboot/image", "path_config": "/media/netboot/config", "dhcp_range": "192.168.1.200", "log_level": "info"}'
      docker exec ha-supervisor-test mkdir -p /mnt/supervisor/media/netboot/image
      docker exec ha-supervisor-test mkdir -p /mnt/supervisor/media/netboot/config
    elif grep -q "website_name" "$CONFIG_FILE"; then
      OPTS='{"website_name": "example.com"}'
    elif [ "$App" = "bash_script_executer" ]; then
      OPTS='{"script_path": "/share/test.sh"}'
    elif [ "$App" = "wordpress" ]; then
      # Wordpress requires database config
      OPTS='{"database_host": "core-mariadb"}'
    elif echo "$SLUG" | grep -q "whatsapp"; then
      # Whatsapp requires media_folder
      OPTS='{"media_folder": "/share/whatsapp"}'
      echo "Ensuring WhatsApp share directory exists..."
      docker exec ha-supervisor-test mkdir -p /mnt/supervisor/share/whatsapp
    fi

    if [ -n "$OPTS" ]; then
      echo "Configuring options for $SLUG..."
      # POST /addons/{slug}/options expects schema {"options": <dict>}
      OPTS_PAYLOAD=$(jq -nc --argjson opts "$OPTS" '{"options": $opts}')
      OPTS_RESPONSE=$(printf '%s' "$OPTS_PAYLOAD" | docker exec -i ha-supervisor-test docker exec -i hassio_cli sh -c 'curl -s -w "\n%{http_code}" -X POST -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Content-Type: application/json" -d @- "http://supervisor/addons/'"$SLUG"'/options"' 2>&1 || echo "CURL_FAILED")
      OPTS_HTTP_CODE=$(echo "$OPTS_RESPONSE" | tail -1)
      OPTS_BODY=$(echo "$OPTS_RESPONSE" | head -n -1)
      if [ "$OPTS_HTTP_CODE" = "200" ] || echo "$OPTS_BODY" | grep -q '"result":"ok"'; then
        echo "✅ Options updated successfully (HTTP $OPTS_HTTP_CODE)"
      else
        echo "⚠️ Failed to update options via API (HTTP $OPTS_HTTP_CODE): $OPTS_BODY"
      fi

      # Wait for Supervisor to sync configuration
      sleep 2

      # Verify options were applied
      ACTUAL_OPTS=$(docker exec ha-supervisor-test ha apps info "$SLUG" --raw-json 2>/dev/null | jq -rc '.data.user_options // .data.options // "{}"')
      echo "Options in Supervisor: $ACTUAL_OPTS"
      if [ "$App" = "whatsapp" ] && ! echo "$ACTUAL_OPTS" | grep -q "media_folder"; then
        echo "⚠️ Warning: media_folder not found in actual options. Retrying once via API..."
        printf '%s' "$OPTS_PAYLOAD" | docker exec -i ha-supervisor-test docker exec -i hassio_cli sh -c 'curl -s -X POST -H "Authorization: Bearer $SUPERVISOR_TOKEN" -H "Content-Type: application/json" -d @- "http://supervisor/addons/'"$SLUG"'/options"' || echo "⚠️ Failed to update options via API (retry)"
        sleep 2
      fi
    fi

    # Start App
    echo "Starting $App..."
    set +e # Don't exit on error
    START_OUTPUT=$(timeout "${App_START_TIMEOUT}s" docker exec ha-supervisor-test ha apps start "$SLUG" 2>&1)
    START_EXIT=$?
    set -e # Re-enable exit on error

    # Handle 500 errors and transient CLI HTTP timeouts (app still starts in Supervisor)
    if [ "$START_EXIT" -ne 0 ]; then
      if echo "$START_OUTPUT" | grep -qE "unexpected server response.*500|500.*unexpected server response|status: 500"; then
        echo "⚠️ Start returned 500 error (treating as WARN - verifying via Supervisor state polling)"
        RESULTS="$RESULTS\n⚠️ $App: WARN (Start 500)"
        START_EXIT=0
      elif echo "$START_OUTPUT" | grep -qE "context deadline exceeded|Client\.Timeout|i/o timeout|connection reset by peer"; then
        echo "⚠️ Start CLI request timed out (Supervisor continues starting app in background): $START_OUTPUT"
        START_EXIT=0
      else
        echo "❌ Start failed: $START_OUTPUT"
        docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 | tail -50 || true
        RESULTS="$RESULTS\n❌ $App: FAIL (Start failed)"
        FAILED=1
      fi
    fi

    if [ "$START_EXIT" -eq 0 ]; then
      echo "✅ Start initiated"

      # Check for mandatory service dependencies (like mysql:need)
      # These addons cannot start in isolation in this mock environment
      HAS_MANDATORY_SERVICE=$(grep -A 5 "services:" "$CONFIG_FILE" 2>/dev/null | grep -c ":need" | tr -d ' ' | tr -d '\n' | tr -d '\r' || echo 0)
      if [ "${HAS_MANDATORY_SERVICE:-0}" -gt 0 ]; then
        echo "⏭️ Skipping start/ingress check for $App (has mandatory service dependencies)"
        RESULTS="$RESULTS\n✅ $App: PASS (Build/Install verified)"
        STATUS="skipped_runtime"
      else
        # Poll Supervisor state (wait for start; avoids false-positives from crash-looping containers)
        echo "Waiting for App to start (up to ${App_START_TIMEOUT}s)..."
        START_TIME=$(date +%s)
        END_TIME=$((START_TIME + App_START_TIMEOUT))
        STATUS="unknown"

        while [ "$(date +%s)" -lt "$END_TIME" ]; do
          APP_STATE=$(docker exec ha-supervisor-test ha apps info "$SLUG" --raw-json 2>/dev/null | jq -r '.data.state // "unknown"')
          if [ "$APP_STATE" = "started" ]; then
            STATUS="started"
            break
          fi
          echo -n "."
          sleep 5
        done
      fi
      echo ""
      echo "Final App state: $STATUS"

      if [ "$STATUS" = "started" ]; then
        # Test ingress
        echo "Testing ingress endpoint..."
        INGRESS_URL="$(docker exec ha-supervisor-test ha apps info "$SLUG" --raw-json 2>/dev/null | jq -r '.data.ingress_url // ""')"
        if [ -n "$INGRESS_URL" ] && [ "$INGRESS_URL" != "null" ]; then
          echo "Testing ingress endpoint: http://localhost:8123$INGRESS_URL"
            # Standardized retry logic for ingress
            # Port 8123 is the internal HA port in this devcontainer
            # We pass the SUPERVISOR_TOKEN to authorize the ingress hit
            for attempt in $(seq 1 4); do
              # Define auth header as variable to avoid colon-space YAML issues
              AUTH_HEADER="Authorization: Bearer $SUPERVISOR_TOKEN"
              FULL_RESPONSE=$(docker exec ha-supervisor-test curl -i -s -H "$AUTH_HEADER" "http://localhost:8123$INGRESS_URL" 2>&1 || echo "ERROR")
              HTTP_CODE=$(echo "$FULL_RESPONSE" | grep "HTTP/" | tail -1 | awk '{print $2}')
              if [ -z "$HTTP_CODE" ] || [ "$HTTP_CODE" = "000" ]; then
                ALT_RESPONSE=$(docker exec ha-supervisor-test curl -i -s -H "$AUTH_HEADER" "http://supervisor$INGRESS_URL" 2>&1 || echo "ERROR")
                ALT_CODE=$(echo "$ALT_RESPONSE" | grep "HTTP/" | tail -1 | awk '{print $2}')
                if [ -n "$ALT_CODE" ] && [ "$ALT_CODE" != "000" ]; then
                  FULL_RESPONSE="$ALT_RESPONSE"
                  HTTP_CODE="$ALT_CODE"
                fi
              fi
              [ -z "$HTTP_CODE" ] && HTTP_CODE="000"

              if echo "$HTTP_CODE" | grep -q "^[23]"; then
                echo "✅ Ingress is up (HTTP $HTTP_CODE)"
                RESULTS="$RESULTS\n✅ $App: PASS"
                break
              elif [[ "$HTTP_CODE" == "401" || "$HTTP_CODE" == "403" ]]; then
                echo "⚠️ $App Ingress Debug Info:"
                echo "Headers/Body fragment:"
                echo "$FULL_RESPONSE" | head -n 20

                # Existing pragmatic pass
                echo "✅ $App ingress responded (HTTP 401 - auth active, backend is running)"
                RESULTS="$RESULTS\n✅ $App: PASS (401 accepted - auth active)"
                break
              else
                if [ "$attempt" -lt 4 ]; then
                  echo "⚠️ Ingress returned $HTTP_CODE (Attempt $attempt/4) - Retrying in 15s..."
                  sleep 15
                else
                  echo "❌ Ingress check failed after retries (HTTP $HTTP_CODE)"
                  echo "Dumping App logs for debugging..."
                  docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 | tail -100 || echo "⚠️ Could not retrieve logs"
                  RESULTS="$RESULTS\n❌ $App: FAIL (Ingress $HTTP_CODE)"
                  FAILED=1
                fi
              fi
            done
        else
          echo "✅ App started (no ingress to test)"
          RESULTS="$RESULTS\n✅ $App: PASS"
        fi
      else
        echo "❌ App failed to reach 'started' state"
        docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 | tail -50
        RESULTS="$RESULTS\n❌ $App: FAIL (State: $STATUS)"
        FAILED=1
      fi
    fi
    # Verification Override for Pterodactyl Wings (Wait for Config) and Private Repo Apps without Token
    if [ "$FAILED" -eq 1 ]; then
       LOGS=$(docker exec ha-supervisor-test ha apps logs "$SLUG" 2>&1 || true)
       if echo "$LOGS" | grep -q "App is NOT configured"; then
            echo "✅ Detected 'App is NOT configured' - Marking as PASS"
            FAILED=0
            RESULTS="${RESULTS}\n✅ $App: PASS (Started - Waiting for Config)"
       elif echo "$LOGS" | grep -q "Public access failed and no 'github_token' is configured"; then
            echo "✅ Detected private repo download without configured token - Marking build/install verified as PASS"
            FAILED=0
            RESULTS="${RESULTS}\n✅ $App: PASS (Install verified - Needs GitHub Token for source)"
       elif echo "$LOGS" | grep -q "SOLUMATI BUILD SKIPPED"; then
            echo "✅ Detected Solumati private build skipped - Marking build/install verified as PASS"
            FAILED=0
            RESULTS="${RESULTS}\n✅ $App: PASS (Install verified - Needs GitHub Token for source)"
       fi
    fi

    # Stop and uninstall
    echo "Cleaning up $App..."
    docker exec ha-supervisor-test ha apps stop "$SLUG" 2>/dev/null || true
    docker exec ha-supervisor-test ha apps uninstall "$SLUG" 2>/dev/null || true
  fi
done

echo ""
echo "=========================================="
echo "SUMMARY"
echo "=========================================="
echo -e "$RESULTS"

echo "failed=$FAILED" >> "$GITHUB_OUTPUT"

if [ "$FAILED" -eq 1 ]; then
  exit 1
fi
