import { saveTelegramStore } from '../store.js';
import { stripHtmlTags } from '../format.js';
import { logger } from '../../../logger.js';

export async function sendSpecialMessageToTelegram({
  bot,
  mapping,
  msg,
  mediaType,
  header,
  fullText,
  isDirectMirror,
  replyToTgMsgId,
  threadId,
  silent,
  store,
}) {
  let tgResult = null;

  if (mediaType === 'event') {
    // WA eventMessage → Telegram: send as rich HTML card (Telegram has no native event type)
    const evData = msg.message?.eventMessage;
    if (evData) {
      const evName = evData.name || 'Untitled Event';
      const evDesc = evData.description || '';
      const evStart = evData.startTime
        ? new Date(Number(evData.startTime) * 1000).toLocaleString('de-DE', {
            dateStyle: 'full',
            timeStyle: 'short',
            timeZone: 'Europe/Berlin',
          })
        : null;
      const evLoc = evData.location?.name || '';
      const evLink = evData.joinLink || '';
      const evCanceled = evData.isCanceled ? ' ❌ ABGESAGT' : '';
      const htmlLines = [`${header}<b>📅 [Event${evCanceled}]: ${evName}</b>`];
      if (evStart) htmlLines.push(`🕐 ${evStart}`);
      if (evDesc) htmlLines.push(`📝 ${evDesc}`);
      if (evLoc) htmlLines.push(`📍 ${evLoc}`);
      if (evLink) htmlLines.push(`🔗 <a href="${evLink}">Join Link</a>`);
      const eventHtml = htmlLines.join('\n');
      tgResult = await bot
        .request('sendMessage', {
          chat_id: mapping.tg_chat_id,
          text: eventHtml,
          parse_mode: 'HTML',
          reply_to_message_id: replyToTgMsgId || undefined,
          message_thread_id: threadId || undefined,
          disable_notification: silent,
        })
        .catch(() => null);
    }
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'location' && msg.message?.locationMessage) {
    const loc = msg.message.locationMessage;
    tgResult = await bot
      .request('sendLocation', {
        chat_id: mapping.tg_chat_id,
        latitude: loc.degreesLatitude,
        longitude: loc.degreesLongitude,
        reply_to_message_id: replyToTgMsgId || undefined,
        message_thread_id: threadId || undefined,
        disable_notification: silent,
      })
      .catch(() => null);
    // Always send sender info + location label after the pin (Telegram location pins carry no caption)
    const locLabel = loc.name || loc.address || `${loc.degreesLatitude}, ${loc.degreesLongitude}`;
    const locCaption = `${header}📍 ${locLabel}`;
    if (tgResult) {
      await bot
        .sendMessage(mapping.tg_chat_id, locCaption, tgResult.message_id, threadId, silent)
        .catch(() => null);
    }
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'contact') {
    const contactObj =
      msg.message?.contactMessage || msg.message?.contactsArrayMessage?.contacts?.[0];
    const vcard = contactObj?.vcard || '';
    const displayName =
      contactObj?.displayName ||
      (vcard ? vcard.match(/FN:(.*)/)?.[1]?.trim() : null) ||
      'Contact';
    const phoneMatch = vcard ? vcard.match(/TEL.*:(.*)/)?.[1]?.trim() : '';

    if (phoneMatch || displayName) {
      tgResult = await bot
        .request('sendContact', {
          chat_id: mapping.tg_chat_id,
          phone_number: phoneMatch || '0000000',
          first_name: displayName,
          vcard: vcard || undefined,
          reply_to_message_id: replyToTgMsgId || undefined,
          message_thread_id: threadId || undefined,
          disable_notification: silent,
        })
        .catch(() => null);
    }
    if (!tgResult) {
      tgResult = await bot.sendMessage(
        mapping.tg_chat_id,
        fullText,
        replyToTgMsgId,
        threadId,
        silent
      );
    }
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'buttons') {
    const btnObj = msg.message?.buttonsMessage || msg.message?.templateMessage?.hydratedTemplate;
    const bodyText = btnObj?.contentText || btnObj?.hydratedContentText || fullText;
    const footer = btnObj?.footerText || btnObj?.hydratedFooterText || '';
    const rawBtns = btnObj?.buttons || btnObj?.hydratedButtons || [];
    const inlineKeyboard = rawBtns.map((b, i) => {
      const label =
        b.buttonText?.displayText ||
        b.quickReplyButton?.displayText ||
        b.displayText ||
        `Option ${i + 1}`;
      const id = b.buttonId || b.quickReplyButton?.id || b.id || `btn_${i + 1}`;
      return [{ text: label, callback_data: `btn:${id}` }];
    });
    const btnCaption = `${header}🔘 <b>${bodyText}</b>${footer ? `\n<i>${footer}</i>` : ''}`;
    tgResult = await bot
      .sendMessage(
        mapping.tg_chat_id,
        btnCaption,
        replyToTgMsgId,
        threadId,
        silent,
        inlineKeyboard.length > 0 ? { inline_keyboard: inlineKeyboard } : null
      )
      .catch(() => null);
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'list') {
    const listObj = msg.message?.listMessage;
    const title = listObj?.title || 'Menu';
    const description = listObj?.description || '';
    const sections = listObj?.sections || [];
    const inlineKeyboard = [];
    for (const s of sections) {
      for (const r of s.rows || []) {
        inlineKeyboard.push([
          { text: r.title || 'Option', callback_data: `list:${r.rowId || r.id || r.title}` },
        ]);
      }
    }
    const listCaption = `${header}📋 <b>${title}</b>${description ? `\n${description}` : ''}`;
    tgResult = await bot
      .sendMessage(
        mapping.tg_chat_id,
        listCaption,
        replyToTgMsgId,
        threadId,
        silent,
        inlineKeyboard.length > 0 ? { inline_keyboard: inlineKeyboard } : null
      )
      .catch(() => null);
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'interactive') {
    const intObj = msg.message?.interactiveMessage;
    const body = intObj?.body?.text || intObj?.header?.title || fullText;
    const footer = intObj?.footer?.text || '';
    const rawBtns = intObj?.nativeFlowMessage?.buttons || intObj?.carouselMessage?.cards || [];
    const inlineKeyboard = [];
    for (const [i, b] of rawBtns.entries()) {
      let label = `Option ${i + 1}`;
      let id = `btn_${i + 1}`;
      if (b.buttonParamsJson) {
        try {
          const params = JSON.parse(b.buttonParamsJson);
          label = params.display_text || params.title || label;
          id = params.id || id;
        } catch {}
      } else if (b.name) {
        label = b.name;
      }
      inlineKeyboard.push([{ text: label, callback_data: `btn:${id}` }]);
    }
    const intCaption = `${header}🔘 <b>${body}</b>${footer ? `\n<i>${footer}</i>` : ''}`;
    tgResult = await bot
      .sendMessage(
        mapping.tg_chat_id,
        intCaption,
        replyToTgMsgId,
        threadId,
        silent,
        inlineKeyboard.length > 0 ? { inline_keyboard: inlineKeyboard } : null
      )
      .catch(() => null);
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'poll') {
    const pollMode = mapping.poll_sync_mode || 'native_sync';
    const pollObj =
      msg.message?.pollCreationMessage ||
      msg.message?.pollCreationMessageV2 ||
      msg.message?.pollCreationMessageV3;
    const question = pollObj?.name || 'Poll';
    const options = (pollObj?.options || []).map((o) => o.optionName).filter(Boolean);

    if (pollMode === 'native_sync' || pollMode === 'native_no_vote') {
      // Native mode: send as real Telegram poll, integrate sender header directly into question
      if (question && options.length > 0) {
        const isAnon = Boolean(mapping.poll_is_anonymous ?? false);
        const isMulti = Boolean((pollObj?.selectableCount || 1) > 1);
        const plainHeader =
          !isDirectMirror && header ? stripHtmlTags(header).trim().replace(/:$/, '') : '';
        const pollQuestion = plainHeader
          ? `${plainHeader}: ${question}`.slice(0, 300)
          : question.slice(0, 300);

        tgResult = await bot
          .sendPoll(
            mapping.tg_chat_id,
            pollQuestion,
            options,
            replyToTgMsgId,
            threadId,
            silent,
            isAnon,
            isMulti
          )
          .catch((err) => {
            logger.warn({ error: err.message }, '⚠️ Failed to send Telegram native poll');
            return null;
          });
      }
      if (tgResult?.poll?.id) {
        const tgPollId = String(tgResult.poll.id);
        if (!store.cached_polls) store.cached_polls = {};
        store.cached_polls[tgPollId] = {
          id: tgPollId,
          question,
          options,
          chat_id: mapping.tg_chat_id,
          wa_jid: mapping.wa_jid,
          wa_msg_id: msg.key?.id,
        };
        if (msg.key?.id) {
          store.cached_polls[String(msg.key.id)] = {
            id: String(msg.key.id),
            tg_poll_id: tgPollId,
            question,
            options,
            chat_id: mapping.tg_chat_id,
            wa_jid: mapping.wa_jid,
          };
        }
        saveTelegramStore(store);
      }
      if (!tgResult && options.length > 0) {
        // Fallback 1: Send as Inline Keyboard Buttons before falling back to plain text
        const inlineKeyboard = options.map((opt, i) => [
          { text: opt, callback_data: `poll_vote:${i}` },
        ]);
        const pollText = `${header}📊 <b>[Poll: ${question}]</b>\nSelect an option below:`;
        tgResult = await bot
          .sendMessage(mapping.tg_chat_id, pollText, replyToTgMsgId, threadId, silent, {
            inline_keyboard: inlineKeyboard,
          })
          .catch(() => null);
      }
      if (!tgResult) {
        // Fallback 2: Plain text as last resort
        tgResult = await bot
          .sendMessage(mapping.tg_chat_id, fullText, replyToTgMsgId, threadId, silent)
          .catch(() => null);
      }
    } else if (pollMode === 'buttons') {
      const inlineKeyboard = options.map((opt, i) => [
        { text: opt, callback_data: `poll_vote:${i}` },
      ]);
      const pollText = `${header}📊 <b>[Poll: ${question}]</b>\nSelect an option below:`;
      tgResult = await bot
        .sendMessage(mapping.tg_chat_id, pollText, replyToTgMsgId, threadId, silent, {
          inline_keyboard: inlineKeyboard,
        })
        .catch(() => null);
    } else if (pollMode === 'once_no_update') {
      const shortPollText = `${header}📊 [Poll: ${question}]\nOptions: ${options.join(', ')}`;
      tgResult = await bot
        .sendMessage(mapping.tg_chat_id, shortPollText, replyToTgMsgId, threadId, silent)
        .catch(() => null);
    } else {
      // text_diagram mode (default)
      if (mapping.poll_send_text_diagram !== false) {
        tgResult = await bot
          .sendMessage(mapping.tg_chat_id, fullText, replyToTgMsgId, threadId, silent)
          .catch(() => null);
      }
    }
    return { tgResult, skipContinue: false };
  }

  if (mediaType === 'poll_update') {
    const pollMode = mapping.poll_sync_mode || 'native_sync';
    if (
      pollMode === 'once_no_update' ||
      pollMode === 'native_sync' ||
      pollMode === 'native_no_vote'
    ) {
      // In native mode: Telegram manages the poll natively, no extra text updates needed
      return { tgResult: null, skipContinue: true };
    }
    // text_diagram mode: send update text (and optionally delete old diagram)
    if (mapping.poll_send_update_message !== false) {
      const pollKey = msg.message?.pollUpdateMessage?.pollCreationMessageKey?.id;
      if (
        pollKey &&
        store.cached_polls?.[pollKey]?.last_diagram_tg_msg_id &&
        mapping.poll_delete_old_diagram !== false
      ) {
        const oldId = store.cached_polls[pollKey].last_diagram_tg_msg_id;
        await bot.deleteMessage(mapping.tg_chat_id, oldId).catch(() => null);
      }
      const sentDiag = await bot
        .sendMessage(mapping.tg_chat_id, fullText, replyToTgMsgId, threadId, silent)
        .catch(() => null);
      if (pollKey && sentDiag?.message_id) {
        if (!store.cached_polls) store.cached_polls = {};
        if (!store.cached_polls[pollKey]) store.cached_polls[pollKey] = {};
        store.cached_polls[pollKey].last_diagram_tg_msg_id = sentDiag.message_id;
        saveTelegramStore(store);
      }
    }
    return { tgResult: null, skipContinue: true };
  }

  return { tgResult: null, skipContinue: false };
}
