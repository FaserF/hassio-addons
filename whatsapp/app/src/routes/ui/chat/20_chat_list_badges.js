async function fetchChatBadgesConfig() {
  try {
    const headers = {};
    if (typeof apiToken !== 'undefined' && apiToken) {
      headers['X-Auth-Token'] = apiToken;
    }
    const [modRes, tgRes] = await Promise.all([
      fetch(basePath + 'api/moderation/config', { headers }).catch(() => null),
      fetch(basePath + 'api/telegram/config', { headers }).catch(() => null),
    ]);
    if (modRes && modRes.ok) {
      const json = await modRes.json();
      chatModConfigCache = json.data || json;
    }
    if (tgRes && tgRes.ok) {
      const json = await tgRes.json();
      chatTgConfigCache = json.data || json;
    }
    if (activeChatJid) {
      updateChatHeaderBadges(activeChatJid, activeChatName);
    }
  } catch (e) {
    console.warn('Failed to fetch chat badges config:', e);
  }
}

function updateChatHeaderBadges(jid, chatName = '') {
  if (!jid || jid !== activeChatJid) return;
  const headerBadgesEl = document.getElementById('active-chat-header-badges');
  if (!headerBadgesEl) return;

  let hasModActive = false;
  if (jid.endsWith('@g.us') && chatModConfigCache) {
    const modData = chatModConfigCache.data || chatModConfigCache;
    const globalEnabled = modData.global_enabled !== false;
    if (globalEnabled) {
      const groups = modData.groups || {};
      const groupEntry = Object.entries(groups).find(([gKey, gVal]) => {
        if (matchJid(gKey, jid, chatName)) return true;
        if (gVal?.jid && matchJid(gVal.jid, jid, chatName)) return true;
        if (gVal?.name && matchJid(gVal.name, jid, chatName)) return true;
        return false;
      });
      if (groupEntry && groupEntry[1]?.enabled !== false) {
        hasModActive = true;
      }
    }
  }

  let activeMapping = null;
  if (chatTgConfigCache) {
    const tgData = chatTgConfigCache.data || chatTgConfigCache;
    const tgEnabled = tgData.enabled !== false;
    const mappings = tgData.mappings || [];
    if (tgEnabled && Array.isArray(mappings)) {
      activeMapping = mappings.find((m) => {
        if (m.enabled === false) return false;
        if (matchJid(m.wa_jid, jid, chatName)) return true;
        if (m.wa_name && matchJid(m.wa_name, jid, chatName)) return true;
        return false;
      });
    }
  }

  const modBtn = hasModActive
    ? `<button class="btn btn-ghost chat-header-btn" style="color:var(--primary);background:rgba(37,211,102,0.12);" onclick="navigateToModerationGroup(event, '${jid}')" title="Moderation Active — Click to configure"><i class="fas fa-shield-alt"></i></button>`
    : '';

  const tgBtn = activeMapping
    ? `<button class="btn btn-ghost chat-header-btn" style="color:#0088cc;background:rgba(0,136,204,0.12);" onclick="navigateToTelegramMapping(event, '${jid}', '${activeMapping.id}')" title="Telegram Bridge Active — Click to edit mapping"><i class="fab fa-telegram-plane"></i></button>`
    : '';

  headerBadgesEl.innerHTML = `${modBtn}${tgBtn}`;
}

let _isLoadingChats = false;
async function loadChats() {
  if (!isChatTabActive || _isLoadingChats) return;
  _isLoadingChats = true;
  try {
    await fetchChatBadgesConfig();
    const response = await fetch(basePath + 'api/chats?session_id=' + currentSession);
    if (!response.ok) return;
    allChats = await response.json();
    const chatsKey =
      JSON.stringify(allChats) +
      JSON.stringify(chatModConfigCache) +
      JSON.stringify(chatTgConfigCache);
    if (chatsKey !== lastChatsCache) {
      lastChatsCache = chatsKey;
      renderChatList(allChats);
    }
    if (
      window.initialUrlState &&
      window.initialUrlState.tab === 'chats' &&
      window.initialUrlState.params &&
      window.initialUrlState.params.jid
    ) {
      const restoreJid = window.initialUrlState.params.jid;
      delete window.initialUrlState.params.jid;
      const foundChat = (allChats || []).find((c) => matchJid(c.jid, restoreJid));
      const restoreName = foundChat ? foundChat.name : restoreJid.split('@')[0];
      selectChat(restoreJid, restoreName);
    }
  } catch (e) {
    console.error('Failed to load chats:', e);
  } finally {
    _isLoadingChats = false;
  }
}

function navigateToModerationGroup(event, jid) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (window.switchTab) {
    window.switchTab('moderation');
  }
  setTimeout(() => {
    if (window.selectModerationGroup) {
      window.selectModerationGroup(jid);
    }
    const select = document.getElementById('mod-group-select');
    if (select) {
      select.value = jid;
      select.dispatchEvent(new Event('change'));
    }
  }, 120);
}

function navigateToTelegramMapping(event, jid, mappingId) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }
  if (window.switchTab) {
    window.switchTab('telegram');
  }
  setTimeout(() => {
    if (mappingId && window.editTelegramMapping) {
      window.editTelegramMapping(mappingId);
    } else if (window.openAddTelegramMappingModal) {
      window.openAddTelegramMappingModal();
      setTimeout(() => {
        const waSelect = document.getElementById('tg-modal-wa-select');
        const waJidEl = document.getElementById('tg-modal-wa-jid');
        if (waSelect && jid) {
          if (Array.from(waSelect.options).some((o) => o.value === jid)) {
            waSelect.value = jid;
            if (window.onTgWaSelectChange) window.onTgWaSelectChange(jid);
          } else {
            waSelect.value = '__custom__';
            if (window.onTgWaSelectChange) window.onTgWaSelectChange('__custom__');
            if (waJidEl) waJidEl.value = jid;
          }
        }
      }, 150);
    }
  }, 120);
}

function renderChatList(chats) {
  const container = document.getElementById('chat-list-items');
  if (!chats || chats.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('chats.no_conversations')}</div>`;
    return;
  }

  const searchVal = document.getElementById('chat-search').value.toLowerCase();
  const filtered = chats.filter(
    (c) => c.name.toLowerCase().includes(searchVal) || c.jid.toLowerCase().includes(searchVal)
  );

  if (filtered.length === 0) {
    container.innerHTML = `<div class="empty-state">${t('chats.no_matching')}</div>`;
    return;
  }

  container.innerHTML = filtered
    .map((c) => {
      const isActive = c.jid === activeChatJid ? 'active' : '';
      const timeStr = c.timestamp
        ? new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : '';
      const avatarIcon = c.jid.endsWith('@g.us') ? 'fa-users' : 'fa-user';
      const cachedUrl = avatarCache[c.jid];
      const avatarHtml = cachedUrl
        ? `<img src="${cachedUrl}" class="avatar-img" alt="Avatar">`
        : `<i class="fas ${avatarIcon}"></i>`;

      // Check Moderation active state for this group
      let hasModActive = false;
      if (c.jid.endsWith('@g.us') && chatModConfigCache) {
        const modData = chatModConfigCache.data || chatModConfigCache;
        const globalEnabled = modData.global_enabled !== false;
        if (globalEnabled) {
          const groups = modData.groups || {};
          const groupEntry = Object.entries(groups).find(([gKey, gVal]) => {
            if (matchJid(gKey, c.jid, c.name)) return true;
            if (gVal?.jid && matchJid(gVal.jid, c.jid, c.name)) return true;
            if (gVal?.name && matchJid(gVal.name, c.jid, c.name)) return true;
            return false;
          });
          if (groupEntry && groupEntry[1]?.enabled !== false) {
            hasModActive = true;
          }
        }
      }

      // Check Telegram Bridge active state for this chat/group
      let activeMapping = null;
      if (chatTgConfigCache) {
        const tgData = chatTgConfigCache.data || chatTgConfigCache;
        const tgEnabled = tgData.enabled !== false;
        const mappings = tgData.mappings || [];
        if (tgEnabled && Array.isArray(mappings)) {
          activeMapping = mappings.find((m) => {
            if (m.enabled === false) return false;
            if (matchJid(m.wa_jid, c.jid, c.name)) return true;
            if (m.wa_name && matchJid(m.wa_name, c.jid, c.name)) return true;
            return false;
          });
        }
      }

      const modBadgeHtml = hasModActive
        ? `<span class="chat-badge-icon mod-badge" onclick="navigateToModerationGroup(event, '${c.jid}')" title="Moderation Active — Click to configure"><i class="fas fa-shield-alt"></i></span>`
        : '';

      const tgBadgeHtml = activeMapping
        ? `<span class="chat-badge-icon tg-badge" onclick="navigateToTelegramMapping(event, '${c.jid}', '${activeMapping.id}')" title="Telegram Bridge Active — Click to edit mapping"><i class="fab fa-telegram-plane"></i></span>`
        : '';

      const badgesContainer =
        modBadgeHtml || tgBadgeHtml
          ? `<span class="chat-badges">${modBadgeHtml}${tgBadgeHtml}</span>`
          : '';

      const displayName =
        c.name === '__ME_SELF_BOT__'
          ? t('chats.me_self')
          : c.name?.startsWith('__GROUP_FALLBACK__:')
            ? `${t('common.group')} (${c.name.split(':')[1]})`
            : c.name;

      const safeJsName = escapeJs(displayName);
      const safeAttrName = escapeAttr(displayName);

      return `
            <div class="chat-item ${isActive}" onclick="selectChat('${c.jid}', '${escapeAttr(safeJsName)}')">
                <div class="chat-avatar" data-avatar-jid="${c.jid}">
                    ${avatarHtml}
                </div>
                <div class="chat-info">
                    <div class="chat-meta">
                        <span class="chat-name" title="${safeAttrName}">${escapeHtml(displayName)}</span>${badgesContainer}
                        <span class="chat-time">${timeStr}</span>
                    </div>
                    <div class="chat-last-msg">${escapeHtml(c.preview || t('chats.no_messages'))}</div>
                </div>
            </div>
        `;
    })
    .join('');

  // Fetch avatars for list items in background
  filtered.slice(0, 40).forEach((c) => {
    if (avatarCache[c.jid] === undefined) {
      fetchAvatar(c.jid);
    }
  });
}

function filterChatList() {
  lastChatsCache = '';
  renderChatList(allChats);
}

function goBackToChatList(event) {
  if (event) event.preventDefault();
  activeChatJid = null;
  document.getElementById('chat-thread-active').style.display = 'none';
  document.getElementById('chat-thread-empty').style.display = 'flex';
  document.body.classList.remove('chat-open');
  if (window.updateUrlState) window.updateUrlState('chats', {});
  loadChats();
}
