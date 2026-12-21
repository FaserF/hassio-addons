import { saveTelegramStore } from '../store.js';
import { getTelegramBotClient } from '../bot.js';
import { resolveWaMsgFromTg } from '../message_map.js';
import { getSession, sessions } from '../../../session.js';
import { logger } from '../../../logger.js';
import { t } from '../../../locales/loader.js';
import { getGroupModerationConfig } from '../../moderation/store.js';

export function findConnectedWaSession() {
  let session = getSession('default');
  if (!session || !session.sock || !session.isConnected) {
    for (const s of sessions.values()) {
      if (s.sock && s.isConnected) {
        session = s;
        break;
      }
    }
  }
  return session;
}

export async function handlePollAnswerUpdate(update, store, botConfig) {
            const pa = update.poll_answer;
            const pollId = String(pa.poll_id);
            const user = pa.user;
            const voterName = user
              ? `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
                user.username ||
                'Telegram User'
              : 'Telegram User';
            const selectedOptionIds = pa.option_ids || [];

            if (!store.cached_polls) store.cached_polls = {};
            const cachedPoll = store.cached_polls[pollId];
            const pollQuestion = cachedPoll?.question || 'Telegram Poll';
            const pollOptions = cachedPoll?.options || [];

            const selectedOptionTexts = selectedOptionIds.map(
              (idx) => pollOptions[idx] || `Option ${idx + 1}`
            );
            const selectedText = selectedOptionTexts.join(', ');

            // Track last vote info for consolidated update
            if (cachedPoll) {
              cachedPoll.last_vote_info = {
                voterName,
                selectedText: selectedText || 'Retracted',
                timestamp: Date.now(),
              };
              saveTelegramStore(store);
            }

            const tgChatId = String(cachedPoll?.chat_id || '');
            const mappings = (store.mappings || []).filter(
              (m) =>
                m.enabled &&
                (!tgChatId || String(m.tg_chat_id) === tgChatId) &&
                (!m.bot_id || m.bot_id === botConfig.id) &&
                (m.sync_mode === 'bidirectional' || m.sync_mode === 'inbound')
            );

            // For mappings not in native_sync (or where update.poll might not trigger), dispatch voteText
            for (const mapping of mappings) {
              const pollMode = mapping.poll_sync_mode || 'native_sync';
              if (pollMode === 'once_no_update') continue;
              // If in native_sync, update.poll will deliver the consolidated vote + leader message in one single message
              if (pollMode === 'native_sync') continue;
              if (mapping.poll_send_update_message === false) continue;

              const lang = getGroupModerationConfig(mapping.wa_jid)?.language || 'en';
              const voteVal =
                selectedOptionIds.length > 0
                  ? selectedText
                  : t(lang, 'bot_replies.bridge_poll_vote_retracted');
              const voteText = t(lang, 'bot_replies.bridge_poll_vote_update', {
                question: pollQuestion,
                voter: voterName,
                vote: voteVal,
              });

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
                  // Delete previous poll vote update message if stored to avoid chat cluttering
                  const oldWaVoteMsgKey = cachedPoll?.last_wa_vote_msg_key;
                  if (oldWaVoteMsgKey && mapping.poll_delete_old_update !== false) {
                    try {
                      await session.sock.sendMessage(mapping.wa_jid, { delete: oldWaVoteMsgKey });
                    } catch (_delErr) {}
                  }
                  const sentWaMsg = await session.sock.sendMessage(mapping.wa_jid, {
                    text: voteText,
                  });
                  if (sentWaMsg?.key && pollId) {
                    store.cached_polls[pollId].last_wa_vote_msg_key = sentWaMsg.key;
                    saveTelegramStore(store);
                  }
                } catch (e) {
                  logger.error(
                    { error: e.message },
                    '❌ Failed to sync Telegram poll vote to WhatsApp'
                  );
                }
              }
            }
}

export async function handleCallbackQueryUpdate(update, store, botConfig) {
            const cq = update.callback_query;
            const cqId = cq.id;
            const data = cq.data || '';
            const user = cq.from;
            const voterName = user
              ? `${user.first_name || ''} ${user.last_name || ''}`.trim() ||
                user.username ||
                'Telegram User'
              : 'Telegram User';
            const tgChatId = String(cq.message?.chat?.id || '');

            const bot = getTelegramBotClient(botConfig.id);
            if (bot) {
              await bot.answerCallbackQuery(cqId, '✅ Received', false).catch(() => null);
            }

            let buttonText = data;
            if (
              data.startsWith('btn:') ||
              data.startsWith('list:') ||
              data.startsWith('poll_vote:')
            ) {
              buttonText = data.split(':')[1] || data;
            }

            const mappings = (store.mappings || []).filter(
              (m) =>
                m.enabled &&
                (!tgChatId || String(m.tg_chat_id) === tgChatId) &&
                (!m.bot_id || m.bot_id === botConfig.id) &&
                (m.sync_mode === 'bidirectional' || m.sync_mode === 'inbound')
            );

            for (const mapping of mappings) {
              const lang = getGroupModerationConfig(mapping.wa_jid)?.language || 'en';
              const responseText = t(lang, 'bot_replies.bridge_tg_button_interaction', {
                user: voterName,
                selection: buttonText,
              });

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
                  await session.sock.sendMessage(mapping.wa_jid, { text: responseText });
                } catch (e) {
                  logger.debug(
                    { error: e.message },
                    'Failed to mirror Telegram callback query to WA'
                  );
                }
              }
            }
}

export async function handlePollUpdate(update, store, botConfig) {
            const p = update.poll;
            const pollId = String(p.id);
            if (!store.cached_polls) store.cached_polls = {};
            const previousPoll = store.cached_polls[pollId];
            const lastVote = previousPoll?.last_vote_info;
            store.cached_polls[pollId] = {
              id: pollId,
              question: p.question,
              options: (p.options || []).map((o) => o.text),
              total_voter_count: p.total_voter_count,
              is_closed: p.is_closed,
              chat_id: previousPoll?.chat_id || '',
              last_wa_vote_msg_key: previousPoll?.last_wa_vote_msg_key,
              last_vote_info: lastVote,
            };
            saveTelegramStore(store);

            // Build text diagram update and send to mapped WhatsApp chats
            const tgChatIdForPoll = String(previousPoll?.chat_id || '');
            const pollMappings = (store.mappings || []).filter(
              (m) =>
                m.enabled &&
                (!tgChatIdForPoll || String(m.tg_chat_id) === tgChatIdForPoll) &&
                (!m.bot_id || m.bot_id === botConfig.id) &&
                (m.sync_mode === 'bidirectional' || m.sync_mode === 'inbound')
            );

            for (const mapping of pollMappings) {
              const pollMode = mapping.poll_sync_mode || 'native_sync';
              if (pollMode === 'once_no_update' || pollMode === 'native_no_vote') continue;

              const totalVotes = p.total_voter_count || 0;
              if (pollMode === 'native_sync') {
                // Auto-vote mode: send ONE unified message with voter info and current leader standings
                if (totalVotes > 0) {
                  const sortedOpts = [...(p.options || [])].sort(
                    (a, b) => (b.voter_count || 0) - (a.voter_count || 0)
                  );
                  const winner = sortedOpts[0];
                  if (winner && winner.voter_count > 0) {
                    const isRecentVote = lastVote && Date.now() - lastVote.timestamp < 15000;
                    const lang = getGroupModerationConfig(mapping.wa_jid)?.language || 'en';
                    const winnerLine = t(lang, 'bot_replies.bridge_leading_option', {
                      option: winner.text,
                      count: winner.voter_count,
                      total: totalVotes,
                    });

                    let unifiedPollText;
                    if (isRecentVote) {
                      unifiedPollText = t(lang, 'bot_replies.bridge_poll_vote_update_full', {
                        question: p.question,
                        voter: lastVote.voterName,
                        vote: lastVote.selectedText,
                        winnerLine,
                      });
                    } else {
                      unifiedPollText = t(lang, 'bot_replies.bridge_poll_leader_auto_vote', {
                        question: p.question,
                        winnerLine,
                      });
                    }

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
                      const oldWaVoteMsgKey = store.cached_polls?.[pollId]?.last_wa_vote_msg_key;
                      if (oldWaVoteMsgKey && mapping.poll_delete_old_update !== false) {
                        try {
                          await session.sock.sendMessage(mapping.wa_jid, {
                            delete: oldWaVoteMsgKey,
                          });
                        } catch (_delErr) {}
                      }
                      const sentWaMsg = await session.sock
                        .sendMessage(mapping.wa_jid, { text: unifiedPollText })
                        .catch(() => null);
                      if (sentWaMsg?.key && pollId) {
                        store.cached_polls[pollId].last_wa_vote_msg_key = sentWaMsg.key;
                        saveTelegramStore(store);
                      }
                    }
                  }
                }
                continue;
              }
              if (mapping.poll_send_update_message === false) continue;

              const optLines = (p.options || []).map((opt) => {
                const pct = totalVotes > 0 ? Math.round((opt.voter_count / totalVotes) * 100) : 0;
                const bar =
                  '█'.repeat(Math.round(pct / 10)) + '░'.repeat(10 - Math.round(pct / 10));
                return `  ${opt.text}\n  ${bar} ${opt.voter_count} (${pct}%)`;
              });
              const closedLabel = p.is_closed ? ' ✅ Closed' : '';
              const updateText = `📊 [Poll Update${closedLabel}: ${p.question}]\n${optLines.join('\n')}\n👥 Total voters: ${totalVotes}`;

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
                  await session.sock.sendMessage(mapping.wa_jid, { text: updateText });
                } catch (e) {
                  logger.error(
                    { error: e.message },
                    '❌ Failed to send Telegram poll update to WhatsApp'
                  );
                }
              }
            }
}

export async function handleMessageReactionUpdate(update, store, botConfig) {
            const reactObj = update.message_reaction;
            const tgChatId = String(reactObj.chat.id);
            const tgMsgId = String(reactObj.message_id);
            const newReactions = reactObj.new_reaction || [];
            const latestEmoji =
              newReactions.length > 0 ? newReactions[newReactions.length - 1].emoji : '';

            const mappings = (store.mappings || []).filter(
              (m) =>
                m.enabled &&
                String(m.tg_chat_id) === tgChatId &&
                (!m.bot_id || m.bot_id === botConfig.id) &&
                (m.sync_mode === 'bidirectional' || m.sync_mode === 'inbound')
            );

            if (mappings.length > 0) {
              const mapped = resolveWaMsgFromTg(tgChatId, tgMsgId);
              if (mapped && mapped.waMsgId && mapped.waJid) {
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
                    const isFromMe = mapped.fromMe !== undefined ? mapped.fromMe : false;
                    const reactionKey = {
                      remoteJid: mapped.waJid,
                      id: mapped.waMsgId,
                      fromMe: isFromMe,
                    };
                    if (
                      !isFromMe &&
                      mapped.waJid.endsWith('@g.us') &&
                      mapped.senderJid &&
                      mapped.senderJid.includes('@')
                    ) {
                      reactionKey.participant = mapped.senderJid;
                    }
                    await session.sock.sendMessage(mapped.waJid, {
                      react: {
                        text: latestEmoji || '', // Empty string removes reaction in Baileys
                        key: reactionKey,
                      },
                    });
                  } catch (reactErr) {
                    logger.error(
                      { error: reactErr.message },
                      '❌ Failed to sync Telegram reaction to WhatsApp'
                    );
                  }
                }
              }
            }
}
