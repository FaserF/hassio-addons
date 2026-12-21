import { recordMessageMap } from '../message_map.js';
import { splitMessageText, WHATSAPP_MAX_TEXT_LENGTH } from '../format.js';

export function buildWaContent({ msg, mapping, mediaPayload, outboundWaText }) {
                let waContent = { text: outboundWaText };
                if (mediaPayload) {
                  if (mediaPayload.type === 'location' || mediaPayload.type === 'liveLocation') {
                    waContent = {
                      location: {
                        degreesLatitude: mediaPayload.latitude,
                        degreesLongitude: mediaPayload.longitude,
                      },
                    };
                  } else if (mediaPayload.type === 'live_location') {
                    waContent = {
                      liveLocation: {
                        degreesLatitude: mediaPayload.latitude,
                        degreesLongitude: mediaPayload.longitude,
                      },
                    };
                  } else if (mediaPayload.type === 'contact') {
                    waContent = {
                      contacts: {
                        displayName: mediaPayload.displayName,
                        contacts: [{ vcard: mediaPayload.vcard }],
                      },
                    };
                  } else if (mediaPayload.type === 'poll') {
                    const pollMode = mapping.poll_sync_mode || 'native_sync';
                    if (
                      (pollMode === 'native_sync' || pollMode === 'native_no_vote') &&
                      mediaPayload.options?.length > 0
                    ) {
                      // Send native WhatsApp poll
                      waContent = {
                        poll: {
                          name: mediaPayload.question,
                          values: mediaPayload.options,
                          selectableCount: mediaPayload.allows_multiple_answers
                            ? mediaPayload.options.length
                            : 1,
                        },
                      };
                    } else if (pollMode === 'once_no_update') {
                      // Send short text once
                      waContent = {
                        text: `📊 [Poll: ${mediaPayload.question}]\nOptions: ${(mediaPayload.options || []).join(', ')}`,
                      };
                    } else {
                      // text_diagram: already in outboundWaText, use default text
                      waContent = { text: outboundWaText };
                    }
                  } else if (mediaPayload.url) {
                    if (mediaPayload.type === 'image') {
                      waContent = { image: { url: mediaPayload.url }, caption: outboundWaText };
                    } else if (mediaPayload.type === 'video') {
                      waContent = {
                        video: { url: mediaPayload.url },
                        caption: outboundWaText,
                        gifPlayback: Boolean(msg.animation),
                        ptv: Boolean(mediaPayload.ptv),
                      };
                    } else if (mediaPayload.type === 'audio') {
                      waContent = {
                        audio: mediaPayload.buffer
                          ? mediaPayload.buffer
                          : { url: mediaPayload.url },
                        mimetype: mediaPayload.mimetype || 'audio/ogg; codecs=opus',
                        ptt: Boolean(mediaPayload.ptt || msg.voice),
                      };
                    } else if (mediaPayload.type === 'sticker') {
                      waContent = {
                        sticker: { url: mediaPayload.url },
                      };
                    } else if (mediaPayload.type === 'document') {
                      waContent = {
                        document: { url: mediaPayload.url },
                        mimetype: mediaPayload.mimetype,
                        fileName: mediaPayload.fileName || 'file',
                        caption: outboundWaText,
                      };
                    }
                  }
                }
  return waContent;
}

export async function dispatchWaContent({
  session,
  mapping,
  mediaPayload,
  waContent,
  outboundWaText,
  sendOptions,
  tgChatId,
  msg,
  senderName,
}) {
                let sentWaMsg = null;
                if (waContent.text && waContent.text.length > WHATSAPP_MAX_TEXT_LENGTH) {
                  const chunks = splitMessageText(waContent.text, WHATSAPP_MAX_TEXT_LENGTH);
                  for (let i = 0; i < chunks.length; i++) {
                    const sent = await session.sock.sendMessage(
                      mapping.wa_jid,
                      { text: chunks[i] },
                      i === 0 ? sendOptions : {}
                    );
                    if (i === 0) sentWaMsg = sent;
                  }
                } else if (
                  waContent.caption &&
                  waContent.caption.length > WHATSAPP_MAX_TEXT_LENGTH
                ) {
                  const chunks = splitMessageText(waContent.caption, WHATSAPP_MAX_TEXT_LENGTH);
                  waContent.caption = chunks[0];
                  sentWaMsg = await session.sock.sendMessage(
                    mapping.wa_jid,
                    waContent,
                    sendOptions
                  );
                  for (let i = 1; i < chunks.length; i++) {
                    await session.sock
                      .sendMessage(
                        mapping.wa_jid,
                        { text: chunks[i] },
                        sentWaMsg?.key?.id
                          ? { quoted: { key: { remoteJid: mapping.wa_jid, id: sentWaMsg.key.id } } }
                          : {}
                      )
                      .catch(() => null);
                  }
                } else {
                  sentWaMsg = await session.sock.sendMessage(
                    mapping.wa_jid,
                    waContent,
                    sendOptions
                  );
                }
                // For location/live_location: follow up with sender info as text (WA native pins carry no caption)
                if (
                  sentWaMsg &&
                  (mediaPayload?.type === 'location' || mediaPayload?.type === 'live_location') &&
                  outboundWaText.trim()
                ) {
                  await session.sock
                    .sendMessage(
                      mapping.wa_jid,
                      { text: outboundWaText.trim() },
                      sentWaMsg.key?.id
                        ? { quoted: { key: { remoteJid: mapping.wa_jid, id: sentWaMsg.key.id } } }
                        : {}
                    )
                    .catch(() => null);
                }
                if (mediaPayload && mediaPayload.type === 'sticker' && outboundWaText.trim()) {
                  await session.sock
                    .sendMessage(
                      mapping.wa_jid,
                      { text: outboundWaText.trim() },
                      sentWaMsg && sentWaMsg.key?.id
                        ? { quoted: { key: { remoteJid: mapping.wa_jid, id: sentWaMsg.key.id } } }
                        : {}
                    )
                    .catch(() => null);
                }
                if (sentWaMsg && sentWaMsg.key && sentWaMsg.key.id) {
                  recordMessageMap(
                    sentWaMsg.key.id,
                    tgChatId,
                    msg.message_id,
                    mapping.wa_jid,
                    true,
                    senderName,
                    '',
                    outboundWaText,
                    'tg'
                  );
                }
}
