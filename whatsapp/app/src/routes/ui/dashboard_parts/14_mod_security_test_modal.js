// Legacy Moderation Test Commands Modal

let testTargetUser = '';

async function generateGroupTestCommandsModal() {
  if (!currentModGroup) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }
  const modal = document.getElementById('test-commands-modal');
  const container = document.getElementById('test-commands-modal-content');
  if (!modal || !container) return;

  const config = modStoreCache?.groups?.[currentModGroup] || {};
  const prefix = config.commands?.prefix || '!';

  // Use dynamic command registry via centralized getter
  const commandsList =
    typeof getBuiltinCommands === 'function'
      ? await getBuiltinCommands()
      : builtinCommandsCache || [];
  const disabledCmds = new Set(config.commands?.disabled_commands || []);
  const activeCmds = commandsList.filter((c) => !disabledCmds.has(c.cmd));

  let html = `<div style="font-size:12px;display:flex;flex-direction:column;gap:12px;">`;

  // 1. Group Info Banner, Prefill Target Input & Send-to-Group button
  html += `
    <div style="padding:10px;background:rgba(41,182,246,0.1);border:1px solid rgba(41,182,246,0.3);border-radius:6px;display:flex;flex-direction:column;gap:8px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div>
          <strong>Target Group:</strong> <code>${escapeHtml(currentModGroup)}</code> &middot;
          <strong>Prefix:</strong> <code>${escapeHtml(prefix)}</code> &middot;
          <strong>Active Commands:</strong> ${activeCmds.length}/${commandsList.length}
        </div>
        <button class="btn btn-primary btn-sm" style="padding:4px 12px;font-size:11px;white-space:nowrap;" onclick="sendTestSuiteToGroup()" title="Send all active commands as a WhatsApp message to this group">
          <i class="fas fa-paper-plane"></i> Send to Group
        </button>
      </div>
      <div style="display:flex;align-items:center;gap:8px;background:var(--card-bg);padding:6px 10px;border-radius:4px;border:1px solid var(--border-color);">
        <label style="font-weight:600;white-space:nowrap;color:var(--text-main);"><i class="fas fa-user-tag" style="color:var(--primary);"></i> Prefill User / Phone:</label>
        <input type="text" id="test-target-user-input" class="mod-input" style="flex:1;padding:4px 8px;font-size:12px;" placeholder="e.g. @john, @491761234567 or 491761234567" value="${escapeHtml(testTargetUser)}" oninput="updateTestCommandsPrefill(this.value)">
      </div>
    </div>`;

  const userPlaceholder = testTargetUser
    ? testTargetUser.startsWith('@')
      ? testTargetUser
      : '@' + testTargetUser
    : '@user';

  // Helper for copyable block with per-item copy buttons
  const makeCopyableBlock = (title, items, icon = 'fas fa-terminal') => {
    if (!items || items.length === 0) return '';
    const rawText = items.join('\n');

    let itemsHtml = items
      .map((item) => {
        const escapedItem = escapeHtml(item).replace(/`/g, '&#96;').replace(/\\/g, '&#92;');
        return `
        <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 8px;background:var(--body-bg);border:1px solid var(--border-color);border-radius:4px;margin-bottom:4px;">
          <code style="font-size:11px;white-space:pre-wrap;word-break:break-all;color:var(--text-main);">${escapedItem}</code>
          <button class="btn btn-secondary btn-sm" style="padding:1px 6px;font-size:10px;margin-left:8px;flex-shrink:0;" onclick="navigator.clipboard.writeText(this.previousElementSibling.innerText);showToast(t('chats.copied'),'success');" title="Copy command"><i class="fas fa-copy"></i></button>
        </div>`;
      })
      .join('');

    return `
      <div style="background:var(--card-bg);border:1px solid var(--border-color);border-radius:6px;padding:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="color:var(--primary);font-size:13px;"><i class="${icon}"></i> ${escapeHtml(title)} (${items.length})</strong>
          <button class="btn btn-secondary btn-sm" style="padding:2px 8px;font-size:11px;" onclick="copyAllFromBlock(this);"><i class="fas fa-copy"></i> Copy All</button>
        </div>
        <div class="copyable-block-items" style="max-height:180px;overflow-y:auto;">${itemsHtml}</div>
      </div>`;
  };

  // 2. Active Built-in Commands (Sampled with realistic parameters)
  const activeTestPayloads = activeCmds.map((c) => {
    const p = prefix;
    const u = userPlaceholder;
    switch (c.cmd) {
      case 'setrules':
        return `${p}setrules 1. Be polite and respectful.\n2. No spam links allowed.`;
      case 'warn':
        return `${p}warn ${u} Violation of group rules`;
      case 'unwarn':
        return `${p}unwarn ${u}`;
      case 'mute':
        return `${p}mute ${u} 10m`;
      case 'tmute':
        return `${p}tmute ${u} 15m`;
      case 'tban':
        return `${p}tban ${u} 1h`;
      case 'kick':
        return `${p}kick ${u}`;
      case 'ban':
        return `${p}ban ${u} Rule violation`;
      case 'promote':
        return `${p}promote ${u}`;
      case 'demote':
        return `${p}demote ${u}`;
      case 'approve':
        return `${p}approve ${u}`;
      case 'unapprove':
        return `${p}unapprove ${u}`;
      case 'lock':
        return `${p}lock url`;
      case 'unlock':
        return `${p}unlock url`;
      case 'setwelcome':
        return `${p}setwelcome Welcome {mention} to {group}!`;
      case 'setgoodbye':
        return `${p}setgoodbye Goodbye {name}!`;
      case 'report':
        return `${p}report ${u} Inappropriate message content`;
      case 'notes':
        return `${p}notes #wifi 12345678`;
      case 'filter':
        return `${p}filter wlan -> Password is 1234`;
      case 'setlang':
        return `${p}setlang de`;
      case 'translate':
        return `${p}translate de Hello world`;
      case 'removespamlinks':
        return `${p}removespamlinks on`;
      case 'autotranslate':
        return `${p}autotranslate on`;
      case 'slowmode':
        return `${p}slowmode 10s`;
      default:
        return `${p}${c.cmd}`;
    }
  });

  html += makeCopyableBlock(
    'Built-in Moderation Commands (Sample Payloads)',
    activeTestPayloads,
    'fas fa-terminal'
  );

  // 3. Spam & Link Triggers (Telegram, WA, Chat Invites)
  const inviteTestPayloads = [
    'https://t.me/joinchat/SPAMMER123',
    'https://telegram.me/spambot_group',
    'https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv',
    'https://wa.me/491761234567',
    'https://wa.link/spamcode',
  ];
  html += makeCopyableBlock(
    'Fake Anti-Spam & Invite Link Triggers (t.me / wa.me / chat.whatsapp.com)',
    inviteTestPayloads,
    'fas fa-link'
  );

  // 4. Custom Mapped Commands
  const customCmds = config.commands?.custom_commands || [];
  if (customCmds.length > 0) {
    const customPayloads = customCmds.map((c) => `${prefix}${c.command.replace(/^[!/#]+/, '')}`);
    html += makeCopyableBlock('Configured Custom Commands', customPayloads, 'fas fa-cogs');
  }

  // 5. Auto-Responder Triggers
  const filters = config.filters || [];
  if (filters.length > 0) {
    const filterPayloads = filters.map((f) => f.trigger);
    html += makeCopyableBlock('Auto-Responder & FAQ Triggers', filterPayloads, 'fas fa-robot');
  }

  // 6. Blacklisted Words Triggers
  const blWords = config.blacklist?.words || [];
  if (blWords.length > 0) {
    html += makeCopyableBlock('Blacklist Word Triggers', blWords, 'fas fa-ban');
  }

  html += `</div>`;
  container.innerHTML = html;
  modal.classList.add('show');
}

function updateTestCommandsPrefill(val) {
  testTargetUser = val ? val.trim() : '';
  generateGroupTestCommandsModal();
  const inp = document.getElementById('test-target-user-input');
  if (inp) {
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  }
}

function copyAllFromBlock(btnBtn) {
  const block = btnBtn.closest('div').parentElement;
  const codes = block.querySelectorAll('.copyable-block-items code');
  const text = Array.from(codes)
    .map((c) => c.innerText)
    .join('\n');
  navigator.clipboard.writeText(text);
  showToast(t('chats.copied'), 'success');
}

function closeTestCommandsModal() {
  const modal = document.getElementById('test-commands-modal');
  if (modal) modal.classList.remove('show');
}

async function sendTestSuiteToGroup() {
  if (!currentModGroup) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }

  // Collect all visible command codes from the modal
  const modal = document.getElementById('test-commands-modal');
  if (!modal) return;
  const codes = modal.querySelectorAll('.copyable-block-items code');
  if (!codes || codes.length === 0) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }

  const lines = Array.from(codes)
    .map((c) => c.innerText.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    showToast(t('moderation.select_group_warning'), 'warning');
    return;
  }

  const message = lines.join('\n');

  try {
    const resp = await fetch((typeof basePath !== 'undefined' ? basePath : '') + 'send_message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Auth-Token': typeof apiToken !== 'undefined' ? apiToken : '',
      },
      body: JSON.stringify({
        number: currentModGroup,
        message,
        session_id: typeof currentSession !== 'undefined' ? currentSession : undefined,
      }),
    });
    if (resp.ok) {
      showToast(t('chats.message_sent'), 'success');
    } else {
      const err = await resp.json().catch(() => ({}));
      showToast(t('chats.message_send_failed'), 'danger');
    }
  } catch (e) {
    showToast(t('chats.network_error_send'), 'danger');
  }
}
