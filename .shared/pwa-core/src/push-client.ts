/**
 * VAPID Web Push subscription helper + LiveSync WS/SSE real-time notification store
 * with persistent OfflineMutationQueue retry support.
 */

import { OfflineMutationQueue, type OfflineQueueOptions } from "./offline-queue";
import { parsePushNotificationEnvelope, type NotificationEnvelope } from "./web-push-sw";

export interface VapidSubscribeOptions {
  vapidPublicKey: string; registration?: ServiceWorkerRegistration; subscribeUrl?: string;
  deviceId?: string; headers?: Record<string, string>; retryQueue?: OfflineMutationQueue; fetchImpl?: typeof fetch;
}

export type LiveSyncConnectionState = "disconnected" | "connecting" | "live" | "degraded";
export interface LiveSyncNotificationSnapshot { items: NotificationEnvelope[]; badgeCount: number; connection: LiveSyncConnectionState; pendingRetries: number; }
export interface LiveSyncStoreOptions {
  appId?: string; maxItems?: number; baseUrl?: string; defaultCallbackUrl?: string;
  headers?: Record<string, string>; queueOptions?: OfflineQueueOptions; fetchImpl?: typeof fetch;
}

export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64String + "=".repeat((4 - (base64String.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = globalThis.atob(base64);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

export async function subscribeFaserfWebPush(options: VapidSubscribeOptions): Promise<PushSubscriptionJSON> {
  const reg = options.registration ?? (await globalThis.navigator.serviceWorker.ready);
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({
    userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(options.vapidPublicKey),
  }));
  const json = sub.toJSON();
  if (options.subscribeUrl) {
    const payload = { subscription: json, device_id: options.deviceId };
    const fetchFn = options.fetchImpl ?? globalThis.fetch;
    try {
      const res = await fetchFn(options.subscribeUrl, { method: "POST", headers: { "Content-Type": "application/json", ...options.headers }, body: JSON.stringify(payload) });
      if (!res.ok && res.status >= 500) throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (options.retryQueue) options.retryQueue.enqueue({ url: options.subscribeUrl, method: "POST", data: payload, headers: options.headers });
      else throw err;
    }
  }
  return json;
}

export class LiveSyncNotificationStore {
  readonly retryQueue: OfflineMutationQueue;
  private readonly maxItems: number;
  private readonly baseUrl: string;
  private readonly defaultCallbackUrl: string;
  private readonly headers: Record<string, string>;
  private readonly fetchFn: typeof fetch;
  private readonly items: NotificationEnvelope[] = [];
  private readonly listeners = new Set<(snap: LiveSyncNotificationSnapshot) => void>();
  private badgeCount = 0;
  private connection: LiveSyncConnectionState = "disconnected";
  private ws: { close: () => void } | null = null;
  private sse: { close: () => void } | null = null;

  constructor(options: LiveSyncStoreOptions = {}) {
    this.maxItems = options.maxItems ?? 50;
    this.baseUrl = (options.baseUrl ?? "").replace(/\/$/, "");
    this.defaultCallbackUrl = options.defaultCallbackUrl ?? "";
    this.headers = options.headers ?? {};
    this.fetchFn = options.fetchImpl ?? globalThis.fetch;
    this.retryQueue = new OfflineMutationQueue({ appId: options.appId ?? "notify-live", ...options.queueOptions });
  }

  getSnapshot(): LiveSyncNotificationSnapshot {
    return { items: [...this.items], badgeCount: this.badgeCount, connection: this.connection, pendingRetries: this.retryQueue.count() };
  }

  subscribe(listener: (snap: LiveSyncNotificationSnapshot) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private emit(): void { const snap = this.getSnapshot(); this.listeners.forEach((fn) => fn(snap)); }

  ingest(raw: unknown): NotificationEnvelope | null {
    const env = parsePushNotificationEnvelope(raw);
    if (!env) return null;
    if (env.dismissId) this.dismiss(env.dismissId);
    if (!env.title && !env.message && env.dismissId) return env;
    const key = env.replaceTag || env.id;
    const idx = this.items.findIndex((item) => (item.replaceTag || item.id) === key);
    if (idx >= 0) {
      const mergedCount = env.occurrenceCount > 1 ? env.occurrenceCount : this.items[idx].occurrenceCount + 1;
      this.items.splice(idx, 1);
      this.items.unshift({ ...env, occurrenceCount: mergedCount });
    } else {
      this.items.unshift(env);
      if (this.items.length > this.maxItems) this.items.length = this.maxItems;
    }
    this.badgeCount = typeof env.badgeCount === "number" ? env.badgeCount : this.items.filter((i) => !i.silent).length;
    this.emit();
    return env;
  }

  dismiss(idOrTag: string): void {
    const next = this.items.filter((i) => i.id !== idOrTag && i.replaceTag !== idOrTag);
    if (next.length !== this.items.length) {
      this.items.splice(0, this.items.length, ...next);
      this.badgeCount = this.items.filter((i) => !i.silent).length;
      this.emit();
    }
  }

  clear(): void { this.items.length = 0; this.badgeCount = 0; this.emit(); }

  connectWebSocket(url: string, factory: (u: string) => WebSocket = (u) => new WebSocket(u)): void {
    this.ws?.close(); this.connection = "connecting"; this.emit();
    const sock = factory(url); this.ws = sock;
    sock.onopen = () => { this.connection = "live"; this.emit(); void this.flushPendingActions(); };
    sock.onmessage = (ev) => { this.ingest(ev.data); };
    sock.onerror = () => { this.connection = "degraded"; this.emit(); };
    sock.onclose = () => { if (this.ws === sock) { this.connection = "disconnected"; this.emit(); } };
  }

  connectSse(url: string, factory: (u: string) => EventSource = (u) => new EventSource(u)): void {
    this.sse?.close(); this.connection = "connecting"; this.emit();
    const es = factory(url); this.sse = es;
    es.onopen = () => { this.connection = "live"; this.emit(); void this.flushPendingActions(); };
    es.onmessage = (ev) => { this.ingest(ev.data); };
    es.onerror = () => { this.connection = "degraded"; this.emit(); };
  }

  attachServiceWorkerMessages(target: Pick<EventTarget, "addEventListener" | "removeEventListener"> | undefined = globalThis.navigator?.serviceWorker): () => void {
    if (!target) return () => {};
    const handler = (ev: Event) => {
      const data = (ev as MessageEvent).data as { type?: string; envelope?: unknown } | undefined;
      if (data?.type === "FASERF_PUSH_ENVELOPE" && data.envelope) this.ingest(data.envelope);
    };
    target.addEventListener("message", handler);
    return () => target.removeEventListener("message", handler);
  }

  async dispatchAction(envelopeId: string, actionId: string): Promise<boolean> {
    const env = this.items.find((i) => i.id === envelopeId || i.replaceTag === envelopeId);
    const act = env?.actions.find((a) => a.id === actionId);
    const url = act?.callbackUrl || env?.callbackUrl || this.defaultCallbackUrl || (this.baseUrl && env?.threadId ? `${this.baseUrl}/api/v1/chats/threads/${env.threadId}/actions` : "");
    this.dismiss(envelopeId);
    if (!url || actionId === "dismiss") return true;
    const payload = { id: env?.id ?? envelopeId, thread_id: env?.threadId, action_id: actionId, source: "pwa-live-sync" };
    try {
      const res = await this.fetchFn(url, { method: "POST", headers: { "Content-Type": "application/json", ...this.headers }, body: JSON.stringify(payload) });
      if (res.ok) return true;
      if (res.status === 502 || res.status === 503 || res.status === 504) this.retryQueue.enqueue({ url, method: "POST", data: payload, headers: this.headers });
    } catch { this.retryQueue.enqueue({ url, method: "POST", data: payload, headers: this.headers }); }
    this.emit();
    return false;
  }

  async flushPendingActions(): Promise<number> {
    const res = await this.retryQueue.flush(async (i) => this.fetchFn(i.url, { method: i.method, headers: { "Content-Type": "application/json", ...this.headers, ...i.headers }, body: JSON.stringify(i.data) }));
    this.emit();
    return res.succeeded;
  }

  disconnect(): void { this.ws?.close(); this.sse?.close(); this.ws = null; this.sse = null; this.connection = "disconnected"; this.emit(); }
}
