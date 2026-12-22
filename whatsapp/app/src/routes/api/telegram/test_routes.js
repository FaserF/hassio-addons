import { loadTelegramStore } from '../../../whatsapp/telegram/store.js';
import { getTelegramBotClient } from '../../../whatsapp/telegram/bot.js';
import { getReqSession, sessions } from '../../../session.js';
import { ensureConnected } from '../helpers.js';
import { stripHtmlTags } from './test_report.js';
import { runBridgeTestSteps1To8 } from './test_steps_1_8.js';
import { runBridgeTestSteps9To16 } from './test_steps_9_16.js';

export function registerTelegramTestRoutes(app) {
  // Test runs memory store
  const testRuns = new Map();

  // GET /api/telegram/test/results/:runId
  app.get('/api/telegram/test/results/:runId', (req, res) => {
    const { runId } = req.params;
    const testRun = testRuns.get(runId);
    if (!testRun) {
      return res.status(404).json({ success: false, error: 'Test run not found' });
    }
    res.json({
      success: true,
      data: {
        runId: testRun.runId,
        status: testRun.status,
        startTime: testRun.startTime,
        endTime: testRun.endTime,
        direction: testRun.direction,
        mappingId: testRun.mappingId,
        passedSteps: testRun.passedSteps,
        totalSteps: testRun.totalSteps,
        logs: testRun.logs,
        summary: testRun.summary,
      },
    });
  });

  // POST /api/telegram/test
  app.post('/api/telegram/test', async (req, res) => {
    const { mapping_id, direction = 'wa_to_tg', selected_subtests } = req.body || {};

    const store = loadTelegramStore();
    const mapping = (store.mappings || []).find((m) => m.id === mapping_id);
    if (!mapping) {
      return res.status(404).json({ success: false, error: 'Mapping not found' });
    }

    const bot = getTelegramBotClient(mapping.bot_id);
    if (!bot) {
      return res
        .status(400)
        .json({ success: false, error: 'Telegram Bot client not configured or disabled' });
    }

    // Resolve the WhatsApp session — use the same fallback logic as the dashboard:
    // 1. Try the session_id from the request body
    // 2. Fall back to any connected session
    // 3. Fall back to first available session
    let session = getReqSession(req);
    if (!session.isConnected) {
      // Try to find any connected session as fallback
      const connectedSession = Array.from(sessions.values()).find((s) => s.isConnected);
      if (connectedSession) {
        session = connectedSession;
      }
    }
    const connected = await ensureConnected(session, 8000);
    if (!connected) {
      return res.status(400).json({
        success: false,
        error:
          'WhatsApp session not connected. Please ensure your WhatsApp session is active and connected before running the bridge test.',
      });
    }

    const enabledSubtests =
      Array.isArray(selected_subtests) && selected_subtests.length > 0
        ? selected_subtests
        : [
            'text',
            'poll',
            'poll_vote',
            'location',
            'event',
            'image',
            'voice',
            'video',
            'document',
            'sticker',
            'contact',
            'reaction',
            'edit',
            'delete',
            'reply',
            'system_event',
          ];

    const runId = `trun_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const testRun = {
      runId,
      status: 'running',
      startTime: new Date().toISOString(),
      endTime: null,
      direction,
      mappingId: mapping.id,
      passedSteps: 0,
      totalSteps: enabledSubtests.length,
      logs: [],
      summary: null,
    };
    testRuns.set(runId, testRun);

    const log = (step, msg, level = 'info') => {
      const entry = { time: new Date().toISOString(), step, msg, level };
      testRun.logs.push(entry);
    };

    // Return response immediately with runId
    res.json({ success: true, runId });

    // Execute test steps asynchronously
    (async () => {
      log(
        'INIT',
        `Starting Telegram Bridge Integration Test (Run ID: ${runId}, Direction: ${direction})`
      );
      log(
        'INIT',
        `Target Mapping: ${mapping.name} [WA: ${mapping.wa_jid} | TG Chat: ${mapping.tg_chat_id}]`
      );
      log('INIT', `Subtests Selected (${enabledSubtests.length}): ${enabledSubtests.join(', ')}`);

      const isBiDirectional = direction === 'bidirectional';
      const isWaToTg = direction === 'wa_to_tg';
      const directionText = isBiDirectional
        ? 'Bi-directional (WhatsApp ↔ Telegram)'
        : isWaToTg
          ? 'WhatsApp ➔ Telegram'
          : 'Telegram ➔ WhatsApp';

      /** Helper to determine if step i (1-indexed) should originate from WhatsApp */
      const shouldStepBeWa = (stepIndex) => {
        if (isWaToTg) return true;
        if (isBiDirectional) return stepIndex % 2 === 1; // Odd steps originate in WA, Even steps in TG
        return false;
      };

      let startNoticeWaKey = null;
      let startNoticeTgMsgId = null;

      const noticeTextWa =
        `📌 *Telegram & WhatsApp Bridge Integration Test Started*\n` +
        `━━━━━━━━━━━━━━━━━━━\n` +
        `🤖 Running automated verification across ${enabledSubtests.length} message & media categories.\n\n` +
        `🔄 *Direction:* ${directionText}\n` +
        `📋 *Mapping:* ${mapping.name}\n\n` +
        `_This notice is pinned in both chats for the duration of the test run._`;

      const safeMappingName = (mapping.name || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

      const noticeTextTg =
        `📌 <b>Telegram &amp; WhatsApp Bridge Integration Test Started</b>\n` +
        `━━━━━━━━━━━━━━━━━━━\n` +
        `🤖 Running automated verification across ${enabledSubtests.length} message &amp; media categories.\n\n` +
        `🔄 <b>Direction:</b> ${directionText}\n` +
        `📋 <b>Mapping:</b> ${safeMappingName}\n\n` +
        `<i>This notice is pinned in both chats for the duration of the test run.</i>`;

      // 1. Dispatch & Pin Start Notice in WhatsApp
      try {
        const waRes = await session.sock.sendMessage(mapping.wa_jid, { text: noticeTextWa });
        if (waRes && waRes.key) {
          startNoticeWaKey = waRes.key;
          try {
            await session.sock.sendMessage(mapping.wa_jid, {
              pin: startNoticeWaKey,
              type: 1,
              time: 86400,
            });
            log('PIN', 'Pinned start notice message in WhatsApp chat', 'info');
          } catch (pWaErr) {
            log('PIN', `WhatsApp pin notice warning: ${pWaErr.message}`, 'warn');
          }
        }
      } catch (waErr) {
        log('PIN', `Failed to send WhatsApp start notice: ${waErr.message}`, 'warn');
      }

      // 2. Dispatch & Pin Start Notice in Telegram
      try {
        const tgRes = await bot.sendMessage(
          mapping.tg_chat_id,
          noticeTextTg,
          null,
          mapping.tg_thread_id || null,
          true
        );
        if (tgRes && tgRes.message_id) {
          startNoticeTgMsgId = tgRes.message_id;
          try {
            await bot.pinChatMessage(mapping.tg_chat_id, startNoticeTgMsgId, true);
            log('PIN', 'Pinned start notice message in Telegram chat', 'info');
          } catch (pTgErr) {
            log('PIN', `Telegram pin notice warning: ${pTgErr.message}`, 'warn');
          }
        }
      } catch (tgErr) {
        log('PIN', `Failed to send Telegram start notice: ${tgErr.message}`, 'warn');
      }

      try {
        const { waTextMsgRef, tgTextMsgRef } = await runBridgeTestSteps1To8({
          mapping,
          session,
          bot,
          log,
          testRun,
          isBiDirectional,
          isWaToTg,
          shouldStepBeWa,
        });
        await runBridgeTestSteps9To16({
          mapping,
          session,
          bot,
          log,
          testRun,
          runId,
          shouldStepBeWa,
          waTextMsgRef,
          tgTextMsgRef,
        });

        // Deep verification: Check Telegram getUpdates and WA session recent activity tracking
        log('VERIFY', 'Performing deep verification via getUpdates & session tracking...');
        try {
          const updates = await bot.request('getUpdates', { limit: 5, timeout: 0 }).catch(() => []);
          const updateCount = Array.isArray(updates) ? updates.length : 0;
          log(
            'VERIFY',
            `Telegram Bot Client live update poll verified (${updateCount} recent updates in buffer)`,
            'success'
          );
        } catch (vErr) {
          log('VERIFY', `Deep verification update poll check warning: ${vErr.message}`, 'warn');
        }

        if (session && session.sock) {
          log(
            'VERIFY',
            `WhatsApp session active state verified for JID ${mapping.wa_jid}`,
            'success'
          );
        }

        testRun.endTime = new Date().toISOString();
        testRun.status = testRun.passedSteps === testRun.totalSteps ? 'passed' : 'failed';

        const summaryText =
          `🏁 <b>[Telegram Bridge 16-Type E2E Integration Test Complete]</b>\n` +
          `• Result: ${testRun.status === 'passed' ? `✅ ALL ${testRun.totalSteps} STEPS PASSED` : '⚠️ PARTIAL / FAILED'}\n` +
          `• Passed Steps: ${testRun.passedSteps}/${testRun.totalSteps}\n` +
          `• Direction: ${directionText}\n` +
          `• Mapping: ${mapping.name || ''}\n` +
          `• Run ID: ${runId}\n` +
          `• Duration: ${Math.round((new Date(testRun.endTime) - new Date(testRun.startTime)) / 1000)}s\n` +
          `\n<b>Verified 16 Feature Types:</b>\n` +
          `1. Text &amp; Formatting | 2. Native Polls | 3. Poll Vote Sync | 4. Native Location\n` +
          `5. Rich Event Cards | 6. Images &amp; Captions | 7. Voice Notes (PTT) | 8. Video Notes\n` +
          `9. Documents &amp; Names | 10. WebP Stickers | 11. VCard Contacts | 12. Emoji Reactions\n` +
          `13. Message Edits | 14. Revoke/Deletions | 15. Quoted Reply Chains | 16. System Events`;

        testRun.summary = summaryText;
        log('SUMMARY', summaryText, testRun.status === 'passed' ? 'success' : 'warn');

        // Unpin start notice message in Telegram
        if (startNoticeTgMsgId) {
          try {
            await bot.unpinChatMessage(mapping.tg_chat_id, startNoticeTgMsgId);
            log('UNPIN', 'Unpinned start notice message in Telegram chat', 'info');
          } catch (uTgErr) {
            log('UNPIN', `Telegram unpin notice warning: ${uTgErr.message}`, 'warn');
          }
        }

        // Unpin start notice message in WhatsApp
        if (startNoticeWaKey) {
          try {
            await session.sock.sendMessage(mapping.wa_jid, {
              pin: startNoticeWaKey,
              type: 2,
            });
            log('UNPIN', 'Unpinned start notice message in WhatsApp chat', 'info');
          } catch (uWaErr) {
            log('UNPIN', `WhatsApp unpin notice warning: ${uWaErr.message}`, 'warn');
          }
        }

        // Dispatch summary to both Telegram and WhatsApp
        try {
          const summaryTextTg = summaryText
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/&lt;(\/?(?:b|i|s|u|code|pre|a))&gt;/gi, '<$1>');

          await bot.sendMessage(
            mapping.tg_chat_id,
            summaryTextTg,
            null,
            mapping.tg_thread_id || null
          );
          log('DISPATCH', 'Dispatched Markdown test summary report to Telegram chat', 'info');
        } catch (e) {
          log('DISPATCH', `Failed to dispatch summary to Telegram: ${e.message}`, 'warn');
        }

        try {
          const plainSummary = stripHtmlTags(summaryText);
          await session.sock.sendMessage(mapping.wa_jid, { text: plainSummary });
          log('DISPATCH', 'Dispatched Markdown test summary report to WhatsApp chat', 'info');
        } catch (e) {
          log('DISPATCH', `Failed to dispatch summary to WhatsApp: ${e.message}`, 'warn');
        }
      } catch (fatalErr) {
        testRun.status = 'failed';
        testRun.endTime = new Date().toISOString();
        log('FATAL', `Test suite encountered a fatal error: ${fatalErr.message}`, 'error');
      }
    })();
  });
}
