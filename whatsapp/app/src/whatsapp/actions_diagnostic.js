import { delay } from '@whiskeysockets/baileys';
import { logger } from '../logger.js';
import { ADMIN_NUMBERS } from '../config.js';
import { getJid } from '../utils/jid.js';
import { maskData } from '../utils/security.js';
import { getGroupModerationConfig } from './moderation/store.js';
import { gt } from './moderation/engine.js';

/**
 * Runs a set of diagnostic WhatsApp features.
 */
export async function executeDiagnostic(
  session,
  senderJid,
  addLogFn,
  { reply, activeDiagnosticChats }
) {
  // Always reply in the chat where the diagnostic was invoked (senderJid), fallback to admin number/own number if not provided
  let targetJid = senderJid;
  if (!targetJid || targetJid === 'me') {
    targetJid =
      ADMIN_NUMBERS.length > 0
        ? getJid(ADMIN_NUMBERS[0])
        : session.stats?.my_number
          ? getJid(session.stats.my_number)
          : null;
  }
  if (!targetJid) {
    targetJid = senderJid;
  }

  try {
    activeDiagnosticChats.add(targetJid);
    addLogFn(session, `Starting diagnostic test for ${maskData(targetJid)}`, 'info');
    addLogFn(session, `Diagnostic target: ${maskData(targetJid)}`, 'info');

    // 1. Presence Update (Typing...)
    if (session.sock && typeof session.sock.sendPresenceUpdate === 'function') {
      await session.sock.sendPresenceUpdate('composing', targetJid);
      await delay(500);
      await session.sock.sendPresenceUpdate('paused', targetJid);
    }

    // 0. Intro Message
    await reply(session, targetJid, {
      text:
        '🤖 *WhatsApp Integration: Diagnostic Test Started*\n\n' +
        'This test was triggered to verify all communication and message features.\n\n' +
        '*Upcoming Tests:*\n' +
        '• 📝 Text Message\n' +
        '• ✅ Reaction\n' +
        '• ✏️ Message Edit\n' +
        '• 🔘 Interactive Buttons & Poll Fallback\n' +
        '• 📍 Location Sharing\n' +
        '• 👤 Contact Card\n' +
        '• 🗑️ Auto-Deletion\n',
    });
    await delay(1000);

    // 1. Text Message
    const textMsg = await reply(session, targetJid, {
      text: '🧪 *Diagnostic Test [1/7]*: Text message works! ✅',
    });
    await delay(1000);

    // 2. Reaction
    if (textMsg) {
      await reply(session, targetJid, {
        react: { text: '✅', key: textMsg.key },
      });
      await delay(1000);
    }

    // 3. Edit Message
    const editMsg = await reply(session, targetJid, {
      text: 'This text will be edited...',
    });
    await delay(1000);
    if (editMsg) {
      await reply(session, targetJid, {
        text: '🧪 *Diagnostic Test [3/7]*: Message successfully edited! ✏️✅',
        edit: editMsg.key,
      });
      await delay(1000);
    }

    // 4. Interactive Poll Test (WhatsApp MD native replacement for deprecated buttons)
    await reply(session, targetJid, {
      poll: {
        name: '🧪 *Diagnostic Test [4/7]*: Interactive Poll Choice',
        values: ['Option 1 (Pass)', 'Option 2 (Pass)'],
        selectableCount: 1,
      },
    });
    await delay(1000);

    // 5. Location (München)
    await reply(session, targetJid, {
      location: { degreesLatitude: 48.1351, degreesLongitude: 11.582 },
      title: '🧪 Diagnostic Test [5/7]',
      address: 'Munich, Germany',
    });
    await delay(1000);

    // 6. Contact (VCard)
    const vcard =
      'BEGIN:VCARD\n' +
      'VERSION:3.0\n' +
      'FN:Home Assistant Bot\n' +
      'ORG:Home Assistant;\n' +
      'TEL;type=CELL;type=VOICE;waid=123456789:+123456789\n' +
      'END:VCARD';
    await reply(session, targetJid, {
      contacts: {
        displayName: 'Home Assistant Bot',
        contacts: [{ vcard }],
      },
    });
    await delay(1000);

    // 7. Send "Message to be deleted" and delete it
    const toDeleteMsg = await reply(session, targetJid, {
      text: '🗑️ *Diagnostic Test [7/7]*: This message will be deleted automatically in 2 seconds.',
    });
    await delay(2000);
    if (toDeleteMsg) {
      await reply(session, targetJid, { delete: toDeleteMsg.key });
      await delay(1000);
    }

    // 9. Moderation Feature Diagnostic Summary (Only run inside group chats)
    const isGroupChat = targetJid.endsWith('@g.us');
    if (isGroupChat) {
      try {
        const { loadModerationStore } = await import('./moderation/store.js');
        const store = loadModerationStore();

        if (store && store.global_enabled && store.groups) {
          const modGroupEntries = Object.entries(store.groups).filter(
            ([gId, cfg]) => cfg && cfg.enabled && gId === targetJid
          );

          if (modGroupEntries.length === 0) {
            await reply(session, targetJid, {
              text: '🛡️ *Moderation Diagnostic:* Global Moderation is active, but not enabled for this group.',
            });
          } else {
            for (const [groupId, cfg] of modGroupEntries) {
              const prefix = cfg.commands?.prefix || '!';
              const disabledCmds = new Set(cfg.commands?.disabled_commands || []);
              const customCmds = cfg.commands?.custom_commands || [];

              // Fetch real group metadata / subject if available
              let groupName = groupId.split('@')[0];
              if (session?.sock?.groupMetadata) {
                try {
                  const gMeta = await session.sock.groupMetadata(groupId);
                  if (gMeta?.subject) groupName = gMeta.subject;
                } catch (e) {}
              }

              // Intro Header Message for this Group
              await delay(1000);
              await reply(session, targetJid, {
                text: gt(cfg, 'bot_replies.mod_test_header', {
                  groupName,
                  groupId,
                  prefix,
                }),
              });

              // Built-in commands list
              const allBuiltins = [
                'ping',
                'help',
                'id',
                'rules',
                'warn',
                'warns',
                'unwarn',
                'kick',
                'ban',
                'mute',
                'unmute',
                'lock',
                'unlock',
                'locks',
                'setrules',
                'promote',
                'demote',
                'approve',
                'unapprove',
                'report',
                'setwelcome',
                'welcome',
                'setgoodbye',
                'goodbye',
                'save',
                'get',
                'notes',
                'filter',
                'stop',
                'filters',
                'info',
                'adminlist',
                'locktypes',
                'del',
                'tban',
                'tmute',
                'setlang',
                'translate',
              ];

              const activeBuiltins = allBuiltins.filter((c) => !disabledCmds.has(c));

              // Send separate copyable messages per item
              // 1. Individual Allowed Commands
              if (activeBuiltins.length > 0) {
                await delay(500);
                const cmdLines = activeBuiltins
                  .slice(0, 15)
                  .map((cmd) => `• \`${prefix}${cmd}\``)
                  .join('\n');
                await reply(session, targetJid, {
                  text: `🟢 *[TEST PACK 1/6] Allowed Commands for "${groupName}":*\n\n${cmdLines}`,
                });
              }

              // 2. Individual Disabled Commands
              if (disabledCmds.size > 0) {
                await delay(500);
                const disabledLines = Array.from(disabledCmds)
                  .map((cmd) => `• \`${prefix}${cmd}\``)
                  .join('\n');
                await reply(session, targetJid, {
                  text: `🔴 *[TEST PACK 2/6] Disabled Commands for "${groupName}":*\n\n${disabledLines}`,
                });
              }

              // 3. Individual Custom Commands
              if (customCmds.length > 0) {
                await delay(500);
                const customLines = customCmds
                  .map((c) => `• \`${prefix}${c.command.replace(/^[!/#]+/, '')}\``)
                  .join('\n');
                await reply(session, targetJid, {
                  text: `⚡ *[TEST PACK 3/6] Custom Commands for "${groupName}":*\n\n${customLines}`,
                });
              }

              // 4. Individual Auto-Responder Filters
              if (cfg.filters && cfg.filters.length > 0) {
                await delay(500);
                const filterLines = cfg.filters
                  .map((f) => `• \`${f.trigger}\` ➔ ${f.response || f.reaction_emoji || 'Action'}`)
                  .join('\n');
                await reply(session, targetJid, {
                  text: `💬 *[TEST PACK 4/6] Auto-Responder Filters for "${groupName}":*\n\n${filterLines}`,
                });
              }

              // 5. Individual Saved Notes
              if (cfg.notes && Object.keys(cfg.notes).length > 0) {
                await delay(500);
                const noteLines = Object.keys(cfg.notes)
                  .map((n) => `• \`${prefix}get #${n}\``)
                  .join('\n');
                await reply(session, targetJid, {
                  text: `📌 *[TEST PACK 5/6] Saved Notes for "${groupName}":*\n\n${noteLines}`,
                });
              }

              // 6. Individual Blacklist Words
              if (cfg.blacklist && cfg.blacklist.enabled && cfg.blacklist.words?.length > 0) {
                await delay(500);
                const blacklistLines = cfg.blacklist.words.map((w) => `• \`${w}\``).join('\n');
                await reply(session, targetJid, {
                  text: `⚠️ *[TEST PACK 6/7] Blacklist Words (Action: ${cfg.blacklist.action}) for "${groupName}":*\n\n${blacklistLines}`,
                });
              }

              // 7. Anti-Spam Link Triggers (t.me, wa.me, etc.)
              if (cfg.anti_spam_links_enabled) {
                await delay(500);
                await reply(session, targetJid, {
                  text: `🔗 *[TEST PACK 7/7] Anti-Spam Link Triggers for "${groupName}":*\n• \`https://t.me/joinchat/SPAMMER123\`\n• \`https://wa.me/491761234567\`\n• \`https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv\``,
                });
              }

              // 8. Active Content Locks Instructions
              if (cfg.locks) {
                const activeLocks = Object.entries(cfg.locks).filter(
                  ([_, lock]) => lock && lock.enabled
                );
                if (activeLocks.length > 0) {
                  await delay(500);
                  await reply(session, targetJid, {
                    text:
                      `🔒 *Active Content Locks for "${groupName}":*\n` +
                      activeLocks
                        .map(([type, lock]) => `• Send a ${type} -> Action: ${lock.action}`)
                        .join('\n'),
                  });
                }
              }
            }
          }
        }
      } catch (modErr) {
        logger.warn({ error: modErr.message }, 'Failed to append moderation diagnostic report');
      }

      // 10. Telegram Bridge Diagnostic for Groups with active mappings
      try {
        const { loadTelegramStore } = await import('./telegram/store.js');
        const tgStore = loadTelegramStore();
        if (tgStore && tgStore.enabled && Array.isArray(tgStore.mappings)) {
          const groupMappings = tgStore.mappings.filter(
            (m) => m.enabled && m.wa_jid && m.wa_jid.toLowerCase() === targetJid.toLowerCase()
          );

          if (groupMappings.length > 0) {
            const groupModCfg = getGroupModerationConfig(targetJid);
            for (const map of groupMappings) {
              await delay(800);
              const bot = tgStore.bots?.find((b) => b.id === map.bot_id);
              const botLabel = bot ? `@${bot.username || bot.name}` : map.bot_id || 'Default';
              const modeLabel = map.sync_mode || 'bidirectional';
              const threadInfo = map.tg_thread_id ? ` (Topic / Thread: ${map.tg_thread_id})` : '';

              const bridgeReport = gt(groupModCfg, 'bot_replies.telegram_bridge_diag', {
                chatId: map.tg_chat_id,
                threadInfo,
                botLabel,
                modeLabel,
                edits: map.sync_edits !== false ? '✅' : '❌',
                deletions: map.sync_deletions !== false ? '✅' : '❌',
                reactions: map.sync_reactions !== false ? '✅' : '❌',
                pins: map.sync_pins !== false ? '✅' : '❌',
                systemEvents: map.sync_system_events !== false ? '✅' : '❌',
                polls: map.poll_sync_mode || 'native_sync',
                translation: map.translate_wa_to_tg
                  ? `✅ (${map.translate_wa_to_tg_lang || 'Auto'})`
                  : '❌',
              });

              await reply(session, targetJid, { text: bridgeReport });
            }
          }
        }
      } catch (tgErr) {
        logger.warn({ error: tgErr.message }, 'Failed to append telegram bridge diagnostic report');
      }
    }

    // 8. Final Completion Message
    const completionText =
      '🏁 *Diagnostic Test Completed*\n\n' +
      'All functional tests have been performed successfully.\n\n' +
      '📖 *Documentation:* https://faserf.github.io/ha-whatsapp/\n' +
      '🐞 *Report Issues:* https://github.com/FaserF/ha-whatsapp/issues';
    await reply(session, targetJid, { text: completionText });

    addLogFn(
      session,
      `Diagnostic test for ${maskData(senderJid)} finished (sent to ${maskData(targetJid)})`,
      'success'
    );
  } catch (err) {
    logger.error({ error: err.message }, 'Diagnostic test failed');
    await reply(session, targetJid, { text: `❌ *Diagnostic Failed:* ${err.message}` });
  } finally {
    activeDiagnosticChats.delete(targetJid);
  }
}
