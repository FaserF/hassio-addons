import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { receiveMedia } from '../incomingMedia.js';
import { logger } from '../../logger.js';
import { MEDIA_DIR } from '../../config.js';
import { t } from '../../locales/loader.js';
import { trackFailure } from '../actions.js';
import { resolvePollVotes } from './poll.js';

export async function parseIncomingMessageContent({
  msg,
  realMsgObj,
  messageType,
  lang,
  session,
  senderJid,
  mediaPolicy,
  initialText,
}) {
  let text = initialText;
        let mediaUrl = null,
          mediaPath = null,
          mediaType = null,
          mimeType = null,
          caption = null,
          eventType = 'message',
          vote = [];

        if (realMsgObj?.reactionMessage) {
          return { skip: true };
        }
        if (messageType === 'pollUpdateMessage') {
          eventType = 'poll_update';
          const pollUpdateMsg = msg.message.pollUpdateMessage;
          const pollCreationId = pollUpdateMsg?.pollCreationMessageKey?.id;
          const originalPoll = pollCreationId ? session.messageStore.get(pollCreationId) : null;
          const pollObj =
            originalPoll?.message?.pollCreationMessage ||
            originalPoll?.message?.pollCreationMessageV2 ||
            originalPoll?.message?.pollCreationMessageV3;
          const originalPollName = pollObj?.name || '';
          const pollResult = await resolvePollVotes(msg, originalPoll, session);
          vote = pollResult.vote;
          const qTitle = originalPollName ? `: ${originalPollName}` : '';
          if (pollResult.error) {
            text = t(lang, 'bot_replies.bridge_poll_vote_update_simple', {
              question: qTitle,
              vote: `(${pollResult.error})`,
            });
          } else if (vote.length > 0) {
            text = t(lang, 'bot_replies.bridge_poll_vote_update_simple', {
              question: qTitle,
              vote: vote.join(', '),
            });
          } else {
            text = t(lang, 'bot_replies.bridge_poll_vote_update_simple', {
              question: qTitle,
              vote: t(lang, 'bot_replies.bridge_poll_vote_retracted'),
            });
          }
        } else if (messageType === 'conversation') {
          text = realMsgObj.conversation;
        } else if (messageType === 'extendedTextMessage') {
          text = realMsgObj.extendedTextMessage.text || text;
          if (realMsgObj.extendedTextMessage.matchedText) {
            const mText = realMsgObj.extendedTextMessage.matchedText;
            if (!text.includes(mText)) text = `${text} ${mText}`;
          }
          if (realMsgObj.extendedTextMessage.description) {
            const dText = realMsgObj.extendedTextMessage.description;
            if (!text.includes(dText)) text = `${text} ${dText}`;
          }
          if (realMsgObj.extendedTextMessage.title) {
            const tText = realMsgObj.extendedTextMessage.title;
            if (!text.includes(tText)) text = `${text} ${tText}`;
          }
        } else if (messageType === 'protocolMessage') {
          return { skip: true };
        } else if (messageType === 'eventResponseMessage') {
          eventType = 'event_response';
          const evResp = msg.message.eventResponseMessage;
          const respType = evResp?.response || 'GOING';
          text = `📅 [Event Response: ${respType}]`;
          if (evResp?.eventCreationMesssageKey?.id) {
            session.eventCache?.set(evResp.eventCreationMesssageKey.id, {
              lastResponse: respType,
              timestamp: Date.now(),
            });
          }
        } else if (messageType === 'eventMessage') {
          eventType = 'event';
          const evData = msg.message.eventMessage;
          const evName = evData?.name || 'Untitled Event';
          const evDesc = evData?.description || '';
          const localeCode = { de: 'de-DE', it: 'it-IT' }[lang.slice(0, 2)] || 'en-US';
          const evStart = evData?.startTime
            ? new Date(Number(evData.startTime) * 1000).toLocaleString(localeCode, {
                dateStyle: 'full',
                timeStyle: 'short',
              })
            : null;
          const evLoc = evData?.location?.name || '';
          const evLink = evData?.joinLink || '';
          const evCanceled = evData?.isCanceled ? ` ${t(lang, 'events.event_canceled')}` : '';
          const lines = [`📅 *[${t(lang, 'events.event_label')}${evCanceled}]: ${evName}*`];
          if (evStart) lines.push(`🕐 ${evStart}`);
          if (evDesc) lines.push(`📝 ${evDesc}`);
          if (evLoc) lines.push(`📍 ${evLoc}`);
          if (evLink) lines.push(`🔗 ${evLink}`);
          text = lines.join('\n');
        } else if (messageType === 'contactMessage' || messageType === 'contactsArrayMessage') {
          mediaType = 'contact';
          const contactObj = msg.message?.contactMessage || msg.message?.contactsArrayMessage;
          const displayName =
            contactObj?.displayName ||
            (contactObj?.vcard ? contactObj.vcard.match(/FN:(.*)/)?.[1]?.trim() : null) ||
            t(lang, 'events.contact_card');
          const phoneMatch = contactObj?.vcard
            ? contactObj.vcard.match(/TEL.*:(.*)/)?.[1]?.trim()
            : '';
          const phoneInfo = phoneMatch ? ` (${phoneMatch})` : '';
          text = `👤 [${t(lang, 'events.contact_label')}: ${displayName}${phoneInfo}]`;
        } else if (messageType === 'locationMessage' || messageType === 'liveLocationMessage') {
          mediaType = 'location';
          const locObj = msg.message?.locationMessage || msg.message?.liveLocationMessage;
          const locName = locObj?.name || locObj?.address || '';
          const locDetails = locName ? `: ${locName}` : '';
          text = `📍 [${t(lang, 'events.location_share')}${locDetails}]`;
        } else if (messageType && messageType.startsWith('pollCreation')) {
          mediaType = 'poll';
          eventType = 'poll';
          const pollObj =
            msg.message?.pollCreationMessage ||
            msg.message?.pollCreationMessageV2 ||
            msg.message?.pollCreationMessageV3;
          const question = pollObj?.name || t(lang, 'events.untitled_poll');
          const options = pollObj?.options?.map((o) => o.optionName).filter(Boolean) || [];
          const optStr =
            options.length > 0
              ? `\n${t(lang, 'events.poll_options_label')}:\n${options.map((o, i) => `  ${i + 1}️⃣ ${o}`).join('\n')}`
              : '';
          text = `📊 [${t(lang, 'events.poll_label')}: ${question}]${optStr}`;
        } else if (messageType === 'buttonsMessage' || messageType === 'templateMessage') {
          mediaType = 'buttons';
          const btnObj =
            msg.message?.buttonsMessage || msg.message?.templateMessage?.hydratedTemplate;
          const bodyText =
            btnObj?.contentText || btnObj?.hydratedContentText || t(lang, 'events.buttons_label');
          const footer = btnObj?.footerText || btnObj?.hydratedFooterText || '';
          const buttonsList = (btnObj?.buttons || btnObj?.hydratedButtons || []).map((b, i) => {
            const label =
              b.buttonText?.displayText ||
              b.quickReplyButton?.displayText ||
              b.displayText ||
              `${t(lang, 'events.option_label')} ${i + 1}`;
            const id = b.buttonId || b.quickReplyButton?.id || b.id || `btn_${i + 1}`;
            return { id, label };
          });
          const optStr =
            buttonsList.length > 0 ? `\n${buttonsList.map((b) => `🔘 ${b.label}`).join('\n')}` : '';
          text = `🔘 [${t(lang, 'events.buttons_label')}: ${bodyText}]${footer ? `\n_${footer}_` : ''}${optStr}`;
        } else if (messageType === 'listMessage') {
          mediaType = 'list';
          const listObj = msg.message?.listMessage;
          const title = listObj?.title || t(lang, 'events.list_label');
          const description = listObj?.description || '';
          const sections = listObj?.sections || [];
          const rowsFormatted = [];
          for (const s of sections) {
            if (s.title) rowsFormatted.push(`*${s.title}*`);
            for (const r of s.rows || []) {
              rowsFormatted.push(
                `  • ${r.title || t(lang, 'events.item_label')}${r.description ? ` (${r.description})` : ''}`
              );
            }
          }
          text = `📋 [${t(lang, 'events.list_label')}: ${title}]${description ? `\n${description}` : ''}${rowsFormatted.length > 0 ? `\n${rowsFormatted.join('\n')}` : ''}`;
        } else if (messageType === 'interactiveMessage') {
          mediaType = 'interactive';
          const intObj = msg.message?.interactiveMessage;
          const body =
            intObj?.body?.text || intObj?.header?.title || t(lang, 'events.interactive_label');
          text = `🔘 [${t(lang, 'events.interactive_label')}: ${body}]`;
        }

        const innerMsgObj = msg.message?.[messageType];
        const isForwarded = Boolean(innerMsgObj?.contextInfo?.isForwarded);
        const incomingExpiration =
          innerMsgObj?.contextInfo?.expiration || realMsgObj?.contextInfo?.expiration;
        if (incomingExpiration && senderJid) {
          const chatJid = msg.key?.remoteJid || senderJid;
          const existing = session.chatCache?.get(chatJid);
          const obj = typeof existing === 'object' && existing !== null ? existing : {};
          session.chatCache?.set(chatJid, {
            ...obj,
            ephemeralExpiration: incomingExpiration,
          });
        }

        const supportedMediaTypes = [
          'imageMessage',
          'videoMessage',
          'ptvMessage',
          'audioMessage',
          'documentMessage',
          'documentWithCaptionMessage',
          'stickerMessage',
        ];
        if (supportedMediaTypes.includes(messageType)) {
          try {
            const mediaContent = realMsgObj?.[messageType] || msg.message?.[messageType];
            caption = mediaContent?.caption || '';
            mediaType = messageType
              .replace('Message', '')
              .replace('documentWithCaption', 'document')
              .replace('ptv', 'video');

            const friendlyLabelMap = {
              sticker: '🎨 [Sticker]',
              image: '📷 [Image]',
              video: '🎥 [GIF/Video]',
              audio: '🎵 [Audio]',
              document: '📄 [Document]',
            };
            const friendlyLabel = friendlyLabelMap[mediaType] || `[${mediaType}]`;
            text = caption ? caption : friendlyLabel;
            mimeType = mediaContent?.mimetype;

            const mediaMsg = realMsgObj?.[messageType] ? { ...msg, message: realMsgObj } : msg;
            const saved = await receiveMedia(mediaPolicy, MEDIA_DIR, senderJid, mimeType, () =>
              downloadMediaMessage(
                mediaMsg,
                'buffer',
                {},
                { logger: logger.child({ module: `media-dl-${session.id}` }) }
              )
            );
            if (saved) {
              mediaPath = saved.file;
              mediaUrl = saved.url;
              // Attach media metadata to the stored message so /api/messages can expose it
              msg._mediaUrl = mediaUrl;
              msg._mediaType = mediaType;
              msg._mediaMime = mimeType;
              msg._caption = caption;
            }
          } catch (err) {
            text = `${text} (Media Download Failed)`;
            trackFailure(session, senderJid.split('@')[0], `Media: ${messageType}`, err.message);
          }
        }
  return { skip: false, text, mediaUrl, mediaPath, mediaType, mimeType, caption, eventType, vote, isForwarded };
}
