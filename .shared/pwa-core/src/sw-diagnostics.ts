/**
 * CUSM-derived Service Worker, Cache Storage & Quota Diagnostics utilities.
 */

export interface SwRegistrationInfo {
  scope: string;
  activeState: string;
  hasWaiting: boolean;
  hasInstalling: boolean;
}

export interface CacheBucketInfo {
  name: string;
  entries: number;
}

export interface StorageQuotaInfo {
  usageBytes: number;
  quotaBytes: number;
  percentUsed: number;
  persisted: boolean;
}

export async function inspectServiceWorkers(): Promise<SwRegistrationInfo[]> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return [];
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.map((r) => ({
      scope: r.scope,
      activeState: r.active?.state ?? "none",
      hasWaiting: Boolean(r.waiting),
      hasInstalling: Boolean(r.installing),
    }));
  } catch {
    return [];
  }
}

export async function inspectCaches(): Promise<CacheBucketInfo[]> {
  if (typeof caches === "undefined") return [];
  try {
    const names = await caches.keys();
    return Promise.all(
      names.map(async (name) => {
        const cache = await caches.open(name);
        const keys = await cache.keys();
        return { name, entries: keys.length };
      }),
    );
  } catch {
    return [];
  }
}

export async function clearAllCaches(): Promise<number> {
  if (typeof caches === "undefined") return 0;
  try {
    const names = await caches.keys();
    let deleted = 0;
    for (const name of names) {
      if (await caches.delete(name)) deleted++;
    }
    return deleted;
  } catch {
    return 0;
  }
}

export async function forceSwUpdate(): Promise<boolean> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return false;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    if (regs.length === 0) return false;
    await Promise.all(regs.map((r) => r.update()));
    for (const r of regs) {
      if (r.waiting) r.waiting.postMessage({ type: "SKIP_WAITING" });
    }
    return true;
  } catch {
    return false;
  }
}

export async function getStorageEstimate(): Promise<StorageQuotaInfo> {
  const empty: StorageQuotaInfo = { usageBytes: 0, quotaBytes: 0, percentUsed: 0, persisted: false };
  if (typeof navigator === "undefined" || !navigator.storage?.estimate) return empty;
  try {
    const [est, persisted] = await Promise.all([
      navigator.storage.estimate(),
      navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(false),
    ]);
    const usage = est.usage ?? 0;
    const quota = est.quota ?? 0;
    return {
      usageBytes: usage,
      quotaBytes: quota,
      percentUsed: quota > 0 ? Math.round((usage / quota) * 1000) / 10 : 0,
      persisted,
    };
  } catch {
    return empty;
  }
}
