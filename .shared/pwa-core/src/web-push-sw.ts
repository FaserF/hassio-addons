/**
 * Reusable Service Worker Web Push & NotificationClick handlers for NotificationEnvelope.
 * Supports silent/badge updates, client broadcast, scope-safe focus, and action callback POSTs.
 */

export type NotifyTriageTier = "silent" | "ambient" | "normal" | "urgent" | "critical";
export interface ChecklistItem { id: string; label: string; checked: boolean; }
export interface NotifyAction { id: string; label: string; url?: string; callbackUrl?: string; destructive?: boolean; undo?: boolean; }
export interface LiveCardSpec { progress?: number; etaText?: string; statusText?: string; checklist?: ChecklistItem[]; undoActionId?: string; }

export interface NotificationEnvelope {
  id: string; replaceTag?: string; dismissId?: string; threadId?: string; topic?: string;
  subAppId?: string;
  title: string; message: string; badge?: string; occurrenceCount: number;
  triageTier: NotifyTriageTier; silent: boolean; badgeCount?: number; expandableDetails?: string;
  url?: string; callbackUrl?: string; icon?: string; mediaUrl?: string; accentHex?: string;
  timestampMs: number; actions: NotifyAction[]; liveCard?: LiveCardSpec;
}

export interface WebPushSwOptions {
  defaultIcon?: string; defaultBadgeIcon?: string; defaultCallbackUrl?: string;
  headers?: Record<string, string>; showSilentNotifications?: boolean; fetchImpl?: typeof fetch;
  /** CUSM-style action ID -> relative route path fallback map. */
  actionUrls?: Record<string, string>;
  /** Optional Sub-App ID used to scope tags, push payloads, and app badges. */
  subAppId?: string;
}

export interface SwClientLike {
  url: string;
  focus?: () => Promise<SwClientLike>;
  navigate?: (url: string) => Promise<SwClientLike | null>;
  postMessage?: (msg: unknown) => void;
}

export interface SwLike {
  location: { origin: string };
  navigator?: { setAppBadge?: (count?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
  registration: {
    scope: string;
    showNotification: (title: string, options?: Record<string, unknown>) => Promise<void>;
    getNotifications?: (filter?: { tag?: string }) => Promise<Array<{ close: () => void }>>;
  };
  clients: {
    matchAll: (opts?: { type?: string; includeUncontrolled?: boolean }) => Promise<SwClientLike[]>;
    openWindow?: (url: string) => Promise<SwClientLike | null>;
  };
  addEventListener: (type: string, listener: (event: never) => void) => void;
}

export interface PushEventLike { data?: { json?: () => unknown; text?: () => string } | null; waitUntil: (p: Promise<unknown>) => void; }
export interface NotificationClickEventLike { action?: string; notification: { tag?: string; data?: Record<string, unknown>; close: () => void }; waitUntil: (p: Promise<unknown>) => void; }

const optStr = (v: unknown): string | undefined => (v !== undefined && v !== null && String(v) !== "" ? String(v) : undefined);

export function parsePushNotificationEnvelope(raw: unknown): NotificationEnvelope | null {
  let obj: Record<string, unknown> | null = null;
  if (typeof raw === "string") {
    try { obj = JSON.parse(raw) as Record<string, unknown>; } catch { return null; }
  } else if (raw && typeof raw === "object") obj = raw as Record<string, unknown>;
  if (!obj) return null;
  const tierRaw = String(obj.triageTier ?? obj.triage_tier ?? "normal").toLowerCase();
  const triageTier = (["silent", "ambient", "normal", "urgent", "critical"].includes(tierRaw) ? tierRaw : "normal") as NotifyTriageTier;
  const actionsRaw = Array.isArray(obj.actions) ? obj.actions : [];
  const liveRaw = (obj.liveCard ?? obj.live_card) as Record<string, unknown> | undefined;
  const badgeRaw = obj.badgeCount ?? obj.badge_count;
  return {
    id: String(obj.id ?? obj.replace_tag ?? obj.tag ?? `notice-${Date.now()}`),
    replaceTag: optStr(obj.replaceTag ?? obj.replace_tag ?? obj.tag),
    dismissId: optStr(obj.dismissId ?? obj.dismiss_id),
    threadId: optStr(obj.threadId ?? obj.thread_id),
    topic: optStr(obj.topic),
    subAppId: optStr(obj.subAppId ?? obj.sub_app_id ?? obj.virtual_app_id),
    title: String(obj.title ?? ""),
    message: String(obj.message ?? obj.body ?? ""),
    badge: optStr(obj.badge ?? obj.source_label),
    occurrenceCount: Math.max(1, Number(obj.occurrenceCount ?? obj.occurrence_count ?? 1) || 1),
    triageTier,
    silent: Boolean(obj.silent) || triageTier === "silent",
    badgeCount: typeof badgeRaw === "number" ? badgeRaw : undefined,
    expandableDetails: optStr(obj.expandableDetails ?? obj.expandable_details ?? obj.details),
    url: optStr(obj.url),
    callbackUrl: optStr(obj.callbackUrl ?? obj.callback_url),
    icon: optStr(obj.icon),
    mediaUrl: optStr(obj.mediaUrl ?? obj.media_url ?? obj.image),
    accentHex: optStr(obj.accentHex ?? obj.accent_hex),
    timestampMs: Number(obj.timestampMs ?? obj.timestamp_ms ?? Date.now()) || Date.now(),
    actions: actionsRaw.filter((a): a is Record<string, unknown> => Boolean(a && typeof a === "object")).map((a) => ({
      id: String(a.id ?? a.action ?? ""), label: String(a.label ?? a.title ?? ""),
      url: optStr(a.url), callbackUrl: optStr(a.callbackUrl ?? a.callback_url),
      destructive: Boolean(a.destructive), undo: Boolean(a.undo),
    })).filter((a) => a.id && a.label),
    liveCard: liveRaw && typeof liveRaw === "object" ? {
      progress: typeof liveRaw.progress === "number" ? Math.min(100, Math.max(0, liveRaw.progress)) : undefined,
      etaText: optStr(liveRaw.etaText ?? liveRaw.eta_text),
      statusText: optStr(liveRaw.statusText ?? liveRaw.status_text),
      undoActionId: optStr(liveRaw.undoActionId ?? liveRaw.undo_action_id),
      checklist: Array.isArray(liveRaw.checklist) ? liveRaw.checklist.map((c: Record<string, unknown>) => ({
        id: String(c.id ?? ""), label: String(c.label ?? ""), checked: Boolean(c.checked),
      })).filter((c) => c.id) : undefined,
    } : undefined,
  };
}

export function resolveSwScopeUrl(scopeUrl: string, origin: string, rawPath: string): string {
  if (rawPath.startsWith("http://") || rawPath.startsWith("https://")) return rawPath;
  const scopePath = new URL(scopeUrl).pathname.replace(/\/$/, "");
  const path = scopePath && !rawPath.startsWith(scopePath) ? `${scopePath}${rawPath.startsWith("/") ? rawPath : `/${rawPath}`}` : rawPath;
  return new URL(path || "/", origin).toString();
}

export async function handlePushEvent(sw: SwLike, event: PushEventLike, options: WebPushSwOptions = {}): Promise<void> {
  let payload: unknown = null;
  try { payload = event.data?.json ? event.data.json() : event.data?.text?.(); } catch { payload = event.data?.text?.(); }
  const env = parsePushNotificationEnvelope(payload);
  if (!env) return;
  const scopedSubAppId = env.subAppId || options.subAppId;
  if (options.subAppId && env.subAppId && env.subAppId !== options.subAppId) return;
  if (env.dismissId && sw.registration.getNotifications) (await sw.registration.getNotifications({ tag: env.dismissId })).forEach((n) => n.close());
  if (typeof env.badgeCount === "number") await (env.badgeCount > 0 ? sw.navigator?.setAppBadge?.(env.badgeCount) : sw.navigator?.clearAppBadge?.());
  (await sw.clients.matchAll({ type: "window", includeUncontrolled: true })).forEach((c) => { try { c.postMessage?.({ type: "FASERF_PUSH_ENVELOPE", envelope: env, subAppId: scopedSubAppId }); } catch { /* ignore */ } });
  if ((env.silent && !options.showSilentNotifications) || (!env.title && !env.message)) return;
  const title = `${env.badge ? `[${env.badge}] ` : ""}${env.title || "Notification"}${env.occurrenceCount > 1 ? ` (×${env.occurrenceCount})` : ""}`;
  const baseTag = env.replaceTag || env.id;
  const tag = scopedSubAppId ? `vapp:${scopedSubAppId}:${baseTag}` : baseTag;
  await sw.registration.showNotification(title, {
    body: env.message, tag, silent: env.silent, icon: env.icon || options.defaultIcon,
    badge: options.defaultBadgeIcon, image: env.mediaUrl, actions: env.actions.slice(0, 3).map((a) => ({ action: a.id, title: a.label })),
    data: { envelope: env, subAppId: scopedSubAppId, url: env.url || "/", callbackUrl: env.callbackUrl || options.defaultCallbackUrl },
  });
}

export async function handleNotificationClickEvent(sw: SwLike, event: NotificationClickEventLike, options: WebPushSwOptions = {}): Promise<void> {
  event.notification.close();
  const data = (event.notification.data ?? {}) as { envelope?: NotificationEnvelope; url?: string; callbackUrl?: string };
  const env = data.envelope;
  const act = event.action ? env?.actions.find((a) => a.id === event.action) : undefined;
  const cbUrl = act?.callbackUrl || env?.callbackUrl || data.callbackUrl || options.defaultCallbackUrl;
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  if (event.action && cbUrl && typeof fetchFn === "function") {
    await fetchFn(cbUrl, { method: "POST", headers: { "Content-Type": "application/json", ...options.headers }, body: JSON.stringify({ id: env?.id, thread_id: env?.threadId, action_id: event.action, source: "web-push-sw" }) }).catch(() => undefined);
  }
  if (event.action === "dismiss" && !act?.url) return;
  const actionUrlsMap = (data as { actionUrls?: Record<string, string> }).actionUrls ?? {};
  const mappedActionUrl = event.action
    ? act?.url || actionUrlsMap[event.action] || options.actionUrls?.[event.action]
    : undefined;
  const targetUrl = resolveSwScopeUrl(sw.registration.scope, sw.location.origin, mappedActionUrl || env?.url || data.url || "/");
  for (const client of await sw.clients.matchAll({ type: "window", includeUncontrolled: true })) {
    if (client.url.startsWith(sw.location.origin) && client.focus) {
      let navigated = false;
      if (client.navigate && client.url !== targetUrl) {
        navigated = Boolean(await client.navigate(targetUrl).catch(() => null));
      }
      if (!navigated) {
        try { client.postMessage?.({ type: "NAVIGATE", url: targetUrl }); } catch { /* ignore */ }
      }
      client.postMessage?.({ type: "FASERF_NOTIFICATION_ACTION", actionId: event.action || "open", url: targetUrl, envelope: env });
      await client.focus();
      return;
    }
  }
  await sw.clients.openWindow?.(targetUrl);
}

export async function handleBackgroundSyncEvent(sw: SwLike, tag: string, type: "FASERF_SYNC_FLUSH" | "FASERF_PERIODIC_SYNC"): Promise<void> {
  const clients = await sw.clients.matchAll({ type: "window", includeUncontrolled: true });
  clients.forEach((c) => {
    try { c.postMessage?.({ type, tag }); } catch { /* ignore */ }
  });
}

export function installFaserfWebPushSw(sw: SwLike = globalThis as unknown as SwLike, options: WebPushSwOptions = {}): void {
  sw.addEventListener("push", (e: PushEventLike) => e.waitUntil(handlePushEvent(sw, e, options)));
  sw.addEventListener("notificationclick", (e: NotificationClickEventLike) => e.waitUntil(handleNotificationClickEvent(sw, e, options)));
  sw.addEventListener("sync", (e: { tag?: string; waitUntil: (p: Promise<unknown>) => void }) =>
    e.waitUntil(handleBackgroundSyncEvent(sw, e.tag ?? "default", "FASERF_SYNC_FLUSH")),
  );
  sw.addEventListener("periodicsync", (e: { tag?: string; waitUntil: (p: Promise<unknown>) => void }) =>
    e.waitUntil(handleBackgroundSyncEvent(sw, e.tag ?? "default", "FASERF_PERIODIC_SYNC")),
  );
}
