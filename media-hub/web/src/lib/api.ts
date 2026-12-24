import type { SchemaField } from "@faserf/addon-ui";

export interface TrackItem {
  title: string;
  artist: string;
  subtitle?: string;
  artwork?: string;
  uri?: string;
  provider?: string;
  album?: string;
  type?: string;
  duration_s?: number;
  isrc?: string;
  objectUrl?: string;
  streamUrl?: string;
}

export interface UiPrefs {
  audio_format: string;
  audio_bitrate: string;
  crossfade_s: number;
  amoled_mode: boolean;
  accent_color: string;
  glass_blur: number;
  mesh_backdrop: boolean;
  density: "comfortable" | "compact";
  animation_intensity: "full" | "reduced" | "off";
  default_tab: "home" | "search" | "library" | "store" | "settings";
  language: "en" | "de";
  gapless_preload: boolean;
  builtin_fallback: boolean;
  normalize_volume: boolean;
  auto_update_plugins: boolean;
  cache_max_mb: number;
  cache_ttl_days: number;
  public_guest_mode_enabled: boolean;
  novnc_enabled: boolean;
  default_deduplication_enabled: boolean;
  allowed_spotify_accounts: string[];
  allowed_youtube_accounts: string[];
  local_cli_bridge_enabled: boolean;
  allowed_cli_commands: string[];
}

export interface CastDevice {
  id: string;
  name: string;
  model?: string;
  host?: string;
  virtual?: boolean;
  kind?: "chromecast" | "home_assistant" | string;
}

export interface AvailableExtension {
  id: string;
  name: string;
  version: string;
  author: string;
  repo_url: string;
  description?: string;
}

export interface TrackInfoEntry {
  extension_id?: string;
  extension_name?: string;
  result?: Record<string, unknown>;
}

export interface UiLook {
  colors?: { accent?: string; background?: string; surface?: string };
  hide?: string[];
  wallpapers?: { title: string; url: string }[];
}

export interface HomeShelf {
  id: string;
  title: string;
  layout: string;
  items: TrackItem[];
}

export interface ExtensionSummary {
  id: string;
  name: string;
  version: string;
  author: string;
  enabled: boolean;
  private: boolean;
  error_count: number;
  last_error: string;
  description?: string;
  homepage?: string;
  repo_url?: string;
  has_icon?: boolean;
  actions?: string[];
  permissions?: string[];
  settings_count?: number;
  settings?: Record<string, unknown>;
  schema?: SchemaField[];
  sha256?: string;
  pending_update?: {
    version: string;
    reasons?: string[];
    escalated?: boolean;
    added_permissions?: string[];
  } | null;
}

export function getBasePrefix(): string {
  const path = window.location.pathname;
  const idx = path.indexOf("/api/hassio_ingress/");
  if (idx !== -1) {
    const rest = path.slice(idx);
    const parts = rest.split("/").filter(Boolean);
    if (parts.length >= 3) {
      return `/${parts.slice(0, 3).join("/")}`;
    }
  }
  return "";
}

export const BASE = getBasePrefix();

export interface DebugEvent {
  ts: string;
  kind: string;
  detail: string;
}

declare global {
  interface Window {
    __reveraDebug?: { events: DebugEvent[]; lastError: string };
  }
}

export function recordDebugEvent(kind: string, detail: string): void {
  if (typeof window === "undefined") return;
  if (!window.__reveraDebug) {
    window.__reveraDebug = { events: [], lastError: "" };
  }
  const buf = window.__reveraDebug;
  buf.events.push({ ts: new Date().toISOString(), kind, detail });
  if (buf.events.length > 80) buf.events.shift();
  if (kind.includes("error")) buf.lastError = detail;
}

if (typeof window !== "undefined") {
  window.addEventListener("error", (ev) => recordDebugEvent("window_error", ev.message || "Script error"));
  window.addEventListener("unhandledrejection", (ev) =>
    recordDebugEvent("promise_error", String((ev.reason as Error)?.message || ev.reason || "Rejection"))
  );
}

export async function apiFetch<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const t0 = performance.now();
  const res = await fetch(`${BASE}${path}`, init);
  const ms = Math.round(performance.now() - t0);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const msg = (err as { detail?: string }).detail || `HTTP ${res.status}`;
    recordDebugEvent("api_error", `${init?.method || "GET"} ${path} -> ${res.status} (${ms}ms): ${msg}`);
    throw new Error(msg);
  }
  recordDebugEvent("api_ok", `${init?.method || "GET"} ${path} -> ${res.status} (${ms}ms)`);
  return (await res.json()) as T;
}

export async function extractDominantColors(imageUrl: string): Promise<[string, string, string]> {
  const fallback: [string, string, string] = ["var(--faserf-accent)", "var(--faserf-info)", "var(--faserf-ok)"];
  if (!imageUrl || imageUrl.startsWith("icon.png")) return fallback;
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 16;
        canvas.height = 16;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(fallback);
        ctx.drawImage(img, 0, 0, 16, 16);
        const data = ctx.getImageData(0, 0, 16, 16).data;
        const sample = (offset: number) => {
          const r = data[offset] ?? 30;
          const g = data[offset + 1] ?? 215;
          const b = data[offset + 2] ?? 96;
          return `rgb(${r}, ${g}, ${b})`;
        };
        resolve([sample(40), sample(320), sample(640)]);
      } catch {
        resolve(fallback);
      }
    };
    img.onerror = () => resolve(fallback);
    img.src = imageUrl;
  });
}

export async function saveTrackOpfs(track: TrackItem): Promise<string> {
  if (!navigator.storage?.getDirectory) {
    throw new Error("OPFS not supported in this browser");
  }
  const resolved = await apiFetch<{ source?: { result?: { url?: string } } }>("/api/v1/resolve/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: track.title, artist: track.artist, quality: "flac" }),
  });
  const url = resolved.source?.result?.url;
  if (!url) throw new Error("No download stream URL returned");

  const resp = await fetch(url);
  const blob = await resp.blob();
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle("revera_offline", { create: true });
  const fname = `${track.artist} - ${track.title}.audio`.replace(/[^\w.-]+/g, "_");
  const file = await dir.getFileHandle(fname, { create: true });
  const writable = await file.createWritable();
  await writable.write(blob);
  await writable.close();
  return fname;
}

export async function listOpfsTracks(): Promise<{ name: string; getFile: () => Promise<File> }[]> {
  if (!navigator.storage?.getDirectory) return [];
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle("revera_offline", { create: true });
  const out: { name: string; getFile: () => Promise<File> }[] = [];
  for await (const [name, handle] of (dir as unknown as AsyncIterable<[string, FileSystemFileHandle]>)) {
    if (handle.kind === "file") {
      out.push({ name, getFile: () => handle.getFile() });
    }
  }
  return out;
}

export async function deleteOpfsTrack(name: string): Promise<void> {
  if (!navigator.storage?.getDirectory) return;
  const root = await navigator.storage.getDirectory();
  const dir = await root.getDirectoryHandle("revera_offline", { create: true });
  await dir.removeEntry(name);
}
