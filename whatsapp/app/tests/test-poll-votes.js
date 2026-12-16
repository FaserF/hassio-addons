import assert from 'assert';
import crypto from 'crypto';
import { getAggregateVotesInPollMessage } from '@whiskeysockets/baileys';

console.log('Testing poll vote Uint8Array hex hash resolution...');

const pollMessage = {
  pollCreationMessage: {
    name: 'Test Poll',
    options: [{ optionName: 'Test A' }, { optionName: 'Test B' }],
  },
};

const hashA = new Uint8Array(
  crypto.createHash('sha256').update(Buffer.from('Test A')).digest()
);
const hashB = new Uint8Array(
  crypto.createHash('sha256').update(Buffer.from('Test B')).digest()
);

const agg = getAggregateVotesInPollMessage({
  message: pollMessage,
  pollUpdates: [
    {
      pollUpdateMessageKey: { remoteJid: '12345@g.us', participant: '999@lid' },
      vote: { selectedOptions: [hashA] },
    },
    {
      pollUpdateMessageKey: { remoteJid: '12345@g.us', participant: '888@lid' },
      vote: { selectedOptions: [hashB] },
    },
  ],
});

const selected = agg.filter((v) => v.voters.length > 0).map((v) => v.name);
assert.deepStrictEqual(selected, ['Test A', 'Test B']);
assert(!selected.includes('Unknown'), 'Poll votes must not resolve to Unknown');

console.log('✅ Poll vote hex hash resolution tests passed!');
