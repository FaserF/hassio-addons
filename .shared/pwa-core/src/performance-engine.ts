/**
 * Adaptive Performance Engine (ported from CUSM usePerformanceEngine).
 * Detects constrained hardware, reduced-motion, data-saver, low battery,
 * high JS heap pressure (>85%), and main-thread long tasks (>100ms x4 in 10s),
 * toggling `.faserf-low-perf` with asymmetric hysteresis (15s on / 180s off).
 */

export type PerformancePreference = "intelligent" | "always-on" | "always-off";

export interface PerformanceEngineOptions {
  storageKey?: string;
  initialPreference?: PerformancePreference;
  startupGraceMs?: number;
  cooldownOnMs?: number;
  cooldownOffMs?: number;
  memoryPollMs?: number;
  className?: string;
  onChange?: (active: boolean, reason: string) => void;
}

interface BatteryLike extends EventTarget {
  level: number;
  charging: boolean;
}

interface MemoryLike {
  usedJSHeapSize: number;
  jsHeapSizeLimit: number;
}

interface NavigatorExtended extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
  getBattery?: () => Promise<BatteryLike>;
}

export const PERF_STORAGE_KEY = "faserf_perf_mode";

export class FaserfPerformanceEngine {
  private readonly storageKey: string;
  private readonly startupGraceMs: number;
  private readonly cooldownOnMs: number;
  private readonly cooldownOffMs: number;
  private readonly memoryPollMs: number;
  private readonly className: string;
  private readonly onChange?: (active: boolean, reason: string) => void;

  private preference: PerformancePreference;
  private lastSwitchAt: number;
  private startupTimer: ReturnType<typeof setTimeout> | null = null;
  private recoveryTimer: ReturnType<typeof setTimeout> | null = null;
  private memoryTimer: ReturnType<typeof setInterval> | null = null;
  private longTaskObserver: PerformanceObserver | null = null;
  private battery: BatteryLike | null = null;
  private batteryHandler: (() => void) | null = null;
  private started = false;

  constructor(options: PerformanceEngineOptions = {}) {
    this.storageKey = options.storageKey ?? PERF_STORAGE_KEY;
    this.startupGraceMs = options.startupGraceMs ?? 2500;
    this.cooldownOnMs = options.cooldownOnMs ?? 15_000;
    this.cooldownOffMs = options.cooldownOffMs ?? 180_000;
    this.memoryPollMs = options.memoryPollMs ?? 10_000;
    this.className = options.className ?? "faserf-low-perf";
    this.onChange = options.onChange;
    this.preference = options.initialPreference ?? this.loadPreference();
    this.lastSwitchAt = Date.now() - this.cooldownOffMs;
  }

  private loadPreference(): PerformancePreference {
    try {
      const saved = globalThis.localStorage?.getItem(this.storageKey);
      if (saved === "intelligent" || saved === "always-on" || saved === "always-off") return saved;
    } catch {
      // Storage unavailable
    }
    return "intelligent";
  }

  getPreference(): PerformancePreference {
    return this.preference;
  }

  setPreference(pref: PerformancePreference): void {
    this.preference = pref;
    try {
      globalThis.localStorage?.setItem(this.storageKey, pref);
    } catch {
      // Storage unavailable
    }
    if (this.started) {
      this.stop();
      this.start();
    }
  }

  /** Track frame delta (ms); activates low-perf throttle if sustained >20ms drops occur. */
  reportFrameDelta(deltaMs: number): void {
    if (this.preference !== "intelligent") return;
    if (deltaMs > 20) {
      this.applyMode(true, `frame delta ${Math.round(deltaMs)}ms > 20ms threshold`);
    }
  }

  getRecommendedShaderScale(): number {
    return this.isActive() ? 0.2 : 0.35;
  }

  isActive(): boolean {
    return Boolean(globalThis.document?.documentElement?.classList.contains(this.className));
  }

  evaluateStaticResources(): string | null {
    const nav = globalThis.navigator as NavigatorExtended | undefined;
    if (nav) {
      if (typeof nav.hardwareConcurrency === "number" && nav.hardwareConcurrency > 0 && nav.hardwareConcurrency <= 4) {
        return "limited CPU cores detected";
      }
      if (typeof nav.deviceMemory === "number" && nav.deviceMemory > 0 && nav.deviceMemory < 4) {
        return "limited device memory detected";
      }
      if (nav.connection?.saveData === true) {
        return "OS data saver active";
      }
    }
    if (
      typeof globalThis.matchMedia === "function" &&
      globalThis.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return "system reduced motion preference active";
    }
    if (this.battery && this.battery.level < 0.2 && !this.battery.charging) {
      return "low battery detected";
    }
    return null;
  }

  private checkMemoryPressure(): boolean {
    const perf = globalThis.performance as (Performance & { memory?: MemoryLike }) | undefined;
    const mem = perf?.memory;
    if (!mem || !mem.jsHeapSizeLimit) return false;
    return mem.usedJSHeapSize / mem.jsHeapSizeLimit > 0.85;
  }

  applyMode(active: boolean, reason: string, manualOverride = false, now = Date.now()): boolean {
    const root = globalThis.document?.documentElement;
    if (!root) return false;
    const wasActive = root.classList.contains(this.className);
    if (active === wasActive) return false;

    if (!manualOverride) {
      const elapsed = now - this.lastSwitchAt;
      if (active && elapsed < this.cooldownOnMs) return false;
      if (!active && elapsed < this.cooldownOffMs) return false;
    }

    this.lastSwitchAt = now;
    root.classList.toggle(this.className, active);
    root.classList.toggle("low-perf", active);
    this.onChange?.(active, reason);
    if (typeof globalThis.window?.dispatchEvent === "function" && typeof CustomEvent === "function") {
      globalThis.window.dispatchEvent(new CustomEvent("faserf:low-perf-changed", { detail: { active, reason } }));
    }
    return true;
  }

  start(): void {
    if (this.started) return;
    this.started = true;

    if (this.preference === "always-on") {
      this.applyMode(true, "always-on preference active", true);
      return;
    }
    if (this.preference === "always-off") {
      this.applyMode(false, "always-off preference active", true);
      return;
    }

    const nav = globalThis.navigator as NavigatorExtended | undefined;
    if (typeof nav?.getBattery === "function") {
      nav.getBattery().then((battery) => {
        if (!this.started) return;
        this.battery = battery;
        this.batteryHandler = () => {
          const reason = this.evaluateStaticResources();
          if (reason) this.applyMode(true, reason);
          else if (!this.checkMemoryPressure()) this.applyMode(false, "battery state restored");
        };
        battery.addEventListener("levelchange", this.batteryHandler);
        battery.addEventListener("chargingchange", this.batteryHandler);
        this.batteryHandler();
      }).catch(() => {
        // Battery API denied or unavailable
      });
    }

    this.startupTimer = setTimeout(() => {
      const staticReason = this.evaluateStaticResources();
      if (staticReason) {
        this.applyMode(true, staticReason);
        return;
      }
      if (this.checkMemoryPressure()) {
        this.applyMode(true, "application memory pressure");
      }
      this.initLongTaskObserver();
    }, this.startupGraceMs);

    this.memoryTimer = setInterval(() => {
      if (globalThis.document?.visibilityState === "visible" && this.checkMemoryPressure()) {
        this.applyMode(true, "application memory pressure");
      }
    }, this.memoryPollMs);
  }

  private initLongTaskObserver(): void {
    if (typeof PerformanceObserver === "undefined") return;
    try {
      let spikes = 0;
      let lastSpikeAt = Date.now();
      this.longTaskObserver = new PerformanceObserver((list) => {
        if (globalThis.document?.visibilityState !== "visible") return;
        const now = Date.now();
        if (now - lastSpikeAt > 10_000) spikes = 0;
        for (const entry of list.getEntries()) {
          if (entry.duration > 100) {
            spikes += 1;
            lastSpikeAt = now;
            if (spikes >= 4) {
              this.applyMode(true, "sustained main-thread load");
              spikes = 0;
              if (this.recoveryTimer) clearTimeout(this.recoveryTimer);
              this.recoveryTimer = setTimeout(() => {
                if (!this.evaluateStaticResources() && !this.checkMemoryPressure()) {
                  this.applyMode(false, "system load stabilized");
                }
              }, this.cooldownOffMs);
            }
          }
        }
      });
      this.longTaskObserver.observe({ entryTypes: ["longtask"] });
    } catch {
      // longtask entryType unsupported
    }
  }

  stop(): void {
    this.started = false;
    if (this.startupTimer) clearTimeout(this.startupTimer);
    if (this.recoveryTimer) clearTimeout(this.recoveryTimer);
    if (this.memoryTimer) clearInterval(this.memoryTimer);
    this.startupTimer = null;
    this.recoveryTimer = null;
    this.memoryTimer = null;
    this.longTaskObserver?.disconnect();
    this.longTaskObserver = null;
    if (this.battery && this.batteryHandler) {
      this.battery.removeEventListener("levelchange", this.batteryHandler);
      this.battery.removeEventListener("chargingchange", this.batteryHandler);
    }
    this.battery = null;
    this.batteryHandler = null;
  }
}
