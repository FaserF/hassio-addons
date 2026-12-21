import { saveTelegramStore } from '../store.js';
import { resolveWaMsgFromTg } from '../message_map.js';
import { logger } from '../../../logger.js';
import { getMediaPlaceholderText } from './media_placeholder.js';

export async function extractInboundMediaPayload(msg, bot, store, tgChatId) {
  let mediaPayload = null;
          try {
            if (msg.sticker) {
              const fileId = msg.sticker.file_id;
              const fileUrl = await bot.getFileUrl(fileId);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: msg.sticker.is_animated || msg.sticker.is_video ? 'document' : 'sticker',
                  mimetype: msg.sticker.is_video ? 'video/webm' : 'image/webp',
                };
              }
            } else if (msg.animation) {
              const fileId = msg.animation.file_id;
              const fileUrl = await bot.getFileUrl(fileId);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: 'video',
                  mimetype: msg.animation.mime_type || 'video/mp4',
                };
              }
            } else if (msg.photo && Array.isArray(msg.photo) && msg.photo.length > 0) {
              const bestPhoto = msg.photo[msg.photo.length - 1];
              const fileUrl = await bot.getFileUrl(bestPhoto.file_id);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: 'image',
                  mimetype: 'image/jpeg',
                  mediaGroupId: msg.media_group_id || null,
                };
              }
            } else if (msg.video) {
              const fileUrl = await bot.getFileUrl(msg.video.file_id);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: 'video',
                  mimetype: msg.video.mime_type || 'video/mp4',
                  mediaGroupId: msg.media_group_id || null,
                };
              }
            } else if (msg.video_note) {
              const fileUrl = await bot.getFileUrl(msg.video_note.file_id);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: 'video',
                  mimetype: 'video/mp4',
                  ptv: true,
                };
              }
            } else if (msg.voice) {
              const fileUrl = await bot.getFileUrl(msg.voice.file_id);
              if (fileUrl) {
                let audioBuffer = null;
                try {
                  const res = await fetch(fileUrl);
                  if (res.ok) {
                    audioBuffer = Buffer.from(await res.arrayBuffer());
                  }
                } catch (_dlErr) {}
                mediaPayload = {
                  url: fileUrl,
                  buffer: audioBuffer,
                  type: 'audio',
                  mimetype: msg.voice.mime_type || 'audio/ogg; codecs=opus',
                  ptt: true,
                };
              }
            } else if (msg.audio) {
              const fileUrl = await bot.getFileUrl(msg.audio.file_id);
              if (fileUrl) {
                let audioBuffer = null;
                try {
                  const res = await fetch(fileUrl);
                  if (res.ok) {
                    audioBuffer = Buffer.from(await res.arrayBuffer());
                  }
                } catch (_dlErr) {}
                mediaPayload = {
                  url: fileUrl,
                  buffer: audioBuffer,
                  type: 'audio',
                  mimetype: msg.audio.mime_type || 'audio/mp3',
                  ptt: false,
                };
              }
            } else if (msg.document) {
              const fileUrl = await bot.getFileUrl(msg.document.file_id);
              if (fileUrl) {
                mediaPayload = {
                  url: fileUrl,
                  type: 'document',
                  mimetype: msg.document.mime_type || 'application/octet-stream',
                  fileName: msg.document.file_name,
                };
              }
            } else if (msg.contact) {
              const c = msg.contact;
              const fullName = `${c.first_name || ''} ${c.last_name || ''}`.trim() || 'Contact';
              const phone = c.phone_number || '';
              const vcardStr = `BEGIN:VCARD\nVERSION:3.0\nN:${c.last_name || ''};${c.first_name || ''};;;\nFN:${fullName}\nTEL;type=CELL;type=VOICE;waid=${phone.replace(/\D/g, '')}:+${phone.replace(/\D/g, '')}\nEND:VCARD`;
              mediaPayload = {
                type: 'contact',
                displayName: fullName,
                vcard: vcardStr,
              };
            } else if (msg.location) {
              const loc = msg.location;
              const isLive = Boolean(loc.live_period || msg.live_location);
              mediaPayload = {
                type: isLive ? 'live_location' : 'location',
                latitude: loc.latitude,
                longitude: loc.longitude,
              };
            } else if (msg.poll) {
              const p = msg.poll;
              const pollOptions = (p.options || []).map((o) => o.text);
              mediaPayload = {
                type: 'poll',
                question: p.question || 'Poll',
                options: pollOptions,
                allows_multiple_answers: Boolean(p.allows_multiple_answers),
                is_anonymous: Boolean(p.is_anonymous),
              };
              const pollId = String(p.id);
              if (!store.cached_polls) store.cached_polls = {};
              store.cached_polls[pollId] = {
                id: pollId,
                question: p.question,
                options: pollOptions,
                chat_id: tgChatId,
              };
              saveTelegramStore(store);
            }
          } catch (mediaErr) {
            logger.warn({ error: mediaErr.message }, '⚠️ Failed to fetch Telegram file URL');
          }
  return mediaPayload;
}

export function resolveQuoteContext(msg, tgChatId) {
          const replyToTgId = msg.reply_to_message?.message_id;
          let quotedWaMsgId = null;
          let tgQuoteSnippet = '';
          if (replyToTgId) {
            const mapped = resolveWaMsgFromTg(tgChatId, replyToTgId);
            if (mapped) {
              quotedWaMsgId = mapped.waMsgId;
            } else if (msg.reply_to_message) {
              const qMsg = msg.reply_to_message;
              const qSender =
                qMsg.from?.first_name || qMsg.from?.username || qMsg.author_signature || 'User';
              const qMediaTag = getMediaPlaceholderText(qMsg, 'en');
              const qText = qMsg.text || qMsg.caption || qMediaTag;
              const snippet = qText
                ? qText.length > 80
                  ? `${qText.substring(0, 80)}...`
                  : qText
                : '';
              if (snippet || qSender) {
                tgQuoteSnippet = `> [${qSender}]: ${snippet}\n`;
              }
            }
          }
  return { replyToTgId, quotedWaMsgId, tgQuoteSnippet };
}
