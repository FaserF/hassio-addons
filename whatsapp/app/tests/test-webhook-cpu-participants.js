import assert from 'node:assert/strict';
import test from 'node:test';
import { triggerWebhook } from '../src/webhook.js';
import { isSharpSupported } from '../src/utils/cpuGuard.js';
import { normalizeGroupParticipants } from '../src/routes/api/groups.js';

test('webhook retries transient ETIMEDOUT and succeeds on later attempt', async () => {
  let calls = 0;
  const ok = await triggerWebhook(
    { event: 'message' },
    {
      enabled: true,
      url: 'http://127.0.0.1:9999/hook',
      token: 'tok',
      maxRetries: 2,
      backoffBaseMs: 1,
      sender: async () => {
        calls++;
        if (calls < 2) {
          const err = new Error('read ETIMEDOUT');
          err.code = 'ETIMEDOUT';
          throw err;
        }
        return 200;
      },
    }
  );
  assert.equal(ok, true);
  assert.equal(calls, 2);
});

test('webhook gives up cleanly after maxRetries without throwing', async () => {
  let calls = 0;
  const ok = await triggerWebhook(
    { event: 'message' },
    {
      enabled: true,
      url: 'http://127.0.0.1:9999/hook',
      token: 'tok',
      maxRetries: 1,
      backoffBaseMs: 1,
      sender: async () => {
        calls++;
        const err = new Error('read ETIMEDOUT');
        err.code = 'ETIMEDOUT';
        throw err;
      },
    }
  );
  assert.equal(ok, false);
  assert.equal(calls, 2);
});

test('isSharpSupported rejects x86-64 CPUs lacking sse4_2 and honors DISABLE_SHARP', () => {
  const atomCpu = 'processor\t: 0\nflags\t\t: fpu vme de pse tsc msr sse sse2 ssse3\n';
  const modernCpu = 'processor\t: 0\nflags\t\t: fpu vme sse sse2 sse4_1 sse4_2 avx2\n';
  assert.equal(
    isSharpSupported({ arch: 'x64', platform: 'linux', env: {}, cpuInfo: atomCpu }),
    false
  );
  assert.equal(
    isSharpSupported({ arch: 'x64', platform: 'linux', env: {}, cpuInfo: modernCpu }),
    true
  );
  assert.equal(
    isSharpSupported({
      arch: 'x64',
      platform: 'linux',
      env: { DISABLE_SHARP: '1' },
      cpuInfo: modernCpu,
    }),
    false
  );
});

test('normalizeGroupParticipants normalizes jid, lid, phone, and admin flags', () => {
  const out = normalizeGroupParticipants([
    { id: '12345@lid', jid: '49170123456@s.whatsapp.net', admin: 'superadmin' },
    { id: '49170987654@s.whatsapp.net', admin: 'admin' },
    { id: '99999@lid', phoneNumber: '49170000111@s.whatsapp.net' },
  ]);
  assert.equal(out.length, 3);
  assert.deepEqual(out[0], {
    id: '12345@lid',
    jid: '49170123456@s.whatsapp.net',
    lid: '12345@lid',
    phone: '49170123456',
    admin: 'superadmin',
    isAdmin: true,
    isSuperAdmin: true,
  });
  assert.equal(out[1].isAdmin, true);
  assert.equal(out[1].isSuperAdmin, false);
  assert.equal(out[1].phone, '49170987654');
  assert.equal(out[2].phone, '49170000111');
  assert.equal(out[2].isAdmin, false);
});
