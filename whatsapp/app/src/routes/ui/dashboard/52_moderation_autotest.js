// Moderation Autonomous Test Suite Runner & Logs

function toggleAutoTestModeUI(enabled) {
  const optionsDiv = document.getElementById('mod-autotest-options');
  const logStream = document.getElementById('mod-autotest-log-stream');
  if (optionsDiv) {
    optionsDiv.style.display = enabled ? 'flex' : 'none';
  }
  if (!enabled && logStream) {
    logStream.style.display = 'none';
  }
  if (enabled && typeof currentModGroup !== 'undefined' && currentModGroup) {
    populateAutoTestMemberSelect(currentModGroup);
  }
}

async function populateAutoTestMemberSelect(groupId) {
  const select = document.getElementById('mod-autotest-member-select');
  if (!select) return;
  if (!groupId) {
    select.innerHTML = `<option value="">Select Group Member (excluding Bot)...</option>`;
    return;
  }
  try {
    const res = await fetch(
      (typeof basePath !== 'undefined' ? basePath : '') +
        'api/chat_info?session_id=' +
        encodeURIComponent(typeof currentSession !== 'undefined' ? currentSession : 'default') +
        '&jid=' +
        encodeURIComponent(groupId)
    );
    if (!res.ok) return;
    const chatInfo = await res.json();
    const botJidRaw = chatInfo.botJidRaw || chatInfo.botUserNum || '';
    const cleanBotId = botJidRaw ? botJidRaw.split('@')[0].split(':')[0] : '';
    const allParts = chatInfo.participants || [];
    const participants = allParts.filter((p) => {
      if (p.isBot) return false;
      const cleanPId = p.id.split('@')[0].split(':')[0];
      if (cleanBotId && cleanPId === cleanBotId) return false;
      return true;
    });

    const currentTarget =
      document.getElementById('mod-autotest-target-input')?.value ||
      (typeof testTargetUser !== 'undefined' ? testTargetUser : '') ||
      '';

    select.innerHTML =
      `<option value="">Custom / Manual Input...</option>` +
      participants
        .map((p) => {
          const userNum = p.id.split('@')[0].split(':')[0];
          const displayName =
            p.name && p.name !== userNum ? `${p.name} (@${userNum})` : `@${userNum}`;
          const val = `@${userNum}`;
          const isSelected = currentTarget === val || currentTarget === userNum;
          return `<option value="${escapeHtml(val)}" ${isSelected ? 'selected' : ''}>${escapeHtml(displayName)} ${p.admin ? '(Admin)' : ''}</option>`;
        })
        .join('');
  } catch (_e) {}
}

function onAutoTestMemberSelectChange(val) {
  const input = document.getElementById('mod-autotest-target-input');
  if (input) input.value = val ? val.trim() : '';
  if (typeof testTargetUser !== 'undefined') testTargetUser = val ? val.trim() : '';
}

function onAutoTestTargetInput(val) {
  if (typeof testTargetUser !== 'undefined') testTargetUser = val ? val.trim() : '';
}

function selectAllModSubtests(select) {
  const checkboxes = document.querySelectorAll('.mod-subtest-cb');
  checkboxes.forEach((cb) => {
    cb.checked = Boolean(select);
  });
}

function clearAutoTestLogs() {
  const logContent = document.getElementById('mod-autotest-log-content');
  const progressBar = document.getElementById('mod-autotest-progress-bar');
  const progressContainer = document.getElementById('mod-autotest-progress-bar-container');
  if (logContent) logContent.innerHTML = '';
  if (progressBar) progressBar.style.width = '0%';
  if (progressContainer) progressContainer.style.display = 'none';
}

function exportAutoTestLogs() {
  const logContent = document.getElementById('mod-autotest-log-content');
  if (!logContent || !logContent.innerText.trim()) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }
  const text = logContent.innerText;
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `moderation-autotest-log-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function runAutonomousModerationTest() {
  if (!currentModGroup) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }

  const safeOnly = Boolean(document.getElementById('mod-autotest-safe-only')?.checked);
  const delayMs = parseInt(document.getElementById('mod-autotest-delay')?.value, 10) || 500;
  const targetUser =
    document.getElementById('mod-autotest-target-input')?.value?.trim() ||
    (typeof testTargetUser !== 'undefined' ? testTargetUser : '') ||
    '';
  const runBtn = document.getElementById('btn-run-autotest');
  const logStream = document.getElementById('mod-autotest-log-stream');
  const logContent = document.getElementById('mod-autotest-log-content');
  const progressBar = document.getElementById('mod-autotest-progress-bar');
  const progressContainer = document.getElementById('mod-autotest-progress-bar-container');

  const selected_subtests = Array.from(document.querySelectorAll('.mod-subtest-cb:checked')).map(
    (cb) => cb.value
  );

  if (selected_subtests.length === 0) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }

  const modal = document.getElementById('test-commands-modal');
  if (modal) modal.style.display = 'flex';

  if (logStream) logStream.style.display = 'block';
  if (progressContainer) progressContainer.style.display = 'block';
  if (progressBar) progressBar.style.width = '0%';
  if (logContent) {
    logContent.removeAttribute('data-i18n');
    logContent.innerHTML = '';
  }
  if (runBtn) {
    runBtn.disabled = true;
    runBtn.innerHTML =
      '<i class="fas fa-spinner fa-spin"></i> ' +
      (window.t ? window.t('moderation.running_test') : 'Running...');
  }

  const appendLog = (msg, styleType = 'normal') => {
    if (!logContent) return;
    const isAtBottom = logStream
      ? logStream.scrollHeight - logStream.scrollTop <= logStream.clientHeight + 60
      : true;
    const div = document.createElement('div');
    if (styleType === 'error') {
      div.style.color = '#ff5555';
    } else if (styleType === 'category') {
      div.style.color = '#00e5ff';
      div.style.fontWeight = 'bold';
      div.style.marginTop = '6px';
    } else if (styleType === 'header') {
      div.style.color = '#ffcc00';
      div.style.fontWeight = 'bold';
    } else if (styleType === 'success') {
      div.style.color = '#33ff33';
    } else {
      div.style.color = '#cccccc';
    }
    div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
    logContent.appendChild(div);
    if (logStream && isAtBottom) {
      logStream.scrollTop = logStream.scrollHeight;
    }
  };

  appendLog(
    `🚀 Initiating autonomous auto-test for group: ${currentModGroup} (Safe-Only: ${safeOnly}, Delay: ${delayMs}ms)...`,
    'header'
  );

  try {
    const res = await fetch(
      (typeof basePath !== 'undefined' ? basePath : '') + 'api/moderation/autotest',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Auth-Token': typeof apiToken !== 'undefined' ? apiToken : '',
        },
        body: JSON.stringify({
          group_id: currentModGroup,
          target_user: targetUser,
          safe_only: safeOnly,
          delay_ms: delayMs,
          selected_subtests,
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      let errMsg = res.statusText;
      try {
        const jsonErr = JSON.parse(errText);
        errMsg = jsonErr.error || jsonErr.message || errMsg;
      } catch (_e) {}
      throw new Error(errMsg);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop(); // keep last incomplete line in buffer

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const event = JSON.parse(line);
          if (event.type === 'log') {
            const style =
              event.level === 'category_start'
                ? 'category'
                : event.level === 'error'
                  ? 'error'
                  : 'normal';
            appendLog(event.message, style);
          } else if (event.type === 'progress') {
            const pct = Math.round((event.step / event.total) * 100);
            if (progressBar) progressBar.style.width = `${pct}%`;
            const statusSymbol = event.status === 'PASSED' ? '✅' : '❌';
            appendLog(
              `Step ${event.step}/${event.total} [${event.category.split('.')[0]}]: "${event.command}" -> ${event.status} ${statusSymbol} (${event.details})`,
              event.status === 'PASSED' ? 'success' : 'error'
            );
          } else if (event.type === 'complete') {
            if (progressBar) progressBar.style.width = '100%';
            appendLog(`----------------------------------------`, 'header');
            appendLog(
              `✅ Auto-test completed! Passed: ${event.data.passed}/${event.data.total} in ${(event.data.duration_ms / 1000).toFixed(2)}s`,
              'success'
            );
            appendLog(`📩 Markdown summary report delivered to WhatsApp group!`, 'header');
            showToast(t('moderation.antispam_antiraid_saved'), 'success');
          }
        } catch (_err) {
          appendLog(line, 'normal');
        }
      }
    }

    if (buffer && buffer.trim()) {
      try {
        const event = JSON.parse(buffer.trim());
        if (event.type === 'log') {
          appendLog(
            event.message,
            event.level === 'category_start'
              ? 'category'
              : event.level === 'error'
                ? 'error'
                : 'normal'
          );
        } else if (event.type === 'complete') {
          if (progressBar) progressBar.style.width = '100%';
          appendLog(`----------------------------------------`, 'header');
          appendLog(
            `✅ Auto-test completed! Passed: ${event.data.passed}/${event.data.total} in ${(event.data.duration_ms / 1000).toFixed(2)}s`,
            'success'
          );
          appendLog(`📩 Markdown summary report delivered to WhatsApp group!`, 'header');
          showToast(t('moderation.antispam_antiraid_saved'), 'success');
        }
      } catch (_e) {
        appendLog(buffer.trim(), 'normal');
      }
    }
  } catch (err) {
    appendLog(`❌ Auto-test error: ${err.message}`, 'error');
    showToast(t('moderation.group_update_failed'), 'danger');
  } finally {
    if (runBtn) {
      runBtn.disabled = false;
      runBtn.innerHTML =
        '<i class="fas fa-play"></i> ' +
        (window.t ? window.t('moderation.start_auto_test') : 'Start Auto-Test');
    }
  }
}

function copyAutoTestLogs() {
  const logContent = document.getElementById('mod-autotest-log-content');
  if (logContent && logContent.textContent) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(logContent.textContent);
    }
    showToast(t('chats.copied'), 'success');
  }
}

window.runAutonomousModerationTest = runAutonomousModerationTest;
window.clearAutoTestLogs = clearAutoTestLogs;
window.exportAutoTestLogs = exportAutoTestLogs;
window.copyAutoTestLogs = copyAutoTestLogs;
