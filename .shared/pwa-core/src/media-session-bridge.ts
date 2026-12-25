export type UnifiedMediaAppId = "media" | "music" | "routines";

export interface UnifiedMediaRouteResolution {
  appId: UnifiedMediaAppId;
  subTab?: string;
  isLegacyAlias: boolean;
  supersededId?: string;
}

const LEGACY_MEDIA_TAB_MAP: Record<string, string> = {
  cinema: "cinema",
  video: "video",
  streaming_hub: "live_tv",
  "streaming-hub": "live_tv",
  media_hub: "home",
  mediahub: "home",
};

/**
 * Resolves unified Cinema / Video / Streaming / Live TV / Music / Routines PWA routes,
 * aliasing legacy standalone slugs (`cinema`, `video`, `streaming_hub`, `media_hub`)
 * cleanly into `media` with explicit sub-tab routing metadata.
 */
export function resolveUnifiedMediaRoute(
  idOrUri: string,
): UnifiedMediaRouteResolution | null {
  const trimmed = idOrUri.trim();
  if (!trimmed) return null;

  const withoutScheme = trimmed.replace(/^faserf-app:\/\//i, "").replace(/^\/+/, "");
  const [rawPath, rawQuery = ""] = withoutScheme.split("?");
  const host = (rawPath ?? "").split("/")[0]?.toLowerCase() ?? "";
  const params = new URLSearchParams(rawQuery);
  const queryTab = params.get("tab")?.trim() || undefined;

  const legacySubTab = LEGACY_MEDIA_TAB_MAP[host];
  if (legacySubTab) {
    return {
      appId: "media",
      subTab: queryTab ?? legacySubTab,
      isLegacyAlias: true,
      supersededId: host,
    };
  }
  if (host === "media") {
    return { appId: "media", subTab: queryTab, isLegacyAlias: false };
  }
  if (host === "music") {
    return { appId: "music", subTab: queryTab, isLegacyAlias: false };
  }
  if (host === "routines" || host === "automations" || host === "automation") {
    return {
      appId: "routines",
      subTab: queryTab,
      isLegacyAlias: host !== "routines",
    };
  }
  return null;
}

export interface MediaSessionMetadataSpec {
  title: string;
  artist?: string;
  album?: string;
  artworkUrl?: string;
  playbackState?: "none" | "paused" | "playing";
}

export interface MediaSessionHandlers {
  play?: () => void;
  pause?: () => void;
  previoustrack?: () => void;
  nexttrack?: () => void;
  seekbackward?: () => void;
  seekforward?: () => void;
}

interface MediaSessionLike {
  metadata: unknown;
  playbackState?: string;
  setActionHandler?: (action: string, handler: (() => void) | null) => void;
}

/**
 * Safely synchronizes now-playing metadata and transport handlers with `navigator.mediaSession`
 * when available in browser / PWA contexts. Returns a cleanup function.
 */
export function syncMediaSessionMetadata(
  spec: MediaSessionMetadataSpec,
  handlers: MediaSessionHandlers = {},
  sessionOverride?: MediaSessionLike | null,
): () => void {
  const nav = typeof navigator !== "undefined" ? (navigator as unknown as { mediaSession?: MediaSessionLike }) : undefined;
  const session = sessionOverride !== undefined ? sessionOverride : nav?.mediaSession;
  if (!session) return () => {};

  const artwork = spec.artworkUrl
    ? [{ src: spec.artworkUrl, sizes: "512x512", type: "image/png" }]
    : [];
  const MetadataCtor = typeof globalThis !== "undefined"
    ? (globalThis as unknown as { MediaMetadata?: new (init: Record<string, unknown>) => unknown }).MediaMetadata
    : undefined;

  session.metadata = MetadataCtor
    ? new MetadataCtor({
        title: spec.title,
        artist: spec.artist ?? "",
        album: spec.album ?? "",
        artwork,
      })
    : {
        title: spec.title,
        artist: spec.artist ?? "",
        album: spec.album ?? "",
        artwork,
      };

  if (spec.playbackState) {
    session.playbackState = spec.playbackState;
  }

  const registered: string[] = [];
  if (typeof session.setActionHandler === "function") {
    for (const [action, fn] of Object.entries(handlers)) {
      if (typeof fn === "function") {
        session.setActionHandler(action, fn);
        registered.push(action);
      }
    }
  }

  return () => {
    if (typeof session.setActionHandler === "function") {
      for (const action of registered) {
        session.setActionHandler(action, null);
      }
    }
  };
}
