import { t } from '../../../locales/loader.js';

export function getMediaPlaceholderText(msg, lang = 'en') {
  if (msg.sticker) {
    const emoji = msg.sticker.emoji ? ` ${msg.sticker.emoji}` : '';
    return t(lang, 'bot_replies.bridge_media_sticker', { emoji });
  }
  if (msg.animation) {
    return t(lang, 'bot_replies.bridge_media_gif');
  }
  if (msg.photo && Array.isArray(msg.photo) && msg.photo.length > 0) {
    return t(lang, 'bot_replies.bridge_media_photo');
  }
  if (msg.video) {
    return t(lang, 'bot_replies.bridge_media_video');
  }
  if (msg.video_note) {
    return t(lang, 'bot_replies.bridge_media_video_note');
  }
  if (msg.voice) {
    return t(lang, 'bot_replies.bridge_media_voice_note');
  }
  if (msg.audio) {
    return t(lang, 'bot_replies.bridge_media_audio');
  }
  if (msg.document) {
    return t(lang, 'bot_replies.bridge_media_document', {
      fileName: msg.document.file_name || 'file',
    });
  }
  if (msg.contact) {
    const c = msg.contact;
    const fullName = `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Contact';
    const phone = c.phone_number || '';
    return t(lang, 'bot_replies.bridge_media_contact', { name: fullName, phone });
  }
  if (msg.location) {
    const loc = msg.location;
    const isLive = Boolean(loc.live_period || msg.live_location);
    return isLive
      ? t(lang, 'bot_replies.bridge_media_live_location', {
          lat: loc.latitude,
          lng: loc.longitude,
        })
      : t(lang, 'bot_replies.bridge_media_location', {
          lat: loc.latitude,
          lng: loc.longitude,
        });
  }
  if (
    msg.new_chat_members &&
    Array.isArray(msg.new_chat_members) &&
    msg.new_chat_members.length > 0
  ) {
    const names = msg.new_chat_members
      .map((m) => `${m.first_name || ''} ${m.last_name || ''}`.trim() || m.username || 'User')
      .join(', ');
    return t(lang, 'bot_replies.bridge_sys_joined', { name: names });
  }
  if (msg.left_chat_member) {
    const m = msg.left_chat_member;
    const name = `${m.first_name || ''} ${m.last_name || ''}`.trim() || m.username || 'User';
    return t(lang, 'bot_replies.bridge_sys_left', { name });
  }
  if (msg.pinned_message) {
    const pinnedObj = msg.pinned_message;
    const pinnedSender = pinnedObj.from
      ? `${pinnedObj.from.first_name || ''} ${pinnedObj.from.last_name || ''}`.trim() ||
        pinnedObj.from.username ||
        'User'
      : 'User';
    const rawSnippet =
      pinnedObj.text ||
      pinnedObj.caption ||
      (pinnedObj.photo ? t(lang, 'bot_replies.bridge_media_photo') : '') ||
      (pinnedObj.video ? t(lang, 'bot_replies.bridge_media_video') : '') ||
      (pinnedObj.document
        ? t(lang, 'bot_replies.bridge_media_document', {
            fileName: pinnedObj.document.file_name || 'Document',
          })
        : '') ||
      'Message';
    const snippet = rawSnippet.length > 500 ? `${rawSnippet.slice(0, 500)}...` : rawSnippet;
    return t(lang, 'bot_replies.bridge_sys_pinned', { sender: pinnedSender, snippet });
  }
  if (msg.poll) {
    const p = msg.poll;
    const pollOptions = (p.options || []).map((o) => o.text);
    const optStr =
      pollOptions.length > 0
        ? `\nOptions:\n${pollOptions.map((o, i) => `  ${i + 1}️⃣ ${o}`).join('\n')}`
        : '';
    return t(lang, 'bot_replies.bridge_media_poll', {
      question: p.question || 'Untitled',
      options: optStr,
    });
  }
  return '';
}
