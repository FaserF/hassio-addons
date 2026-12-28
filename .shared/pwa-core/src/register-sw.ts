/**
 * Framework-agnostic Service Worker registration & update lifecycle helper.
 *
 * Dispatches custom window events consumed by `@faserf/ui-core`'s `<faserf-status-banner>`:
 * - `faserf:sw-need-refresh` (detail: `{ update, registration }`)
 * - `faserf:sw-offline-ready` (detail: `{ registration }`)
 */

export const SW_NEED_REFRESH_EVENT = "faserf:sw-need-refresh";
export const SW_OFFLINE_READY_EVENT = "faserf:sw-offline-ready";
export const SW_SKIP_WAITING_MESSAGE = Object.freeze({ type: "SKIP_WAITING" as const });

export interface FaserfSwEventDetail {
  registration: ServiceWorkerRegistration;
}

export interface FaserfSwNeedRefreshDetail extends FaserfSwEventDetail {
  /** Posts `SKIP_WAITING` to the waiting worker and reloads once controller changes. */
  update: () => Promise<void>;
}

export interface RegisterFaserfSwOptions {
  /** Service worker script URL (default `./sw.js`). */
  swUrl?: string;
  /** Registration scope (default `./`). */
  scope?: string;
  /** Called when a new SW is waiting to activate. */
  onNeedRefresh?: (detail: FaserfSwNeedRefreshDetail) => void;
  /** Called when the SW has finished installing for offline use. */
  onOfflineReady?: (detail: FaserfSwEventDetail) => void;
  /** Called once registration succeeds. */
  onRegistered?: (registration: ServiceWorkerRegistration) => void;
  /** Called if registration fails. */
  onRegisterError?: (error: unknown) => void;
  /** Dispatch `faserf:sw-*` custom events on `window` (default `true`). */
  dispatchEvents?: boolean;
  /** Reload the page automatically after `update()` triggers `controllerchange` (default `true`). */
  reloadOnControllerChange?: boolean;
  /** Event target for custom events (defaults to `window` when available). */
  eventTarget?: EventTarget;
}

export interface FaserfSwHandle {
  /** Trigger `SKIP_WAITING` on the waiting worker, if any. */
  update: () => Promise<void>;
  /** Unregister the active service worker registration. */
  unregister: () => Promise<boolean>;
  /** Underlying registration once resolved (null if unsupported or failed). */
  getRegistration: () => ServiceWorkerRegistration | null;
}

function getDefaultEventTarget(): EventTarget | undefined {
  return typeof window !== "undefined" ? window : undefined;
}

function emitEvent<T>(target: EventTarget | undefined, name: string, detail: T): void {
  if (!target || typeof CustomEvent === "undefined") return;
  target.dispatchEvent(new CustomEvent<T>(name, { detail }));
}

export function registerFaserfSW(options: RegisterFaserfSwOptions = {}): FaserfSwHandle {
  const swUrl = options.swUrl ?? "./sw.js";
  const scope = options.scope ?? "./";
  const dispatchEvents = options.dispatchEvents ?? true;
  const reloadOnChange = options.reloadOnControllerChange ?? true;
  const eventTarget = options.eventTarget ?? getDefaultEventTarget();

  let registration: ServiceWorkerRegistration | null = null;
  let updateRequested = false;
  let reloaded = false;

  const update = async (): Promise<void> => {
    const waiting = registration?.waiting;
    if (!waiting) return;
    updateRequested = true;
    waiting.postMessage(SW_SKIP_WAITING_MESSAGE);
  };

  const unregister = async (): Promise<boolean> => {
    if (!registration) return false;
    return registration.unregister();
  };

  const notifyNeedRefresh = (reg: ServiceWorkerRegistration): void => {
    const detail: FaserfSwNeedRefreshDetail = { registration: reg, update };
    options.onNeedRefresh?.(detail);
    if (dispatchEvents) emitEvent(eventTarget, SW_NEED_REFRESH_EVENT, detail);
  };

  const notifyOfflineReady = (reg: ServiceWorkerRegistration): void => {
    const detail: FaserfSwEventDetail = { registration: reg };
    options.onOfflineReady?.(detail);
    if (dispatchEvents) emitEvent(eventTarget, SW_OFFLINE_READY_EVENT, detail);
  };

  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return { update, unregister, getRegistration: () => null };
  }

  const sw = navigator.serviceWorker;

  const handleControllerChange = (): void => {
    if (!updateRequested || reloaded || !reloadOnChange) return;
    reloaded = true;
    if (typeof window !== "undefined" && window.location) {
      window.location.reload();
    }
  };

  sw.addEventListener("controllerchange", handleControllerChange);

  const watchInstalling = (reg: ServiceWorkerRegistration, worker: ServiceWorker): void => {
    worker.addEventListener("statechange", () => {
      if (worker.state !== "installed") return;
      if (sw.controller) {
        notifyNeedRefresh(reg);
      } else {
        notifyOfflineReady(reg);
      }
    });
  };

  sw.register(swUrl, { scope })
    .then((reg) => {
      registration = reg;
      options.onRegistered?.(reg);

      if (reg.waiting && sw.controller) {
        notifyNeedRefresh(reg);
      }

      if (reg.installing) {
        watchInstalling(reg, reg.installing);
      }

      reg.addEventListener("updatefound", () => {
        if (reg.installing) {
          watchInstalling(reg, reg.installing);
        }
      });
    })
    .catch((err: unknown) => {
      options.onRegisterError?.(err);
    });

  return {
    update,
    unregister,
    getRegistration: () => registration,
  };
}
