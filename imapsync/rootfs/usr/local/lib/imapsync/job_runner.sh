# shellcheck shell=bash
# Imapsync per-job execution and logging helpers.

imapsync_run_job() {
      local job="$1"
      # Fetch job specific config
      SOURCE_HOST=$(bashio::config "jobs[${job}].source_host")
      SOURCE_USER=$(bashio::config "jobs[${job}].source_user")
      SOURCE_AUTH=$(bashio::config "jobs[${job}].source_auth_type" "password")
      SOURCE_PASS=$(bashio::config "jobs[${job}].source_password")
      SOURCE_CID=$(bashio::config "jobs[${job}].source_oauth2_client_id")
      SOURCE_CSEC=$(bashio::config "jobs[${job}].source_oauth2_client_secret")
      SOURCE_RT=$(bashio::config "jobs[${job}].source_oauth2_refresh_token")
      SOURCE_TID=$(bashio::config "jobs[${job}].source_oauth2_tenant_id")
      SOURCE_PROV=$(bashio::config "jobs[${job}].source_oauth2_provider")

      DEST_HOST=$(bashio::config "jobs[${job}].destination_host")
      DEST_USER=$(bashio::config "jobs[${job}].destination_user")
      DEST_AUTH=$(bashio::config "jobs[${job}].destination_auth_type" "password")
      DEST_PASS=$(bashio::config "jobs[${job}].destination_password")
      DEST_CID=$(bashio::config "jobs[${job}].destination_oauth2_client_id")
      DEST_CSEC=$(bashio::config "jobs[${job}].destination_oauth2_client_secret")
      DEST_RT=$(bashio::config "jobs[${job}].destination_oauth2_refresh_token")
      DEST_TID=$(bashio::config "jobs[${job}].destination_oauth2_tenant_id")
      DEST_PROV=$(bashio::config "jobs[${job}].destination_oauth2_provider")

      DELETE_AFTER=$(bashio::config "jobs[${job}].delete_after_sync" "false")
      INCLUDE_FOLDERS=$(bashio::config "jobs[${job}].included_folders")
      EXCLUDE_FOLDERS=$(bashio::config "jobs[${job}].excluded_folders")
      MAX_AGE=$(bashio::config "jobs[${job}].max_age" "0")
      MAX_SIZE=$(bashio::config "jobs[${job}].max_size" "0")
      SYNC_INTERNAL=$(bashio::config "jobs[${job}].sync_internal_dates" "true")
      SUBSCRIBE=$(bashio::config "jobs[${job}].subscribe_folders" "true")
      SYNC_LABELS=$(bashio::config "jobs[${job}].sync_gmail_labels" "false")
      DRY_RUN=$(bashio::config "jobs[${job}].dry_run" "false")

      ARGS=()
      ARGS+=(--host1 "${SOURCE_HOST}" --user1 "${SOURCE_USER}")
      ARGS+=(--host2 "${DEST_HOST}" --user2 "${DEST_USER}")
      ARGS+=(--nolog)

      # Folder filters
      if bashio::config.has_value "jobs[${job}].included_folders"; then
          while IFS= read -r folder; do
              if [[ -n "${folder}" ]]; then
                  ARGS+=(--include "${folder}")
                  bashio::log.debug "Adding included folder regex: ${folder}"
              fi
          done <<< "$(bashio::config "jobs[${job}].included_folders" | jq -r '.[]? // empty')"
      fi
      if bashio::config.has_value "jobs[${job}].excluded_folders"; then
          while IFS= read -r folder; do
              if [[ -n "${folder}" ]]; then
                  ARGS+=(--exclude "${folder}")
                  bashio::log.debug "Adding excluded folder: ${folder}"
              fi
          done <<< "$(bashio::config "jobs[${job}].excluded_folders" | jq -r '.[]? // empty')"
      fi

      # Date and Size constraints
      [[ "${MAX_AGE}" -gt 0 ]] && ARGS+=(--maxage "${MAX_AGE}")
      [[ "${MAX_SIZE}" -gt 0 ]] && ARGS+=(--maxsize "${MAX_SIZE}")

      # Behavioral flags
      if [[ "${SYNC_INTERNAL}" == "true" ]]; then
          ARGS+=(--syncinternaldates)
      else
          ARGS+=(--nosyncinternaldates)
      fi

      if [[ "${SUBSCRIBE}" == "true" ]]; then
          ARGS+=(--subscribe)
      else
          ARGS+=(--nosubscribe)
      fi

      [[ "${SYNC_LABELS}" == "true" ]] && ARGS+=(--synclabels)
      [[ "${DRY_RUN}" == "true" ]] && ARGS+=(--dry)

      # Source Auth
      if [[ "${SOURCE_AUTH}" == "oauth2" ]]; then
          PROVIDER="${SOURCE_PROV}"
          if [[ -z "${PROVIDER}" ]]; then
              # Auto-detect fallback
              PROVIDER="google"
              [[ "$SOURCE_HOST" == *"outlook"* || "$SOURCE_HOST" == *"office365"* ]] && PROVIDER="microsoft"
          fi
          bashio::log.debug "Using OAuth2 provider for source: ${PROVIDER}"
          if ACCESS_TOKEN=$(refresh_oauth2_token "$PROVIDER" "$SOURCE_CID" "$SOURCE_CSEC" "$SOURCE_RT" "$SOURCE_TID"); then
              printf "%s" "dummy_oauth2_pass" > "/tmp/imapsync_creds/pass1_${job}"
              ARGS+=(--authmech1 "XOAUTH2" --oauthaccesstoken1 "$ACCESS_TOKEN" --passfile1 "/tmp/imapsync_creds/pass1_${job}")
          else
              bashio::log.error "Skipping job ${job} due to source OAuth2 failure."
              rm -f "/tmp/imapsync_creds/pass1_${job}" 2>/dev/null || true
              return 0
          fi
      else
          printf "%s" "${SOURCE_PASS}" > "/tmp/imapsync_creds/pass1_${job}"
          ARGS+=(--passfile1 "/tmp/imapsync_creds/pass1_${job}")
      fi

      # Destination Auth
      if [[ "${DEST_AUTH}" == "oauth2" ]]; then
          PROVIDER="${DEST_PROV}"
          if [[ -z "${PROVIDER}" ]]; then
              # Auto-detect fallback
              PROVIDER="google"
              [[ "$DEST_HOST" == *"outlook"* || "$DEST_HOST" == *"office365"* ]] && PROVIDER="microsoft"
          fi
          bashio::log.debug "Using OAuth2 provider for destination: ${PROVIDER}"
          if ACCESS_TOKEN=$(refresh_oauth2_token "$PROVIDER" "$DEST_CID" "$DEST_CSEC" "$DEST_RT" "$DEST_TID"); then
              printf "%s" "dummy_oauth2_pass" > "/tmp/imapsync_creds/pass2_${job}"
              ARGS+=(--authmech2 "XOAUTH2" --oauthaccesstoken2 "$ACCESS_TOKEN" --passfile2 "/tmp/imapsync_creds/pass2_${job}")
          else
              bashio::log.error "Skipping job ${job} due to destination OAuth2 failure."
              rm -f "/tmp/imapsync_creds/pass1_${job}" "/tmp/imapsync_creds/pass2_${job}" 2>/dev/null || true
              return 0
          fi
      else
          printf "%s" "${DEST_PASS}" > "/tmp/imapsync_creds/pass2_${job}"
          ARGS+=(--passfile2 "/tmp/imapsync_creds/pass2_${job}")
      fi

      # Base arguments

      [[ "${DELETE_AFTER}" == "true" ]] && ARGS+=(--delete1)
      [[ "${LOG_LEVEL}" == "debug" ]] && ARGS+=(--debug)
      [[ "${LOG_LEVEL}" == "trace" ]] && ARGS+=(--debug --debugimap)

      # Additional CLI args
      if bashio::config.has_value "jobs[${job}].additional_cli_args"; then
          while IFS= read -r arg; do
              [[ -n "${arg}" ]] && ARGS+=("${arg}")
          done <<< "$(bashio::config "jobs[${job}].additional_cli_args" | jq -r '.[]? // empty')"
      fi

      bashio::log.info "Running imapsync for job ${job}: ${SOURCE_USER} -> ${DEST_USER}"

      LOG_FILE="/tmp/imapsync_job_${job}.log"

      if [[ "${LOG_LEVEL}" == "debug" || "${LOG_LEVEL}" == "trace" ]]; then
          # Stream full output live at debug/trace level
          /usr/local/bin/imapsync "${ARGS[@]}" 2>&1 | tee "${LOG_FILE}"
          EXIT_CODE=${PIPESTATUS[0]}
      else
          # Stream curated output live, filtering out noisy message-level logs
          # Keep: Login status, folder counts, folder sizes, quotas, warnings, and current sync progress

          # Fix race condition: ensure file exists before monitor starts
          touch "${LOG_FILE}"

          # Start a background log monitor using perl, which natively bypasses the severe
          # block buffering issues that occur with `tail -f FILE | while read` on Alpine.
          perl -e '
            $|=1; # Auto-flush STDOUT
            open(my $fh, "<", "'"${LOG_FILE}"'") or die "Cannot open log: $!";
            for (;;) {
              while (my $line = <$fh>) {
                if ($line =~ /Host[12]:|(Folders (sizes|in host2))|Quota|Warning|Error|\+\+\+\+|\-\smsg\s|\+\smsg\s|copied\s/) {
                  $line =~ s/^\s+|\s+$//g; # Trim whitespace
                  print "  $line\n";
                }
              }
              select(undef, undef, undef, 0.5); # Sleep 0.5s
              seek($fh, 0, 1); # Clear EOF flag
            }
          ' | while IFS= read -r CLEAN_LINE; do
            bashio::log.info "${CLEAN_LINE}"
          done &
          LOGGER_PID=$!

          # Force line buffering for STDOUT and STDERR using unbuffer (from expect package)
          # Perl (imapsync) will otherwise block-buffer its output when redirected to a file.
          unbuffer /usr/local/bin/imapsync "${ARGS[@]}" --no-modulesversion --noid --debugfolders > "${LOG_FILE}" 2>&1
          EXIT_CODE=$?

          # Allow a moment for the final log lines to be tailored before killing the monitor
          sleep 2
          kill $LOGGER_PID 2>/dev/null || true
      fi

      if [[ "${EXIT_CODE}" -eq 0 ]]; then
          bashio::log.info "imapsync exited with code: ${EXIT_CODE}"
      else
          bashio::log.error "imapsync exited with non-zero code: ${EXIT_CODE}."
          bashio::log.error "--- LAST 25 LINES OF IMAPSYNC LOG ---"
          tail -n 25 "${LOG_FILE}" | while read -r err_line; do
              bashio::log.error "  ${err_line}"
          done
          bashio::log.error "-------------------------------------"
      fi

      # Parse real imapsync stats lines (from actual output format seen in logs)
      SYNCED=$(grep -E "^Messages transferred:" "${LOG_FILE}" | grep -oE "[0-9]+" | tail -n 1)
      SKIPPED=$(grep -E "^Messages skipped:" "${LOG_FILE}" | grep -oE "[0-9]+" | tail -n 1)
      ERRORS=$(grep -E "^Errors during transfer:" "${LOG_FILE}" | grep -oE "[0-9]+" | tail -n 1)
      SIZE=$(grep -E "^Nb bytes transferred:" "${LOG_FILE}" | head -n 1 | sed 's/^Nb bytes transferred:[[:space:]]*//')

      SYNCED="${SYNCED:-0}"
      SKIPPED="${SKIPPED:-0}"
      ERRORS="${ERRORS:-0}"
      SIZE="${SIZE:-unknown}"

      if [[ "${EXIT_CODE}" -eq 0 ]]; then
          bashio::log.info "=================================================="
          bashio::log.info "JOB ${job} DONE: ${SOURCE_USER} -> ${DEST_USER}"
      else
          bashio::log.warning "=================================================="
          bashio::log.warning "JOB ${job} FINISHED WITH ERRORS: ${SOURCE_USER} -> ${DEST_USER}"
      fi
      bashio::log.info "  Transferred: ${SYNCED} | Skipped: ${SKIPPED} | Errors: ${ERRORS}"
      bashio::log.info "  Data transferred: ${SIZE}"
      if [[ "${EXIT_CODE}" -eq 0 ]]; then
          bashio::log.info "=================================================="
      else
          bashio::log.warning "=================================================="
      fi

      # Cleanup
      rm -f "/tmp/imapsync_creds/pass1_${job}" "/tmp/imapsync_creds/pass2_${job}" "${LOG_FILE}"
}
