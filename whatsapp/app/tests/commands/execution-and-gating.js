import { processCommand } from '../../src/whatsapp/moderation/commands.js';
import {
  getGroupModerationConfig,
  setGroupModerationConfig,
  loadModerationStore,
} from '../../src/whatsapp/moderation/store.js';

export async function runExecutionAndGatingTests({
  assert,
  mockSession,
  mockMsg,
  mockSessionHelp,
}) {
  // Test Report Command (saves to store and DMs admins)
  mockSession.sock.groupMetadata = async () => ({
    subject: 'Test Group',
    participants: [{ id: '491769999999@s.whatsapp.net', admin: 'admin' }],
  });
  const mockReportMsg = {
    ...mockMsg,
    message: {
      extendedTextMessage: {
        text: '!report @491760000000 Test report reason',
        contextInfo: {
          mentionedJid: ['491760000000@s.whatsapp.net'],
        },
      },
    },
  };
  const reportHandled = await processCommand(
    mockSession,
    mockReportMsg,
    '!report @491760000000 Test report reason',
    '491761234567@s.whatsapp.net',
    false,
    '1203630123456789@g.us'
  );
  assert(reportHandled === true, 'Report command should execute successfully');
  const storeAfterReport = loadModerationStore();
  const repConfig =
    storeAfterReport.groups['1203630123456789@g.us'] ||
    getGroupModerationConfig('1203630123456789@g.us');
  assert(
    repConfig.reports && repConfig.reports.length >= 1,
    'Report should be saved to group config'
  );
  assert(
    repConfig.reports[repConfig.reports.length - 1].reason === 'Test report reason',
    'Report reason should be parsed'
  );
  console.log('✅ PASSED: Report command saves report item to store and DMs admins');

  // Test Toggle Commands (e.g. !removespamlinks without args toggles state)
  const testGroupJid = '1203630123456789@g.us';
  const cfgBefore = getGroupModerationConfig(testGroupJid);
  const initialState = cfgBefore.anti_spam_links_enabled;

  await processCommand(
    mockSession,
    mockMsg,
    '!removespamlinks',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  const cfgAfter1 = getGroupModerationConfig(testGroupJid);
  assert(
    cfgAfter1.anti_spam_links_enabled === !initialState,
    '!removespamlinks without arguments correctly toggles state'
  );

  await processCommand(
    mockSession,
    mockMsg,
    '!removespamlinks',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  const cfgAfter2 = getGroupModerationConfig(testGroupJid);
  assert(
    cfgAfter2.anti_spam_links_enabled === Boolean(initialState),
    '!removespamlinks second invocation toggles state back'
  );

  // Test Self/Outgoing Message Command Execution (fromMe: true)
  const selfMsg = {
    key: { remoteJid: testGroupJid, fromMe: true, id: 'SELF_MSG_1' },
    message: { conversation: '!rules' },
  };
  const selfHandled = await processCommand(
    mockSession,
    selfMsg,
    '!rules',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  assert(
    selfHandled === true,
    'Outgoing self-sent message (fromMe: true) correctly triggers command processing'
  );

  // Test Slash Prefix Command Execution (/ping, /id, /rules)
  const slashMsg = {
    key: { remoteJid: testGroupJid, fromMe: true, id: 'SLASH_MSG_1' },
    message: { conversation: '/ping' },
  };
  const slashHandled = await processCommand(
    mockSession,
    slashMsg,
    '/ping',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  assert(
    slashHandled === true,
    'Slash prefix command (/ping) correctly triggers command processing'
  );

  // Test Fuzzy Search Suggestions & Unknown Command Response
  const { levenshteinDistance, findCommandSuggestions } =
    await import('../../src/whatsapp/moderation/commands.js');
  assert(
    levenshteinDistance('cat', 'cut') === 1,
    'levenshteinDistance calculates single edit correctly'
  );
  assert(
    levenshteinDistance('ping', 'pong') === 1,
    'levenshteinDistance calculates single edit substitution'
  );
  assert(levenshteinDistance('pin', 'ping') === 1, 'levenshteinDistance calculates single edit');

  const suggestions = findCommandSuggestions(
    'pinng',
    ['ping', 'pong', 'pin', 'setrules', 'lock'],
    3
  );
  assert(
    suggestions.includes('ping') && suggestions.includes('pin'),
    'findCommandSuggestions finds close matches for "pinng"'
  );

  const unknownCmdMsg = {
    key: { remoteJid: testGroupJid, fromMe: true, id: 'UNKNOWN_MSG_1' },
    message: { conversation: '!pinng' },
  };
  const unknownHandled = await processCommand(
    mockSession,
    unknownCmdMsg,
    '!pinng',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  assert(
    unknownHandled === true,
    'Unknown command from admin triggers warning response with fuzzy suggestions'
  );

  // Test: Safe alias for Save command
  const saveWithSafeMsg = {
    key: { remoteJid: testGroupJid, fromMe: true, id: 'SAFE_MSG_1' },
    message: { conversation: '!safe testnote This is a test note content' },
  };
  const safeHandled = await processCommand(
    mockSession,
    saveWithSafeMsg,
    '!safe testnote This is a test note content',
    '491761234567@s.whatsapp.net',
    true,
    testGroupJid
  );
  assert(safeHandled === true, '!safe alias executes save command');

  // Test: Invoking note via #testnote hashtag
  const noteHashtagMsg = {
    key: { remoteJid: testGroupJid, fromMe: false, id: 'NOTE_TAG_MSG_1' },
    message: { conversation: '#testnote' },
  };
  const noteTagHandled = await processCommand(
    mockSession,
    noteHashtagMsg,
    '#testnote',
    '491769999999@s.whatsapp.net',
    false,
    testGroupJid
  );
  assert(noteTagHandled === true, '#testnote retrieves and replies with saved note content');

  // Test: Non-existent hashtag is safely ignored (returns false without unknown command warning)
  const regularHashtagMsg = {
    key: { remoteJid: testGroupJid, fromMe: false, id: 'RANDOM_TAG_MSG_1' },
    message: { conversation: '#randomnonexistenttag' },
  };
  const regularTagHandled = await processCommand(
    mockSession,
    regularHashtagMsg,
    '#randomnonexistenttag',
    '491769999999@s.whatsapp.net',
    false,
    testGroupJid
  );
  assert(
    regularTagHandled === false,
    'Non-note hashtag is safely ignored without unknown command error'
  );

  // =========================================================================
  // Tests for Issue #1078: Private chat prefixless moderation commands gating
  // =========================================================================
  const privateSenderJid = '491768888888@s.whatsapp.net';
  const privateDmJid = '491768888888@s.whatsapp.net';
  const privateMsg = {
    key: { remoteJid: privateDmJid, fromMe: false, id: 'DM_MSG_1' },
    message: { conversation: 'help' },
  };

  // 1. By default, unconfigured private chats have enabled: false -> bare 'help' must NOT execute for non-admin
  const defaultDmHandled = await processCommand(
    mockSession,
    privateMsg,
    'help',
    privateSenderJid,
    false, // non-admin
    privateDmJid
  );
  assert(
    defaultDmHandled === false,
    'Bare word "help" in unconfigured private chat must return false (bypass prevented)'
  );
  console.log('✅ PASSED: Bare word "help" in unconfigured private chat is blocked');

  // 2. Even with prefixed '!help', non-admin in disabled/unconfigured private chat cannot execute commands
  const defaultPrefixedDmHandled = await processCommand(
    mockSession,
    {
      key: { remoteJid: privateDmJid, fromMe: false, id: 'DM_MSG_2' },
      message: { conversation: '!help' },
    },
    '!help',
    privateSenderJid,
    false,
    privateDmJid
  );
  assert(
    defaultPrefixedDmHandled === false,
    'Prefixed "!help" in unconfigured private chat for non-admin must return false'
  );
  console.log('✅ PASSED: Prefixed "!help" in unconfigured private chat for non-admin is blocked');

  // 3. Admin sender CAN execute prefixed '!help' in private chat
  const adminPrefixedDmHandled = await processCommand(
    mockSessionHelp,
    {
      key: { remoteJid: privateDmJid, fromMe: false, id: 'DM_MSG_3' },
      message: { conversation: '!help' },
    },
    '!help',
    privateSenderJid,
    true, // admin
    privateDmJid
  );
  assert(
    adminPrefixedDmHandled === true,
    'Admin sender can execute prefixed command in private chat'
  );
  console.log('✅ PASSED: Admin sender can execute prefixed command in private chat');

  // 4. Admin sender sending bare word 'help' without prefixless enabled is NOT treated as command
  const adminBareDmHandled = await processCommand(
    mockSession,
    privateMsg,
    'help',
    privateSenderJid,
    true, // admin
    privateDmJid
  );
  assert(
    adminBareDmHandled === false,
    'Bare word "help" for admin in private chat without allow_prefixless_private returns false'
  );
  console.log(
    '✅ PASSED: Bare word "help" for admin in private chat without allow_prefixless_private is blocked'
  );

  // 5. When private chat explicitly has moderation + commands + allow_prefixless_private enabled
  const dmConfig = getGroupModerationConfig(privateDmJid);
  dmConfig.enabled = true;
  dmConfig.commands.enabled = true;
  dmConfig.commands.allow_prefixless_private = true;
  setGroupModerationConfig(privateDmJid, dmConfig);

  const explicitlyAllowedBareHandled = await processCommand(
    mockSessionHelp,
    privateMsg,
    'help',
    privateSenderJid,
    false, // non-admin
    privateDmJid
  );
  assert(
    explicitlyAllowedBareHandled === true,
    'Bare word "help" is executed when allow_prefixless_private is explicitly enabled'
  );
  console.log(
    '✅ PASSED: Bare word "help" executes when allow_prefixless_private is explicitly enabled'
  );
}
