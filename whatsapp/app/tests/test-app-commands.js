import assert from 'node:assert/strict';
import test from 'node:test';
import { handleHaAppCommands } from '../src/whatsapp/events/app_commands.js';
import { sendWelcomeMessage, resetBotOutboundSpamGuard } from '../src/whatsapp/actions.js';

function createMockSession() {
  const sent = [];
  const session = {
    id: 'test-session',
    isConnected: true,
    recentSent: [],
    recentFailures: [],
    statusRateLimit: new Map(),
    unauthorizedWarned: new Set(),
    connectionLogs: [],
    stats: { sent: 1, received: 2, failed: 0, start_time: Date.now() - 5000 },
    sock: {
      sendMessage: async (jid, payload) => {
        sent.push({ jid, payload });
        return { key: { id: `m_${sent.length}` } };
      },
      end: () => {},
    },
  };
  return { session, sent };
}

test('ha-app-help lists general and admin commands with HA App UI wording', async () => {
  resetBotOutboundSpamGuard();
  const { session, sent } = createMockSession();

  await handleHaAppCommands({
    session,
    msg: { key: { fromMe: false } },
    text: 'ha-app-help',
    isGroup: false,
    isGroupAdmin: false,
    isAdminUser: true,
    personJid: '491761234567@s.whatsapp.net',
    senderJid: '491761234567@s.whatsapp.net',
    event: {},
  });

  assert.equal(sent.length, 1);
  const text = sent[0].payload.text;
  assert.ok(text.includes('HA App UI'), 'should use HA App UI wording');
  assert.ok(!text.includes('Addon UI'), 'should not use stale Addon UI wording');
  for (const cmd of [
    'ha-app-ping',
    'ha-app-getid',
    'ha-app-stats',
    'ha-app-welcome',
    'ha-app-sponsor',
    'ha-app-status',
    'ha-app-errors',
    'ha-app-issues',
    'ha-app-diag',
    'ha-app-logs',
    'ha-app-restart',
  ]) {
    assert.ok(text.includes(cmd), `admin help should include ${cmd}`);
  }
});

test('ha-app-help hides admin commands for standard users', async () => {
  resetBotOutboundSpamGuard();
  const { session, sent } = createMockSession();

  await handleHaAppCommands({
    session,
    msg: { key: { fromMe: false } },
    text: 'ha-app-help',
    isGroup: false,
    isGroupAdmin: false,
    isAdminUser: false,
    personJid: '491760000000@s.whatsapp.net',
    senderJid: '491760000000@s.whatsapp.net',
    event: {},
  });

  assert.equal(sent.length, 1);
  const text = sent[0].payload.text;
  assert.ok(text.includes('ha-app-welcome'));
  assert.ok(text.includes('ha-app-sponsor'));
  assert.ok(!text.includes('ha-app-status'));
  assert.ok(!text.includes('ha-app-restart'));
});

test('ha-app-welcome and ha-app-sponsor respond instead of Unknown Command', async () => {
  resetBotOutboundSpamGuard();
  const { session, sent } = createMockSession();

  await handleHaAppCommands({
    session,
    msg: { key: { fromMe: false } },
    text: 'ha-app-welcome',
    isGroup: false,
    isGroupAdmin: false,
    isAdminUser: false,
    personJid: '491760000000@s.whatsapp.net',
    senderJid: '491760000000@s.whatsapp.net',
    event: {},
  });
  await handleHaAppCommands({
    session,
    msg: { key: { fromMe: false } },
    text: 'ha-app-sponsor',
    isGroup: false,
    isGroupAdmin: false,
    isAdminUser: false,
    personJid: '491760000000@s.whatsapp.net',
    senderJid: '491760000000@s.whatsapp.net',
    event: {},
  });

  assert.equal(sent.length, 2);
  assert.ok(sent[0].payload.text.includes('Welcome to the Home Assistant WhatsApp Bridge'));
  assert.ok(
    !sent[0].payload.text.includes('ha-app-status'),
    'standard user welcome must not suggest admin-only status'
  );
  assert.ok(sent[0].payload.text.includes('ha-app-ping'));
  assert.ok(sent[0].payload.text.includes('ha-app-help'));
  assert.ok(sent[1].payload.text.includes('GitHub Sponsors'));
});

test('sendWelcomeMessage gives valid tips for non-admin user', async () => {
  resetBotOutboundSpamGuard();
  const { session, sent } = createMockSession();
  await sendWelcomeMessage(session, '491760000000@s.whatsapp.net');
  assert.equal(sent.length, 1);
  assert.ok(sent[0].payload.text.includes('ha-app-ping'));
  assert.ok(!sent[0].payload.text.includes('ha-app-status'));
});
