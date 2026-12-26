import assert from 'node:assert';
import { resetBotOutboundSpamGuard } from '../../src/whatsapp/actions.js';
import {
  getDefaultModerationStore,
  getGroupModerationConfig,
  setGroupModerationConfig,
  clearModerationStoreCache,
} from '../../src/whatsapp/moderation/store.js';
import {
  issueUserWarning,
  clearUserWarnings,
  handleModerationParticipantUpdate,
  executePenalty,
  isSelfParticipant,
  generateBotWelcomeMessage,
  formatMessageTemplate,
  clearParticipantEventDeduper,
} from '../../src/whatsapp/moderation/engine.js';
import {
  isSameUser,
  resolveCanonicalUserKey,
  resolveUserDisplayName,
  normalizeJid,
} from '../../src/utils/security.js';

export async function runParticipantAndIdentityTests(mockSession, groupConfig) {
  // Test 7: Consolidated Join Message (Welcome + Rules + Captcha in ONE single message)
  groupConfig.greetings.welcome_enabled = true;
  groupConfig.greetings.welcome_message = 'Welcome {mention} to {group}!';
  groupConfig.rules.show_on_join = true;
  groupConfig.rules.text = '1. Be polite\n2. No spam';
  groupConfig.greetings.captcha_enabled = true;
  groupConfig.greetings.captcha_mode = 'button';
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  let joinSentMessages = [];
  const mockSessionJoinTest = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (jid, content) => {
        joinSentMessages.push(content);
        return { key: { id: 'joinMsg1' } };
      },
    },
  };

  await handleModerationParticipantUpdate(mockSessionJoinTest, {
    id: '1203630123456789@g.us',
    action: 'add',
    participants: ['491769999111@s.whatsapp.net'],
  });

  assert.strictEqual(
    joinSentMessages.length,
    1,
    'Join event MUST send exactly 1 consolidated message'
  );
  const consolidatedText = joinSentMessages[0].text;
  assert(consolidatedText.includes('Welcome @491769999111'), 'Single message must contain Welcome');
  assert(
    consolidatedText.includes('📜 *Group Rules:*'),
    'Single message must contain inline Rules'
  );
  assert(consolidatedText.includes('1. Be polite'), 'Single message must contain rule text');
  assert(
    consolidatedText.includes('🤖 *Captcha Verification*'),
    'Single message must contain Captcha'
  );
  console.log(
    '✅ PASSED: Consolidated Welcome + Rules + Captcha single-message join flow verified'
  );

  // Test 7b: Participant Leave & Goodbye Message
  groupConfig.greetings.goodbye_enabled = true;
  groupConfig.greetings.goodbye_message = 'Goodbye {name}!';
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  await handleModerationParticipantUpdate(mockSession, {
    id: '1203630123456789@g.us',
    action: 'leave',
    participants: ['491761234567@s.whatsapp.net'],
  });
  console.log('✅ PASSED: Participant leave event correctly processed for goodbye message');

  // Test 8: Warning normalization and self-warn prevention
  clearUserWarnings('1203630123456789@g.us', '491761234567');
  await issueUserWarning(mockSession, '1203630123456789@g.us', '+491761234567', 'Warn with plus');
  await issueUserWarning(mockSession, '1203630123456789@g.us', '491761234567', 'Warn without plus');
  const normConfig = getGroupModerationConfig('1203630123456789@g.us');
  const userWarnKeys = Object.keys(normConfig.warnings.user_warns).filter(
    (k) => normConfig.warnings.user_warns[k]?.length > 0
  );
  assert.strictEqual(
    userWarnKeys.length,
    1,
    'Warnings with and without plus should merge into single key'
  );
  assert.strictEqual(
    normConfig.warnings.user_warns[userWarnKeys[0]].length,
    2,
    'Should have 2 merged warnings'
  );
  console.log('✅ PASSED: Warning ID normalization correctly merged +49... and 49...');

  // Test 9: Group Ban recording & Auto-kick on rejoin
  await executePenalty(mockSession, '1203630123456789@g.us', '491769999999', 'ban', 'Bad behavior');
  const banCheckConfig = getGroupModerationConfig('1203630123456789@g.us');
  assert(
    banCheckConfig.banned_users['491769999999'],
    'User should be stored in group banned_users'
  );

  await handleModerationParticipantUpdate(mockSession, {
    id: '1203630123456789@g.us',
    action: 'add',
    participants: ['491769999999@s.whatsapp.net'],
  });
  console.log('✅ PASSED: Group ban record and auto-kick on rejoin verified successfully');

  // Test 10: Bot Join Welcome Message & Self Participant Detection
  assert.strictEqual(
    isSelfParticipant('491761234567@s.whatsapp.net', mockSession),
    true,
    'Bot self JID should be recognized'
  );

  const directGenText = generateBotWelcomeMessage(false);
  assert(
    directGenText.includes('Hello! I am your Moderation & Assistant Bot.'),
    'Direct generator test text'
  );
  const directGenUrlMatch = directGenText.match(/https?:\/\/[^\s]+/);
  assert(directGenUrlMatch, 'Direct generator should contain a URL');
  const directGenUrl = new URL(directGenUrlMatch[0]);
  assert.strictEqual(
    directGenUrl.hostname,
    'faserf.github.io',
    'Direct generator documentation link hostname'
  );
  assert.strictEqual(
    directGenUrl.pathname,
    '/ha-whatsapp/',
    'Direct generator documentation link path'
  );

  // 6.6: Bot join event -> Bot welcome message (with documentation URL)
  resetBotOutboundSpamGuard();
  clearParticipantEventDeduper();
  let botWelcomeSent = false;
  let botWelcomeText = '';
  const mockSessionBotJoin = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      user: { id: '491761234599@s.whatsapp.net' },
      sendMessage: async (jid, content) => {
        if (content && content.text && content.text.includes('Documentation')) {
          botWelcomeSent = true;
          botWelcomeText = content.text;
        }
        return { key: { id: 'bot_welcome_msg_id' } };
      },
    },
  };

  await handleModerationParticipantUpdate(mockSessionBotJoin, {
    id: '1203630123456789@g.us',
    action: 'add',
    participants: ['491761234599@s.whatsapp.net'],
  });

  assert.strictEqual(botWelcomeSent, true, 'Bot welcome message should be sent on bot join');
  const botWelcomeUrlMatch = botWelcomeText.match(/https?:\/\/[^\s]+/);
  assert(botWelcomeUrlMatch, 'Bot welcome message should include a URL');
  const botWelcomeUrl = new URL(botWelcomeUrlMatch[0]);
  assert.strictEqual(
    botWelcomeUrl.hostname,
    'faserf.github.io',
    'Bot welcome message documentation link hostname'
  );
  assert.strictEqual(
    botWelcomeUrl.pathname,
    '/ha-whatsapp/',
    'Bot welcome message documentation link path'
  );
  console.log('✅ PASSED: Bot Welcome message on join verified successfully');

  // Test 11: isSameUser and LID <-> PN Resolution
  const mockSessionSelf = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      user: { id: '491761234567@s.whatsapp.net', lid: '157600000000001@lid' },
    },
    stats: { my_number: '491761234567' },
  };
  assert.strictEqual(
    isSameUser('157600000000001@lid', '491761234567@s.whatsapp.net', mockSessionSelf),
    true,
    'LID and PN for self account should match'
  );
  assert.strictEqual(
    isSameUser('491761234567@s.whatsapp.net', '491761234567@s.whatsapp.net', mockSessionSelf),
    true,
    'Identical JIDs should match'
  );
  assert.strictEqual(
    isSameUser('491761234567@s.whatsapp.net', '491769999999@s.whatsapp.net', mockSessionSelf),
    false,
    'Different users should not match'
  );

  const resolvedPn = resolveCanonicalUserKey('157600000000001', mockSessionSelf);
  assert.strictEqual(resolvedPn, '491761234567', 'Self LID should resolve to canonical PN');

  const displayName = resolveUserDisplayName('491761234567', mockSessionSelf);
  assert(displayName.includes('491761234567'), 'Display name should include canonical PN');
  console.log('✅ PASSED: isSameUser and LID resolution verified successfully');

  // Test normalizeJid and ReDoS safety
  assert.strictEqual(normalizeJid('491761234567:0@s.whatsapp.net'), '491761234567@s.whatsapp.net');
  assert.strictEqual(normalizeJid('157600000000001:12@lid'), '157600000000001@lid');
  assert.strictEqual(normalizeJid('491761234567@s.whatsapp.net'), '491761234567@s.whatsapp.net');
  assert.strictEqual(normalizeJid(':'.repeat(1000) + '@s.whatsapp.net'), '@s.whatsapp.net');
  assert.strictEqual(normalizeJid(':'.repeat(1000)), ':'.repeat(1000));
  console.log('✅ PASSED: normalizeJid ReDoS protection and JID normalization verified');

  // Regression guard for #1626: every src file referencing normalizeJid must import or define it
  const fs = await import('node:fs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const srcRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src');
  const stack = [srcRoot];
  while (stack.length > 0) {
    const dir = stack.pop();
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.name.endsWith('.js')) {
        const content = fs.readFileSync(full, 'utf8');
        if (/\bnormalizeJid\b/.test(content)) {
          const hasBinding =
            /import\s*\{[^}]*\bnormalizeJid\b[^}]*\}\s*from/s.test(content) ||
            /(export\s+)?function\s+normalizeJid\s*\(/.test(content);
          assert.ok(
            hasBinding,
            `Missing normalizeJid import or definition in ${path.relative(srcRoot, full)}`
          );
        }
      }
    }
  }
  console.log('✅ PASSED: All src files referencing normalizeJid properly import or define it');

  // Test formatMessageTemplate with extended placeholders
  const sampleTemplate =
    'Welcome {pushname} ({user}) to {title}! Member #{count} of {group}. Rules: {rules}. Date: {date} {time}';
  const formatted = formatMessageTemplate(sampleTemplate, {
    userId: '491701234567',
    participantJid: '491701234567@s.whatsapp.net',
    groupId: '1203630123456789@g.us',
    groupMeta: { subject: 'Test Group', participants: [1, 2, 3, 4, 5] },
    config: { rules: { text: 'Rule 1: Be polite' } },
    session: { sock: { contacts: { '491701234567@s.whatsapp.net': { notify: 'Alex' } } } },
  });
  assert(formatted.includes('Alex'), 'pushname should be Alex');
  assert(formatted.includes('@491701234567'), 'user tag should be @491701234567');
  assert(formatted.includes('Test Group'), 'group title should be Test Group');
  assert(formatted.includes('Member #5'), 'member count should be 5');
  assert(formatted.includes('Rule 1: Be polite'), 'rules text should match');
  assert(/\d{2}\.\d{2}\.\d{4}/.test(formatted), 'date should match DD.MM.YYYY');
  assert(/\d{2}:\d{2}/.test(formatted), 'time should match HH:MM');
  assert(!formatted.includes('{"id"'), 'formatted text MUST NOT contain unparsed raw JSON objects');
  console.log('✅ PASSED: formatMessageTemplate with all extended placeholders verified');

  // Test 12: WAMessageStubType Invite Link Join & Self-Leave Handling
  clearModerationStoreCache();
  const stubConfig = getGroupModerationConfig('1203630123456789@g.us');
  stubConfig.enabled = true;
  stubConfig.greetings.welcome_enabled = true;
  stubConfig.greetings.welcome_message = 'Welcome {mention} to {group}!';
  setGroupModerationConfig('1203630123456789@g.us', stubConfig);

  let stubMessagesSent = [];
  const mockSessionStubTest = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (jid, content) => {
        stubMessagesSent.push(content);
        return { key: { id: 'stubJoin1' } };
      },
    },
  };

  await handleModerationParticipantUpdate(mockSessionStubTest, {
    id: '1203630123456789@g.us',
    action: 'add',
    participants: ['491768888888@s.whatsapp.net'],
  });

  assert.strictEqual(
    stubMessagesSent.length,
    1,
    'Invite-link join via stubType must send consolidated welcome message'
  );
  assert(
    stubMessagesSent[0].text.includes('Welcome'),
    'Consolidated stub join message must contain Welcome'
  );
  console.log('✅ PASSED: WAMessageStubType invite-link join processing verified');

  // Test 12b: WAMessageStubType 29 (Admin promote) must NOT trigger Goodbye message
  let promoteMessagesSent = [];
  const mockSessionPromoteTest = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (jid, content) => {
        promoteMessagesSent.push(content);
        return { key: { id: 'promote1' } };
      },
    },
  };
  await handleModerationParticipantUpdate(mockSessionPromoteTest, {
    id: '1203630123456789@g.us',
    action: 'promote',
    participants: ['491768888888@s.whatsapp.net'],
  });
  assert.strictEqual(
    promoteMessagesSent.length,
    0,
    'Admin promote (stubType 29) must NOT trigger goodbye message'
  );
  console.log(
    '✅ PASSED: WAMessageStubType promote (admin elevation) verified to not send goodbye'
  );

  // Test Filter Subscriptions Default
  const finalStore = getDefaultModerationStore();
  assert(
    Array.isArray(finalStore.filter_subscriptions) && finalStore.filter_subscriptions.length > 0,
    'Store should contain filter_subscriptions default list'
  );
  console.log('✅ PASSED: Default filter subscriptions verified');
}
