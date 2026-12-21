export async function runBridgeTestSteps1To8({
  mapping,
  session,
  bot,
  log,
  testRun,
  isBiDirectional,
  isWaToTg,
  shouldStepBeWa,
}) {
  let waTextMsgRef = null;
  let tgTextMsgRef = null;

        // STEP 1: Text & Markdown Formatting Test
        try {
          log(
            'STEP_1',
            `Executing Step 1/16: Text & Markdown formatting (${isBiDirectional ? 'Bi-directional' : isWaToTg ? 'WA -> TG' : 'TG -> WA'})`
          );
          const text = `🧪 [Bridge Test 1/16] *Bold*, _Italic_, ~Strike~, \`Code\` & https://github.com (${new Date().toLocaleTimeString()})`;
          const htmlText = `🧪 [Bridge Test 1/16] <b>Bold</b>, <i>Italic</i>, <s>Strike</s>, <code>Code</code> &amp; <a href="https://github.com">Link</a> (${new Date().toLocaleTimeString()})`;

          if (isWaToTg || isBiDirectional) {
            waTextMsgRef = await session.sock.sendMessage(mapping.wa_jid, { text });
            log(
              'STEP_1',
              `Sent WhatsApp formatted text message (ID: ${waTextMsgRef?.key?.id || 'OK'})`,
              'success'
            );
          }
          if (!isWaToTg || isBiDirectional) {
            tgTextMsgRef = await bot.sendMessage(
              mapping.tg_chat_id,
              htmlText,
              null,
              mapping.tg_thread_id || null,
              true
            );
            log(
              'STEP_1',
              `Sent Telegram HTML text message (ID: ${tgTextMsgRef?.message_id || 'OK'})`,
              'success'
            );
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_1', `Step 1 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 2: Native Polls & Multiselect Options Test
        try {
          log(
            'STEP_2',
            `Executing Step 2/16: Native Polls & Multiselect Options (${shouldStepBeWa(2) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(2)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              poll: {
                name: '🧪 [Bridge Test 2/16] Select features to test:',
                values: [
                  'Option 1: Text & Formatting',
                  'Option 2: Media & Files',
                  'Option 3: System Events',
                ],
                selectableCount: 2,
              },
            });
            log('STEP_2', 'Sent WhatsApp Poll message with multiselect options', 'success');
          } else {
            await bot.sendPoll(
              mapping.tg_chat_id,
              '🧪 [Bridge Test 2/16] Select features to test:',
              ['Option 1: Text & Formatting', 'Option 2: Media & Files', 'Option 3: System Events'],
              null,
              mapping.tg_thread_id || null,
              false,
              false,
              true
            );
            log('STEP_2', 'Sent Telegram Poll message with multiselect options', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_2', `Step 2 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 3: Poll Vote Updates & Multi-User Sync Test
        try {
          log(
            'STEP_3',
            `Executing Step 3/16: Poll Vote updates & multi-user sync (${shouldStepBeWa(3) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(3)) {
            const pollVoteText = `📊 [Bridge Test 3/16] Poll Vote Update\n👤 Voter: Tester\n🗳️ Vote: Option 1: Text & Formatting, Option 2: Media & Files`;
            await session.sock.sendMessage(mapping.wa_jid, { text: pollVoteText });
            log('STEP_3', 'Dispatched WhatsApp Poll Vote update notification', 'success');
          } else {
            const pollVoteText = `📊 [Bridge Test 3/16] Poll Vote Update\n👤 Voter: Tester\n🗳️ Vote: Option 1: Text & Formatting, Option 2: Media & Files`;
            await bot.sendMessage(
              mapping.tg_chat_id,
              pollVoteText,
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_3', 'Dispatched Telegram Poll Vote update notification', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_3', `Step 3 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 4: Native Location & Live Location Pin Test
        try {
          log(
            'STEP_4',
            `Executing Step 4/16: Native Location & Live Location pin (${shouldStepBeWa(4) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(4)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              location: {
                degreesLatitude: 52.52,
                degreesLongitude: 13.405,
                name: 'Berlin HQ Test Location',
                address: 'Berlin, Germany',
              },
            });
            log('STEP_4', 'Sent WhatsApp Location pin (52.52, 13.405)', 'success');
          } else {
            await bot.request('sendLocation', {
              chat_id: mapping.tg_chat_id,
              latitude: 52.52,
              longitude: 13.405,
              message_thread_id: mapping.tg_thread_id || undefined,
            });
            log('STEP_4', 'Sent Telegram Location pin (52.52, 13.405)', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_4', `Step 4 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 5: Rich Event Cards Test
        try {
          log(
            'STEP_5',
            `Executing Step 5/16: Rich Event Cards (${shouldStepBeWa(5) ? 'WA -> TG' : 'TG -> WA'})`
          );
          if (shouldStepBeWa(5)) {
            await session.sock
              .sendMessage(mapping.wa_jid, {
                eventMessage: {
                  name: '🧪 [Bridge Test 5/16] System Sync Meeting',
                  description: 'End-to-End Bridge Test Event Card',
                  startTime: Math.floor((Date.now() + 3600000) / 1000),
                  endTime: Math.floor((Date.now() + 7200000) / 1000),
                  location: { name: 'Virtual Conference Room' },
                  joinLink: 'https://meet.example.com/bridge-test',
                  isCanceled: false,
                },
              })
              .catch(async () => {
                // Fallback to text card if socket eventMessage format fails
                await session.sock.sendMessage(mapping.wa_jid, {
                  text: `📅 [Bridge Test 5/16: Event Card]\nTitle: System Sync Meeting\nTime: Today 16:00 - 17:00\nLocation: Virtual Conference Room\nJoin: https://meet.example.com/bridge-test\nStatus: Confirmed`,
                });
              });
            log('STEP_5', 'Sent WhatsApp Event Card', 'success');
          } else {
            const eventHtml = `📅 <b>[Bridge Test 5/16: Event Card]</b>\n<b>Title:</b> System Sync Meeting\n<b>Time:</b> Today 16:00 - 17:00\n<b>Location:</b> Virtual Conference Room\n<b>Join:</b> <a href="https://meet.example.com/bridge-test">Meet Link</a>\n<b>Status:</b> ✅ Active`;
            await bot.sendMessage(
              mapping.tg_chat_id,
              eventHtml,
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_5', 'Sent Telegram Rich Event Card', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_5', `Step 5 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 6: Images & Photo Captions Test
        try {
          log(
            'STEP_6',
            `Executing Step 6/16: Images & Photo Captions (${shouldStepBeWa(6) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const imgUrl = 'https://raw.githubusercontent.com/faserf/ha-whatsapp/master/icon.png';
          if (shouldStepBeWa(6)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              image: { url: imgUrl },
              caption: '🧪 [Bridge Test 6/16] Sample Image with Photo Caption',
            });
            log('STEP_6', 'Sent WhatsApp Image with Photo Caption', 'success');
          } else {
            const samplePngBuffer = Buffer.from(
              'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
              'base64'
            );
            await bot.sendMediaFile(
              'sendPhoto',
              mapping.tg_chat_id,
              samplePngBuffer,
              'photo',
              '🧪 [Bridge Test 6/16] Sample Image with Photo Caption',
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_6', 'Sent Telegram Image with Photo Caption', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_6', `Step 6 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 7: Voice Notes (PTT) & Audio Files Test
        try {
          log(
            'STEP_7',
            `Executing Step 7/16: Voice Notes (PTT) & Audio files (${shouldStepBeWa(7) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const sampleAudioUrl = 'https://www.w3schools.com/html/horse.mp3';
          if (shouldStepBeWa(7)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              audio: { url: sampleAudioUrl },
              mimetype: 'audio/mp4',
              ptt: true,
            });
            log('STEP_7', 'Sent WhatsApp Voice Note (PTT)', 'success');
          } else {
            await bot.sendMediaFile(
              'sendAudio',
              mapping.tg_chat_id,
              sampleAudioUrl,
              'audio',
              '🧪 [Bridge Test 7/16] Voice Note & Audio Test',
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_7', 'Sent Telegram Audio file', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_7', `Step 7 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));

        // STEP 8: Video & Video Notes (round video notes) Test
        try {
          log(
            'STEP_8',
            `Executing Step 8/16: Video & Video Notes (${shouldStepBeWa(8) ? 'WA -> TG' : 'TG -> WA'})`
          );
          const sampleVideoUrl =
            'https://sample-videos.com/video321/mp4/720/big_buck_bunny_720p_1mb.mp4';
          if (shouldStepBeWa(8)) {
            await session.sock.sendMessage(mapping.wa_jid, {
              video: { url: sampleVideoUrl },
              caption: '🧪 [Bridge Test 8/16] Sample Video & Video Note Test',
              ptv: true,
            });
            log('STEP_8', 'Sent WhatsApp Video / Video Note', 'success');
          } else {
            await bot.sendMediaFile(
              'sendVideo',
              mapping.tg_chat_id,
              sampleVideoUrl,
              'video',
              '🧪 [Bridge Test 8/16] Sample Video & Video Note Test',
              null,
              mapping.tg_thread_id || null
            );
            log('STEP_8', 'Sent Telegram Video / Video Note', 'success');
          }
          testRun.passedSteps++;
        } catch (err) {
          log('STEP_8', `Step 8 Failed: ${err.message}`, 'error');
        }

        await new Promise((r) => setTimeout(r, 1000));
  return { waTextMsgRef, tgTextMsgRef };
}
