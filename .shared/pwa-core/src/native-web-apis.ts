/**
 * Native Web/PWA APIs: App Badging, ref-counted Screen Wake Lock, Window Controls Overlay,
 * Web Share & Share Target parsing, File Handling launchQueue, Video/Document PiP,
 * Fullscreen, and Haptic feedback.
 */

export interface WindowControlsOverlayState {
  visible: boolean;
  titlebarRect: { x: number; y: number; width: number; height: number } | null;
}

export interface IncomingSharePayload {
  title?: string;
  text?: string;
  url?: string;
}

export async function setAppBadgeCount(count: number): Promise<boolean> {
  if (typeof navigator === "undefined") return false;
  const n = navigator as Navigator & {
    setAppBadge?: (c?: number) => Promise<void>;
    clearAppBadge?: () => Promise<void>;
  };
  try {
    if (count > 0 && typeof n.setAppBadge === "function") {
      await n.setAppBadge(Math.floor(count));
      return true;
    }
    if (count <= 0 && typeof n.clearAppBadge === "function") {
      await n.clearAppBadge();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function clearAppBadgeCount(): Promise<boolean> {
  return setAppBadgeCount(0);
}

interface WakeLockSentinelLike {
  released: boolean;
  release: () => Promise<void>;
}

/** Reference-counted Screen Wake Lock manager with automatic re-acquire on tab visibility return. */
export class WakeLockManager {
  private reasons = new Set<string>();
  private sentinel: WakeLockSentinelLike | null = null;
  private visibilityAttached = false;

  private readonly onVisibility = (): void => {
    if (typeof document !== "undefined" && document.visibilityState === "visible" && this.reasons.size > 0) {
      void this.ensureSentinel();
    }
  };

  async acquire(reason: string): Promise<boolean> {
    this.reasons.add(reason.trim() || "default");
    if (!this.visibilityAttached && typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this.onVisibility);
      this.visibilityAttached = true;
    }
    return this.ensureSentinel();
  }

  async release(reason: string): Promise<void> {
    this.reasons.delete(reason.trim() || "default");
    if (this.reasons.size === 0) {
      await this.releaseSentinel();
      if (this.visibilityAttached && typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", this.onVisibility);
        this.visibilityAttached = false;
      }
    }
  }

  activeReasons(): string[] {
    return Array.from(this.reasons);
  }

  private async ensureSentinel(): Promise<boolean> {
    if (this.sentinel && !this.sentinel.released) return true;
    if (typeof navigator === "undefined") return false;
    const wl = (navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
    }).wakeLock;
    if (!wl?.request) return false;
    try {
      this.sentinel = await wl.request("screen");
      return true;
    } catch {
      return false;
    }
  }

  private async releaseSentinel(): Promise<void> {
    const cur = this.sentinel;
    this.sentinel = null;
    if (cur && !cur.released) {
      try {
        await cur.release();
      } catch {
        // Ignore already-released sentinel.
      }
    }
  }
}

export function readWindowControlsOverlayState(): WindowControlsOverlayState {
  if (typeof navigator === "undefined") return { visible: false, titlebarRect: null };
  const wco = (navigator as Navigator & {
    windowControlsOverlay?: {
      visible: boolean;
      getTitlebarAreaRect?: () => DOMRect;
    };
  }).windowControlsOverlay;
  if (!wco) return { visible: false, titlebarRect: null };
  const rect = wco.getTitlebarAreaRect?.();
  return {
    visible: Boolean(wco.visible),
    titlebarRect: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null,
  };
}

export function observeWindowControlsOverlay(onChange: (state: WindowControlsOverlayState) => void): () => void {
  onChange(readWindowControlsOverlayState());
  if (typeof navigator === "undefined") return () => undefined;
  const wco = (navigator as Navigator & {
    windowControlsOverlay?: EventTarget;
  }).windowControlsOverlay;
  if (!wco?.addEventListener) return () => undefined;
  const handler = () => onChange(readWindowControlsOverlayState());
  wco.addEventListener("geometrychange", handler);
  return () => wco.removeEventListener("geometrychange", handler);
}

export function canNativeShare(data?: ShareData): boolean {
  if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
  if (data && typeof navigator.canShare === "function") {
    try {
      return navigator.canShare(data);
    } catch {
      return false;
    }
  }
  return true;
}

export async function sharePayload(data: ShareData): Promise<"shared" | "copied" | "unsupported"> {
  if (canNativeShare(data)) {
    try {
      await navigator.share(data);
      return "shared";
    } catch {
      // Fall through to clipboard fallback if cancelled/blocked.
    }
  }
  const text = data.url || data.text || data.title || "";
  if (text && typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return "copied";
    } catch {
      return "unsupported";
    }
  }
  return "unsupported";
}

export function parseIncomingShareParams(search: string | URLSearchParams): IncomingSharePayload | null {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  const title = params.get("share_title") || params.get("title") || undefined;
  const text = params.get("share_text") || params.get("text") || undefined;
  const url = params.get("share_url") || params.get("url") || undefined;
  if (!title && !text && !url) return null;
  return { title, text, url };
}

export function observeLaunchQueueFiles(onFiles: (files: File[]) => void): boolean {
  if (typeof window === "undefined") return false;
  const lq = (window as Window & {
    launchQueue?: {
      setConsumer: (fn: (params: { files?: Array<{ getFile: () => Promise<File> }> }) => void) => void;
    };
  }).launchQueue;
  if (!lq?.setConsumer) return false;
  lq.setConsumer((launchParams) => {
    const handles = launchParams.files ?? [];
    if (handles.length === 0) return;
    void Promise.all(handles.map((h) => h.getFile())).then((files) => {
      if (files.length > 0) onFiles(files);
    });
  });
  return true;
}

export async function toggleVideoPiP(videoEl: HTMLVideoElement | null): Promise<boolean> {
  if (!videoEl || typeof document === "undefined") return false;
  try {
    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
      return false;
    }
    if (typeof videoEl.requestPictureInPicture === "function") {
      await videoEl.requestPictureInPicture();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export async function openDocumentPiP(options: { width?: number; height?: number } = {}): Promise<Window | null> {
  if (typeof window === "undefined") return null;
  const api = (window as Window & {
    documentPictureInPicture?: { requestWindow: (opts: { width?: number; height?: number }) => Promise<Window> };
  }).documentPictureInPicture;
  if (!api?.requestWindow) return null;
  try {
    return await api.requestWindow({ width: options.width ?? 420, height: options.height ?? 260 });
  } catch {
    return null;
  }
}

export async function toggleFullscreen(el?: HTMLElement | null): Promise<boolean> {
  if (typeof document === "undefined") return false;
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return false;
    }
    const target = el ?? document.documentElement;
    if (typeof target.requestFullscreen === "function") {
      await target.requestFullscreen();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function vibrateHaptic(pattern: number | number[] = 12): boolean {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}
