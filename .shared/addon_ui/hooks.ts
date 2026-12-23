import { useCallback, useEffect, useMemo, useRef, useState, type DependencyList } from "react";
import {
  FaserfPerformanceEngine,
  NetworkSupervisor,
  OfflineMutationQueue,
  updateStatusFavicon,
  type MutationExecutor,
  type NetworkSupervisorSnapshot,
  type PerformancePreference,
} from "@faserf/pwa-core";
import {
  errorMessage,
  resolveAsyncViewState,
  type AsyncViewState,
  type AsyncViewStatus,
} from "@faserf/ui-core";

export function usePerformanceEngine(initialPreference?: PerformancePreference) {
  const engine = useMemo(() => new FaserfPerformanceEngine({ initialPreference }), [initialPreference]);
  const [lowPerf, setLowPerf] = useState(false);
  const [preference, setPreferenceState] = useState<PerformancePreference>(() => engine.getPreference());

  useEffect(() => {
    engine.start();
    setLowPerf(engine.isActive());
    const onChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ active: boolean }>).detail;
      setLowPerf(Boolean(detail?.active));
    };
    globalThis.window?.addEventListener("faserf:low-perf-changed", onChanged);
    return () => {
      globalThis.window?.removeEventListener("faserf:low-perf-changed", onChanged);
      engine.stop();
    };
  }, [engine]);

  const setPreference = useCallback(
    (pref: PerformancePreference) => {
      engine.setPreference(pref);
      setPreferenceState(pref);
      setLowPerf(engine.isActive());
    },
    [engine]
  );

  return { lowPerf, preference, setPreference };
}

export interface UseNetworkResilienceOptions {
  appId?: string;
  healthUrl?: string;
  executor?: MutationExecutor;
  dynamicFavicon?: boolean;
}

export function useNetworkResilience(options: UseNetworkResilienceOptions = {}) {
  const { appId = "addon", healthUrl, executor, dynamicFavicon = true } = options;
  const queue = useMemo(() => new OfflineMutationQueue({ appId }), [appId]);
  const executorRef = useRef(executor);
  executorRef.current = executor;

  const [queuedCount, setQueuedCount] = useState(() => queue.count());
  const supervisor = useMemo(
    () =>
      new NetworkSupervisor({
        healthUrl,
        onReconnect: () => {
          if (executorRef.current) void queue.flush(executorRef.current);
        },
      }),
    [healthUrl, queue]
  );
  const [snapshot, setSnapshot] = useState<NetworkSupervisorSnapshot>(() => supervisor.getSnapshot());

  useEffect(() => {
    const unsub = supervisor.subscribe((snap) => {
      setSnapshot(snap);
      if (dynamicFavicon) updateStatusFavicon(snap.status, snap.isRetrying);
    });
    supervisor.start();
    const onQueueUpdate = (e: Event) => {
      const detail = (e as CustomEvent<{ count: number; storageKey: string }>).detail;
      if (detail?.storageKey === queue.storageKey) setQueuedCount(detail.count);
    };
    globalThis.window?.addEventListener("faserf:offline-queue-updated", onQueueUpdate);
    const expiryTimer = setInterval(() => queue.checkExpired(), 30_000);
    return () => {
      unsub();
      supervisor.stop();
      globalThis.window?.removeEventListener("faserf:offline-queue-updated", onQueueUpdate);
      clearInterval(expiryTimer);
    };
  }, [supervisor, queue, dynamicFavicon]);

  return {
    ...snapshot,
    queuedCount,
    queue,
    supervisor,
    retryNow: () => supervisor.checkNow(),
  };
}

export function useOptimisticState<T>(initialState: T) {
  const [state, setState] = useState<T>(initialState);
  const [isPending, setIsPending] = useState(false);

  const updateOptimistically = useCallback(
    async (
      updateFn: (prev: T) => T,
      actionFn: () => Promise<T | { data?: T } | void>,
      rollbackFn?: (prev: T, err: unknown) => T
    ) => {
      const previous = state;
      setState((prev) => updateFn(prev));
      setIsPending(true);
      try {
        const result = await actionFn();
        if (result !== undefined && result !== null) {
          const next = typeof result === "object" && "data" in result && result.data !== undefined ? result.data : (result as T);
          setState(next);
        }
        return result;
      } catch (err) {
        setState(rollbackFn ? rollbackFn(previous, err) : previous);
        throw err;
      } finally {
        setIsPending(false);
      }
    },
    [state]
  );

  return [state, updateOptimistically, isPending, setState] as const;
}

export function useUrlState<T extends string>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const params = new URLSearchParams(globalThis.window?.location?.search ?? "");
      return (params.get(key) as T) || defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const setUrlValue = useCallback(
    (next: T) => {
      setValue(next);
      try {
        const url = new URL(globalThis.window.location.href);
        if (!next || next === defaultValue) url.searchParams.delete(key);
        else url.searchParams.set(key, next);
        globalThis.window.history.replaceState({}, "", url.toString());
      } catch {
        // History API unavailable
      }
    },
    [key, defaultValue]
  );

  return [value, setUrlValue] as const;
}

export interface UseSilentPollingOptions {
  intervalMs: number;
  enabled?: boolean;
  pauseWhenHidden?: boolean;
  immediate?: boolean;
}

/**
 * Silent background polling hook (no scroll jump / no spinner flash on subsequent ticks).
 * The callback receives `silent: boolean` (`false` only on first run when `hasLoaded` is false).
 */
export function useSilentPolling(
  callback: (silent: boolean) => Promise<void> | void,
  options: UseSilentPollingOptions
) {
  const { intervalMs, enabled = true, pauseWhenHidden = true, immediate = true } = options;
  const cbRef = useRef(callback);
  cbRef.current = callback;
  const hasLoadedRef = useRef(false);
  const inFlightRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  const refresh = useCallback(async (silent = true) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(true);
    try {
      await cbRef.current(silent);
      hasLoadedRef.current = true;
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } finally {
      inFlightRef.current = false;
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    if (immediate) void refresh(hasLoadedRef.current);
    if (intervalMs <= 0) return;
    const id = globalThis.setInterval(() => {
      if (pauseWhenHidden && globalThis.document?.hidden) return;
      void refresh(true);
    }, intervalMs);
    return () => globalThis.clearInterval(id);
  }, [enabled, immediate, intervalMs, pauseWhenHidden, refresh]);

  return { busy, lastUpdated, refresh, hasLoaded: hasLoadedRef.current };
}

export interface UseScrollChromeOptions {
  hideThresholdPx?: number;
  showThresholdPx?: number;
  minScrollToHidePx?: number;
  enabled?: boolean;
}

/**
 * Scroll-aware chrome hook for React PWAs.
 * Hides the floating bottom dock when scrolling down and reveals it on scroll-up, top, or bottom.
 */
export function useScrollChrome(options: UseScrollChromeOptions = {}) {
  const { hideThresholdPx = 24, showThresholdPx = 10, minScrollToHidePx = 48, enabled = true } = options;
  const [hidden, setHidden] = useState(false);
  const [compact, setCompact] = useState(false);
  const lastYRef = useRef(0);
  const rafRef = useRef(0);

  const reveal = useCallback(() => {
    setHidden(false);
    setCompact((globalThis.window?.scrollY ?? 0) > 24);
  }, []);

  useEffect(() => {
    if (!enabled || !globalThis.window) return;
    lastYRef.current = globalThis.window.scrollY;
    const onScroll = () => {
      if (rafRef.current) return;
      rafRef.current = globalThis.window.requestAnimationFrame(() => {
        rafRef.current = 0;
        const y = globalThis.window.scrollY;
        const doc = globalThis.document?.documentElement;
        const nearBottom = doc ? doc.scrollHeight - y - globalThis.window.innerHeight <= 32 : false;
        setCompact(y > 28);
        if (y <= 24 || nearBottom) {
          setHidden(false);
          lastYRef.current = y;
          return;
        }
        const delta = y - lastYRef.current;
        if (delta > hideThresholdPx && y > minScrollToHidePx) {
          setHidden(true);
          lastYRef.current = y;
        } else if (delta < -showThresholdPx) {
          setHidden(false);
          lastYRef.current = y;
        }
      });
    };
    globalThis.window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafRef.current) globalThis.window.cancelAnimationFrame(rafRef.current);
      globalThis.window.removeEventListener("scroll", onScroll);
    };
  }, [enabled, hideThresholdPx, showThresholdPx, minScrollToHidePx]);

  return { hidden, compact, reveal };
}

export function useTableScrollIndicators(containerSelector = ".overflow-x-auto") {
  useEffect(() => {
    const doc = globalThis.document;
    if (!doc) return;

    const update = (el: HTMLElement) => {
      const left = el.querySelector<HTMLButtonElement>(".faserf-scroll-arrow-left");
      const right = el.querySelector<HTMLButtonElement>(".faserf-scroll-arrow-right");
      if (!left || !right) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 4) {
        left.classList.remove("visible");
        right.classList.remove("visible");
        return;
      }
      left.classList.toggle("visible", el.scrollLeft > 8);
      right.classList.toggle("visible", el.scrollLeft < max - 8);
      left.style.left = `${el.scrollLeft + 8}px`;
      right.style.left = `${el.scrollLeft + el.clientWidth - 42}px`;
    };

    const attach = () => {
      doc.querySelectorAll<HTMLElement>(containerSelector).forEach((el) => {
        if (el.dataset.faserfScrollBound) {
          update(el);
          return;
        }
        el.dataset.faserfScrollBound = "1";
        if (globalThis.getComputedStyle(el).position === "static") el.style.position = "relative";
        const mkArrow = (dir: "left" | "right") => {
          const btn = doc.createElement("button");
          btn.type = "button";
          btn.className = `faserf-scroll-arrow-${dir}`;
          btn.setAttribute("aria-label", dir === "left" ? "Scroll left" : "Scroll right");
          btn.textContent = dir === "left" ? "‹" : "›";
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            el.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
          });
          return btn;
        };
        el.appendChild(mkArrow("left"));
        el.appendChild(mkArrow("right"));
        el.addEventListener("scroll", () => update(el), { passive: true });
        update(el);
      });
    };

    attach();
    const mo = new MutationObserver(attach);
    mo.observe(doc.body, { childList: true, subtree: true });
    globalThis.window?.addEventListener("resize", attach);
    return () => {
      mo.disconnect();
      globalThis.window?.removeEventListener("resize", attach);
    };
  }, [containerSelector]);
}

export interface UseAsyncViewOptions<T> {
  isEmpty?: (data: T) => boolean;
  immediate?: boolean;
  emptyHeading?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  errorHeading?: string;
  retryLabel?: string;
}

export interface UseAsyncViewResult<T> {
  state: AsyncViewState<T>;
  status: AsyncViewStatus;
  loading: boolean;
  error: string | null;
  data: T | undefined;
  retry: () => void;
  reload: () => void;
  setData: (next: T | null) => void;
}

/**
 * Unified async data-view hook enforcing the 4-state contract:
 * `loading` | `empty` | `error` (with `retry()`) | `data`.
 */
export function useAsyncView<T>(
  fetcher: (signal: AbortSignal) => Promise<T>,
  deps: DependencyList = [],
  options: UseAsyncViewOptions<T> = {},
): UseAsyncViewResult<T> {
  const {
    isEmpty,
    immediate = true,
    emptyHeading,
    emptyDescription,
    emptyActionLabel,
    errorHeading,
    retryLabel,
  } = options;
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const isEmptyRef = useRef(isEmpty);
  isEmptyRef.current = isEmpty;

  const [loading, setLoading] = useState(immediate);
  const [rawError, setRawError] = useState<unknown>(null);
  const [data, setDataState] = useState<T | null | undefined>(undefined);
  const [nonce, setNonce] = useState(0);

  const retry = useCallback(() => {
    setNonce((n) => n + 1);
  }, []);

  const setData = useCallback((next: T | null) => {
    setRawError(null);
    setLoading(false);
    setDataState(next);
  }, []);

  useEffect(() => {
    if (!immediate && nonce === 0) return;
    const ctrl = new AbortController();
    let active = true;
    setLoading(true);
    setRawError(null);
    Promise.resolve()
      .then(() => fetcherRef.current(ctrl.signal))
      .then((result) => {
        if (!active || ctrl.signal.aborted) return;
        setDataState(result);
        setLoading(false);
      })
      .catch((err) => {
        if (!active || ctrl.signal.aborted) return;
        setRawError(err);
        setLoading(false);
      });
    return () => {
      active = false;
      ctrl.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [immediate, nonce, ...deps]);

  const state = useMemo(
    () =>
      resolveAsyncViewState<T>({
        loading,
        error: rawError,
        data,
        isEmpty: isEmptyRef.current,
        emptyHeading,
        emptyDescription,
        emptyActionLabel,
        errorHeading,
        retryLabel,
      }),
    [loading, rawError, data, emptyHeading, emptyDescription, emptyActionLabel, errorHeading, retryLabel],
  );

  return {
    state,
    status: state.status,
    loading: state.status === "loading",
    error: state.status === "error" ? errorMessage(state.error) : null,
    data: state.status === "data" ? state.data : undefined,
    retry,
    reload: retry,
    setData,
  };
}
