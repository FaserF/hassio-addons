import { registry } from '../src/whatsapp/moderation/commands.js';
import { resetBotOutboundSpamGuard } from '../src/whatsapp/actions.js';
import { runRegistryAndCoreTests } from './commands/registry-and-core.js';
import { runExecutionAndGatingTests } from './commands/execution-and-gating.js';

let failed = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failed++;
  } else {
    console.log(`✅ PASSED: ${message}`);
  }
}

async function runTests() {
  console.log('🧪 Running Command Engine Unit Tests (Full Suite)');
  console.log('==================================================');
  resetBotOutboundSpamGuard();

  const mockSession = {
    id: 'default',
    recentFailures: [],
    recentSent: [],
    stats: { sent: 0, failed: 0, received: 0 },
    sock: {
      sendMessage: async () => ({ key: { id: 'test_msg' } }),
    },
  };
  const mockMsg = { key: { remoteJid: '1203630123456789@g.us', id: 'm1' } };

  const { mockSessionHelp } = await runRegistryAndCoreTests({ assert, mockSession, mockMsg });
  await runExecutionAndGatingTests({ assert, mockSession, mockMsg, mockSessionHelp });

  // Count total commands (deduplicated)
  const seen = new Set();
  let totalCommands = 0;
  for (const [, details] of Object.entries(registry.commands)) {
    if (!seen.has(details)) {
      seen.add(details);
      totalCommands++;
    }
  }
  console.log(`\n📊 Total unique commands registered: ${totalCommands}`);

  if (failed > 0) {
    console.log('==================================================');
    console.error(`❌ ${failed} TESTS FAILED`);
    process.exit(1);
  } else {
    console.log('==================================================');
    console.log('✅ ALL COMMAND TESTS PASSED');
  }
}

await runTests();
