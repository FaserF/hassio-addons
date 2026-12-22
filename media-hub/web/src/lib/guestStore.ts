/**
 * Tier 3 Guest Mode local store (localStorage with in-memory fallback).
 * Supports 1-click "Claim & Merge Guest Data" into an authenticated server profile.
 */

export interface GuestTrackRef {
  id: string;
  title: string;
  artist: string;
  album?: string;
  artworkUrl?: string;
  addedAt: number;
}

export interface GuestPlaylist {
  id: string;
  name: string;
  tracks: GuestTrackRef[];
  updatedAt: number;
}

export interface GuestDataSnapshot {
  likedTracks: GuestTrackRef[];
  playlists: GuestPlaylist[];
  history: GuestTrackRef[];
  exportedAt: number;
}

const STORAGE_KEY = "media_hub_guest_data_v1";
let memoryFallback: GuestDataSnapshot | null = null;

function emptySnapshot(): GuestDataSnapshot {
  return { likedTracks: [], playlists: [], history: [], exportedAt: Date.now() };
}

export function loadGuestData(): GuestDataSnapshot {
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GuestDataSnapshot>;
      const snap: GuestDataSnapshot = {
        likedTracks: Array.isArray(parsed.likedTracks) ? parsed.likedTracks : [],
        playlists: Array.isArray(parsed.playlists) ? parsed.playlists : [],
        history: Array.isArray(parsed.history) ? parsed.history : [],
        exportedAt: typeof parsed.exportedAt === "number" ? parsed.exportedAt : Date.now(),
      };
      memoryFallback = snap;
      return snap;
    }
  } catch {
    // localStorage unavailable (private mode / Node test env)
  }
  return memoryFallback ? { ...memoryFallback } : emptySnapshot();
}

export function saveGuestData(data: GuestDataSnapshot): void {
  const next: GuestDataSnapshot = { ...data, exportedAt: Date.now() };
  memoryFallback = next;
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable or quota exceeded; memoryFallback remains active
  }
}

export function toggleGuestLike(track: GuestTrackRef): GuestDataSnapshot {
  const cur = loadGuestData();
  const exists = cur.likedTracks.some((t) => t.id === track.id);
  const next: GuestDataSnapshot = {
    ...cur,
    likedTracks: exists
      ? cur.likedTracks.filter((t) => t.id !== track.id)
      : [{ ...track, addedAt: Date.now() }, ...cur.likedTracks],
  };
  saveGuestData(next);
  return next;
}

export function recordGuestHistory(track: GuestTrackRef, maxItems = 200): GuestDataSnapshot {
  const cur = loadGuestData();
  const next: GuestDataSnapshot = {
    ...cur,
    history: [{ ...track, addedAt: Date.now() }, ...cur.history.filter((t) => t.id !== track.id)].slice(0, maxItems),
  };
  saveGuestData(next);
  return next;
}

export function buildClaimGuestPayload(): GuestDataSnapshot {
  return loadGuestData();
}

export function clearGuestData(): void {
  memoryFallback = null;
  try {
    globalThis.localStorage?.removeItem(STORAGE_KEY);
  } catch {
    // storage unavailable
  }
}
