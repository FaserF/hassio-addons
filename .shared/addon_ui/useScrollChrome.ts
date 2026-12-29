import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

export type ScrollChromeStage = "expanded" | "compact" | "hidden";

export interface ScrollChromeTransitionInput {
  currentStage: ScrollChromeStage;
  scrollTop: number;
  maxScroll: number;
  deltaY: number;
  accumulatedDownPx: number;
  accumulatedUpPx: number;
  compactThresholdPx?: number;
  hideThresholdPx?: number;
  showThresholdPx?: number;
}

export interface ScrollChromeTransitionResult {
  stage: ScrollChromeStage;
  accumulatedDownPx: number;
  accumulatedUpPx: number;
}

/** Pure two-stage iOS 26 scroll-reactive bottom bar state machine. */
export function computeNextScrollChromeStage(
  input: ScrollChromeTransitionInput,
): ScrollChromeTransitionResult {
  const {
    currentStage,
    scrollTop,
    maxScroll,
    deltaY,
    compactThresholdPx = 36,
    hideThresholdPx = 140,
    showThresholdPx = 18,
  } = input;

  if (maxScroll <= 24 || scrollTop <= 24 || maxScroll - scrollTop <= 32) {
    return { stage: "expanded", accumulatedDownPx: 0, accumulatedUpPx: 0 };
  }

  let down = input.accumulatedDownPx;
  let up = input.accumulatedUpPx;
  let stage: ScrollChromeStage = currentStage;

  if (deltaY > 0) {
    up = 0;
    down += deltaY;
    if (down >= hideThresholdPx) {
      stage = "hidden";
    } else if (down >= compactThresholdPx && currentStage === "expanded") {
      stage = "compact";
    }
  } else if (deltaY < 0) {
    down = 0;
    up += -deltaY;
    if (up >= showThresholdPx) {
      stage = "expanded";
      up = 0;
    }
  }

  return { stage, accumulatedDownPx: down, accumulatedUpPx: up };
}

export interface UseScrollChromeOptions {
  compactThresholdPx?: number;
  hideThresholdPx?: number;
  showThresholdPx?: number;
  minScrollToHidePx?: number;
  enabled?: boolean;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  resetKey?: string | number;
}

/**
 * Scroll-aware chrome hook for React PWAs.
 * Drives two-stage iOS 26 transitions (expanded -> compact -> hidden) on a scroll container or window,
 * and reveals immediately on scroll-up, top, bottom, or tab switch (resetKey).
 */
export function useScrollChrome(options: UseScrollChromeOptions = {}) {
  const {
    compactThresholdPx = 36,
    hideThresholdPx = 140,
    showThresholdPx = 18,
    minScrollToHidePx = 36,
    enabled = true,
    scrollContainerRef,
    resetKey,
  } = options;
  const [stage, setStage] = useState<ScrollChromeStage>("expanded");
  const [isScrolled, setIsScrolled] = useState(false);
  const stageRef = useRef<ScrollChromeStage>("expanded");
  const lastYRef = useRef(0);
  const accDownRef = useRef(0);
  const accUpRef = useRef(0);
  const rafRef = useRef(0);

  const reveal = useCallback(() => {
    accDownRef.current = 0;
    accUpRef.current = 0;
    stageRef.current = "expanded";
    setStage("expanded");
    const el = scrollContainerRef?.current;
    const y = el ? el.scrollTop : (globalThis.window?.scrollY ?? 0);
    setIsScrolled(y > 24);
  }, [scrollContainerRef]);

  useEffect(() => {
    reveal();
  }, [resetKey, reveal]);

  useEffect(() => {
    if (!enabled) {
      reveal();
      return;
    }
    const target: HTMLElement | Window | undefined = scrollContainerRef?.current ?? globalThis.window;
    if (!target) return;

    const readMetrics = () => {
      const el = scrollContainerRef?.current;
      if (el) {
        return {
          scrollTop: el.scrollTop,
          maxScroll: Math.max(0, el.scrollHeight - el.clientHeight),
        };
      }
      const doc = globalThis.document?.documentElement;
      const winY = globalThis.window?.scrollY ?? 0;
      const maxScroll = doc && globalThis.window ? Math.max(0, doc.scrollHeight - globalThis.window.innerHeight) : 0;
      return { scrollTop: winY, maxScroll };
    };

    lastYRef.current = readMetrics().scrollTop;
    const onScroll = () => {
      if (rafRef.current || !globalThis.window) return;
      rafRef.current = globalThis.window.requestAnimationFrame(() => {
        rafRef.current = 0;
        const { scrollTop, maxScroll } = readMetrics();
        const deltaY = scrollTop - lastYRef.current;
        lastYRef.current = scrollTop;
        setIsScrolled(scrollTop > 28);

        const next = computeNextScrollChromeStage({
          currentStage: stageRef.current,
          scrollTop: scrollTop < minScrollToHidePx && deltaY > 0 ? 0 : scrollTop,
          maxScroll,
          deltaY,
          accumulatedDownPx: accDownRef.current,
          accumulatedUpPx: accUpRef.current,
          compactThresholdPx,
          hideThresholdPx,
          showThresholdPx,
        });
        accDownRef.current = next.accumulatedDownPx;
        accUpRef.current = next.accumulatedUpPx;
        if (next.stage !== stageRef.current) {
          stageRef.current = next.stage;
          setStage(next.stage);
        }
      });
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (rafRef.current && globalThis.window) globalThis.window.cancelAnimationFrame(rafRef.current);
      target.removeEventListener("scroll", onScroll);
    };
  }, [enabled, scrollContainerRef, compactThresholdPx, hideThresholdPx, showThresholdPx, minScrollToHidePx, reveal]);

  return { stage, hidden: stage === "hidden", compact: stage !== "expanded" || isScrolled, reveal };
}
