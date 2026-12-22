// Telegram Bridge Test Suite Runner & Log Utilities

function onTgDirectMirrorToggle(checked) {
  if (checked) {
    const syncSelf = document.getElementById('tg-modal-sync-self');
    const incGroup = document.getElementById('tg-modal-inc-group');
    const incSender = document.getElementById('tg-modal-inc-sender');
    if (syncSelf) syncSelf.checked = true;
    if (incGroup) incGroup.checked = false;
    if (incSender) incSender.checked = false;
  }
}
window.onTgDirectMirrorToggle = onTgDirectMirrorToggle;

function populateTelegramTestMappingDropdown(mappings = []) {
  const select = document.getElementById('tg-test-mapping-select');
  if (!select) return;
  if (mappings.length === 0) {
    select.innerHTML = `<option value="">${window.t('telegram.no_mappings_configured')}</option>`;
    return;
  }
  select.innerHTML = mappings
    .map(
      (m) =>
        `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name || 'Chat Bridge')} (WA: ${escapeHtml(m.wa_jid)} ↔ TG: ${escapeHtml(m.tg_chat_id)})</option>`
    )
    .join('');
}
window.populateTelegramTestMappingDropdown = populateTelegramTestMappingDropdown;

function selectAllTgSubtests(select) {
  const checkboxes = document.querySelectorAll('.tg-subtest-cb');
  checkboxes.forEach((cb) => {
    cb.checked = Boolean(select);
  });
}
window.selectAllTgSubtests = selectAllTgSubtests;

let tgTestPollInterval = null;

async function runTelegramBridgeTest() {
  const mappingSelect = document.getElementById('tg-test-mapping-select');
  const directionSelect = document.getElementById('tg-test-direction-select');
  const runBtn = document.getElementById('tg-run-test-btn');
  const panel = document.getElementById('tg-test-results-panel');
  const statusBadge = document.getElementById('tg-test-status-badge');
  const progressText = document.getElementById('tg-test-progress-text');
  const runIdEl = document.getElementById('tg-test-run-id');
  const logOutput = document.getElementById('tg-test-log-output');

  const mapping_id = mappingSelect?.value;
  const direction = directionSelect?.value || 'wa_to_tg';

  const selected_subtests = Array.from(document.querySelectorAll('.tg-subtest-cb:checked')).map(
    (cb) => cb.value
  );

  if (!mapping_id) {
    showToast(t('telegram.test_mapping'), 'warning');
    return;
  }

  if (selected_subtests.length === 0) {
    showToast(t('telegram.test_subtests'), 'warning');
    return;
  }

  // Pre-flight: check WhatsApp connection status before launching
  if (typeof isConnected !== 'undefined' && !isConnected) {
    showToast(t('chats.not_connected'), 'danger');
    return;
  }

  if (runBtn) {
    runBtn.disabled = true;
    runBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> ' +
      (window.t ? window.t('telegram.testing_button') : 'Testing...');
  }

  if (panel) panel.style.display = 'block';
  if (typeof toggleTgTestSuiteUI === 'function') toggleTgTestSuiteUI(true);
  if (statusBadge) {
    statusBadge.style.background = '#0088cc';
    statusBadge.textContent = window.t ? window.t('telegram.status_running') : 'RUNNING';
  }
  if (progressText) {
    const label = window.t('telegram.test_progress_label') || 'Progress';
    progressText.textContent = `${label}: 0 / ${selected_subtests.length} steps`;
  }
  if (runIdEl)
    runIdEl.textContent = window.t
      ? window.t('telegram.run_id_initializing')
      : 'Run ID: Initializing...';
  if (logOutput)
    logOutput.textContent = window.t
      ? window.t('telegram.starting_test_log')
      : 'Starting integration test...\n';

  try {
    const res = await fetch(basePath + 'api/telegram/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mapping_id,
        direction,
        selected_subtests,
        session_id: currentSession,
      }),
    });

    const data = await res.json();
    if (!data.success) {
      showToast(data.error || t('telegram.mapping_add_failed'), 'danger');
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML =
          '<i class="fas fa-play"></i> ' +
          (window.t ? window.t('telegram.run_test') : 'Run Integration Test');
      }
      if (statusBadge) {
        statusBadge.style.background = '#dc3545';
        statusBadge.textContent = window.t ? window.t('telegram.status_failed') : 'FAILED';
      }
      if (logOutput) logOutput.textContent += `\nError: ${data.error || 'Failed to start test'}`;
      return;
    }

    const runId = data.runId;
    if (runIdEl) runIdEl.textContent = `Run ID: ${runId}`;

    if (tgTestPollInterval) clearInterval(tgTestPollInterval);

    tgTestPollInterval = setInterval(() => {
      pollTelegramTestResults(runId);
    }, 1000);

    pollTelegramTestResults(runId);
  } catch (err) {
    showToast(t('telegram.mapping_add_error', { error: err.message }), 'danger');
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.innerHTML = '<i class="fas fa-play"></i> Run Integration Test';
    }
  }
}
window.runTelegramBridgeTest = runTelegramBridgeTest;

async function pollTelegramTestResults(runId) {
  try {
    const res = await fetch(`api/telegram/test/results/${runId}`);
    if (!res.ok) return;

    const json = await res.json();
    if (!json.success || !json.data) return;

    const testRun = json.data;
    const statusBadge = document.getElementById('tg-test-status-badge');
    const progressText = document.getElementById('tg-test-progress-text');
    const logOutput = document.getElementById('tg-test-log-output');
    const runBtn = document.getElementById('tg-run-test-btn');

    if (progressText) {
      const label = window.t('telegram.test_progress_label') || 'Progress';
      progressText.textContent = `${label}: ${testRun.passedSteps} / ${testRun.totalSteps} steps`;
    }

    if (logOutput && Array.isArray(testRun.logs)) {
      const isAtBottom =
        logOutput.scrollHeight - logOutput.scrollTop <= logOutput.clientHeight + 60;
      const formattedLogs = testRun.logs
        .map((l) => {
          const time = l.time ? new Date(l.time).toLocaleTimeString() : '';
          const prefix =
            l.level === 'error'
              ? '❌'
              : l.level === 'success'
                ? '✅'
                : l.level === 'warn'
                  ? '⚠️'
                  : 'ℹ️';
          return `[${time}] ${prefix} [${l.step}] ${l.msg}`;
        })
        .join('\n');
      logOutput.textContent = formattedLogs;
      if (isAtBottom) {
        logOutput.scrollTop = logOutput.scrollHeight;
      }
    }

    if (testRun.status !== 'running') {
      if (tgTestPollInterval) {
        clearInterval(tgTestPollInterval);
        tgTestPollInterval = null;
      }
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.innerHTML = '<i class="fas fa-play"></i> Run Integration Test';
      }
      if (statusBadge) {
        if (testRun.status === 'passed') {
          statusBadge.style.background = '#28a745';
          statusBadge.textContent = 'PASSED ✅';
          showToast(t('telegram.test_ready'), 'success');
        } else {
          statusBadge.style.background = '#dc3545';
          statusBadge.textContent = 'FAILED ❌';
          showToast(t('telegram.test_ready'), 'warning');
        }
      }
    }
  } catch (err) {
    console.error('Error polling Telegram test results', err);
  }
}

function copyTgTestLogs() {
  const logOutput = document.getElementById('tg-test-log-output');
  if (!logOutput || !logOutput.textContent) {
    showToast(t('telegram.test_log'), 'warning');
    return;
  }
  const text = logOutput.textContent;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast(t('telegram.copy_log'), 'success'))
      .catch(() => fallbackCopyTextToClipboard(text));
  } else {
    fallbackCopyTextToClipboard(text);
  }
}

function fallbackCopyTextToClipboard(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  textArea.style.top = '0';
  textArea.style.left = '0';
  textArea.style.position = 'fixed';
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    const successful = document.execCommand('copy');
    if (successful) {
      showToast(t('telegram.copy_log'), 'success');
    } else {
      showToast(t('telegram.mapping_delete_failed'), 'danger');
    }
  } catch (err) {
    showToast(t('telegram.mapping_delete_error', { error: err.message }), 'danger');
  }
  document.body.removeChild(textArea);
}

function toggleTgTestSuiteUI(forceState) {
  const body = document.getElementById('tg-test-suite-body');
  const chevron = document.getElementById('tg-test-suite-chevron');
  if (!body) return;
  const isExpanded = forceState !== undefined ? forceState : body.style.display !== 'none';
  const nextState = forceState !== undefined ? forceState : !isExpanded;

  body.style.display = nextState ? 'block' : 'none';
  if (chevron) {
    chevron.style.transform = nextState ? 'rotate(180deg)' : 'rotate(0deg)';
  }
}

window.runTelegramBridgeTest = runTelegramBridgeTest;
window.selectAllTgSubtests = selectAllTgSubtests;
window.copyTgTestLogs = copyTgTestLogs;
window.pollTelegramTestResults = pollTelegramTestResults;
window.toggleTgTestSuiteUI = toggleTgTestSuiteUI;
