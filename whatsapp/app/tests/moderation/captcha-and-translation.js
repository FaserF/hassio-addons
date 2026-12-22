import assert from 'node:assert';
import {
  getDefaultModerationStore,
  getGroupModerationConfig,
  setGroupModerationConfig,
} from '../../src/whatsapp/moderation/store.js';
import {
  handleModerationMessage,
  handleModerationParticipantUpdate,
  cleanCaptchaInput,
  findPendingCaptcha,
} from '../../src/whatsapp/moderation/engine.js';

export async function runCaptchaAndTranslationTests(mockSession) {
  // Test 13: Captcha normalization and formatting flexibility (*Code*, 'Code', "Code", etc.)
  assert.strictEqual(cleanCaptchaInput('NWLWR'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('*NWLWR*'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput("'NWLWR'"), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('"NWLWR"'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('`NWLWR`'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('_NWLWR_'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('👉 NWLWR'), 'nwlwr');
  assert.strictEqual(cleanCaptchaInput('*NWLWR* '), 'nwlwr');

  // Test Captcha verification matching in handleModerationMessage
  const captchaGroupConfig = getGroupModerationConfig('1203630999999999@g.us');
  captchaGroupConfig.enabled = true;
  captchaGroupConfig.greetings.captcha_enabled = true;
  captchaGroupConfig.greetings.captcha_mode = 'text';
  setGroupModerationConfig('1203630999999999@g.us', captchaGroupConfig);

  let captchaReplies = [];
  const mockSessionCaptchaTest = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (jid, content) => {
        captchaReplies.push(content);
        return { key: { id: 'captchaReply' } };
      },
    },
  };

  // Add participant to trigger pending captcha
  await handleModerationParticipantUpdate(mockSessionCaptchaTest, {
    id: '1203630999999999@g.us',
    action: 'add',
    participants: ['4917611111111@s.whatsapp.net'],
  });

  // Verify pending captcha exists
  const pendingCap = findPendingCaptcha(
    '1203630999999999@g.us',
    '4917611111111',
    mockSessionCaptchaTest
  );
  assert(pendingCap, 'Pending captcha entry should exist after participant update');
  const actualCode = pendingCap.captchaObj.answer;

  // Test wrong code -> sends invalid code feedback
  captchaReplies = [];
  const wrongHandled = await handleModerationMessage(mockSessionCaptchaTest, {
    sender: '1203630999999999@g.us',
    sender_number: '4917611111111',
    content: 'WRONGCODE',
    raw: { key: { id: 'msgWrong' } },
  });
  assert.strictEqual(wrongHandled, true, 'Wrong code should be handled');
  const wrongTextReply = captchaReplies.find((r) => r.text);
  assert(
    wrongTextReply?.text.includes('Captcha Verification Pending') ||
      wrongTextReply?.text.includes('security code'),
    'Wrong code must delete message and send verification reminder'
  );

  // Test formatted correct code (e.g. *CODE*) -> successfully verifies captcha
  captchaReplies = [];
  const validHandled = await handleModerationMessage(mockSessionCaptchaTest, {
    sender: '1203630999999999@g.us',
    sender_number: '4917611111111',
    content: `*${actualCode}*`,
    raw: { key: { id: 'msgValid' } },
  });
  assert.strictEqual(validHandled, true, 'Formatted code must be recognized as valid');
  const validTextReply = captchaReplies.find((r) => r.text);
  assert(
    validTextReply?.text.toLowerCase().includes('verified'),
    'Correct code must reply with a verified confirmation'
  );
  const pendingCapAfter = findPendingCaptcha(
    '1203630999999999@g.us',
    '4917611111111',
    mockSessionCaptchaTest
  );
  assert.strictEqual(pendingCapAfter, null, 'Pending captcha should be cleared after valid code');

  console.log(
    '✅ PASSED: Captcha formatting flexibility (*Code*, \'Code\', "Code", etc.) and feedback verified'
  );

  // Test 14: Auto-translation should ignore synthetic messages (location, contact, poll shares)
  const translationGroupConfig = {
    ...(getDefaultModerationStore().groups['default'] || {}),
    enabled: true,
    translation: {
      enabled: true,
      target_lang: 'en',
      provider: 'auto',
    },
  };
  setGroupModerationConfig('1203630777777777@g.us', translationGroupConfig);
  let translationSent = false;
  const mockSessionTransTest = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async () => {
        translationSent = true;
        return { key: { id: 'trans1' } };
      },
    },
  };

  await handleModerationMessage(mockSessionTransTest, {
    sender: '1203630777777777@g.us',
    sender_number: '4917622222222',
    content: '📍 [Location Share: Müller Bakery]',
    media_type: 'location',
    raw: { key: { id: 'locMsg1' } },
  });
  assert.strictEqual(translationSent, false, 'Location share should not be translated');

  await handleModerationMessage(mockSessionTransTest, {
    sender: '1203630777777777@g.us',
    sender_number: '4917622222222',
    content: '👤 [Contact: John Doe (+123456789)]',
    media_type: 'contact',
    raw: { key: { id: 'contactMsg1' } },
  });
  assert.strictEqual(translationSent, false, 'Contact card share should not be translated');

  console.log(
    '✅ PASSED: Synthetic messages (location/contact/poll) are skipped by auto-translation'
  );

  // Test 14: Captcha retry limit (3 failed attempts triggers kick)
  const captchaRetryGroupId = '1203630888888888@g.us';
  const retryGroupConfig = {
    ...getDefaultModerationStore().groups['default'],
    enabled: true,
    greetings: {
      welcome_enabled: true,
      captcha_enabled: true,
      captcha_mode: 'code',
      captcha_timeout_seconds: 60,
    },
  };
  setGroupModerationConfig(captchaRetryGroupId, retryGroupConfig);

  let kickExecuted = false;
  const mockRetrySession = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      groupParticipantsUpdate: async (gId, participants, action) => {
        if (action === 'remove') kickExecuted = true;
      },
    },
  };

  // Add pending captcha challenge
  const { pendingCaptchas } = await import('../../src/whatsapp/moderation/engine/captcha.js');
  pendingCaptchas.set(`${captchaRetryGroupId}:4917633333333`, {
    answer: 'SECRET',
    mode: 'code',
    timestamp: Date.now(),
    delivered: true,
    attempts: 0,
  });

  // Attempt 1: wrong code
  await handleModerationMessage(mockRetrySession, {
    sender: captchaRetryGroupId,
    sender_number: '4917633333333',
    content: 'WRONG1',
    raw: { key: { id: 'cMsg1' } },
  });
  assert.strictEqual(kickExecuted, false, 'First failed captcha attempt should not kick user');

  // Attempt 2: wrong code
  await handleModerationMessage(mockRetrySession, {
    sender: captchaRetryGroupId,
    sender_number: '4917633333333',
    content: 'WRONG2',
    raw: { key: { id: 'cMsg2' } },
  });
  assert.strictEqual(kickExecuted, false, 'Second failed captcha attempt should not kick user');

  // Attempt 3: wrong code -> triggers kick
  await handleModerationMessage(mockRetrySession, {
    sender: captchaRetryGroupId,
    sender_number: '4917633333333',
    content: 'WRONG3',
    raw: { key: { id: 'cMsg3' } },
  });
  assert.strictEqual(kickExecuted, true, 'Third failed captcha attempt must trigger kick penalty');
  console.log('✅ PASSED: Captcha retry limit correctly kicks user after 3 failed attempts');

  // Test: Captcha persistence and restart restoration
  const { savePendingCaptcha, restorePendingCaptchas, clearPendingCaptcha, isUserVerified } =
    await import('../../src/whatsapp/moderation/engine/captcha.js');
  const restartGroupId = '1203630999999999@g.us';
  const restartUserId = '4917644444444';

  savePendingCaptcha(restartGroupId, restartUserId, {
    participantJid: `${restartUserId}@s.whatsapp.net`,
    answer: '42',
    mode: 'math',
    timestamp: Date.now(),
    timeoutSec: 120,
    expiresAt: Date.now() + 120000,
  });

  // Clear in-memory state simulating server restart
  pendingCaptchas.clear();
  assert.strictEqual(pendingCaptchas.size, 0, 'In-memory captchas cleared on simulated restart');

  // Restore captchas from disk
  restorePendingCaptchas(mockSession);
  const restoredEntry = pendingCaptchas.get(`${restartGroupId}:${restartUserId}`);
  assert.ok(restoredEntry, 'Pending captcha must be restored into memory after restart');
  assert.strictEqual(restoredEntry.answer, '42', 'Restored captcha answer matches saved data');

  // Verify that user can solve the captcha after restart
  await handleModerationMessage(mockSession, {
    sender: restartGroupId,
    sender_number: restartUserId,
    content: '42',
    raw: { key: { id: 'restoredMsg1' } },
  });
  assert.strictEqual(
    isUserVerified(restartGroupId, restartUserId, mockSession),
    true,
    'User must be verified after solving restored captcha'
  );
  clearPendingCaptcha(restartGroupId, restartUserId, mockSession);
  console.log('✅ PASSED: Captcha persists across server restart and user can verify successfully');

  // Test: Auto-translation exclusion for bot's own messages, poll updates and diagnostic tests
  const transGroupId = '1203630888888888@g.us';
  setGroupModerationConfig(transGroupId, {
    ...getDefaultModerationStore().groups['default'],
    enabled: true,
    translation: {
      enabled: true,
      target_lang: 'en',
      provider: 'google',
    },
  });

  let transSent = false;
  const mockTransSession = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (gId, msgObj) => {
        if (msgObj?.text && msgObj.text.includes('Automatische Übersetzung')) {
          transSent = true;
        }
      },
    },
  };

  // 1. Poll vote update message must NOT trigger auto-translation
  await handleModerationMessage(mockTransSession, {
    sender: transGroupId,
    sender_number: '491761111111',
    content:
      '📊 [Poll Votes Update: 🧪 Diagnostic Test [4/7]: Interactive Poll Choice]\n🗳️ Voice: Option 2 (Pass)',
    type: 'poll_update',
    media_type: 'poll_update',
    raw: { key: { id: 'pollUpMsg1', fromMe: false } },
  });
  assert.strictEqual(transSent, false, 'Poll vote update message must never be auto-translated');

  // 2. Bot self-message (fromMe: true) must NOT trigger auto-translation
  await handleModerationMessage(mockTransSession, {
    sender: transGroupId,
    sender_number: '491761234567',
    content: '🧪 *Diagnostic Test [1/7]*: Text message works! ✅',
    from_me: true,
    raw: { key: { id: 'diagMsg1', fromMe: true } },
  });
  assert.strictEqual(
    transSent,
    false,
    'Bot own messages (fromMe: true) must never be auto-translated'
  );

  // 3. Bot commands (!help, /status) must NOT trigger auto-translation
  await handleModerationMessage(mockTransSession, {
    sender: transGroupId,
    sender_number: '491761111111',
    content: '!help',
    raw: { key: { id: 'cmdMsg1', fromMe: false } },
  });
  assert.strictEqual(transSent, false, 'Bot commands must never be auto-translated');
  console.log(
    '✅ PASSED: Auto-translation safely ignores bot messages, poll updates, and diagnostics'
  );
}
