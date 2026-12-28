/**
 * Unified PWA Permissions & Native Capabilities Hub.
 * Safely queries `navigator.permissions` + feature-detects modern Web APIs without throwing
 * on unsupported browsers (Safari/iOS, Firefox, WebViews).
 */

export type CapabilityId =
  | "notifications"
  | "microphone"
  | "camera"
  | "clipboard-read"
  | "clipboard-write"
  | "geolocation"
  | "persistent-storage"
  | "screen-wake-lock"
  | "background-sync"
  | "periodic-background-sync"
  | "badging"
  | "webauthn";

export type CapabilityState = "granted" | "denied" | "prompt" | "supported" | "unsupported";

export interface CapabilityStatus {
  id: CapabilityId;
  state: CapabilityState;
  supported: boolean;
  canRequest: boolean;
  detail?: string;
}

export interface PermissionsSnapshot {
  capabilities: Record<CapabilityId, CapabilityStatus>;
  updatedAt: number;
}

export const ALL_CAPABILITY_IDS: readonly CapabilityId[] = [
  "notifications",
  "microphone",
  "camera",
  "clipboard-read",
  "clipboard-write",
  "geolocation",
  "persistent-storage",
  "screen-wake-lock",
  "background-sync",
  "periodic-background-sync",
  "badging",
  "webauthn",
] as const;

type PermListener = (snapshot: PermissionsSnapshot) => void;

function nav(): (Navigator & Record<string, unknown>) | null {
  return typeof navigator !== "undefined" ? (navigator as unknown as Navigator & Record<string, unknown>) : null;
}

async function queryPermissionApi(name: string): Promise<CapabilityState | null> {
  const n = nav();
  if (!n || !n.permissions || typeof n.permissions.query !== "function") return null;
  try {
    const status = await n.permissions.query({ name: name as PermissionName });
    if (status.state === "granted" || status.state === "denied" || status.state === "prompt") {
      return status.state;
    }
    return null;
  } catch {
    return null;
  }
}

export async function inspectCapability(id: CapabilityId): Promise<CapabilityStatus> {
  const n = nav();
  const win = typeof window !== "undefined" ? (window as unknown as Record<string, unknown>) : null;
  switch (id) {
    case "notifications": {
      if (!win || typeof Notification === "undefined") {
        return { id, state: "unsupported", supported: false, canRequest: false };
      }
      const p = Notification.permission;
      const state: CapabilityState = p === "granted" ? "granted" : p === "denied" ? "denied" : "prompt";
      return { id, state, supported: true, canRequest: state === "prompt" };
    }
    case "microphone":
    case "camera": {
      const supported = Boolean(n?.mediaDevices && typeof n.mediaDevices.getUserMedia === "function");
      if (!supported) return { id, state: "unsupported", supported: false, canRequest: false };
      const q = await queryPermissionApi(id);
      const state = q ?? "prompt";
      return { id, state, supported: true, canRequest: state !== "denied" };
    }
    case "clipboard-read":
    case "clipboard-write": {
      const clip = n?.clipboard as { readText?: unknown; writeText?: unknown } | undefined;
      const supported = id === "clipboard-read" ? typeof clip?.readText === "function" : typeof clip?.writeText === "function";
      if (!supported) return { id, state: "unsupported", supported: false, canRequest: false };
      const q = await queryPermissionApi(id);
      const state = q ?? (id === "clipboard-write" ? "granted" : "prompt");
      return { id, state, supported: true, canRequest: state === "prompt" };
    }
    case "geolocation": {
      if (!n?.geolocation) return { id, state: "unsupported", supported: false, canRequest: false };
      const q = await queryPermissionApi("geolocation");
      const state = q ?? "prompt";
      return { id, state, supported: true, canRequest: state !== "denied" };
    }
    case "persistent-storage": {
      const storage = n?.storage as { persisted?: () => Promise<boolean>; persist?: () => Promise<boolean> } | undefined;
      if (!storage?.persisted || !storage?.persist) {
        return { id, state: "unsupported", supported: false, canRequest: false };
      }
      try {
        const persisted = await storage.persisted();
        return { id, state: persisted ? "granted" : "prompt", supported: true, canRequest: !persisted };
      } catch {
        return { id, state: "prompt", supported: true, canRequest: true };
      }
    }
    case "screen-wake-lock": {
      const supported = Boolean(n?.wakeLock && typeof (n.wakeLock as { request?: unknown }).request === "function");
      return { id, state: supported ? "supported" : "unsupported", supported, canRequest: false };
    }
    case "background-sync": {
      const supported = Boolean(win && "SyncManager" in win && n && "serviceWorker" in n);
      return { id, state: supported ? "supported" : "unsupported", supported, canRequest: false };
    }
    case "periodic-background-sync": {
      const supported = Boolean(win && "PeriodicSyncManager" in win && n && "serviceWorker" in n);
      if (!supported) return { id, state: "unsupported", supported: false, canRequest: false };
      const q = await queryPermissionApi("periodic-background-sync");
      return { id, state: q ?? "supported", supported: true, canRequest: false };
    }
    case "badging": {
      const supported = typeof n?.setAppBadge === "function";
      return { id, state: supported ? "supported" : "unsupported", supported, canRequest: false };
    }
    case "webauthn": {
      const supported = Boolean(win && "PublicKeyCredential" in win);
      return { id, state: supported ? "supported" : "unsupported", supported, canRequest: false };
    }
  }
}

export class PermissionsManager {
  private listeners = new Set<PermListener>();
  private watchedStatuses: PermissionStatus[] = [];

  async inspectAll(): Promise<PermissionsSnapshot> {
    const entries = await Promise.all(
      ALL_CAPABILITY_IDS.map(async (id) => [id, await inspectCapability(id)] as const),
    );
    const capabilities = Object.fromEntries(entries) as Record<CapabilityId, CapabilityStatus>;
    return { capabilities, updatedAt: Date.now() };
  }

  subscribe(listener: PermListener): () => void {
    this.listeners.add(listener);
    if (this.listeners.size === 1) {
      void this.attachWatchers();
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.detachWatchers();
      }
    };
  }

  async notifyChange(): Promise<PermissionsSnapshot> {
    const snap = await this.inspectAll();
    this.listeners.forEach((l) => l(snap));
    return snap;
  }

  async requestCapability(id: CapabilityId): Promise<CapabilityStatus> {
    const n = nav();
    try {
      switch (id) {
        case "notifications":
          if (typeof Notification !== "undefined" && Notification.requestPermission) {
            await Notification.requestPermission();
          }
          break;
        case "microphone":
          if (n?.mediaDevices?.getUserMedia) {
            const stream = await n.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach((t) => t.stop());
          }
          break;
        case "camera":
          if (n?.mediaDevices?.getUserMedia) {
            const stream = await n.mediaDevices.getUserMedia({ video: true });
            stream.getTracks().forEach((t) => t.stop());
          }
          break;
        case "clipboard-read":
          if (n?.clipboard?.readText) {
            await n.clipboard.readText();
          }
          break;
        case "geolocation":
          if (n?.geolocation) {
            await new Promise<void>((resolve, reject) => {
              n.geolocation.getCurrentPosition(() => resolve(), reject, { timeout: 8000 });
            });
          }
          break;
        case "persistent-storage": {
          const storage = n?.storage as { persist?: () => Promise<boolean> } | undefined;
          if (storage?.persist) await storage.persist();
          break;
        }
        default:
          break;
      }
    } catch {
      // User dismissed or browser blocked; re-inspect below returns exact state.
    }
    const updated = await inspectCapability(id);
    if (this.listeners.size > 0) void this.notifyChange();
    return updated;
  }

  private async attachWatchers(): Promise<void> {
    const n = nav();
    if (!n?.permissions?.query) return;
    const names = ["notifications", "microphone", "camera", "clipboard-read", "geolocation"];
    for (const name of names) {
      try {
        const st = await n.permissions.query({ name: name as PermissionName });
        st.onchange = () => {
          void this.notifyChange();
        };
        this.watchedStatuses.push(st);
      } catch {
        // Unsupported permission name in this browser.
      }
    }
  }

  private detachWatchers(): void {
    for (const st of this.watchedStatuses) {
      st.onchange = null;
    }
    this.watchedStatuses = [];
  }
}
