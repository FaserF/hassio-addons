import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FaserfPerformanceEngine,
  NetworkSupervisor,
  OfflineMutationQueue,
  updateStatusFavicon,
  type MutationExecutor,
  type NetworkSupervisorSnapshot,
  type PerformancePreference,
} from "@faserf/pwa-core";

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
