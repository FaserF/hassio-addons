/**
 * On-demand wake helper for sleeping local inference workers (e.g. Local Qwen4).
 * Coalesces concurrent wake triggers, polls health until ready, and returns
 * a structured 503 error if wake fails or times out.
 */

let inflightWake = null;

export function isWakeOnDemandModel(modelHint, customModels = []) {
  const hint = String(modelHint ?? '').toLowerCase();
  if (!hint) return false;
  for (const m of customModels) {
    if (!m || typeof m !== 'object') continue;
    const isWake = Boolean(m.wakeOnDemand);
    const id = String(m.name ?? '').replace(/^models\//, '').toLowerCase();
    const ext = String(m.externalModelName ?? '').toLowerCase();
    const display = String(m.displayName ?? '').toLowerCase();
    if (isWake && (hint.includes(id) || (ext && hint.includes(ext)) || (display && hint.includes(display)))) {
      return true;
    }
  }
  return hint.includes('local-qwen') || hint.includes('local/qwen') || hint.includes('local qwen');
}

export function extractModelHintFromRequest(url, bodyText) {
  const parts = [String(url ?? '')];
  if (bodyText) {
    try {
      const parsed = JSON.parse(bodyText);
      if (parsed && typeof parsed === 'object') {
        if (parsed.model) parts.push(String(parsed.model));
        if (parsed.request?.model) parts.push(String(parsed.request.model));
      }
    } catch {
      // Non-JSON body; rely on URL only.
    }
  }
  return parts.join(' ');
}

export function createOnDemandWakeManager({
  wakeUrl = process.env.LOCAL_QWEN_WAKE_URL || '',
  wakeToken = process.env.LOCAL_QWEN_WAKE_TOKEN || '',
  healthUrl = process.env.LOCAL_QWEN_HEALTH_URL || '',
  timeoutMs = Number(process.env.LOCAL_QWEN_WAKE_TIMEOUT_S || 180) * 1000,
  pollIntervalMs = 5000,
  fetchImpl = globalThis.fetch,
  sleepImpl = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  nowImpl = () => Date.now(),
} = {}) {
  const isConfigured = () => Boolean(String(wakeUrl).trim());

  async function checkHealth() {
    const target = String(healthUrl).trim();
    if (!target) return false;
    try {
      const headers = wakeToken ? { Authorization: `Bearer ${wakeToken}` } : {};
      const res = await fetchImpl(target, { method: 'GET', headers, signal: AbortSignal.timeout(4000) });
      return res.ok;
    } catch {
      return false;
    }
  }

  async function runWake() {
    const target = String(wakeUrl).trim();
    if (!target) {
      return {
        ok: false,
        status: 503,
        code: 'local_qwen_unavailable',
        message: 'Local Qwen worker is offline and LOCAL_QWEN_WAKE_URL is not configured.',
      };
    }

    const headers = { 'Content-Type': 'application/json' };
    if (wakeToken) headers.Authorization = `Bearer ${wakeToken}`;

    try {
      const wakeRes = await fetchImpl(target, {
        method: 'POST',
        headers,
        body: JSON.stringify({ reason: 'local_qwen_on_demand' }),
        signal: AbortSignal.timeout(15_000),
      });
      if (!wakeRes.ok) {
        return {
          ok: false,
          status: 503,
          code: 'local_qwen_unavailable',
          message: `Failed to wake local Qwen worker (HTTP ${wakeRes.status}).`,
        };
      }
    } catch (err) {
      return {
        ok: false,
        status: 503,
        code: 'local_qwen_unavailable',
        message: `Failed to trigger wake for local Qwen worker: ${err?.message || err}`,
      };
    }

    if (!String(healthUrl).trim()) {
      return { ok: true, waitedMs: 0 };
    }

    const startedAt = nowImpl();
    const deadline = startedAt + Math.max(pollIntervalMs, timeoutMs);
    while (nowImpl() < deadline) {
      if (await checkHealth()) {
        return { ok: true, waitedMs: nowImpl() - startedAt };
      }
      await sleepImpl(pollIntervalMs);
    }

    return {
      ok: false,
      status: 503,
      code: 'local_qwen_unavailable',
      message: `Local Qwen worker did not become healthy within ${Math.round(timeoutMs / 1000)}s after wake.`,
    };
  }

  async function ensureAwake() {
    if (!inflightWake) {
      inflightWake = runWake().finally(() => {
        inflightWake = null;
      });
    }
    return inflightWake;
  }

  return { isConfigured, checkHealth, ensureAwake };
}
