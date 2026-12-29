/**
 * TV inline preview dwell coordination aligned with
 * `inline-preview-v1.schema.json`.
 */
import { prefersReducedMotion } from "./motion";

export type TvPreviewDwellMode = "fast" | "normal" | "relaxed";
export type TvPreviewSurface = "hero" | "cover";

export interface TvInlinePreviewRequest {
  id: string;
  surface?: TvPreviewSurface;
  streamUrl?: string;
  deepLink?: string;
  isTrailer?: boolean;
  startPositionMs?: number;
}

export interface TvInlinePreviewSpec {
  dwellMode?: TvPreviewDwellMode;
  enabled?: boolean;
  isTv?: boolean;
  reducedMotion?: boolean;
  onStart?: (req: TvInlinePreviewRequest) => void;
  onStop?: (id: string, handoffPositionMs: number) => void;
  setTimer?: (cb: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export interface TvPreviewActiveState {
  activeId: string | null;
  pendingId: string | null;
  request: TvInlinePreviewRequest | null;
  positionMs: number;
  isPlaying: boolean;
}

const HERO_DWELL_MS: Record<TvPreviewDwellMode, number> = {
  fast: 450,
  normal: 650,
  relaxed: 1000,
};

const COVER_DWELL_MS: Record<TvPreviewDwellMode, number> = {
  fast: 650,
  normal: 900,
  relaxed: 1300,
};

export function getHeroDwellMs(mode: TvPreviewDwellMode = "normal"): number {
  return HERO_DWELL_MS[mode];
}

export function getCoverDwellMs(mode: TvPreviewDwellMode = "normal"): number {
  return COVER_DWELL_MS[mode];
}

/**
 * Appends `startMs` only for non-trailer direct streams when position > 0.
 */
export function buildFullscreenContinueUrl(
  baseDeepLink: string,
  startPositionMs: number,
  isTrailer = false,
): string {
  const cleanUrl = baseDeepLink.trim();
  const pos = Math.max(0, Math.floor(Number.isFinite(startPositionMs) ? startPositionMs : 0));
  if (!cleanUrl || isTrailer || pos <= 0) return cleanUrl;

  const hashIdx = cleanUrl.indexOf("#");
  const withoutHash = hashIdx >= 0 ? cleanUrl.slice(0, hashIdx) : cleanUrl;
  const hash = hashIdx >= 0 ? cleanUrl.slice(hashIdx) : "";
  const sep = withoutHash.includes("?") ? "&" : "?";
  return `${withoutHash}${sep}startMs=${pos}${hash}`;
}

export class TvInlinePreviewCoordinator {
  private dwellMode: TvPreviewDwellMode;
  private enabled: boolean;
  private isTv: boolean;
  private reducedMotionOverride: boolean | undefined;
  private onStart?: (req: TvInlinePreviewRequest) => void;
  private onStop?: (id: string, handoffPositionMs: number) => void;
  private setTimer: (cb: () => void, ms: number) => unknown;
  private clearTimer: (handle: unknown) => void;

  private pendingTimer: unknown = null;
  private pendingRequest: TvInlinePreviewRequest | null = null;
  private activeRequest: TvInlinePreviewRequest | null = null;
  private positionMs = 0;
  private isPlaying = false;
  private detachListeners: (() => void) | null = null;

  constructor(spec: TvInlinePreviewSpec = {}) {
    this.dwellMode = spec.dwellMode ?? "normal";
    this.enabled = spec.enabled ?? true;
    this.isTv = spec.isTv ?? false;
    this.reducedMotionOverride = spec.reducedMotion;
    this.onStart = spec.onStart;
    this.onStop = spec.onStop;
    this.setTimer = spec.setTimer ?? ((cb, ms) => globalThis.setTimeout(cb, ms));
    this.clearTimer = spec.clearTimer ?? ((handle) => globalThis.clearTimeout(handle as ReturnType<typeof setTimeout>));
  }

  private isReducedMotion(): boolean {
    if (typeof this.reducedMotionOverride === "boolean") return this.reducedMotionOverride;
    return prefersReducedMotion();
  }

  configure(spec: Partial<Pick<TvInlinePreviewSpec, "dwellMode" | "enabled" | "isTv" | "reducedMotion">>): void {
    if (spec.dwellMode !== undefined) this.dwellMode = spec.dwellMode;
    if (spec.enabled !== undefined) this.enabled = spec.enabled;
    if (spec.isTv !== undefined) this.isTv = spec.isTv;
    if ("reducedMotion" in spec) this.reducedMotionOverride = spec.reducedMotion;

    if (!this.enabled || !this.isTv || this.isReducedMotion()) {
      this.stop();
    }
  }

  private clearPendingTimer(): void {
    if (this.pendingTimer !== null) {
      this.clearTimer(this.pendingTimer);
      this.pendingTimer = null;
    }
    this.pendingRequest = null;
  }

  /** Requests a preview after dwell timeout; enforces TV, enabled, reduced-motion, and single-active gates. */
  requestPreview(req: TvInlinePreviewRequest): boolean {
    this.clearPendingTimer();

    if (!this.isTv || !this.enabled || this.isReducedMotion() || !req.id.trim()) {
      if (this.activeRequest) this.stop();
      return false;
    }

    if (this.activeRequest && this.activeRequest.id !== req.id) {
      this.stop();
    }

    if (this.activeRequest?.id === req.id && this.isPlaying) {
      return true;
    }

    const dwellMs = req.surface === "hero"
      ? getHeroDwellMs(this.dwellMode)
      : getCoverDwellMs(this.dwellMode);

    this.pendingRequest = req;
    this.pendingTimer = this.setTimer(() => {
      const target = this.pendingRequest;
      this.pendingTimer = null;
      this.pendingRequest = null;
      if (!target || !this.isTv || !this.enabled || this.isReducedMotion()) return;
      this.activeRequest = target;
      this.positionMs = Math.max(0, Math.floor(target.startPositionMs ?? 0));
      this.isPlaying = true;
      this.onStart?.(target);
    }, dwellMs);

    return true;
  }

  /** Instantly cancels any pending or active preview when focus moves away. */
  cancelFocus(id?: string): void {
    if (!id || this.pendingRequest?.id === id) {
      this.clearPendingTimer();
    }
    if (!id || this.activeRequest?.id === id) {
      this.stop();
    }
  }

  reportPositionMs(ms: number): void {
    if (!this.activeRequest || !Number.isFinite(ms)) return;
    this.positionMs = Math.max(0, Math.floor(ms));
  }

  captureHandoffPositionMs(): number {
    if (!this.activeRequest || this.activeRequest.isTrailer) return 0;
    return this.positionMs;
  }

  stop(): number {
    this.clearPendingTimer();
    const handoff = this.captureHandoffPositionMs();
    const prev = this.activeRequest;
    this.activeRequest = null;
    this.isPlaying = false;
    this.positionMs = 0;
    if (prev) {
      this.onStop?.(prev.id, handoff);
    }
    return handoff;
  }

  getState(): TvPreviewActiveState {
    return {
      activeId: this.activeRequest?.id ?? null,
      pendingId: this.pendingRequest?.id ?? null,
      request: this.activeRequest,
      positionMs: this.positionMs,
      isPlaying: this.isPlaying,
    };
  }

  /** Attaches blur/visibilitychange auto-release listeners (safe in non-DOM envs). */
  attachAutoReleaseListeners(
    win: (Window & typeof globalThis) | undefined = globalThis.window,
    doc: Document | undefined = globalThis.document,
  ): void {
    this.detachAutoReleaseListeners();
    if (!win && !doc) return;

    const onBlur = () => {
      this.stop();
    };
    const onVisibilityChange = () => {
      if (doc?.hidden) this.stop();
    };

    win?.addEventListener("blur", onBlur);
    doc?.addEventListener("visibilitychange", onVisibilityChange);

    this.detachListeners = () => {
      win?.removeEventListener("blur", onBlur);
      doc?.removeEventListener("visibilitychange", onVisibilityChange);
      this.detachListeners = null;
    };
  }

  detachAutoReleaseListeners(): void {
    this.detachListeners?.();
  }

  dispose(): void {
    this.detachAutoReleaseListeners();
    this.stop();
  }
}

let sharedCoordinator: TvInlinePreviewCoordinator | null = null;

export function getSharedTvInlinePreviewCoordinator(): TvInlinePreviewCoordinator {
  if (!sharedCoordinator) {
    sharedCoordinator = new TvInlinePreviewCoordinator();
  }
  return sharedCoordinator;
}
