import assert from 'node:assert';
import {
  getDefaultModerationStore,
  getGroupModerationConfig,
  setGroupModerationConfig,
  saveModerationStore,
} from '../../src/whatsapp/moderation/store.js';
import {
  issueUserWarning,
  clearUserWarnings,
  handleModerationMessage,
} from '../../src/whatsapp/moderation/engine.js';

export async function runCoreAndAntispamTests(mockSession) {
  // Test 1: Defaults
  const store = getDefaultModerationStore();
  assert.strictEqual(
    store.global_enabled,
    true,
    'Global moderation engine should be active by default'
  );
  console.log('✅ PASSED: Global moderation engine is active by default');

  const groupConfig = getGroupModerationConfig('1203630123456789@g.us');
  assert.strictEqual(
    groupConfig.enabled,
    false,
    'Group moderation should be disabled by default for unconfigured groups'
  );
  console.log('✅ PASSED: Group moderation is disabled by default for unconfigured groups');

  // Enable for testing
  store.global_enabled = true;
  saveModerationStore(store);

  groupConfig.enabled = true;
  groupConfig.locks.image.enabled = true;
  groupConfig.locks.url.enabled = true;
  groupConfig.blacklist = { enabled: true, words: ['badword', '/spam[0-9]+/'], action: 'delete' };
  groupConfig.warnings.max_warnings = 3;
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  // Test 2: Warnings System
  await issueUserWarning(mockSession, '1203630123456789@g.us', '491761234567', 'Testing warning');
  let updatedConfig = getGroupModerationConfig('1203630123456789@g.us');
  let warns = updatedConfig.warnings.user_warns['491761234567'];
  assert.strictEqual(warns.length, 1, 'Warning count should be 1');
  console.log('✅ PASSED: User warning issued and recorded correctly');

  clearUserWarnings('1203630123456789@g.us', '491761234567');
  updatedConfig = getGroupModerationConfig('1203630123456789@g.us');
  assert.strictEqual(
    (updatedConfig.warnings.user_warns['491761234567'] || []).length,
    0,
    'Warnings cleared'
  );
  console.log('✅ PASSED: User warnings cleared successfully');

  // Test 3: Message Moderation Locks & Blacklist
  const eventLock = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: 'Check out https://spam.com',
    media_type: null,
    raw: { key: { id: 'msg1' } },
  };

  const lockHandled = await handleModerationMessage(mockSession, eventLock);
  assert.strictEqual(lockHandled, true, 'URL lock should handle URL message');
  console.log('✅ PASSED: Content lock correctly detected locked URL');

  groupConfig.locks.contact = { enabled: true };
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  const eventContact = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    media_type: 'contact',
    content: '[Contact: John Doe]',
    raw: { key: { id: 'msgContact' } },
  };
  const contactHandled = await handleModerationMessage(mockSession, eventContact);
  assert.strictEqual(contactHandled, true, 'Contact lock should handle contact card message');
  console.log('✅ PASSED: Content lock correctly detected locked Contact card');

  // Test 5: Auto-Responder Filters & Custom Notes
  groupConfig.filters = [
    { trigger: 'Test', response: 'Auto response works!', is_regex: false, type: 'reply' },
    { trigger: 'WLAN', response: 'WLAN Password is 1234', is_regex: false, type: 'faq' },
  ];
  groupConfig.notes = { info: 'Here is the requested note' };
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  const eventFilter = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: 'Test',
    raw: { key: { id: 'msg3' } },
  };
  const filterHandled = await handleModerationMessage(mockSession, eventFilter);
  assert.strictEqual(filterHandled, true, 'Auto-responder filter should handle trigger word');
  console.log('✅ PASSED: Auto-responder filter correctly matched trigger');

  let sentFaqText = null;
  const mockFaqSession = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (jid, content) => {
        sentFaqText = content?.text;
        return { key: { id: 'faq_test' } };
      },
    },
  };
  const eventFaq = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: 'Wie lautet das WLAN?',
    raw: { key: { id: 'msgFaq' } },
  };
  const faqHandled = await handleModerationMessage(mockFaqSession, eventFaq);
  assert.strictEqual(faqHandled, true, 'FAQ filter should handle trigger word');
  assert(
    sentFaqText.includes('FAQ Hint / Automated Help'),
    'FAQ response should contain FAQ hint header'
  );
  console.log('✅ PASSED: FAQ filter correctly matched trigger and formatted hint header');

  // Verify fromMe loop prevention
  const eventSelfMsg = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: 'Test response containing trigger Test',
    raw: { key: { id: 'msgSelf', fromMe: true } },
  };
  const selfHandled = await handleModerationMessage(mockSession, eventSelfMsg);
  assert.strictEqual(selfHandled, false, 'Self message (fromMe) should be ignored to prevent loop');
  console.log('✅ PASSED: Outgoing bot message (fromMe) correctly ignored to prevent loop');

  const eventNote = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: '#info',
    raw: { key: { id: 'msg4' } },
  };
  const noteHandled = await handleModerationMessage(mockSession, eventNote);
  assert.strictEqual(noteHandled, true, 'Note trigger should handle note request');
  console.log('✅ PASSED: Custom note correctly matched #info trigger');

  // Test 6: Muted Users & Federation Protection
  groupConfig.muted_users = { 491769999999: { until: Date.now() + 60000 } };
  groupConfig.federation_id = 'fed_global_default';
  setGroupModerationConfig('1203630123456789@g.us', groupConfig);

  const eventMuted = {
    sender: '1203630123456789@g.us',
    sender_number: '491769999999',
    content: 'Hello everyone',
    raw: { key: { id: 'msg5' } },
  };
  const mutedHandled = await handleModerationMessage(mockSession, eventMuted);
  assert.strictEqual(mutedHandled, true, 'Muted user message should be suppressed');
  console.log('✅ PASSED: Muted user message correctly suppressed and deleted');

  const eventFedLink = {
    sender: '1203630123456789@g.us',
    sender_number: '491761234567',
    content: 'Join my channel t.me/joinchat/xyz',
    raw: { key: { id: 'msg6' } },
  };
  const fedHandled = await handleModerationMessage(mockSession, eventFedLink);
  assert.strictEqual(fedHandled, true, 'Federation shared blacklist should delete prohibited link');
  console.log('✅ PASSED: Federation shared blacklist pattern correctly deleted');

  // Test 6.5: Anti-Spam Invite Links check (anti_spam_links_enabled)
  await runAntiSpamLinksTests(mockSession);

  return { groupConfig };
}

async function runAntiSpamLinksTests(mockSession) {
  // Use a separate group to avoid federation/mute side-effects
  const antiSpamGroup = '1203630999888@g.us';
  const antiSpamCfg = getGroupModerationConfig(antiSpamGroup);
  antiSpamCfg.enabled = true;
  antiSpamCfg.anti_spam_links_enabled = true;
  antiSpamCfg.federation_id = null; // no federation — test anti_spam_links_enabled path in isolation
  setGroupModerationConfig(antiSpamGroup, antiSpamCfg);

  let antiSpamDeleteCalled;
  let antiSpamReplySent;
  const mockSessionAntiSpam = {
    ...mockSession,
    sock: {
      ...mockSession.sock,
      sendMessage: async (_jid, content) => {
        if (content?.delete) antiSpamDeleteCalled = true;
        if (content?.text) antiSpamReplySent = content.text;
        return { key: { id: 'as_test' } };
      },
    },
  };

  // 6.5a: Telegram link (the main reported bug)
  antiSpamDeleteCalled = false;
  antiSpamReplySent = null;
  const eventTgLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'https://t.me/joinchat/SPAMMER123',
    raw: { key: { id: 'as_tg' } },
  };
  const tgHandled = await handleModerationMessage(mockSessionAntiSpam, eventTgLink);
  assert.strictEqual(tgHandled, true, 'Anti-spam: Telegram invite link should be handled');
  assert.strictEqual(
    antiSpamDeleteCalled,
    true,
    'Anti-spam: Telegram link message should be deleted'
  );
  assert(
    antiSpamReplySent?.includes('Anti-Spam Link'),
    'Anti-spam: reply should mention Anti-Spam Link'
  );
  console.log(
    '✅ PASSED: Anti-spam correctly blocks Telegram invite link (https://t.me/joinchat/...)'
  );

  // 6.5b: WhatsApp group link
  antiSpamDeleteCalled = false;
  const eventWaLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'Join here: https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv',
    raw: { key: { id: 'as_wa' } },
  };
  const waHandled = await handleModerationMessage(mockSessionAntiSpam, eventWaLink);
  assert.strictEqual(waHandled, true, 'Anti-spam: WhatsApp group link should be handled');
  assert.strictEqual(
    antiSpamDeleteCalled,
    true,
    'Anti-spam: WhatsApp group link message should be deleted'
  );
  console.log('✅ PASSED: Anti-spam correctly blocks WhatsApp group invite link');

  // 6.5c: wa.me user link
  antiSpamDeleteCalled = false;
  const eventWaMeLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'https://wa.me/491761234567',
    raw: { key: { id: 'as_wame' } },
  };
  const waMeHandled = await handleModerationMessage(mockSessionAntiSpam, eventWaMeLink);
  assert.strictEqual(waMeHandled, true, 'Anti-spam: wa.me link should be handled');
  assert.strictEqual(
    antiSpamDeleteCalled,
    true,
    'Anti-spam: wa.me link message should be deleted'
  );
  console.log('✅ PASSED: Anti-spam correctly blocks wa.me user link');

  // 6.5c2: Signal invite link
  const eventSignalLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'https://signal.group/#CjQKIG12345',
    raw: { key: { id: 'as_signal' } },
  };
  const signalHandled = await handleModerationMessage(mockSessionAntiSpam, eventSignalLink);
  assert.strictEqual(signalHandled, true, 'Anti-spam: Signal group link should be handled');
  console.log('✅ PASSED: Anti-spam correctly blocks Signal group invite link');

  // 6.5c3: Instagram chat invite link
  const eventIgLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'Join my IG group: https://instagram.com/j/AbCdEfGh123',
    raw: { key: { id: 'as_ig' } },
  };
  const igHandled = await handleModerationMessage(mockSessionAntiSpam, eventIgLink);
  assert.strictEqual(igHandled, true, 'Anti-spam: Instagram group link should be handled');
  console.log('✅ PASSED: Anti-spam correctly blocks Instagram group invite link');

  // 6.5d: Normal message should NOT be blocked
  antiSpamDeleteCalled = false;
  const eventNormal = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    content: 'Hello everyone, how are you?',
    raw: { key: { id: 'as_normal' } },
  };
  await handleModerationMessage(mockSessionAntiSpam, eventNormal);
  assert.strictEqual(
    antiSpamDeleteCalled,
    false,
    'Anti-spam: normal message should NOT be deleted'
  );
  console.log('✅ PASSED: Anti-spam correctly ignores normal messages');

  // 6.5e: Group admin sending a link should NOT be blocked
  antiSpamDeleteCalled = false;
  const eventAdminLink = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: true, // admin bypass
    content: 'https://t.me/joinchat/ADMIN_POSTED_THIS',
    raw: { key: { id: 'as_admin' } },
  };
  await handleModerationMessage(mockSessionAntiSpam, eventAdminLink);
  assert.strictEqual(
    antiSpamDeleteCalled,
    false,
    'Anti-spam: group admin invite link should NOT be deleted'
  );
  console.log('✅ PASSED: Anti-spam correctly bypasses group admins');

  // 6.5e2: Group admin sending a link with notify_bypassed_actions enabled
  antiSpamCfg.antispam.notify_bypassed_actions = true;
  setGroupModerationConfig(antiSpamGroup, antiSpamCfg);
  let notifiedMessage = null;
  const mockSessionNotify = {
    ...mockSessionAntiSpam,
    sock: {
      ...mockSessionAntiSpam.sock,
      sendMessage: async (_jid, content) => {
        if (content?.text) notifiedMessage = content.text;
        return { key: { id: 'notify_test' } };
      },
    },
  };
  await handleModerationMessage(mockSessionNotify, eventAdminLink);
  assert(
    notifiedMessage?.includes('Moderation Bypassed'),
    'Anti-spam: should send notification when admin bypasses moderation with notify_bypassed_actions enabled'
  );
  console.log(
    '✅ PASSED: Anti-spam correctly sends notification when admin bypasses moderation with notify_bypassed_actions enabled'
  );

  // 6.5f: matchedText fallback (link-preview style where text == matchedText)
  antiSpamDeleteCalled = false;
  const eventMatchedText = {
    sender: antiSpamGroup,
    sender_number: '491761234560',
    is_group: true,
    is_group_admin: false,
    // Simulate what events/index.js produces after appending matchedText
    content: 'https://t.me/joinchat/PREVIEW_ONLY',
    raw: { key: { id: 'as_preview' } },
  };
  const previewHandled = await handleModerationMessage(mockSessionAntiSpam, eventMatchedText);
  assert.strictEqual(
    previewHandled,
    true,
    'Anti-spam: link-preview style message should be handled'
  );
  assert.strictEqual(
    antiSpamDeleteCalled,
    true,
    'Anti-spam: link-preview message should be deleted'
  );
  console.log('✅ PASSED: Anti-spam correctly handles link-preview style messages');

  // Cleanup
  antiSpamCfg.anti_spam_links_enabled = false;
  setGroupModerationConfig(antiSpamGroup, antiSpamCfg);
}
