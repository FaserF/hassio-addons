import { recordMessageMap, resolveWaMsgFromTg } from '../message_map.js';
import { logger } from '../../../logger.js';
import { t } from '../../../locales/loader.js';
import { ignoreWaEditEchoes } from '../outbound/mutations.js';
import { trackPinnedMessage } from '../../moderation/commands/admin/content.js';

const recentPinnedFallbacks = new Map();

export async function handleInboundPinMessage({
  msg,
  tgChatId,
  tgText,
  mapping,
  session,
  cleanHeader,
  senderName,
}) {
                  const pinnedTgMsg = msg.pinned_message;
                  const pinnedTgMsgId = pinnedTgMsg?.message_id;
                  let mappedWaMsg = pinnedTgMsgId
                    ? resolveWaMsgFromTg(tgChatId, String(pinnedTgMsgId))
                    : null;

                  // Fallback: If the Telegram message was not yet bridged to WhatsApp, bridge it now and pin it
                  const fallbackKey = `${tgChatId}:${pinnedTgMsgId}:${mapping.wa_jid}`;
                  const now = Date.now();
                  // Clean up expired cache entries older than 60s
                  for (const [k, ts] of recentPinnedFallbacks.entries()) {
                    if (now - ts > 60000) recentPinnedFallbacks.delete(k);
                  }

                  if (
                    !mappedWaMsg &&
                    pinnedTgMsg &&
                    pinnedTgMsgId &&
                    !recentPinnedFallbacks.has(fallbackKey)
                  ) {
                    recentPinnedFallbacks.set(fallbackKey, now);
                    try {
                      const fallbackSent = await session.sock.sendMessage(mapping.wa_jid, {
                        text: `${cleanHeader}${tgText}`,
                      });
                      if (fallbackSent?.key?.id) {
                        mappedWaMsg = {
                          waMsgId: fallbackSent.key.id,
                          fromMe: true,
                          senderJid: null,
                        };
                        recordMessageMap(
                          fallbackSent.key.id,
                          tgChatId,
                          pinnedTgMsgId,
                          mapping.wa_jid,
                          true,
                          senderName
                        );
                      }
                    } catch (bridgeErr) {
                      logger.debug(
                        { error: bridgeErr.message },
                        'Failed to send unmapped pinned TG message to WhatsApp'
                      );
                    }
                  }

                  if (mappedWaMsg && mappedWaMsg.waMsgId) {
                    const isFromMe = mappedWaMsg.fromMe !== undefined ? mappedWaMsg.fromMe : false;
                    const snippet = String(tgText || '').slice(0, 100);
                    const pinKey = {
                      remoteJid: mapping.wa_jid,
                      fromMe: isFromMe,
                      id: mappedWaMsg.waMsgId,
                    };
                    if (!isFromMe && mappedWaMsg.senderJid && mappedWaMsg.senderJid.includes('@')) {
                      pinKey.participant = mappedWaMsg.senderJid;
                    }
                    try {
                      await session.sock.sendMessage(mapping.wa_jid, {
                        pin: pinKey,
                        type: 1,
                        time: 604800,
                      });
                      trackPinnedMessage(
                        mapping.wa_jid,
                        mappedWaMsg.waMsgId,
                        pinKey.participant,
                        isFromMe,
                        snippet
                      );
                      logger.info(
                        { tgChatId, tgPinnedId: pinnedTgMsgId, waMsgId: mappedWaMsg.waMsgId },
                        '📌 Mirrored Telegram message pin natively to WhatsApp'
                      );
                    } catch (pinErr) {
                      try {
                        // Fallback: Baileys nested pin format
                        await session.sock.sendMessage(mapping.wa_jid, {
                          pin: {
                            key: {
                              remoteJid: mapping.wa_jid,
                              fromMe: isFromMe,
                              id: mappedWaMsg.waMsgId,
                              ...(pinKey.participant ? { participant: pinKey.participant } : {}),
                            },
                            type: 1,
                            time: 604800,
                          },
                        });
                        trackPinnedMessage(
                          mapping.wa_jid,
                          mappedWaMsg.waMsgId,
                          pinKey.participant,
                          isFromMe,
                          snippet
                        );
                        logger.info(
                          { tgChatId, tgPinnedId: pinnedTgMsgId, waMsgId: mappedWaMsg.waMsgId },
                          '📌 Mirrored Telegram message pin natively to WhatsApp (nested format)'
                        );
                      } catch (nestedErr) {
                        logger.warn(
                          {
                            error: pinErr.message,
                            nestedError: nestedErr.message,
                            groupId: mapping.wa_jid,
                          },
                          'Native WhatsApp pin failed (bot may lack admin rights)'
                        );
                      }
                    }
                  } else {
                    logger.warn(
                      { tgChatId, tgPinnedId: pinnedTgMsgId, waJid: mapping.wa_jid },
                      '📌 Cannot mirror TG pin to WA: message could not be resolved or bridged.'
                    );
                  }
                  // Always skip sending the raw notification text in WhatsApp
}

export async function handleInboundEditMessage({
  msg,
  tgChatId,
  mapping,
  session,
  groupModCfg,
  store,
  cleanHeader,
  tgQuoteSnippet,
  effectiveTgText,
  formattedTgText,
  outboundWaText,
  senderName,
}) {
  const isEdit = true;
                if (
                  isEdit &&
                  /^(?:[./!]?(?:del|delete|rm|purge)|\[deleted\]|\.)$/i.test(
                    (effectiveTgText || '').trim()
                  )
                ) {
                  const mapped = resolveWaMsgFromTg(tgChatId, String(msg.message_id));
                  if (mapped && mapped.waMsgId && mapped.waJid) {
                    const { syncTelegramDeleteToWhatsApp } =
                      await import('../outbound/mutations.js');
                    await syncTelegramDeleteToWhatsApp(tgChatId, msg.message_id);
                    logger.info(
                      { tgChatId, tgMsgId: msg.message_id, waMsgId: mapped.waMsgId },
                      '🗑️ Mirrored Telegram edit-to-delete to WhatsApp'
                    );
                    return;
                  }
                }

                if (isEdit) {
                  let editSucceeded = false;
                  const mapped = resolveWaMsgFromTg(tgChatId, String(msg.message_id));
                  if (mapped && mapped.waMsgId && mapped.waJid) {
                    try {
                      ignoreWaEditEchoes.add(mapped.waMsgId);
                      const sentEditRes = await session.sock.sendMessage(mapping.wa_jid, {
                        text: outboundWaText,
                        edit: {
                          remoteJid: mapping.wa_jid,
                          fromMe: mapped.fromMe !== undefined ? mapped.fromMe : true,
                          id: mapped.waMsgId,
                        },
                      });
                      if (sentEditRes?.key?.id) {
                        ignoreWaEditEchoes.add(sentEditRes.key.id);
                      }
                      editSucceeded = true;
                      recordMessageMap(
                        mapped.waMsgId,
                        tgChatId,
                        msg.message_id,
                        mapping.wa_jid,
                        mapped.fromMe !== undefined ? mapped.fromMe : true,
                        mapped.senderName || senderName,
                        mapped.senderJid || '',
                        effectiveTgText,
                        mapped.origin || 'tg'
                      );
                      try {
                        const { updateTranslationIfExists } =
                          await import('../../moderation/engine.js');
                        await updateTranslationIfExists(
                          session,
                          mapping.wa_jid,
                          mapped.waMsgId,
                          effectiveTgText
                        );
                      } catch (_e) {}
                      logger.info(
                        { tgChatId, tgMsgId: msg.message_id, waMsgId: mapped.waMsgId },
                        '✏️ Mirrored Telegram message edit natively to WhatsApp'
                      );
                    } catch (editErr) {
                      ignoreWaEditEchoes.delete(mapped.waMsgId);
                      logger.info(
                        { err: editErr?.message, waMsgId: mapped.waMsgId },
                        'Native WhatsApp edit failed (e.g. >15m old), falling back to contextual update message'
                      );
                    }
                  }

                  if (!editSucceeded) {
                    const lang = groupModCfg?.language || store.language || 'en';
                    const editIndicator = t(lang, 'bot_replies.edited_msg_indicator');
                    const editOldText = t(lang, 'bot_replies.edited_msg_old');
                    let fallbackWaText = `${cleanHeader}${editIndicator}\n${tgQuoteSnippet}${formattedTgText}`;
                    const sendOpts = { text: fallbackWaText };

                    if (mapped && mapped.waMsgId) {
                      sendOpts.quoted = {
                        key: {
                          remoteJid: mapping.wa_jid,
                          fromMe: mapped.fromMe !== undefined ? mapped.fromMe : true,
                          id: mapped.waMsgId,
                        },
                        message: { conversation: '...' },
                      };
                    } else {
                      fallbackWaText = `${cleanHeader}${editIndicator} ${editOldText}\n${tgQuoteSnippet}${formattedTgText}`;
                      sendOpts.text = fallbackWaText;
                    }

                    const sentMsg = await session.sock.sendMessage(mapping.wa_jid, sendOpts);
                    if (sentMsg?.key?.id) {
                      recordMessageMap(
                        sentMsg.key.id,
                        tgChatId,
                        msg.message_id,
                        mapping.wa_jid,
                        sentMsg.key.fromMe
                      );
                    }
                    logger.info(
                      { tgChatId, tgMsgId: msg.message_id, waMsgId: sentMsg?.key?.id },
                      '✏️ Sent contextual Telegram message edit fallback to WhatsApp'
                    );
                  }
  }
}
