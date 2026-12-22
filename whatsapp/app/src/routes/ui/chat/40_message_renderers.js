async function voteOnPollOption(e, optText) {
  if (e) e.stopPropagation();
  if (!activeChatJid) return;
  try {
    const res = await fetch(basePath + 'api/poll/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Auth-Token': apiToken },
      body: JSON.stringify({ jid: activeChatJid, option: optText, session_id: currentSession }),
    });
    if (res.ok) {
      showToast(t('chats.voted', { option: optText }), 'success');
      loadChatMessages(activeChatJid);
    } else {
      showToast(t('chats.vote_failed'), 'danger');
    }
  } catch (err) {
    showToast(t('chats.vote_failed'), 'danger');
  }
}

function renderPollBlock(m) {
  if (!m.poll) return '';
  const p = m.poll;
  const title = escapeHtml(p.name || 'Poll');
  const optionsHtml = (p.options || [])
    .map((opt, idx) => {
      const optStr = typeof opt === 'string' ? opt : opt.text || `Option ${idx + 1}`;
      const escapedOpt = escapeAttr(optStr);
      return `
    <div class="msg-poll-option" onclick="voteOnPollOption(event, '${escapedOpt}')" style="cursor:pointer;" title="Click to vote for '${escapeAttr(optStr)}'">
      <div class="msg-poll-option-name">
        <i class="far fa-circle msg-poll-check" style="font-size:12px;margin-right:6px;opacity:0.7;"></i>
        ${escapeHtml(optStr)}
      </div>
      <div class="msg-poll-bar-container">
        <div class="msg-poll-bar-fill" style="width: 0%;"></div>
      </div>
    </div>`;
    })
    .join('');

  return `
    <div class="msg-poll-card">
      <div class="msg-poll-title"><i class="fas fa-poll" style="color:var(--primary);margin-right:8px;"></i>${title}</div>
      <div class="msg-poll-options">${optionsHtml}</div>
      <div class="msg-poll-footer"><i class="fas fa-hand-pointer" style="margin-right:4px;"></i>Click option to vote &middot; ${p.selectableCount > 1 ? 'Multiple Choice' : 'Single Choice'}</div>
    </div>`;
}

function renderLocationBlock(m) {
  if (!m.location) return '';
  const loc = m.location;
  const lat = loc.degreesLatitude || 0;
  const lng = loc.degreesLongitude || 0;
  const label = escapeHtml(loc.name || loc.address || `${lat}, ${lng}`);
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const icon = loc.isLive ? 'fa-broadcast-tower' : 'fa-map-marker-alt';

  return `
    <div class="msg-location-card" onclick="window.open('${mapsUrl}','_blank')">
      <div class="msg-location-header">
        <div class="msg-location-icon"><i class="fas ${icon}"></i></div>
        <div class="msg-location-details">
          <div class="msg-location-title">${label}</div>
          <div class="msg-location-coords">${lat.toFixed(4)}, ${lng.toFixed(4)}${loc.isLive ? ' • Live Location' : ''}</div>
        </div>
      </div>
      <div class="msg-location-action"><i class="fas fa-external-link-alt" style="margin-right:4px;"></i> Open in Google Maps</div>
    </div>`;
}

function renderContactBlock(m) {
  if (!m.contact) return '';
  const c = m.contact;
  const name = escapeHtml(c.displayName || 'Contact Card');
  const phone = escapeHtml(c.phone || '');
  const cleanPhone = phone.replace(/[^0-9]/g, '');

  return `
    <div class="msg-contact-card">
      <div class="msg-contact-body">
        <div class="msg-contact-avatar"><i class="fas fa-user-tie"></i></div>
        <div class="msg-contact-info">
          <div class="msg-contact-name">${name}</div>
          ${phone ? `<div class="msg-contact-phone">${phone}</div>` : ''}
        </div>
      </div>
      <div style="display:flex;gap:8px;margin-top:8px;">
        ${cleanPhone ? `<button class="btn btn-primary btn-sm" onclick="selectChat('${cleanPhone}@s.whatsapp.net', '${escapeAttr(escapeJs(name))}')" style="font-size:11.5px;padding:3px 10px;"><i class="fas fa-comment-alt" style="margin-right:4px;"></i> Chat</button>` : ''}
        ${phone ? `<a href="tel:${phone}" class="btn btn-secondary btn-sm" style="font-size:11.5px;padding:3px 10px;text-decoration:none;"><i class="fas fa-phone-alt" style="margin-right:4px;"></i> Call</a>` : ''}
      </div>
    </div>`;
}

function renderEventBlock(m) {
  if (!m.eventData) return '';
  const ev = m.eventData;
  const name = escapeHtml(ev.name || 'Event');
  const desc = escapeHtml(ev.description || '');
  const dateStr = ev.startTime
    ? new Date(ev.startTime * 1000).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
    : '';
  const loc = escapeHtml(ev.location || '');
  const canceled = ev.isCanceled
    ? '<span style="color:#ef4444;font-weight:bold;margin-left:6px;">[Canceled]</span>'
    : '';

  return `
    <div class="msg-event-card">
      <div class="msg-event-header">
        <i class="far fa-calendar-alt" style="font-size:18px;color:var(--primary);"></i>
        <div class="msg-event-title">${name}${canceled}</div>
      </div>
      ${dateStr ? `<div class="msg-event-detail"><i class="far fa-clock"></i> ${dateStr}</div>` : ''}
      ${loc ? `<div class="msg-event-detail"><i class="fas fa-map-marker-alt"></i> ${loc}</div>` : ''}
      ${desc ? `<div class="msg-event-desc">${desc}</div>` : ''}
      ${ev.joinLink ? `<a href="${escapeAttr(ev.joinLink)}" target="_blank" class="msg-event-link"><i class="fas fa-link"></i> Join Event</a>` : ''}
    </div>`;
}

function renderMediaBlock(m) {
  if (!m.mediaUrl) {
    if (m.mediaType) {
      const typeIcons = {
        image: 'fa-image',
        video: 'fa-video',
        audio: 'fa-music',
        sticker: 'fa-sticky-note',
        document: 'fa-file-alt',
      };
      const icon = typeIcons[m.mediaType] || 'fa-paperclip';
      const label = m.mediaType.charAt(0).toUpperCase() + m.mediaType.slice(1);
      return `<div class="msg-media-badge"><i class="fas ${icon}" style="color:var(--primary);"></i> ${escapeHtml(label)}</div>`;
    }
    return '';
  }
  let url = m.mediaUrl;
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    if (!url.startsWith('/')) url = '/' + url;
    if (basePath && !url.startsWith(basePath)) {
      url = basePath + url.replace(/^\//, '');
    }
  }
  if (
    typeof apiToken !== 'undefined' &&
    apiToken &&
    (url.includes('api/') || url.includes('media/'))
  ) {
    if (!url.includes('token=')) {
      url += (url.includes('?') ? '&' : '?') + 'token=' + encodeURIComponent(apiToken);
    }
  }
  if (m.mediaType === 'image' || (m.mediaMime && m.mediaMime.startsWith('image/'))) {
    const fallbackText = m.caption ? escapeHtml(m.caption) : 'Photo Attachment';
    return `<img class="msg-media msg-media-img" src="${url}" alt="${escapeHtml(m.caption || 'Image')}" onclick="window.open('${url}','_blank')" onerror="this.onerror=null;this.outerHTML='<div class=\\'msg-media-badge\\'><i class=\\'fas fa-image\\' style=\\'color:var(--primary);\\'></i> ${fallbackText}</div>';" loading="lazy">`;
  }
  if (m.mediaType === 'video' || (m.mediaMime && m.mediaMime.startsWith('video/'))) {
    return `<video class="msg-media msg-media-video" controls preload="none" onerror="this.onerror=null;this.outerHTML='<div class=\\'msg-media-badge\\'><i class=\\'fas fa-video\\' style=\\'color:var(--primary);\\'></i> Video (Expired / Unavailable)</div>';"><source src="${url}" type="${escapeHtml(m.mediaMime || 'video/mp4')}"></video>`;
  }
  if (m.mediaType === 'audio' || (m.mediaMime && m.mediaMime.startsWith('audio/'))) {
    return `<audio class="msg-media msg-media-audio" controls preload="none" onerror="this.onerror=null;this.outerHTML='<div class=\\'msg-media-badge\\'><i class=\\'fas fa-music\\' style=\\'color:var(--primary);\\'></i> Voice Message (Expired / Unavailable)</div>';"><source src="${url}" type="${escapeHtml(m.mediaMime || 'audio/ogg')}"></audio>`;
  }
  const icon = m.mediaType === 'sticker' ? 'fa-sticky-note' : 'fa-file-alt';
  const fname = url.split('/').pop();
  return `<a class="msg-media msg-media-doc" href="${url}" target="_blank" download>
                <i class="fas ${icon} msg-media-doc-icon"></i>
                <span class="msg-media-doc-name">${escapeHtml(m.caption || fname)}</span>
                <i class="fas fa-download" style="margin-left:auto;opacity:0.6;"></i>
            </a>`;
}

function renderButtons(m) {
  if (!m.buttons || m.buttons.length === 0) return '';
  const btnsHtml = m.buttons
    .map(
      (b) =>
        `<button class="msg-button-item" onclick="sendInteractiveReply('${escapeAttr(b.id || b.text)}','${escapeAttr(b.text)}')">
          <i class="fas fa-reply"></i> ${escapeHtml(b.text)}
        </button>`
    )
    .join('');
  return `<div class="msg-buttons-container">${btnsHtml}</div>`;
}

function sendInteractiveReply(btnId, btnText) {
  const input = document.getElementById('chat-message-input');
  if (input) {
    input.value = btnText || btnId;
    sendChatMessage(new Event('submit'));
  }
}

function renderAck(m) {
  if (!m.fromMe || m.ack == null) return '';
  const levels = {
    0: ['ack-pending', '&#xf00c;'],
    1: ['ack-sent', '&#xf00c;'],
    2: ['ack-delivered', '&#xf560;'],
    3: ['ack-read', '&#xf560;'],
    4: ['ack-played', '&#xf560;'],
  };
  const [cls] = levels[m.ack] || levels[1];
  return `<span class="msg-ack ${cls}"><i class="fas fa-check-double" style="font-size:11px;"></i></span>`;
}

function renderQuote(m) {
  if (!m.quotedId || !m.quotedText) return '';
  return `<div class="msg-quote">
                <div class="msg-quote-sender">${escapeHtml(m.quotedSender ? m.quotedSender.split('@')[0] : '…')}</div>
                <div class="msg-quote-text">${escapeHtml(m.quotedText)}</div>
            </div>`;
}

function renderReactions(m) {
  if (!m.reactions || m.reactions.length === 0) return '';
  const grouped = {};
  for (const r of m.reactions) {
    grouped[r.emoji] = (grouped[r.emoji] || 0) + 1;
  }
  const chips = Object.entries(grouped)
    .map(
      ([emoji, count]) =>
        `<span class="msg-reaction-chip" title="React" onclick="showReactionPicker(event,'${m.id}')">${emoji}${count > 1 ? `<span class="msg-reaction-count">${count}</span>` : ''}</span>`
    )
    .join('');
  return `<div class="msg-reactions">${chips}</div>`;
}

async function loadChatMessages(jid) {
  if (!isChatTabActive || activeChatJid !== jid) return;
  try {
    const response = await fetch(
      basePath + 'api/messages?session_id=' + currentSession + '&jid=' + encodeURIComponent(jid)
    );
    if (!response.ok) return;
    const messages = await response.json();

    const cacheKey = JSON.stringify(messages);
    if (lastLoadedMessagesCache[jid] === cacheKey) {
      // Content has not changed -> Skip DOM update to avoid flicker
      return;
    }
    lastLoadedMessagesCache[jid] = cacheKey;

    const container = document.getElementById('chat-thread-messages');
    const wasScrolledToBottom =
      container.scrollHeight - container.clientHeight <= container.scrollTop + 80;

    if (messages.length === 0) {
      container.innerHTML = `<div class="empty-state">${t('chats.no_messages_conversation')}</div>`;
      return;
    }

    const isGroup = jid.endsWith('@g.us');

    container.innerHTML = messages
      .map((m) => {
        const direction = m.fromMe ? 'outbound' : 'inbound';
        const timeStr = new Date(m.timestamp).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        });
        const senderLabel =
          !m.fromMe && isGroup && m.senderName
            ? `<div class="msg-sender-name">${escapeHtml(m.senderName)}</div>`
            : '';

        const quoteBlock = renderQuote(m);
        const pollBlock = renderPollBlock(m);
        const locationBlock = renderLocationBlock(m);
        const contactBlock = renderContactBlock(m);
        const eventBlock = renderEventBlock(m);
        const mediaBlock = renderMediaBlock(m);

        // Don't duplicate text if native poll/location/contact/event block is rendered
        const hasNativeWidget = Boolean(pollBlock || locationBlock || contactBlock || eventBlock);
        const rawText = m.text && !hasNativeWidget ? m.text : '';
        const textBlock =
          rawText && !(m.mediaType && !m.caption && m.mediaUrl)
            ? `<div class="msg-bubble-text">${formatFormattedText(rawText)}</div>`
            : '';
        const captionBlock =
          m.caption && m.mediaType && m.mediaUrl
            ? `<div class="msg-bubble-text" style="margin-top:4px;">${formatFormattedText(m.caption)}</div>`
            : '';
        const ackBlock = renderAck(m);
        const reactBlock = renderReactions(m);
        const buttonsBlock = renderButtons(m);

        const myReaction =
          (m.reactions || []).find((r) => r.sender === 'me' || r.sender === (m.fromMe ? 'You' : ''))
            ?.emoji || '';

        const hasContent = Boolean(
          (textBlock && textBlock.trim()) ||
          captionBlock ||
          mediaBlock ||
          quoteBlock ||
          pollBlock ||
          locationBlock ||
          contactBlock ||
          eventBlock ||
          buttonsBlock
        );

        if (!hasContent) {
          const sysText = (m.text || m.caption || '').trim();
          if (sysText) {
            return `<div class="msg-system-row"><span class="msg-system-pill">${escapeHtml(sysText)}</span></div>`;
          }
          return '';
        }

        return `<div class="msg-bubble-row ${direction}" data-msg-id="${m.id}" data-msg-text="${escapeAttr(m.text || m.caption || '')}" data-sender="${escapeAttr(m.senderName || '')}" data-my-reaction="${escapeAttr(myReaction)}"
                         oncontextmenu="showContextMenu(event,'${m.id}')">
                        <div class="msg-bubble">
                            ${senderLabel}
                            ${quoteBlock}
                            ${pollBlock}
                            ${locationBlock}
                            ${contactBlock}
                            ${eventBlock}
                            ${mediaBlock}
                            ${textBlock}
                            ${captionBlock}
                            ${buttonsBlock}
                            <div class="msg-bubble-time">${timeStr}${ackBlock}</div>
                        </div>
                        ${reactBlock}
                    </div>`;
      })
      .filter(Boolean)
      .join('');

    if (wasScrolledToBottom) {
      container.scrollTop = container.scrollHeight;
    }
  } catch (e) {
    console.error('Failed to load chat messages:', e);
  }
}
