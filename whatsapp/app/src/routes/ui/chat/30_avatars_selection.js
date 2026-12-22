const avatarCache = {};

// PERF PATCH: avatar requests were fired for every chat at once (hundreds), saturating the
// browser's ~6 connections per origin and starving messages/presence requests.
const _avatarInflight = {};
const _avatarWaiting = [];
let _avatarActive = 0;
const _AVATAR_MAX_CONCURRENT = 3;

function _avatarPump() {
  while (_avatarActive < _AVATAR_MAX_CONCURRENT && _avatarWaiting.length) {
    const job = _avatarWaiting.shift();
    _avatarActive++;
    _fetchAvatarNow(job.jid)
      .then(job.resolve, job.resolve)
      .finally(() => {
        _avatarActive--;
        _avatarPump();
      });
  }
}

function fetchAvatar(jid, priority = false) {
  if (avatarCache[jid] !== undefined) return Promise.resolve(avatarCache[jid]);
  if (_avatarInflight[jid]) return _avatarInflight[jid];
  if (priority) {
    _avatarInflight[jid] = _fetchAvatarNow(jid).finally(() => delete _avatarInflight[jid]);
    return _avatarInflight[jid];
  }
  _avatarInflight[jid] = new Promise((resolve) => {
    _avatarWaiting.push({ jid, resolve });
    _avatarPump();
  }).finally(() => delete _avatarInflight[jid]);
  return _avatarInflight[jid];
}

async function _fetchAvatarNow(jid) {
  if (avatarCache[jid] !== undefined) return avatarCache[jid];
  try {
    const headers = {};
    if (typeof apiToken !== 'undefined' && apiToken) {
      headers['X-Auth-Token'] = apiToken;
    }
    const res = await fetch(
      basePath + 'api/avatar?session_id=' + currentSession + '&jid=' + encodeURIComponent(jid),
      { headers }
    );
    if (res.ok) {
      const data = await res.json();
      const finalUrl = data.success !== false && data.url ? data.url : null;
      avatarCache[jid] = finalUrl;
      updateAvatarElements(jid, finalUrl);
      return finalUrl;
    }
  } catch (e) {}
  avatarCache[jid] = null;
  updateAvatarElements(jid, null);
  return null;
}

function updateAvatarElements(jid, url) {
  const safeJid = jid.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const els = document.querySelectorAll(`[data-avatar-jid="${safeJid}"]`);
  const iconClass = jid.endsWith('@g.us') ? 'fa-users' : 'fa-user';
  const html = url
    ? `<img src="${url}" class="avatar-img" alt="Avatar">`
    : `<i class="fas ${iconClass}"></i>`;

  els.forEach((el) => {
    el.innerHTML = html;
  });

  if (activeChatJid === jid) {
    const headerAvatar = document.getElementById('active-chat-avatar');
    if (headerAvatar) {
      headerAvatar.innerHTML = html;
    }
  }
}

function selectChat(jid, name) {
  activeChatJid = jid;
  activeChatName = name || jid.split('@')[0];
  delete lastLoadedMessagesCache[jid];
  document.body.classList.add('chat-open');
  cancelReply();
  closeAllOverlays();
  closeChatInfoDrawer();
  if (window.updateUrlState) window.updateUrlState('chats', { jid });

  document.getElementById('chat-thread-empty').style.display = 'none';
  document.getElementById('chat-thread-active').style.display = 'flex';

  const avatarEl = document.getElementById('active-chat-avatar');
  if (avatarEl) {
    const cached = avatarCache[jid];
    const iconClass = jid.endsWith('@g.us') ? 'fa-users' : 'fa-user';
    avatarEl.innerHTML = cached
      ? `<img src="${cached}" class="avatar-img" alt="Avatar">`
      : `<i class="fas ${iconClass}"></i>`;
  }
  fetchAvatar(jid, true);

  const finalDisplayName =
    name === '__ME_SELF_BOT__'
      ? t('chats.me_self')
      : name?.startsWith('__GROUP_FALLBACK__:')
        ? `${t('common.group')} (${name.split(':')[1]})`
        : name;
  document.getElementById('active-chat-name').textContent = finalDisplayName;
  const jidText = document.getElementById('active-chat-jid-text');
  if (jidText) jidText.textContent = jid;

  const avatar = document.getElementById('active-chat-avatar');
  if (avatar) {
    const cachedUrl = avatarCache[jid];
    if (cachedUrl) {
      avatar.innerHTML = `<img src="${cachedUrl}" class="avatar-img" alt="Avatar">`;
    } else {
      avatar.innerHTML = `<i class="fas ${jid.endsWith('@g.us') ? 'fa-users' : 'fa-user'}"></i>`;
      fetchAvatar(jid);
    }
  }

  // Update header badges (Moderation & Telegram Bridge)
  updateChatHeaderBadges(jid, name || activeChatName);

  document.getElementById('chat-thread-messages').innerHTML =
    `<div class="empty-state"><i class="fas fa-spinner fa-spin"></i> ${t('common.loading')}</div>`;

  const items = document.querySelectorAll('.chat-item');
  items.forEach((item) => item.classList.remove('active'));

  fetch(basePath + 'mark_as_read', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
    body: JSON.stringify({ number: jid, session_id: currentSession }),
  }).catch(() => {});

  fetch(basePath + 'subscribe_presence', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
    body: JSON.stringify({ number: jid, session_id: currentSession }),
  }).catch(() => {});

  loadChatMessages(jid);

  if (window._msgPollInterval) clearInterval(window._msgPollInterval);
  window._msgPollInterval = setInterval(() => {
    if (activeChatJid === jid && isChatTabActive) {
      loadChatMessages(jid);
    } else {
      clearInterval(window._msgPollInterval);
    }
  }, 2500);

  if (window._typingPollInterval) clearInterval(window._typingPollInterval);
  window._typingPollInterval = setInterval(async () => {
    if (activeChatJid !== jid) {
      clearInterval(window._typingPollInterval);
      return;
    }
    try {
      const r = await fetch(
        basePath + 'api/presence?session_id=' + currentSession + '&jid=' + encodeURIComponent(jid)
      );
      if (!r.ok) return;
      const p = await r.json();
      const ti = document.getElementById('typing-indicator');
      if (ti) ti.style.display = p.typing ? 'inline' : 'none';
    } catch {}
  }, 3000);
}

let ctxTargetMsg = null;
let replyToMsg = null;
