function toggleChatSearch() {
  const bar = document.getElementById('chat-search-bar');
  const inp =
    document.getElementById('in-chat-search-input') || document.getElementById('chat-search-input');
  if (!bar) return;
  const isVisible = bar.style.display !== 'none';
  bar.style.display = isVisible ? 'none' : 'block';
  if (!isVisible && inp) {
    inp.value = '';
    inp.focus();
    renderHighlightedMessages(null);
  }
}

function closeChatSearch() {
  const bar = document.getElementById('chat-search-bar');
  if (bar) bar.style.display = 'none';
  renderHighlightedMessages(null);
}

async function searchInActiveChat() {
  const inp =
    document.getElementById('in-chat-search-input') || document.getElementById('chat-search-input');
  const q = inp ? inp.value.trim() : '';
  await searchChatMessages(q);
}

async function searchChatMessages(q) {
  if (!q || !q.trim() || !activeChatJid) {
    renderHighlightedMessages(null);
    const countEl = document.getElementById('chat-search-count');
    if (countEl) countEl.textContent = '';
    return;
  }
  try {
    const resp = await fetch(
      basePath +
        'api/messages/search?session_id=' +
        currentSession +
        '&jid=' +
        encodeURIComponent(activeChatJid) +
        '&q=' +
        encodeURIComponent(q)
    );
    if (!resp.ok) return;
    const results = await resp.json();
    const countEl = document.getElementById('chat-search-count');
    if (countEl) {
      countEl.textContent = results.length
        ? `${results.length} result${results.length === 1 ? '' : 's'}`
        : 'No results';
    }
    renderHighlightedMessages(results.map((r) => r.id));
    if (results.length) {
      const el = document.querySelector(`[data-msg-id="${results[0].id}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  } catch (e) {}
}

function renderHighlightedMessages(ids) {
  document.querySelectorAll('.msg-bubble-row').forEach((row) => {
    row.style.opacity = ids ? (ids.includes(row.dataset.msgId) ? '1' : '0.3') : '1';
  });
}

function closeAllOverlays(e) {
  if (
    e &&
    (e.target.closest('#msg-context-menu') ||
      e.target.closest('#reaction-picker') ||
      e.target.closest('#emoji-picker'))
  ) {
    return;
  }
  const ctx = document.getElementById('msg-context-menu');
  if (ctx) {
    ctx.style.display = 'none';
    ctx.style.visibility = '';
  }
  const rx = document.getElementById('reaction-picker');
  if (rx) rx.style.display = 'none';
  const em = document.getElementById('emoji-picker');
  if (em) em.style.display = 'none';
}

if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => closeAllOverlays(e));
  document.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('.msg-bubble-row')) closeAllOverlays(e);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
      closeChatInfoDrawer();
      closeChatSearch();
      closeNewChatModal();
    }
  });
}

async function sendChatMessage(event) {
  event.preventDefault();
  if (!activeChatJid) return;

  const input = document.getElementById('chat-message-input');
  const message = input.value.trim();
  if (!message) return;

  input.value = '';
  showToast(t('chats.sending'), 'info');

  try {
    const payload = {
      number: activeChatJid,
      message: message,
      session_id: currentSession,
    };
    if (replyToMsg) payload.quotedMessageId = replyToMsg.id;
    cancelReply();

    const response = await fetch(basePath + 'send_message', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Auth-Token': apiToken,
      },
      body: JSON.stringify(payload),
    });
    if (response.ok) {
      showToast(t('chats.message_sent'), 'success');
      delete lastLoadedMessagesCache[activeChatJid];
      loadChatMessages(activeChatJid);
      loadChats();
    } else {
      const errData = await response.json();
      showToast(errData.error || t('chats.message_send_failed'), 'danger');
    }
  } catch (e) {
    showToast(t('chats.network_error_send'), 'danger');
  }
}
