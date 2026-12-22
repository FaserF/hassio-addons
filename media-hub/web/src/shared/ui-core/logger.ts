/**
 * Unified framework-agnostic logger & global error capture for FaserF frontends.
 * Zero runtime dependencies. Matches shared/logging/log-spec.json.
 */

export type FaserfLogLevel = "debug" | "info" | "warning" | "error" | "critical" | "silent";
export type FaserfLogOrigin = "frontend" | "backend";

export interface FaserfLogRecord {
  id: string;
  ts: string;
  level: Exclude<FaserfLogLevel, "silent">;
  origin: FaserfLogOrigin;
  source: string;
  message: string;
  stack?: string;
  trace_id?: string;
  error_type?: string;
  component?: string;
}

export interface FaserfLoggerOptions {
  /** Logical source name (e.g. "ui", "settings", "ha-openwrt"). */
  source?: string;
  /** Minimum level recorded in local ring buffer & console. Default: "info". */
  level?: FaserfLogLevel;
  /** Minimum level forwarded to backend endpoint. Default: "warning". */
  forwardLevel?: FaserfLogLevel;
  /** Backend ingestion URL (e.g. "/api/logs/client" or "/api/<domain>/logs/client"). */
  endpoint?: string;
  /** Optional custom headers provider (e.g. HA Bearer token or CSRF). */
  getHeaders?: () => Record<string, string>;
  /** Local ring buffer capacity. Default: 250. */
  maxEntries?: number;
  /** Batch flush interval in ms. Default: 2000. */
  flushIntervalMs?: number;
  /** Max events per batch POST. Default: 20. */
  batchMaxSize?: number;
  /** Rate limit: max forwarded events per window. Default: 30. */
  rateLimitEvents?: number;
  /** Rate limit window in ms. Default: 60000. */
  rateLimitWindowMs?: number;
  /** Mirror entries to browser console. Default: true. */
  console?: boolean;
  /** Optional custom fetch implementation (testing/DI). */
  fetchFn?: typeof fetch;
}

export interface FaserfLogger {
  debug: (message: string, extra?: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">>) => void;
  info: (message: string, extra?: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">>) => void;
  warning: (message: string, extra?: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">>) => void;
  error: (message: string, extra?: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">>) => void;
  critical: (message: string, extra?: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">>) => void;
  setLevel: (level: FaserfLogLevel) => void;
  setForwardLevel: (level: FaserfLogLevel) => void;
  getEntries: () => ReadonlyArray<FaserfLogRecord>;
  subscribe: (listener: (entries: ReadonlyArray<FaserfLogRecord>) => void) => () => void;
  clear: () => void;
  flush: (useBeacon?: boolean) => Promise<void>;
  dispose: () => void;
}

const LEVEL_RANK: Record<FaserfLogLevel, number> = {
  debug: 10,
  info: 20,
  warning: 30,
  error: 40,
  critical: 50,
  silent: 100,
};

const MAX_MESSAGE_CHARS = 4000;
const MAX_STACK_CHARS = 8000;

const CLIENT_SCRUBBERS: ReadonlyArray<readonly [RegExp, string]> = [
  [/(\bBearer\s+)([A-Za-z0-9._~+/=-]{8,})/gi, "$1[REDACTED_TOKEN]"],
  [
    /((?:Authorization|X-Api-Key|X-Auth-Token|Cookie)\s*[:=]\s*(?:(?:Bearer|Basic|Token)\s+)?)([^\s;"']+)/gi,
    "$1[REDACTED_TOKEN]",
  ],
  [/\b([a-zA-Z][a-zA-Z0-9+.-]*:\/\/)([^:@/\s]+):([^@/\s]+)@/g, "$1[REDACTED_CRED]@"],
  [
    /((?:password|passwd|pwd|secret|token|api[_-]?key|access_token|refresh_token|client_secret)\s*[:=]\s*['"]?)([^\s'",;}\]]+)/gi,
    "$1[REDACTED_SECRET]",
  ],
  [/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, "[REDACTED_EMAIL]"],
];

export function redactClientLog(input: string): string {
  let out = input;
  for (const [pattern, replacement] of CLIENT_SCRUBBERS) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

export function sanitizeUrlForLog(rawUrl: string): string {
  try {
    const base = typeof window !== "undefined" ? window.location.origin : "http://localhost";
    const parsed = new URL(rawUrl, base);
    for (const key of Array.from(parsed.searchParams.keys())) {
      if (/(token|key|secret|password|auth|sig|session|cookie)/i.test(key)) {
        parsed.searchParams.set(key, "[REDACTED]");
      }
    }
    return parsed.toString();
  } catch {
    return redactClientLog(rawUrl);
  }
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createFaserfLogger(options: FaserfLoggerOptions = {}): FaserfLogger {
  const defaultSource = options.source ?? "ui";
  let level: FaserfLogLevel = options.level ?? "info";
  let forwardLevel: FaserfLogLevel = options.forwardLevel ?? "warning";
  const maxEntries = Math.max(10, options.maxEntries ?? 250);
  const batchMaxSize = Math.max(1, options.batchMaxSize ?? 20);
  const flushIntervalMs = Math.max(250, options.flushIntervalMs ?? 2000);
  const rateLimitEvents = Math.max(1, options.rateLimitEvents ?? 30);
  const rateLimitWindowMs = Math.max(1000, options.rateLimitWindowMs ?? 60_000);
  const mirrorConsole = options.console !== false;
  const endpoint = options.endpoint;
  const fetchImpl = options.fetchFn ?? (typeof fetch === "function" ? fetch.bind(globalThis) : undefined);

  const entries: FaserfLogRecord[] = [];
  const queue: FaserfLogRecord[] = [];
  const sentTimestamps: number[] = [];
  const subscribers = new Set<(items: ReadonlyArray<FaserfLogRecord>) => void>();
  let timer: ReturnType<typeof setTimeout> | null = null;
  let inFlight = false;
  let disposed = false;

  const notify = () => {
    const snapshot = entries.slice();
    for (const listener of subscribers) {
      listener(snapshot);
    }
  };

  const allowForward = (): boolean => {
    const now = Date.now();
    while (sentTimestamps.length > 0 && now - sentTimestamps[0] > rateLimitWindowMs) {
      sentTimestamps.shift();
    }
    if (sentTimestamps.length >= rateLimitEvents) return false;
    sentTimestamps.push(now);
    return true;
  };

  const scheduleFlush = () => {
    if (timer !== null || disposed || !endpoint || queue.length === 0) return;
    timer = setTimeout(() => {
      timer = null;
      void flush(false);
    }, flushIntervalMs);
  };

  const flush = async (useBeacon = false): Promise<void> => {
    if (!endpoint || inFlight || queue.length === 0) return;
    const batch = queue.splice(0, batchMaxSize);
    const body = JSON.stringify({ events: batch });

    if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      try {
        const blob = new Blob([body], { type: "application/json" });
        navigator.sendBeacon(endpoint, blob);
        return;
      } catch {
        // Fall through to fetch
      }
    }

    if (!fetchImpl) return;
    inFlight = true;
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...(options.getHeaders?.() ?? {}),
      };
      await fetchImpl(endpoint, { method: "POST", headers, body, keepalive: true });
    } catch {
      // Never recurse or spam console when forwarding endpoint itself is unreachable
    } finally {
      inFlight = false;
      if (queue.length > 0 && !disposed) {
        scheduleFlush();
      }
    }
  };

  const record = (
    lvl: Exclude<FaserfLogLevel, "silent">,
    message: string,
    extra: Partial<Pick<FaserfLogRecord, "source" | "stack" | "trace_id" | "error_type" | "component">> = {},
  ) => {
    const rank = LEVEL_RANK[lvl];
    if (rank < LEVEL_RANK[level] && rank < LEVEL_RANK[forwardLevel]) return;

    const cleanMsg = redactClientLog(String(message ?? "")).slice(0, MAX_MESSAGE_CHARS);
    const cleanStack = extra.stack ? redactClientLog(String(extra.stack)).slice(0, MAX_STACK_CHARS) : undefined;
    const item: FaserfLogRecord = {
      id: makeId(),
      ts: new Date().toISOString(),
      level: lvl,
      origin: "frontend",
      source: redactClientLog(extra.source ?? defaultSource).slice(0, 120),
      message: cleanMsg,
      ...(cleanStack ? { stack: cleanStack } : {}),
      ...(extra.trace_id ? { trace_id: extra.trace_id.slice(0, 64) } : {}),
      ...(extra.error_type ? { error_type: extra.error_type.slice(0, 120) } : {}),
      ...(extra.component ? { component: extra.component.slice(0, 120) } : {}),
    };

    if (rank >= LEVEL_RANK[level]) {
      entries.push(item);
      if (entries.length > maxEntries) {
        entries.splice(0, entries.length - maxEntries);
      }
      if (mirrorConsole && typeof console !== "undefined") {
        const prefix = `[${item.level.toUpperCase()}] [${item.source}]`;
        if (lvl === "error" || lvl === "critical") console.error(prefix, item.message);
        else if (lvl === "warning") console.warn(prefix, item.message);
        else if (lvl === "debug") console.debug(prefix, item.message);
        else console.info(prefix, item.message);
      }
      notify();
    }

    if (endpoint && rank >= LEVEL_RANK[forwardLevel] && allowForward()) {
      queue.push(item);
      if (lvl === "critical" || lvl === "error") {
        void flush(false);
      } else {
        scheduleFlush();
      }
    }
  };

  const onPageHide = () => {
    void flush(true);
  };
  if (typeof window !== "undefined") {
    window.addEventListener("pagehide", onPageHide);
  }

  return {
    debug: (m, e) => record("debug", m, e),
    info: (m, e) => record("info", m, e),
    warning: (m, e) => record("warning", m, e),
    error: (m, e) => record("error", m, e),
    critical: (m, e) => record("critical", m, e),
    setLevel: (next) => {
      level = next;
    },
    setForwardLevel: (next) => {
      forwardLevel = next;
    },
    getEntries: () => entries.slice(),
    subscribe: (listener) => {
      subscribers.add(listener);
      return () => {
        subscribers.delete(listener);
      };
    },
    clear: () => {
      entries.length = 0;
      notify();
    },
    flush,
    dispose: () => {
      disposed = true;
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (typeof window !== "undefined") {
        window.removeEventListener("pagehide", onPageHide);
      }
      subscribers.clear();
    },
  };
}

export interface GlobalErrorHandlerOptions {
  /** Also intercept window.fetch to log HTTP 5xx and network failures. Default: false. */
  interceptFetch?: boolean;
  /** Skip logging fetch calls whose URL includes this substring (prevents recursion). */
  ignoreUrlSubstring?: string;
}

/**
 * Attach global window error / unhandledrejection handlers (and optional fetch hook).
 * Returns a teardown callback removing all listeners.
 */
export function installGlobalErrorHandlers(
  logger: FaserfLogger,
  options: GlobalErrorHandlerOptions = {},
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const onError = (ev: ErrorEvent) => {
    const err = ev.error as Error | undefined;
    logger.error(ev.message || err?.message || "Uncaught window error", {
      source: "window.onerror",
      error_type: err?.name ?? "Error",
      stack: err?.stack ?? (ev.filename ? `${ev.filename}:${ev.lineno}:${ev.colno}` : undefined),
    });
  };

  const onRejection = (ev: PromiseRejectionEvent) => {
    const reason = ev.reason;
    const msg = reason instanceof Error ? reason.message : String(reason ?? "Unhandled promise rejection");
    logger.error(msg, {
      source: "unhandledrejection",
      error_type: reason instanceof Error ? reason.name : "UnhandledRejection",
      stack: reason instanceof Error ? reason.stack : undefined,
    });
  };

  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);

  let restoreFetch: (() => void) | null = null;
  if (options.interceptFetch && typeof window.fetch === "function") {
    const origFetch = window.fetch.bind(window);
    const ignore = options.ignoreUrlSubstring ?? "/logs/client";
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const urlStr = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (urlStr.includes(ignore)) {
        return origFetch(input, init);
      }
      try {
        const res = await origFetch(input, init);
        if (res.status >= 500) {
          logger.warning(`HTTP ${res.status} ${sanitizeUrlForLog(urlStr)}`, {
            source: "fetch",
            trace_id: res.headers.get("X-Request-ID") ?? undefined,
          });
        }
        return res;
      } catch (err) {
        logger.error(`Network error fetching ${sanitizeUrlForLog(urlStr)}: ${err instanceof Error ? err.message : String(err)}`, {
          source: "fetch",
          error_type: err instanceof Error ? err.name : "NetworkError",
        });
        throw err;
      }
    };
    restoreFetch = () => {
      window.fetch = origFetch;
    };
  }

  return () => {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
    restoreFetch?.();
  };
}
