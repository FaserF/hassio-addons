import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  normalizeAndSortCatalog,
  sanitizeDisplayName,
} from '../rootfs/usr/local/lib/agy-model-proxy/modelCatalog.mjs';
import {
  createOnDemandWakeManager,
  isWakeOnDemandModel,
} from '../rootfs/usr/local/lib/agy-model-proxy/onDemandWake.mjs';

test('sanitizeDisplayName strips raw backend identifiers', () => {
  assert.equal(
    sanitizeDisplayName('Local Qwen4 (local-qwen4-node1/local:src-iq4_xs:3d3efb3ae8a8)'),
    'Local Qwen4',
  );
  assert.equal(sanitizeDisplayName('AGX Gemini 4 Carbon (Max)'), 'AGX Gemini 4 Carbon (Max)');
  assert.equal(sanitizeDisplayName('OmniRoute Auto Smart'), 'OmniRoute Auto Smart');
});

test('normalizeAndSortCatalog injects quotaInfo and orders native -> agx -> omniroute -> local', () => {
  const payload = {
    models: {
      'gemini-helium': { displayName: 'Gemini Helium', quotaInfo: { remainingFraction: 0.7 } },
      'local-qwen4': {
        displayName: 'Local Qwen4 (local-qwen4-node1/local:src-iq4_xs:3d3efb3ae8a8)',
      },
      'omniroute-auto-fast': { displayName: 'OmniRoute Auto Fast' },
      'agx-gemini-4-carbon-max': { displayName: 'AGX Gemini 4 Carbon (Max)' },
      'omniroute-auto-smart': { displayName: 'OmniRoute Auto Smart' },
    },
    agentModelSorts: [
      {
        groups: [
          {
            modelIds: [
              'gemini-helium',
              'local-qwen4',
              'omniroute-auto-fast',
              'agx-gemini-4-carbon-max',
              'omniroute-auto-smart',
            ],
          },
        ],
      },
    ],
  };

  const out = normalizeAndSortCatalog(payload, [], Date.parse('2026-12-26T00:00:00Z'));

  // Native untouched
  assert.equal(out.models['gemini-helium'].quotaInfo.remainingFraction, 0.7);
  // Custom models get full quotaInfo and clean display names
  assert.equal(out.models['local-qwen4'].quotaInfo.remainingFraction, 1.0);
  assert.equal(out.models['local-qwen4'].displayName, 'Local Qwen4');
  assert.equal(out.models['agx-gemini-4-carbon-max'].quotaInfo.remainingFraction, 1.0);
  assert.equal(out.models['omniroute-auto-smart'].quotaInfo.remainingFraction, 1.0);

  // Exact tier ordering
  assert.deepEqual(out.agentModelSorts[0].groups[0].modelIds, [
    'gemini-helium',
    'agx-gemini-4-carbon-max',
    'omniroute-auto-fast',
    'omniroute-auto-smart',
    'local-qwen4',
  ]);
});

test('isWakeOnDemandModel matches explicit flag and local-qwen heuristic', () => {
  assert.equal(isWakeOnDemandModel('models/local-qwen4', []), true);
  assert.equal(
    isWakeOnDemandModel('custom-worker', [{ name: 'models/custom-worker', wakeOnDemand: true }]),
    true,
  );
  assert.equal(isWakeOnDemandModel('models/agx-gemini-4-carbon-max', []), false);
});

test('createOnDemandWakeManager wakes, polls until healthy, and coalesces concurrent callers', async () => {
  let wakeCalls = 0;
  let healthCalls = 0;
  const manager = createOnDemandWakeManager({
    wakeUrl: 'http://wake.invalid/trigger',
    healthUrl: 'http://worker.invalid/health',
    timeoutMs: 15_000,
    pollIntervalMs: 10,
    sleepImpl: async () => {},
    fetchImpl: async (url) => {
      if (url.includes('/trigger')) {
        wakeCalls += 1;
        return { ok: true, status: 200 };
      }
      healthCalls += 1;
      return { ok: healthCalls >= 2, status: healthCalls >= 2 ? 200 : 503 };
    },
  });

  const [a, b] = await Promise.all([manager.ensureAwake(), manager.ensureAwake()]);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  assert.equal(wakeCalls, 1);
  assert.equal(healthCalls, 2);
});

test('createOnDemandWakeManager returns 503 local_qwen_unavailable on timeout', async () => {
  let clock = 0;
  const manager = createOnDemandWakeManager({
    wakeUrl: 'http://wake.invalid/trigger',
    healthUrl: 'http://worker.invalid/health',
    timeoutMs: 100,
    pollIntervalMs: 50,
    nowImpl: () => clock,
    sleepImpl: async (ms) => {
      clock += ms;
    },
    fetchImpl: async (url) => ({ ok: url.includes('/trigger'), status: url.includes('/trigger') ? 200 : 503 }),
  });

  const res = await manager.ensureAwake();
  assert.equal(res.ok, false);
  assert.equal(res.status, 503);
  assert.equal(res.code, 'local_qwen_unavailable');
});
