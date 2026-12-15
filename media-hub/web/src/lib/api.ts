export interface TrackItem {
  title: string;
  artist: string;
  subtitle?: string;
  artwork?: string;
  uri?: string;
  duration_s?: number;
  isrc?: string;
  objectUrl?: string;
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
  pending_update?: { version: string; reasons: string[] } | null;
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

export async function apiFetch<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, init);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { detail?: string }).detail || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export async function extractDominantColors(imageUrl: string): Promise<[string, string, string]> {
  const fallback: [string, string, string] = ["#1ed760", "#4f46e5", "#0ea5e9"];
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
