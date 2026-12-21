import { getGroupModerationConfig } from '../../../whatsapp/moderation/store.js';
import { sessions } from '../../../session.js';
import { logger } from '../../../logger.js';
import { reply } from '../../../whatsapp/actions.js';
import { SUBTEST_MAP, buildAutoTestSuites } from './autotestSuites.js';
import { executeAutoTestCase } from './autotestRunner.js';

// POST /api/moderation/autotest — Autonomous auto-test execution
export async function handleAutoTest(req, res) {
  try {
    const {
      group_id,
      target_user,
      safe_only = true,
      delay_ms = 500,
      selected_category = 'all',
      selected_subtests = [],
    } = req.body || {};

    if (!group_id) {
      return res.status(400).json({ success: false, error: 'Missing group_id parameter' });
    }

    const session = Array.from(sessions.values()).find((s) => s.isConnected);
    if (!session) {
      return res
        .status(400)
        .json({ success: false, error: 'No active WhatsApp session connected' });
    }

    const config = getGroupModerationConfig(group_id);
    const prefix = config.commands?.prefix || '!';
    let delay = 500;
    const parsedReqDelay = parseInt(delay_ms, 10);
    if (Number.isInteger(parsedReqDelay) && parsedReqDelay >= 50 && parsedReqDelay <= 2000) {
      delay = parsedReqDelay;
    }
    const isSafeOnly = Boolean(safe_only);

    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    if (typeof res.flushHeaders === 'function') {
      res.flushHeaders();
    }

    const sendEvent = (obj) => {
      res.write(JSON.stringify(obj) + '\n');
      if (typeof res.flush === 'function') {
        res.flush();
      }
    };

    const botUserId = session.sock?.user?.id
      ? session.sock.user.id.split('@')[0].split(':')[0]
      : 'bot';

    const allTestSuites = buildAutoTestSuites(prefix);

    let targetDigits = (target_user || '').trim().replace(/\D/g, '');

    if (!targetDigits && group_id && session.sock) {
      try {
        const metadata = await session.sock.groupMetadata(group_id);
        const botJidRaw = session.sock?.user?.id || '';
        const cleanBotId = botJidRaw ? botJidRaw.split('@')[0].split(':')[0] : '';
        const realMember = (metadata.participants || []).find((p) => {
          const cleanPId = p.id.split('@')[0].split(':')[0];
          return cleanPId !== cleanBotId;
        });
        if (realMember) {
          targetDigits = realMember.id.split('@')[0].split(':')[0];
        }
      } catch (_e) {}
    }

    const effectiveTargetDigits = targetDigits || '491761234567';
    const effectiveTargetJid = `${effectiveTargetDigits}@s.whatsapp.net`;
    const effectiveTargetMention = `@${effectiveTargetDigits}`;

    let selectedSuites = allTestSuites;
    if (Array.isArray(selected_subtests) && selected_subtests.length > 0) {
      const allowedIds = selected_subtests.map((st) => SUBTEST_MAP[st] || st);
      selectedSuites = allTestSuites.filter((s) => allowedIds.includes(s.id));
    } else if (selected_category && selected_category !== 'all') {
      selectedSuites = allTestSuites.filter(
        (s) => s.id === selected_category || s.category.toLowerCase().includes(selected_category)
      );
    }

    let totalSteps = 0;
    for (const s of selectedSuites) totalSteps += s.tests.length;

    sendEvent({
      type: 'log',
      level: 'info',
      message: `🚀 Starting Comprehensive Moderation Auto-Test Suite (${selectedSuites.length} categories, ${totalSteps} tests, Target User: ${effectiveTargetMention}, Safe-Only: ${isSafeOnly})...`,
    });

    const results = [];
    const categoryStats = {};
    const startTime = Date.now();
    let currentStep = 0;

    // Helper mock raw message builder
    const createMockMsg = (
      text,
      mentions = [],
      quotedParticipant = null,
      extraMsgPayload = {}
    ) => ({
      key: {
        remoteJid: group_id,
        fromMe: false,
        id: `TEST_MSG_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        participant: quotedParticipant || `${botUserId}@s.whatsapp.net`,
      },
      message: {
        conversation: typeof text === 'string' ? text : undefined,
        extendedTextMessage:
          typeof text === 'string' && (mentions.length > 0 || quotedParticipant)
            ? {
                text,
                contextInfo: {
                  mentionedJid: mentions,
                  participant: quotedParticipant || undefined,
                },
              }
            : undefined,
        ...extraMsgPayload,
      },
    });

    let startNoticeMsgKey = null;
    const startNoticeText =
      `📌 *Autonomous Moderation Integration Test Started*\n` +
      `━━━━━━━━━━━━━━━━━━━\n` +
      `🤖 The system is running automated verification tests across selected moderation modules.\n\n` +
      `👤 *Target Member:* ${effectiveTargetMention}\n` +
      `🛡️ *Mode:* ${isSafeOnly ? 'Safe-Only (No destructive actions)' : 'Full Suite ⚡'}\n` +
      `⏱️ *Total Tests:* ${totalSteps} scenarios\n\n` +
      `_This notice is pinned for the duration of the test run._`;

    try {
      const startMsg = await reply(session, group_id, { text: startNoticeText }, null, {
        skipSpamGuard: true,
      });
      if (startMsg && startMsg.key) {
        startNoticeMsgKey = startMsg.key;
        try {
          await session.sock.sendMessage(group_id, {
            pin: startNoticeMsgKey,
            type: 1,
            time: 86400,
          });
        } catch (pinErr) {
          logger.debug({ error: pinErr.message }, 'Failed to pin start notice message');
        }
      }
    } catch (e) {
      logger.warn({ error: e.message }, 'Failed to send start notice to group');
    }

    const runnerCtx = {
      session,
      group_id,
      botUserId,
      config,
      isSafeOnly,
      effectiveTargetDigits,
      effectiveTargetJid,
      effectiveTargetMention,
      createMockMsg,
    };

    for (const suite of selectedSuites) {
      sendEvent({
        type: 'log',
        level: 'category_start',
        category: suite.category,
        message: `═════════════════════════════════════════════\n📂 Category: ${suite.category}`,
      });

      categoryStats[suite.category] = { total: suite.tests.length, passed: 0, failed: 0 };

      for (const testItem of suite.tests) {
        currentStep++;
        const testStartTime = Date.now();
        if (currentStep > 1) {
          const stepDelayMs = Math.min(Math.max(50, Number(delay) || 500), 2000);
          await new Promise((r) => setTimeout(r, stepDelayMs));
        }

        const { status, details } = await executeAutoTestCase(testItem, runnerCtx);

        const testDuration = Date.now() - testStartTime;
        const resItem = {
          step: currentStep,
          total: totalSteps,
          category: suite.category,
          command: testItem.name,
          status,
          details,
          duration_ms: testDuration,
          timestamp: new Date().toISOString(),
        };

        results.push(resItem);
        if (status === 'PASSED') {
          categoryStats[suite.category].passed++;
        } else {
          categoryStats[suite.category].failed++;
        }

        sendEvent({
          type: 'progress',
          step: currentStep,
          total: totalSteps,
          category: suite.category,
          command: testItem.name,
          status,
          details,
          duration_ms: testDuration,
          timestamp: resItem.timestamp,
        });
      }
    }

    const totalDuration = Date.now() - startTime;
    const totalPassed = results.filter((r) => r.status === 'PASSED').length;
    const totalFailed = results.filter((r) => r.status === 'FAILED').length;

    let summaryMarkdown = `🧪 *Moderation Comprehensive Auto-Test Report*\n`;
    summaryMarkdown += `━━━━━━━━━━━━━━━━━━━\n`;
    summaryMarkdown += `📊 *Summary:*\n`;
    summaryMarkdown += `• *Total Tested:* ${results.length}\n`;
    summaryMarkdown += `• *Passed:* ${totalPassed} ✅\n`;
    summaryMarkdown += `• *Failed:* ${totalFailed} ❌\n`;
    summaryMarkdown += `• *Mode:* ${isSafeOnly ? 'Safe-Only 🛡️ (Programmatic Engine Verification — no live chat changes)' : 'Full Suite ⚡ (Live Chat Execution)'}\n`;
    summaryMarkdown += `• *Duration:* ${(totalDuration / 1000).toFixed(2)}s\n\n`;
    summaryMarkdown += `📁 *Category Breakdown:*\n`;

    for (const [catName, stats] of Object.entries(categoryStats)) {
      const badge = stats.failed === 0 ? '✅' : '❌';
      summaryMarkdown += `• *${catName}:* ${stats.passed}/${stats.total} PASSED ${badge}\n`;
    }

    summaryMarkdown += `\n📋 *Detailed Test Log:*\n`;
    for (const r of results) {
      const execTag = isSafeOnly ? '⚙️ Engine Verified' : '⚡ Live Executed';
      summaryMarkdown += `• [${r.category.split('.')[0]}] \`${r.command}\`: ${r.status === 'PASSED' ? `PASSED (${execTag}) ✅` : 'FAILED ❌ (' + r.details + ')'}\n`;
    }

    summaryMarkdown += `━━━━━━━━━━━━━━━━━━━\n`;
    summaryMarkdown += `🤖 *Auto-Test Verification Complete*`;

    if (startNoticeMsgKey) {
      try {
        await session.sock.sendMessage(group_id, {
          pin: startNoticeMsgKey,
          type: 2,
        });
      } catch (unpinErr) {
        logger.debug({ error: unpinErr.message }, 'Failed to unpin start notice message');
      }
    }

    try {
      await session.sock.sendMessage(
        group_id,
        { text: summaryMarkdown },
        { skipSpamGuard: true }
      );
      sendEvent({
        type: 'log',
        level: 'info',
        message: '📩 Automatic Markdown summary report dispatched to WhatsApp group!',
      });
    } catch (sendErr) {
      logger.warn(
        { error: sendErr.message, group_id },
        'Failed to send auto-test summary to group'
      );
    }

    const finalData = {
      total: results.length,
      passed: totalPassed,
      failed: totalFailed,
      duration_ms: totalDuration,
      categoryStats,
      results,
      summary: summaryMarkdown,
    };

    sendEvent({
      type: 'complete',
      summary: summaryMarkdown,
      data: finalData,
    });

    res.end();
  } catch (err) {
    logger.error({ error: err.message, stack: err.stack }, 'Error in /api/moderation/autotest');
    if (!res.headersSent) {
      res.status(500).json({ success: false, error: err.message });
    } else {
      res.write(
        JSON.stringify({
          type: 'log',
          level: 'error',
          message: `❌ Server Error: ${err.message}`,
        }) + '\n'
      );
      res.end();
    }
  }
}
