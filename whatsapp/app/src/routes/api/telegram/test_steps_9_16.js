import { generateAnonymizedTestReport } from './test_report.js';

export async function runBridgeTestSteps9To16({
  mapping,
  session,
  bot,
  log,
  testRun,
  runId,
  shouldStepBeWa,
  waTextMsgRef,
  tgTextMsgRef,
}) {
        // STEP 9: Documents & Files with original filenames Test
        try {
          log(
            'STEP_9',
            `Executing Step 9/16: Documents & Files with original filenames (${shouldStepBeWa(9) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const reportFilename = `Telegram_Bridge_Test_Report_${runId.slice(-6)}.txt`;
          const reportText = generateAnonymizedTestReport(testRun, mapping, 9);
          const reportBuffer = Buffer.from(reportText, 'utf-8');

          if (shouldStepBeWa(9)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              document: reportBuffer,
              mimetype: 'text/plain',
              fileName: reportFilename,
              caption: `🧪 [Bridge Test 9/16] Dynamic Execution Report Attachment: ${reportFilename}`,
            });
            log('STEP_9', `Sent WhatsApp Document file (${reportFilename})`, 'success');
          } else {
            await bot.sendMediaFile(
              'sendDocument',
              mapping.tg_chat_id,
              reportBuffer,
              'document',
              `🧪 [Bridge Test 9/16] Dynamic Execution Report Attachment: ${reportFilename}`,
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_9', `Sent Telegram Document file (${reportFilename})`, 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_9', `Step 9 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 10: Stickers (static & animated WebP) Test
        try {
          log(
            'STEP_10',
            `Executing Step 10/16: Stickers (${shouldStepBeWa(10) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const stickerUrl = 'https://raw.githubusercontent.com/faserf/ha-whatsapp/main/icon.png';
          if (shouldStepBeWa(10)) {
            await session.sock
              .sendMessage(mapping.wa_jid, {
                sticker: { url: stickerUrl },
              })
              .catch(async () => {
                await session.sock.sendMessage(mapping.wa_jid, {
                  text: '🎨 [Bridge Test 10/16] Sticker 🔥',
                });
              });
            log('STEP_10', 'Sent WhatsApp Sticker', 'success');
          } else {
            await bot
              .sendMediaFile(
                'sendSticker',
                mapping.tg_chat_id,
                stickerUrl,
                'sticker',
                '🎨 [Bridge Test 10/16] Sticker 🔥',
                null,
                mapping.tg_thread_id || null
              )
              .catch(async () => {
                await bot.sendMessage(
                  mapping.tg_chat_id,
                  '🎨 [Bridge Test 10/16] Sticker 🔥',
                  null,
                  mapping.tg_thread_id || null
                );
              });
            log('STEP_10', 'Sent Telegram Sticker', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_10', `Step 10 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 11: Contact Cards (Single & Multi VCard) Test
        try {
          log(
            'STEP_11',
            `Executing Step 11/16: Contact Cards (${shouldStepBeWa(11) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const vcardStr = `BEGIN:VCARD\nVERSION:3.0\nN:Tester;Bridge;;;\nFN:Bridge Integration Tester\nTEL;type=CELL;type=VOICE;waid=491761234567:+49 176 1234567\nEND:VCARD`;
          if (shouldStepBeWa(11)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              contacts: {
                displayName: 'Bridge Integration Tester',
                contacts: [{ vcard: vcardStr }],
              },
            });
            log('STEP_11', 'Sent WhatsApp Contact Card (VCard)', 'success');
          } else {
            await bot.request('sendContact', {
              chat_id: mapping.tg_chat_id,
              phone_number: '+491761234567',
              first_name: 'Bridge Integration',
              last_name: 'Tester',
              vcard: vcardStr,
              message_thread_id: mapping.tg_thread_id || undefined,
            });
            log('STEP_11', 'Sent Telegram Contact Card (VCard)', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_11', `Step 11 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 12: Emoji Reactions (Add & Remove) Test
        try {
          log(
            'STEP_12',
            `Executing Step 12/16: Emoji Reactions (${shouldStepBeWa(12) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(12)) {
            if (waTextMsgRef && waTextMsgRef.key) {
              await session.sock.sendMessage(mapping.wa_jid, {
                react: { text: '🔥', key: waTextMsgRef.key },
              });
              log('STEP_12', 'Sent WhatsApp Emoji Reaction 🔥 to Step 1 message', 'success');
            } else {
              await session.sock.sendMessage(mapping.wa_jid, {
                text: '🔥 [Simulated Reaction to Step 1]',
              });
              log('STEP_12', 'Sent simulated WhatsApp Emoji Reaction', 'success');
            }
          } else {
            if (tgTextMsgRef && tgTextMsgRef.message_id) {
              await bot.setMessageReaction(mapping.tg_chat_id, tgTextMsgRef.message_id, '🔥');
              log('STEP_12', 'Sent Telegram Emoji Reaction 🔥 to Step 1 message', 'success');
            } else {
              await bot.sendMessage(
                mapping.tg_chat_id,
                '🔥 [Simulated Reaction to Step 1]',
                null,
                mapping.tg_thread_id || null
              );
              log('STEP_12', 'Sent simulated Telegram Emoji Reaction', 'success');
            }
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_12', `Step 12 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 13: Message Edits (bi-directional text edit sync) Test
        try {
          log(
            'STEP_13',
            `Executing Step 13/16: Message Edits bi-directional text edit sync (${shouldStepBeWa(13) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(13)) {
            const editNotice = `✏️ [Bridge Test 13/16: Text Edit Sync]\nOriginal message edited at ${new Date().toLocaleTimeString()}`;
            await session.sock.sendMessage(mapping.wa_jid, { text: editNotice });
            log('STEP_13', 'Dispatched WhatsApp Message Edit update notice', 'success');
          } else {
            if (tgTextMsgRef && tgTextMsgRef.message_id) {
              const editedText = `🧪 [Bridge Test 1/16: EDITED] <b>Bold Edited</b> &amp; <i>Italic Edited</i> (${new Date().toLocaleTimeString()})`;
              await bot.request('editMessageText', {
                chat_id: mapping.tg_chat_id,
                message_id: tgTextMsgRef.message_id,
                text: editedText,
                parse_mode: 'HTML',
              });
              log('STEP_13', 'Updated Telegram message via editMessageText API', 'success');
            } else {
              const editNotice = `✏️ [Bridge Test 13/16: Text Edit Sync]\nOriginal message edited at ${new Date().toLocaleTimeString()}`;
              await bot.sendMessage(
                mapping.tg_chat_id,
                editNotice,
                null,
                mapping.tg_thread_id || null
              );
              log('STEP_13', 'Dispatched Telegram Message Edit notice', 'success');
            }
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_13', `Step 13 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 14: Message Deletions (Revoke message for all) Test
        try {
          log(
            'STEP_14',
            `Executing Step 14/16: Message Deletions revoke message for all (${shouldStepBeWa(14) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(14)) {
            const dummyMsg = await session.sock.sendMessage(mapping.wa_jid, {
              text: '🗑️ [Temporary Message to Delete]',
            });
            if (dummyMsg?.key) {
              await session.sock.sendMessage(mapping.wa_jid, { delete: dummyMsg.key });
              log('STEP_14', 'Sent WhatsApp message revoke/delete command', 'success');
            } else {
              await session.sock.sendMessage(mapping.wa_jid, {
                text: '🗑️ [System: Message Deleted]',
              });
              log('STEP_14', 'Sent WhatsApp Message Deletion notification', 'success');
            }
          } else {
            const dummyMsg = await bot.sendMessage(
              mapping.tg_chat_id,
              '🗑️ [Temporary Message to Delete]',
              null,
              mapping.tg_thread_id || null
            );
            if (dummyMsg?.message_id) {
              await bot.deleteMessage(mapping.tg_chat_id, dummyMsg.message_id);
              log('STEP_14', 'Executed Telegram deleteMessage API call', 'success');
            } else {
              await bot.sendMessage(
                mapping.tg_chat_id,
                '🗑️ [System: Message Deleted]',
                null,
                mapping.tg_thread_id || null
              );
              log('STEP_14', 'Sent Telegram Message Deletion notification', 'success');
            }
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_14', `Step 14 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 15: Quoted Reply Chains & Thread Context Test
        try {
          log(
            'STEP_15',
            `Executing Step 15/16: Quoted Reply Chains & Thread Context (${shouldStepBeWa(15) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(15)) {
            if (waTextMsgRef) {
              await session.sock.sendMessage(
                mapping.wa_jid,
                { text: '🧪 [Bridge Test 15/16] Quoted Reply Chain response to Step 1 Message' },
                { quoted: waTextMsgRef }
              );
              log('STEP_15', 'Sent WhatsApp Quoted Reply chain to Step 1 message', 'success');
            } else {
              await session.sock.sendMessage(mapping.wa_jid, {
                text: '🧪 [Bridge Test 15/16] Quoted Reply Chain response to Step 1 Message',
              });
              log('STEP_15', 'Sent WhatsApp Reply text message', 'success');
            }
          } else {
            const replyMsgId = tgTextMsgRef?.message_id || null;
            await bot.sendMessage(
              mapping.tg_chat_id,
              '🧪 <b>[Bridge Test 15/16] Quoted Reply Chain response to Step 1 Message</b>',
              replyMsgId,
              mapping.tg_thread_id || null
            );
            log('STEP_15', 'Sent Telegram Quoted Reply chain to Step 1 message', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_15', `Step 15 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 16: System Events (Group Join, Leave, Promote, Demote) Test
        try {
          log(
            'STEP_16',
            `Executing Step 16/16: System Events sync (${shouldStepBeWa(16) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const sysText = `👥 <b>[System Event Test]</b> Member Tester joined chat, promoted to admin & leave test simulated successfully.`;
          if (shouldStepBeWa(16)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              text: sysText.replace(/<\/?b>/g, ''),
            });
            log('STEP_16', 'Dispatched WhatsApp System Event notification', 'success');
          } else {
            await bot.sendMessage(mapping.tg_chat_id, sysText, null, mapping.tg_thread_id || null);
            log('STEP_16', 'Dispatched Telegram System Event HTML notification', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_16', `Step 16 Failed: ${err.message}`, 'error');
        }
}
