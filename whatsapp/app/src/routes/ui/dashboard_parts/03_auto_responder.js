// Legacy Auto Responder

let _isLoadingAutoResponder = false;
async function loadAutoResponderConfig() {
  if (_isLoadingAutoResponder) return;
  const card = document.getElementById('card-autoresponder');
  if (!card) return;

  _isLoadingAutoResponder = true;
  try {
    const res = await fetch(basePath + 'api/autoresponder/config');
    if (!res.ok) return;
    const json = await res.json();
    if (!json.success || !json.data) return;

    const data = json.data;
    const enabledInput = document.getElementById('ar-enabled');
    if (enabledInput && document.activeElement !== enabledInput) {
      enabledInput.checked = Boolean(data.enabled);
    }

    const startTimeInput = document.getElementById('ar-start-time');
    if (startTimeInput && document.activeElement !== startTimeInput) {
      startTimeInput.value = data.start_time || '';
    }

    const endTimeInput = document.getElementById('ar-end-time');
    if (endTimeInput && document.activeElement !== endTimeInput) {
      endTimeInput.value = data.end_time || '';
    }

    const directOnlyInput = document.getElementById('ar-direct-only');
    if (directOnlyInput && document.activeElement !== directOnlyInput) {
      directOnlyInput.value = String(data.direct_only !== false);
    }

    const onceInput = document.getElementById('ar-once-per-contact');
    if (onceInput && document.activeElement !== onceInput) {
      onceInput.value = String(data.once_per_contact !== false);
    }

    const templateInput = document.getElementById('ar-message-template');
    if (templateInput && document.activeElement !== templateInput) {
      templateInput.value = data.message_template || '';
    }

    const badge = document.getElementById('ar-status-badge');
    if (badge) {
      const now = Date.now();
      let isClientActive = Boolean(data.enabled);
      if (isClientActive && data.start_time) {
        const startMs = new Date(data.start_time).getTime();
        if (!isNaN(startMs) && now < startMs) isClientActive = false;
      }
      if (isClientActive && data.end_time) {
        const endMs = new Date(data.end_time).getTime();
        if (!isNaN(endMs) && now > endMs) isClientActive = false;
      }

      if (!data.enabled) {
        badge.className = 'badge';
        badge.style.background = 'var(--bg-app)';
        badge.style.color = 'var(--text-muted)';
        badge.textContent = window.t ? window.t('autoresponder.inactive_status') : 'Disabled';
      } else if (isClientActive || data.is_active) {
        badge.className = 'badge';
        badge.style.background = 'rgba(16, 185, 129, 0.15)';
        badge.style.color = 'var(--primary)';
        badge.textContent = window.t ? window.t('autoresponder.active_status') : 'Active Now 🌴';
      } else {
        badge.className = 'badge';
        badge.style.background = 'rgba(245, 158, 11, 0.15)';
        badge.style.color = 'var(--warning)';
        badge.textContent = window.t ? window.t('autoresponder.scheduled_status') : 'Scheduled ⏳';
      }
    }

    const seenCountEl = document.getElementById('ar-seen-count');
    if (seenCountEl) {
      const count = data.seen_count || 0;
      seenCountEl.textContent = window.t
        ? window.t('autoresponder.seen_count_label', { count })
        : `${count} contact(s) received an auto-reply`;
    }

    updateAutoResponderPreview();
  } catch (err) {
    console.debug('Failed to load auto responder config', err);
  } finally {
    _isLoadingAutoResponder = false;
  }
}

async function saveAutoResponderConfig() {
  const enabled = document.getElementById('ar-enabled')?.checked ?? false;
  const start_time = document.getElementById('ar-start-time')?.value || null;
  const end_time = document.getElementById('ar-end-time')?.value || null;
  const direct_only = document.getElementById('ar-direct-only')?.value === 'true';
  const once_per_contact = document.getElementById('ar-once-per-contact')?.value === 'true';
  const message_template = document.getElementById('ar-message-template')?.value || '';

  try {
    const res = await fetch(basePath + 'api/autoresponder/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enabled,
        start_time,
        end_time,
        direct_only,
        once_per_contact,
        message_template,
      }),
    });
    if (res.ok) {
      if (typeof showToast === 'function') {
        showToast(
          window.t
            ? window.t('autoresponder.save_success')
            : 'Auto Responder settings saved successfully! ✅',
          'success'
        );
      }
      loadAutoResponderConfig();
    }
  } catch (err) {
    console.error('Failed to save auto responder config', err);
  }
}

async function resetAutoResponderTemplate() {
  const defaultTpl =
    'Hello {sender_name},\n\n' +
    'Thank you for your message! 🌴\n' +
    'This is an automated reply: I am currently away / on vacation{end_time_text} and have limited or no access to WhatsApp.\n\n' +
    '{once_notice}';

  const tplInput = document.getElementById('ar-message-template');
  if (tplInput) {
    tplInput.value = defaultTpl;
    saveAutoResponderConfig();
  }
}

async function resetAutoResponderSeen() {
  try {
    const res = await fetch(basePath + 'api/autoresponder/reset-seen', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.ok) {
      if (typeof showToast === 'function') {
        showToast(
          window.t
            ? window.t('autoresponder.reset_seen_success')
            : 'Replied contacts list reset successfully! ✅',
          'success'
        );
      }
      loadAutoResponderConfig();
    }
  } catch (err) {
    console.error('Failed to reset auto responder seen contacts', err);
  }
}

function formatPreviewDateTime(isoStr) {
  if (!isoStr) return '';
  const date = new Date(isoStr);
  if (isNaN(date.getTime())) return String(isoStr);

  const lang = window.currentLang || (window.t ? window.t('meta.code') : 'en') || 'en';
  try {
    const localeCode = lang.startsWith('de') ? 'de-DE' : 'en-US';
    return date.toLocaleString(localeCode, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch (_e) {
    return date.toLocaleString();
  }
}

function updateAutoResponderPreview() {
  const tpl = document.getElementById('ar-message-template')?.value || '';
  const rawStart = document.getElementById('ar-start-time')?.value || '';
  const rawEnd = document.getElementById('ar-end-time')?.value || '';
  const oncePerContact = document.getElementById('ar-once-per-contact')?.value === 'true';

  const lang = window.currentLang || (window.t ? window.t('meta.code') : 'en') || 'en';
  const isDe = lang.startsWith('de');

  const senderName = isDe ? 'Max Mustermann' : 'John Doe';
  const startTimeFormatted = rawStart ? formatPreviewDateTime(rawStart) : '';
  const endTimeFormatted = rawEnd ? formatPreviewDateTime(rawEnd) : '';

  let endTimeText = '';
  if (endTimeFormatted) {
    endTimeText = isDe ? ` (bis ${endTimeFormatted})` : ` (until ${endTimeFormatted})`;
  }

  let onceNotice = '';
  if (oncePerContact) {
    onceNotice = isDe
      ? 'ℹ️ *Hinweis:* Du erhältst diese automatische Antwort nur einmalig.'
      : 'ℹ️ *Note:* You will only receive this automated reply once.';
  }

  // Update live resolution table values
  const setEl = (id, val, emptyPlaceholder = '—') => {
    const el = document.getElementById(id);
    if (el) el.textContent = val || emptyPlaceholder;
  };
  setEl('ar-val-sender', senderName);
  setEl('ar-val-start', startTimeFormatted);
  setEl('ar-val-end', endTimeFormatted);
  setEl('ar-val-end-text', endTimeText);
  setEl('ar-val-once', onceNotice);

  // Update live message preview bubble
  const bubble = document.getElementById('ar-live-preview-bubble');
  if (bubble) {
    if (!tpl.trim()) {
      bubble.textContent = window.t
        ? window.t('autoresponder.live_preview_empty')
        : '(Enter a template message above to see preview)';
      bubble.style.opacity = '0.6';
      bubble.style.fontStyle = 'italic';
    } else {
      bubble.style.opacity = '1';
      bubble.style.fontStyle = 'normal';
      const resolved = tpl
        .replace(/\{sender_name\}/g, senderName)
        .replace(/\{start_time\}/g, startTimeFormatted || (rawStart ? String(rawStart) : ''))
        .replace(/\{end_time\}/g, endTimeFormatted || (rawEnd ? String(rawEnd) : ''))
        .replace(/\{end_time_text\}/g, endTimeText)
        .replace(/\{once_notice\}/g, onceNotice);
      bubble.textContent = resolved;
    }
  }
}
