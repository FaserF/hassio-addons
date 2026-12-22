/**
 * Framework-agnostic persistent Offline Mutation Queue (ported & generalized from CUSM).
 * Survives tab closes & refreshes via localStorage, with exponential backoff,
 * fail-fast on network/502/503/504, auto-discard on unrecoverable 4xx, and expiry events.
 */

export interface QueuedMutation {
  id: string;
  url: string;
  method: "POST" | "PUT" | "PATCH" | "DELETE";
  data?: unknown;
  params?: Record<string, string | number | boolean | null | undefined>;
  headers?: Record<string, string>;
  timestamp: number;
  lastAttempt?: number;
  retries: number;
  extendedRetention: boolean;
  prompted?: boolean;
}

export interface OfflineQueueOptions {
  appId?: string;
  maxItems?: number;
  maxRetentionMs?: number;
  baseBackoffMs?: number;
  maxBackoffMs?: number;
  decisionCooldownMs?: number;
  excludePatterns?: Array<string | RegExp>;
}

export interface FlushResult {
  total: number;
  succeeded: number;
  discarded: number;
  deferred: number;
  abortedOffline: boolean;
}

export type MutationExecutor = (action: QueuedMutation) => Promise<Response | { status?: number; ok?: boolean } | void>;

const DEFAULT_EXCLUDES: Array<string | RegExp> = [
  "/auth/",
  "/health",
  "logs/client",
  "telemetry",
];

function createUuid(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `faserf-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function dispatch(name: string, detail: unknown): void {
  if (typeof globalThis.window?.dispatchEvent === "function" && typeof CustomEvent === "function") {
    globalThis.window.dispatchEvent(new CustomEvent(name, { detail }));
  }
}

export class OfflineMutationQueue {
  readonly storageKey: string;
  private readonly maxItems: number;
  private readonly maxRetentionMs: number;
  private readonly baseBackoffMs: number;
  private readonly maxBackoffMs: number;
  private readonly decisionCooldownMs: number;
  private readonly excludePatterns: Array<string | RegExp>;
  private isFlushing = false;
  private lastDecision: "keep" | "discard" | null = null;
  private lastDecisionTime = 0;

  constructor(options: OfflineQueueOptions = {}) {
    const appId = options.appId || "default";
    this.storageKey = `faserf_offline_queue:${appId}`;
    this.maxItems = options.maxItems ?? 50;
    this.maxRetentionMs = options.maxRetentionMs ?? 5 * 60 * 1000;
    this.baseBackoffMs = options.baseBackoffMs ?? 5_000;
    this.maxBackoffMs = options.maxBackoffMs ?? 5 * 60 * 1000;
    this.decisionCooldownMs = options.decisionCooldownMs ?? 2 * 60 * 1000;
    this.excludePatterns = options.excludePatterns ?? DEFAULT_EXCLUDES;
  }

  private read(): QueuedMutation[] {
    try {
      const raw = globalThis.localStorage?.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as QueuedMutation[]) : [];
    } catch {
      return [];
    }
  }

  private write(items: QueuedMutation[]): void {
    try {
      globalThis.localStorage?.setItem(this.storageKey, JSON.stringify(items));
    } catch {
      // Storage unavailable or quota exceeded
    }
  }

  getAll(): QueuedMutation[] {
    return this.read();
  }

  count(): number {
    return this.read().length;
  }

  enqueue(input: {
    url: string;
    method: string;
    data?: unknown;
    params?: Record<string, string | number | boolean | null | undefined>;
    headers?: Record<string, string>;
    silent?: boolean;
    isRetry?: boolean;
  }): string | null {
    const method = input.method.toUpperCase();
    if (method !== "POST" && method !== "PUT" && method !== "PATCH" && method !== "DELETE") {
      return null;
    }
    if (input.silent || input.isRetry) return null;
    if (this.excludePatterns.some((pat) => (typeof pat === "string" ? input.url.includes(pat) : pat.test(input.url)))) {
      return null;
    }

    const queue = this.read();
    if (queue.length >= this.maxItems) {
      return null;
    }

    let safeData = input.data;
    if (typeof safeData === "string") {
      try {
        safeData = JSON.parse(safeData);
      } catch {
        // Keep raw payload string
      }
    }

    const action: QueuedMutation = {
      id: createUuid(),
      url: input.url,
      method,
      data: safeData,
      params: input.params,
      headers: input.headers,
      timestamp: Date.now(),
      retries: 0,
      extendedRetention: false,
    };

    queue.push(action);
    this.write(queue);
    dispatch("faserf:offline-queue-updated", { count: queue.length, storageKey: this.storageKey });
    return action.id;
  }

  remove(id: string): void {
    const next = this.read().filter((a) => a.id !== id);
    this.write(next);
    dispatch("faserf:offline-queue-updated", { count: next.length, storageKey: this.storageKey });
  }

  clear(): void {
    this.write([]);
    dispatch("faserf:offline-queue-updated", { count: 0, storageKey: this.storageKey });
  }

  extendRetention(id: string): void {
    const queue = this.read();
    const target = queue.find((a) => a.id === id);
    if (target) {
      target.extendedRetention = true;
      this.write(queue);
    }
  }

  incrementRetry(id: string, now = Date.now()): void {
    const queue = this.read();
    const target = queue.find((a) => a.id === id);
    if (target) {
      target.retries = (target.retries || 0) + 1;
      target.lastAttempt = now;
      this.write(queue);
      dispatch("faserf:offline-queue-updated", { count: queue.length, storageKey: this.storageKey });
    }
  }

  recordUserDecision(decision: "keep" | "discard", now = Date.now()): void {
    this.lastDecision = decision;
    this.lastDecisionTime = now;
  }

  getCachedDecision(now = Date.now()): "keep" | "discard" | null {
    if (this.lastDecision && now - this.lastDecisionTime < this.decisionCooldownMs) {
      return this.lastDecision;
    }
    return null;
  }

  checkExpired(now = Date.now()): QueuedMutation[] {
    const queue = this.read();
    const expired: QueuedMutation[] = [];
    let changed = false;

    const updated = queue.map((action) => {
      if (action.extendedRetention) return action;
      if (now - action.timestamp >= this.maxRetentionMs && !action.prompted) {
        const cached = this.getCachedDecision(now);
        if (cached === "keep") {
          changed = true;
          return { ...action, extendedRetention: true, prompted: true };
        }
        if (cached === "discard") {
          changed = true;
          return null;
        }
        changed = true;
        const flagged = { ...action, prompted: true };
        expired.push(flagged);
        return flagged;
      }
      return action;
    }).filter((item): item is QueuedMutation => item !== null);

    if (changed) {
      this.write(updated);
      dispatch("faserf:offline-queue-updated", { count: updated.length, storageKey: this.storageKey });
    }
    for (const action of expired) {
      dispatch("faserf:offline-action-expired", {
        id: action.id,
        url: action.url,
        method: action.method,
        timestamp: action.timestamp,
      });
    }
    return expired;
  }

  async flush(executor: MutationExecutor, now = Date.now()): Promise<FlushResult> {
    const result: FlushResult = { total: 0, succeeded: 0, discarded: 0, deferred: 0, abortedOffline: false };
    if (this.isFlushing) return result;
    this.isFlushing = true;

    try {
      const queue = this.read();
      result.total = queue.length;
      if (queue.length === 0) return result;

      for (const action of queue) {
        const retries = action.retries || 0;
        const lastAttempt = action.lastAttempt ?? action.timestamp;
        const backoffMs = Math.min(this.baseBackoffMs * Math.pow(2, retries), this.maxBackoffMs);
        if (retries > 0 && now - lastAttempt < backoffMs) {
          result.deferred += 1;
          continue;
        }

        try {
          const resp = await executor(action);
          const status = typeof resp === "object" && resp !== null && "status" in resp ? resp.status : undefined;
          if (typeof status === "number" && status >= 400) {
            throw Object.assign(new Error(`HTTP ${status}`), { status });
          }
          this.remove(action.id);
          result.succeeded += 1;
          dispatch("faserf:data-synchronized", { id: action.id, url: action.url, method: action.method });
        } catch (err) {
          this.incrementRetry(action.id, now);
          const status = extractStatus(err);
          const isOffline =
            status === 502 ||
            status === 503 ||
            status === 504 ||
            isNetworkError(err);

          if (isOffline) {
            result.abortedOffline = true;
            break;
          }

          if (status !== null && status >= 400 && status < 500 && status !== 401 && status !== 408 && status !== 429) {
            this.remove(action.id);
            result.discarded += 1;
          } else {
            result.deferred += 1;
          }
        }
      }
      return result;
    } finally {
      this.isFlushing = false;
    }
  }
}

function extractStatus(err: unknown): number | null {
  if (typeof err === "object" && err !== null) {
    const rec = err as { status?: unknown; response?: { status?: unknown } };
    if (typeof rec.status === "number") return rec.status;
    if (typeof rec.response?.status === "number") return rec.response.status;
  }
  return null;
}

function isNetworkError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const code = (err as { code?: unknown }).code;
  return (
    code === "ERR_NETWORK" ||
    err.name === "TypeError" ||
    /network error|failed to fetch|load failed/i.test(err.message)
  );
}

/** Lightweight OPFS / in-memory fallback binary store for offline media caching. */
export class MediaBlobStore {
  private readonly fallback = new Map<string, ArrayBuffer>();

  private async opfsDir(): Promise<FileSystemDirectoryHandle | null> {
    try {
      const storage = globalThis.navigator?.storage as { getDirectory?: () => Promise<FileSystemDirectoryHandle> } | undefined;
      return storage?.getDirectory ? await storage.getDirectory() : null;
    } catch {
      return null;
    }
  }

  async put(key: string, data: ArrayBuffer): Promise<void> {
    const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, "_");
    const dir = await this.opfsDir();
    if (!dir) {
      this.fallback.set(safeKey, data);
      return;
    }
    const handle = await dir.getFileHandle(safeKey, { create: true });
    const writable = await handle.createWritable();
    await writable.write(data);
    await writable.close();
  }

  async get(key: string): Promise<ArrayBuffer | null> {
    const safeKey = key.replace(/[^a-zA-Z0-9._-]/g, "_");
    const dir = await this.opfsDir();
    if (!dir) return this.fallback.get(safeKey) ?? null;
    try {
      const handle = await dir.getFileHandle(safeKey);
      const file = await handle.getFile();
      return await file.arrayBuffer();
    } catch {
      return null;
    }
  }
}
