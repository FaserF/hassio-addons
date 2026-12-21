import { getTelegramBotClient } from '../bot.js';
import { resolveWaMsgFromTg, removeMessageMap } from '../message_map.js';
import { logger } from '../../../logger.js';
import {
  untrackPinnedMessage,
  getTrackedPinnedMessages,
} from '../../moderation/commands/admin/content.js';
import { findConnectedWaSession } from './special_updates.js';

export async function handleUnpinPrefixCommand({ msg, mapping, botConfig, tgChatId, effectiveTgText }) {
  if (mapping.sync_pins !== false) {
                const isUnpinAll =
                  effectiveTgText.trim().startsWith('/unpinall') ||
                  effectiveTgText.trim().startsWith('!unpinall');
                let session = getSession('default');
                if (!session || !session.sock || !session.isConnected) {
                  for (const s of sessions.values()) {
                    if (s.sock && s.isConnected) {
                      session = s;
                      break;
                    }
                  }
                }
                if (session && session.sock && session.isConnected) {
                  try {
                    const bot = getTelegramBotClient(botConfig.id);
                    if (isUnpinAll) {
                      if (bot) {
                        await bot
                          .request('unpinAllChatMessages', { chat_id: tgChatId })
                          .catch(() => null);
                      }
                      const tracked = getTrackedPinnedMessages(mapping.wa_jid);
                      for (const [msgId, item] of Object.entries(tracked)) {
                        try {
                          await session.sock.sendMessage(mapping.wa_jid, {
                            pin: {
                              remoteJid: mapping.wa_jid,
                              id: item.id || msgId,
                              fromMe: Boolean(item.fromMe),
                              ...(item.participant ? { participant: item.participant } : {}),
                            },
                            type: 2,
                            time: 0,
                          });
                        } catch (_uErr) {
                          try {
                            await session.sock.sendMessage(mapping.wa_jid, {
                              pin: {
                                key: {
                                  remoteJid: mapping.wa_jid,
                                  id: item.id || msgId,
                                  fromMe: Boolean(item.fromMe),
                                  ...(item.participant ? { participant: item.participant } : {}),
                                },
                                type: 2,
                                time: 0,
                              },
                            });
                          } catch (_uErr2) {}
                        }
                        untrackPinnedMessage(mapping.wa_jid, msgId);
                      }
                      logger.info(
                        { tgChatId, waJid: mapping.wa_jid },
                        '📌 Mirrored /unpinall from Telegram to WhatsApp'
                      );
                    } else {
                      const targetTgMsgId = msg.reply_to_message?.message_id;
                      let mappedWaMsg = targetTgMsgId
                        ? resolveWaMsgFromTg(tgChatId, String(targetTgMsgId))
                        : null;

                      if (!mappedWaMsg) {
                        const tracked = getTrackedPinnedMessages(mapping.wa_jid);
                        const keys = Object.keys(tracked);
                        if (keys.length > 0) {
                          const lastKey = keys[keys.length - 1];
                          const lastItem = tracked[lastKey];
                          mappedWaMsg = {
                            waMsgId: lastKey,
                            fromMe: Boolean(lastItem?.fromMe),
                            senderJid: lastItem?.participant,
                          };
                        }
                      }

                      if (mappedWaMsg && mappedWaMsg.waMsgId) {
                        const isFromMe =
                          mappedWaMsg.fromMe !== undefined ? mappedWaMsg.fromMe : false;
                        const unpinKey = {
                          remoteJid: mapping.wa_jid,
                          fromMe: isFromMe,
                          id: mappedWaMsg.waMsgId,
                        };
                        if (
                          !isFromMe &&
                          mappedWaMsg.senderJid &&
                          mappedWaMsg.senderJid.includes('@')
                        ) {
                          unpinKey.participant = mappedWaMsg.senderJid;
                        }

                        let unpinSent = false;
                        try {
                          await session.sock.sendMessage(mapping.wa_jid, {
                            pin: unpinKey,
                            type: 2,
                            time: 0,
                          });
                          unpinSent = true;
                        } catch (_e1) {
                          try {
                            await session.sock.sendMessage(mapping.wa_jid, {
                              pin: {
                                key: unpinKey,
                                type: 2,
                                time: 0,
                              },
                            });
                            unpinSent = true;
                          } catch (_e2) {}
                        }

                        if (unpinSent) {
                          untrackPinnedMessage(mapping.wa_jid, mappedWaMsg.waMsgId);
                          logger.info(
                            {
                              tgChatId,
                              waJid: mapping.wa_jid,
                              waMsgId: mappedWaMsg.waMsgId,
                            },
                            '📌 Mirrored /unpin from Telegram to WhatsApp'
                          );
                        }
                      }
                    }
                  } catch (unpinErr) {
                    logger.error(
                      { error: unpinErr.message, tgChatId, waJid: mapping.wa_jid },
                      '❌ Failed to process Telegram unpin command'
                    );
                  }
                }
              }
}

export async function handleInboundSlashCommand({
  msg,
  tgText,
  replyToTgId,
  tgChatId,
  mapping,
  session,
  bot,
}) {
                const cleanCmd = tgText
                  .trim()
                  .toLowerCase()
                  .replace(/^[!/#]+/, '');
                if (
                  (cleanCmd === 'del' ||
                    cleanCmd === 'delete' ||
                    cleanCmd === 'revoke' ||
                    cleanCmd === 'rm' ||
                    cleanCmd === 'remove') &&
                  replyToTgId
                ) {
                  const mapped = resolveWaMsgFromTg(tgChatId, String(replyToTgId));
                  if (mapped && mapped.waMsgId) {
                    await session.sock.sendMessage(mapping.wa_jid, {
                      delete: {
                        remoteJid: mapping.wa_jid,
                        fromMe: mapped.fromMe !== undefined ? mapped.fromMe : true,
                        id: mapped.waMsgId,
                      },
                    });
                    const { deleteTranslationIfExists } =
                      await import('../../moderation/engine/translations.js');
                    await deleteTranslationIfExists(session, mapping.wa_jid, mapped.waMsgId);
                    removeMessageMap(mapped.waMsgId, tgChatId, replyToTgId);
                    // Clean up both the target message and the !del command message in Telegram
                    await bot.deleteMessage(tgChatId, replyToTgId).catch(() => null);
                    await bot.deleteMessage(tgChatId, msg.message_id).catch(() => null);
                    logger.info(
                      { tgChatId, tgMsgId: replyToTgId, waMsgId: mapped.waMsgId },
                      '🗑️ Mirrored Telegram delete command to WhatsApp and cleaned up Telegram messages'
                    );
                    return true;
                  }
                }

                if (cleanCmd === 'unpinall' || cleanCmd === 'unpin_all') {
                  const { syncWhatsAppUnpinAllToTelegram } =
                    await import('../outbound/mutations.js');
                  const { clearTrackedPinnedMessages } =
                    await import('../../moderation/commands/admin/content.js');
                  clearTrackedPinnedMessages(mapping.wa_jid);
                  await syncWhatsAppUnpinAllToTelegram(mapping.wa_jid);
                  await bot.deleteMessage(tgChatId, msg.message_id).catch(() => null);
                  logger.info(
                    { tgChatId, waJid: mapping.wa_jid },
                    '📌 Mirrored Telegram !unpinall command across Telegram and WhatsApp'
                  );
                  return true;
                }

                if ((cleanCmd === 'unpin' || cleanCmd === 'entpinnen') && replyToTgId) {
                  const mapped = resolveWaMsgFromTg(tgChatId, String(replyToTgId));
                  if (mapped && mapped.waMsgId) {
                    const isFromMe = mapped.fromMe !== undefined ? mapped.fromMe : false;
                    await session.sock
                      .sendMessage(mapping.wa_jid, {
                        pin: {
                          remoteJid: mapping.wa_jid,
                          id: mapped.waMsgId,
                          fromMe: isFromMe,
                          ...(mapped.senderJid && mapped.senderJid.includes('@')
                            ? { participant: mapped.senderJid }
                            : {}),
                        },
                        type: 2,
                        time: 0,
                      })
                      .catch(() => null);
                    await bot.unpinChatMessage(tgChatId, replyToTgId).catch(() => null);
                    await bot.deleteMessage(tgChatId, msg.message_id).catch(() => null);
                    logger.info(
                      { tgChatId, tgMsgId: replyToTgId, waMsgId: mapped.waMsgId },
                      '📌 Mirrored Telegram unpin command to WhatsApp'
                    );
                    return true;
                  }
                }
  return false;
}
