/**
 * Framework-agnostic Network Supervisor (ported from CUSM useNetworkSupervisor).
 * Tracks browser online/offline events + optional health endpoint probing with
 * stepped reconnect backoff (15s -> 30s -> 45s -> 60s).
 */

export type ConnectivityState = "online" | "connecting" | "offline";

export interface NetworkSupervisorSnapshot {
  status: ConnectivityState;
  isRetrying: boolean;
  secondsToRetry: number;
  retryIntervalSec: number;
  lastError: string | null;
}

export interface NetworkSupervisorOptions {
  healthUrl?: string;
  initialIntervalSec?: number;
  maxIntervalSec?: number;
  stepSec?: number;
  reloadOnReconnect?: boolean;
  onStatusChange?: (snapshot: NetworkSupervisorSnapshot) => void;
  onReconnect?: () => void;
  probe?: () => Promise<boolean>;
}

export class NetworkSupervisor {
  private readonly initialIntervalSec: number;
  private readonly maxIntervalSec: number;
  private readonly stepSec: number;
  private readonly healthUrl?: string;
  private readonly reloadOnReconnect: boolean;
  private readonly customProbe?: () => Promise<boolean>;
  private readonly listeners = new Set<(snapshot: NetworkSupervisorSnapshot) => void>();

  private status: ConnectivityState = "online";
  private isRetrying = false;
  private retryIntervalSec: number;
  private secondsToRetry: number;
  private lastError: string | null = null;
  private tickTimer: ReturnType<typeof setInterval> | null = null;
  private started = false;

  constructor(options: NetworkSupervisorOptions = {}) {
    this.initialIntervalSec = options.initialIntervalSec ?? 15;
    this.maxIntervalSec = options.maxIntervalSec ?? 60;
    this.stepSec = options.stepSec ?? 15;
    this.healthUrl = options.healthUrl;
    this.reloadOnReconnect = options.reloadOnReconnect ?? false;
    this.customProbe = options.probe;
    this.retryIntervalSec = this.initialIntervalSec;
    this.secondsToRetry = this.initialIntervalSec;
    if (options.onStatusChange) this.listeners.add(options.onStatusChange);
    if (options.onReconnect) this.onReconnectCb = options.onReconnect;
    if (typeof globalThis.navigator !== "undefined" && globalThis.navigator.onLine === false) {
      this.status = "offline";
    }
  }

  private onReconnectCb?: () => void;

  getSnapshot(): NetworkSupervisorSnapshot {
    return {
      status: this.status,
      isRetrying: this.isRetrying,
      secondsToRetry: this.secondsToRetry,
      retryIntervalSec: this.retryIntervalSec,
      lastError: this.lastError,
    };
  }

  subscribe(listener: (snapshot: NetworkSupervisorSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) listener(snap);
  }

  private readonly handleOnline = (): void => {
    void this.checkNow();
  };

  private readonly handleOffline = (): void => {
    this.markOffline("Browser reported offline");
  };

  start(): void {
    if (this.started) return;
    this.started = true;
    globalThis.window?.addEventListener("online", this.handleOnline);
    globalThis.window?.addEventListener("offline", this.handleOffline);
    if (this.status === "offline") {
      this.ensureTimer();
    }
  }

  stop(): void {
    if (!this.started) return;
    this.started = false;
    globalThis.window?.removeEventListener("online", this.handleOnline);
    globalThis.window?.removeEventListener("offline", this.handleOffline);
    this.clearTimer();
  }

  markOffline(reason = "Server unreachable"): void {
    this.status = "offline";
    this.lastError = reason;
    this.emit();
    this.ensureTimer();
  }

  markOnline(): void {
    const wasOffline = this.status !== "online";
    this.status = "online";
    this.lastError = null;
    this.isRetrying = false;
    this.retryIntervalSec = this.initialIntervalSec;
    this.secondsToRetry = this.initialIntervalSec;
    this.clearTimer();
    this.emit();

    if (wasOffline) {
      this.onReconnectCb?.();
      if (this.reloadOnReconnect && typeof globalThis.window?.location?.reload === "function") {
        globalThis.window.location.reload();
      }
    }
  }

  async checkNow(): Promise<boolean> {
    if (this.isRetrying) return this.status === "online";
    this.isRetrying = true;
    this.status = "connecting";
    this.emit();

    try {
      const ok = await this.executeProbe();
      if (ok) {
        this.markOnline();
        return true;
      }
      this.scheduleNextRetry("Health check returned non-OK");
      return false;
    } catch (err) {
      this.scheduleNextRetry(err instanceof Error ? err.message : "Health probe failed");
      return false;
    } finally {
      this.isRetrying = false;
      this.emit();
    }
  }

  private async executeProbe(): Promise<boolean> {
    if (this.customProbe) return this.customProbe();
    if (!this.healthUrl) {
      return typeof globalThis.navigator === "undefined" ? true : globalThis.navigator.onLine;
    }
    const resp = await fetch(this.healthUrl, { method: "GET", cache: "no-store" });
    return resp.ok;
  }

  private scheduleNextRetry(reason: string): void {
    this.status = "offline";
    this.lastError = reason;
    this.retryIntervalSec = Math.min(this.retryIntervalSec + this.stepSec, this.maxIntervalSec);
    this.secondsToRetry = this.retryIntervalSec;
    this.ensureTimer();
  }

  private ensureTimer(): void {
    if (this.tickTimer !== null || !this.started) return;
    this.tickTimer = setInterval(() => {
      if (this.status === "online") {
        this.clearTimer();
        return;
      }
      if (this.secondsToRetry <= 1) {
        this.secondsToRetry = this.retryIntervalSec;
        void this.checkNow();
      } else {
        this.secondsToRetry -= 1;
        this.emit();
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.tickTimer !== null) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }
}

/** Guard helpers for metered/cellular networks before prefetching large media. */
export function isMeteredNetwork(): boolean {
  const nav = globalThis.navigator as { connection?: { saveData?: boolean; type?: string; effectiveType?: string } } | undefined;
  const conn = nav?.connection;
  if (!conn) return false;
  if (conn.saveData === true) return true;
  if (conn.type === "cellular") return true;
  return conn.effectiveType === "slow-2g" || conn.effectiveType === "2g";
}

export function canPrefetchMedia(allowOnMetered = false): boolean {
  if (typeof globalThis.navigator !== "undefined" && globalThis.navigator.onLine === false) return false;
  return allowOnMetered || !isMeteredNetwork();
}
