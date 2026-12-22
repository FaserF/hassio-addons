import {
  getDefaultModerationStore,
  saveModerationStore,
} from '../src/whatsapp/moderation/store.js';
import { runCoreAndAntispamTests } from './moderation/core-and-antispam.js';
import { runParticipantAndIdentityTests } from './moderation/participants-and-identity.js';
import { runCaptchaAndTranslationTests } from './moderation/captcha-and-translation.js';

console.log('\n🧪 Running WhatsApp Moderation Engine Unit Tests\n' + '='.repeat(50));

saveModerationStore(getDefaultModerationStore());

// Mock session object
const mockSession = {
  sock: {
    user: { id: '491761234567@s.whatsapp.net', lid: '100000000000000@lid' },
    sendMessage: async () => ({ key: { id: 'test' } }),
    sendMessageAck: async () => {},
    groupParticipantsUpdate: async () => {},
  },
  stats: { my_number: '491761234567', sent: 0, received: 0, failed: 0 },
  recentSent: [],
  recentReceived: [],
  recentFailures: [],
};

try {
  const { groupConfig } = await runCoreAndAntispamTests(mockSession);
  await runParticipantAndIdentityTests(mockSession, groupConfig);
  await runCaptchaAndTranslationTests(mockSession);

  // Reset store
  saveModerationStore(getDefaultModerationStore());
  console.log('='.repeat(50) + '\n✅ ALL MODERATION TESTS PASSED\n');
} catch (err) {
  console.error('❌ MODERATION TEST FAILED:', err);

  process.exit(1);
}
