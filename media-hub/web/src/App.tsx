import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  Cast,
  Copy,
  Home,
  Library,
  Loader2,
  Maximize2,
  Pause,
  Play,
  Plus,
  QrCode,
  Search,
  SkipBack,
  SkipForward,
  Sliders,
  Store,
  Tv,
  Users,
} from "lucide-react";
import { CastModal } from "./components/CastModal";
import { HomeView } from "./components/HomeView";
import { ImmersivePlayer } from "./components/ImmersivePlayer";
import { LibraryView } from "./components/LibraryView";
import { MeshBackdrop } from "./components/MeshBackdrop";
import { OidcConfig, ProviderLoginModal } from "./components/ProviderLoginModal";
import { SettingsModal } from "./components/SettingsModal";
import { ProfileSheet, StorePanel } from "./components/StoreAndProfile";
import { TvView } from "./components/TvView";
import {
  AvailableExtension,
  BASE,
  ExtensionSummary,
  HomeShelf,
  TrackInfoEntry,
  TrackItem,
  UiLook,
  UiPrefs,
  apiFetch,
  deleteOpfsTrack,
  extractDominantColors,
  listOpfsTracks,
  saveTrackOpfs,
} from "./lib/api";
import { FloatingDock, ModalSheet, ToastBar } from "./shared/addon_ui";

type Tab = "home" | "search" | "library" | "store";

interface AuthInfo {
  authenticated: boolean;
  public_guest_mode_enabled?: boolean;
  display_name?: string;
  provider?: string;
  role?: string;
  avatar_url?: string;
  oidc?: OidcConfig;
}

const DEFAULT_PREFS: UiPrefs = {
  audio_format: "flac",
  audio_bitrate: "320k",
  crossfade_s: 4,
  amoled_mode: false,
  accent_color: "#1ed760",
  builtin_fallback: true,
  normalize_volume: true,
};

export function App() {
  const isTvRoute = window.location.pathname.endsWith("/tv") || window.location.pathname.endsWith("/cast-receiver");
  const [tvMode, setTvMode] = useState(isTvRoute);
  const [tab, setTab] = useState<Tab>("home");
  const [homeLoading, setHomeLoading] = useState(true);
  const [shelves, setShelves] = useState<HomeShelf[]>([]);
  const [recentTracks, setRecentTracks] = useState<TrackItem[]>([]);
  const [likedTracks, setLikedTracks] = useState<TrackItem[]>([]);
  const [extensions, setExtensions] = useState<ExtensionSummary[]>([]);
  const [availableExtensions, setAvailableExtensions] = useState<AvailableExtension[]>([]);
  const [repos, setRepos] = useState<string[]>([]);
  const [capabilities, setCapabilities] = useState<Record<string, unknown>>({});
  const [uiLook, setUiLook] = useState<UiLook | null>(null);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<TrackItem[]>([]);
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [liked, setLiked] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [castOpen, setCastOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefs, setPrefs] = useState<UiPrefs>(DEFAULT_PREFS);
  const [colors, setColors] = useState<[string, string, string]>(["#1ed760", "#4f46e5", "#0ea5e9"]);
  const [lyrics, setLyrics] = useState<string[]>([]);
  const [romanization, setRomanization] = useState<string[]>([]);
  const [trackInfo, setTrackInfo] = useState<TrackInfoEntry[]>([]);
  const [drillCollection, setDrillCollection] = useState<{ title: string; items: TrackItem[] } | null>(null);
  const [offlineTracks, setOfflineTracks] = useState<TrackItem[]>([]);
  const [localTracks, setLocalTracks] = useState<TrackItem[]>([]);
  const [sessionUrl, setSessionUrl] = useState("");
  const [auth, setAuth] = useState<AuthInfo | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [passQr, setPassQr] = useState<{ invite_uri?: string; qr_png_base64?: string } | null>(null);
  const [toast, setToast] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    try {
      const me = await apiFetch<AuthInfo>("/api/v1/auth/me");
      setAuth(me);
      if (!me.authenticated) {
        setLoginModalOpen(true);
        setHomeLoading(false);
        return;
      }
      setLoginModalOpen(false);
      const [statusRes, homeRes, extRes, histRes, setRes] = await Promise.all([
        apiFetch<{ capabilities: Record<string, unknown> }>("/api/v1/status"),
        apiFetch<{ shelves: HomeShelf[]; ui_look?: UiLook }>("/api/v1/library/home"),
        apiFetch<{
          extensions: ExtensionSummary[];
          available_extensions?: AvailableExtension[];
          repos: string[];
        }>("/api/v1/extensions").catch(() => ({
          extensions: [],
          available_extensions: [],
          repos: [],
        })),
        apiFetch<{ items?: TrackItem[]; liked?: TrackItem[] }>("/api/v1/history/recent").catch(() => ({
          items: [],
          liked: [],
        })),
        apiFetch<{ prefs?: UiPrefs }>("/api/v1/settings").catch(() => ({ prefs: DEFAULT_PREFS })),
      ]);
      setCapabilities(statusRes.capabilities || {});
      setShelves(homeRes.shelves || []);
      if (homeRes.ui_look) setUiLook(homeRes.ui_look);
      setExtensions(extRes.extensions || []);
      setAvailableExtensions(extRes.available_extensions || []);
      setRepos(extRes.repos || []);
      setRecentTracks(histRes.items || []);
      setLikedTracks(histRes.liked || []);
      if (setRes.prefs) setPrefs(setRes.prefs);
      const opfs = await listOpfsTracks();
      setOfflineTracks(opfs.map((f) => ({ title: f.name, artist: "Offline OPFS" })));
    } catch {
      // ignore transient startup errors
    } finally {
      setHomeLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${wsProto}//${window.location.host}${BASE}/ws`);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as { event?: string };
        if (msg.event === "extensions_changed" || msg.event === "extensions_updated" || msg.event === "pass_received") {
          void refreshAll();
        }
      } catch {
        // ignore
      }
    };
    return () => ws.close();
  }, [refreshAll]);

  useEffect(() => {
    if (!currentTrack?.artwork) return;
    void extractDominantColors(currentTrack.artwork).then(setColors);
  }, [currentTrack]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    if (uiLook?.colors?.accent) {
      document.documentElement.style.setProperty("--revera-accent", uiLook.colors.accent);
    }
  }, [uiLook]);

  useEffect(() => {
    if (!auth?.authenticated || queue.length === 0) return;
    const t = window.setTimeout(() => {
      void apiFetch("/api/v1/user/queue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(queue),
      }).catch(() => {});
    }, 600);
    return () => window.clearTimeout(t);
  }, [queue, auth?.authenticated]);

  const playTrack = async (track: TrackItem) => {
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.duration_s || 0);
    setLiked(false);
    if (!queue.some((t) => t.title === track.title && t.artist === track.artist)) {
      setQueue((q) => [...q, track]);
    }
    try {
      let src = track.objectUrl || "";
      if (!src) {
        const resolved = await apiFetch<{ source?: { extension_name?: string; result?: { url?: string } } }>(
          "/api/v1/resolve/audio",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: track.title, artist: track.artist, uri: track.uri }),
          }
        );
        src = resolved.source?.result?.url || "";
        if (src) {
          setCurrentTrack((prev) =>
            prev ? { ...prev, streamUrl: src, provider: prev.provider || resolved.source?.extension_name } : prev
          );
        }
      }
      if (src && audioRef.current) {
        audioRef.current.src = src;
        await audioRef.current.play();
        setPlaying(true);
      } else if (!src) {
        notify("No audio-source plugin resolved this track");
      }
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          artwork: track.artwork ? [{ src: track.artwork }] : [],
        });
      }
      const [lyr, ti] = await Promise.all([
        apiFetch<{
          lyrics?: { result?: { lines?: string[] } }[];
          romanization?: { result?: { lines?: string[] } }[];
        }>("/api/v1/resolve/lyrics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: track.title, artist: track.artist }),
        }).catch(() => ({ lyrics: [], romanization: [] })),
        apiFetch<{ trackinfo?: TrackInfoEntry[] }>("/api/v1/resolve/trackinfo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: track.title, artist: track.artist, uri: track.uri }),
        }).catch(() => ({ trackinfo: [] })),
      ]);
      const firstLines = lyr.lyrics?.find((x) => Array.isArray(x.result?.lines))?.result?.lines || [];
      const romLines = lyr.romanization?.find((x) => Array.isArray(x.result?.lines))?.result?.lines || [];
      setLyrics(firstLines);
      setRomanization(romLines);
      setTrackInfo(ti.trackinfo || []);
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const handleHomeItemClick = async (item: TrackItem) => {
    const uri = String(item.uri || "");
    if (uri && (uri.includes(":album:") || uri.includes(":playlist:") || uri.includes(":artist:"))) {
      try {
        const tapRes = await apiFetch<{
          handled: boolean;
          result?: { result?: { title?: string; items?: TrackItem[]; tracks?: TrackItem[] } };
        }>("/api/v1/extensions/tap", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(item),
        });
        const list = tapRes.result?.result?.items || tapRes.result?.result?.tracks;
        if (tapRes.handled && Array.isArray(list) && list.length > 0) {
          setDrillCollection({ title: tapRes.result?.result?.title || item.title, items: list });
          return;
        }
      } catch {
        // fall through to playTrack
      }
    }
    await playTrack(item);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      void audioRef.current.play();
      setPlaying(true);
    }
  };

  const seekTo = (sec: number) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = sec;
    setCurrentTime(sec);
  };

  const stepQueue = (delta: number) => {
    if (!queue.length) return;
    if (shuffle && queue.length > 1) {
      const randIdx = Math.floor(Math.random() * queue.length);
      void playTrack(queue[randIdx]);
      return;
    }
    const idx = currentTrack
      ? queue.findIndex((t) => t.title === currentTrack.title && t.artist === currentTrack.artist)
      : -1;
    const nextIdx = (idx + delta + queue.length) % queue.length;
    void playTrack(queue[nextIdx]);
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await apiFetch<{ items?: TrackItem[]; results?: { result?: TrackItem[] }[] }>(
        `/api/v1/search?q=${encodeURIComponent(query)}`
      );
      const flat =
        Array.isArray(res.items) && res.items.length
          ? res.items
          : (res.results || []).flatMap((r) => (Array.isArray(r.result) ? r.result : []));
      setSearchResults(flat);
      if (flat.length === 0) notify("No results from active search plugins");
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setSearching(false);
    }
  };

  const createGroupSession = async () => {
    try {
      const res = await apiFetch<{ share_url: string }>("/api/v1/sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "Live Collaborative Session" }),
      });
      setSessionUrl(res.share_url);
      notify("Collaborative session ready");
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const updatePrefs = async (patch: Partial<UiPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      await apiFetch("/api/v1/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      notify("Settings saved");
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const toggleLike = async () => {
    const next = !liked;
    setLiked(next);
    if (currentTrack) {
      await apiFetch(`/api/v1/user/like?liked=${next}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentTrack),
      }).catch(() => {});
    }
  };

  const audioEl = (
    <audio
      ref={audioRef}
      x-webkit-airplay="allow"
      onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
      onLoadedMetadata={() => setDuration(audioRef.current?.duration || currentTrack?.duration_s || 0)}
      onEnded={() => {
        if (repeat && audioRef.current) {
          audioRef.current.currentTime = 0;
          void audioRef.current.play();
        } else if (queue.length > 1) {
          stepQueue(1);
        } else {
          setPlaying(false);
        }
      }}
    />
  );

  if (tvMode) {
    return (
      <>
        {audioEl}
        <ToastBar message={toast} />
        <TvView
          shelves={shelves}
          recentTracks={recentTracks}
          offlineTracks={offlineTracks}
          track={currentTrack}
          isPlaying={playing}
          colors={colors}
          currentTime={currentTime}
          duration={duration}
          shuffle={shuffle}
          repeat={repeat}
          liked={liked}
          lyrics={lyrics}
          queue={queue}
          onPlayTrack={playTrack}
          onTogglePlay={togglePlay}
          onPrev={() => stepQueue(-1)}
          onNext={() => stepQueue(1)}
          onSeek={seekTo}
          onToggleShuffle={() => setShuffle((s) => !s)}
          onToggleRepeat={() => setRepeat((r) => !r)}
          onToggleLike={() => void toggleLike()}
          onOpenSettings={() => setSettingsOpen(true)}
          onExitTv={() => setTvMode(false)}
        />
        <SettingsModal
          open={settingsOpen}
          onClose={() => setSettingsOpen(false)}
          prefs={prefs}
          onUpdatePrefs={updatePrefs}
          onNotify={notify}
        />
      </>
    );
  }

  const headerTitle =
    tab === "home"
      ? "Home"
      : tab === "search"
        ? "Search"
        : tab === "library"
          ? "Your Library"
          : "Extension Store";

  return (
    <div className={`relative min-h-screen text-white ${prefs.amoled_mode ? "bg-black" : "bg-[#07070b]"}`}>
      <MeshBackdrop colors={colors} amoled={prefs.amoled_mode} />
      {audioEl}
      <ToastBar message={toast} />

      <div className="relative z-10 mx-auto flex max-w-7xl">
        <aside className="hidden w-60 shrink-0 flex-col gap-2 border-r border-white/[0.08] p-4 md:sticky md:top-0 md:flex md:h-screen">
          <div className="mb-4 flex items-center gap-3 px-2">
            <img src={`${BASE}/icon.png`} alt="Revera" className="h-9 w-9 rounded-xl object-cover" />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">Revera Hub</div>
              <div className="truncate text-[11px] text-white/50">{auth?.display_name || "Home Assistant"}</div>
            </div>
          </div>
          {(
            [
              ["home", "Home", Home],
              ["search", "Search", Search],
              ["library", "Your Library", Library],
              ["store", "Extension Store", Store],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                tab === id ? "bg-white text-black" : "text-white/75 hover:bg-white/[0.08] hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
          <div className="mt-auto space-y-1.5 border-t border-white/[0.08] pt-3">
            <button
              onClick={() => setSettingsOpen(true)}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
            >
              <Sliders className="h-4 w-4" /> Settings
            </button>
            <button
              onClick={() => setCastOpen(true)}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
            >
              <Cast className="h-4 w-4" /> Cast / AirPlay
            </button>
            <button
              onClick={() => void createGroupSession()}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
            >
              <Users className="h-4 w-4" /> Group Session
            </button>
            <button
              onClick={() => setTvMode(true)}
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-2 text-xs font-medium text-white/70 hover:bg-white/[0.08] hover:text-white"
            >
              <Tv className="h-4 w-4" /> TV / Cast UI
            </button>
          </div>
        </aside>

        <main className="min-h-screen flex-1 px-4 pt-4 pb-40 md:px-8 md:pt-6 md:pb-28">
          <header className="mb-4 flex items-center justify-between">
            <h1 className="text-[26px] font-bold tracking-tight">{headerTitle}</h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCastOpen(true)}
                title="Cast / AirPlay"
                className="grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10"
              >
                <Cast className="h-5 w-5" />
              </button>
              <button
                onClick={() => setSettingsOpen(true)}
                title="Settings"
                className="grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10"
              >
                <Sliders className="h-5 w-5" />
              </button>
              <button
                onClick={() => setProfileOpen(true)}
                title="Status & Alerts"
                className="relative grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10"
              >
                <Bell className="h-5 w-5" />
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-[#1ed760]" />
              </button>
              <button
                onClick={() => setProfileOpen(true)}
                title="Account & Settings"
                className="grid h-9 w-9 place-items-center rounded-full bg-[#f43f72] text-sm font-bold text-black shadow-md transition-transform active:scale-95"
              >
                {auth?.avatar_url ? (
                  <img src={auth.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  (auth?.display_name || "R").slice(0, 1).toUpperCase()
                )}
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              {tab === "home" && (
                <HomeView
                  loading={homeLoading}
                  shelves={shelves}
                  recentTracks={recentTracks}
                  offlineTracks={offlineTracks}
                  onPlayTrack={(t) => void handleHomeItemClick(t)}
                  onOpenStore={() => setTab("store")}
                  onOpenSearch={() => setTab("search")}
                />
              )}

              {tab === "search" && (
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <input
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && void handleSearch()}
                      placeholder="Songs, artists, podcasts..."
                      className="flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45 focus:border-[#1ed760]"
                    />
                    <button
                      onClick={() => void handleSearch()}
                      disabled={searching}
                      className="flex items-center gap-2 rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black disabled:opacity-60"
                    >
                      {searching && <Loader2 className="h-4 w-4 animate-spin" />} Search
                    </button>
                  </div>
                  <div className="space-y-2">
                    {searchResults.map((track, idx) => (
                      <div
                        key={`${track.title}-${idx}`}
                        className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5 transition hover:bg-white/[0.09]"
                      >
                        <button
                          onClick={() => void playTrack(track)}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <img
                            src={track.artwork || `${BASE}/icon.png`}
                            alt=""
                            className="h-11 w-11 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0">
                            <div className="truncate text-sm font-semibold">{track.title}</div>
                            <div className="truncate text-xs text-white/55">
                              {track.artist}
                              {track.provider ? ` · ${track.provider}` : ""}
                            </div>
                          </div>
                        </button>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            onClick={() => {
                              setQueue((q) => [...q, track]);
                              notify("Added to queue");
                            }}
                            title="Add to Queue"
                            className="rounded-full bg-white/10 p-2 text-white/80 hover:bg-white/15"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => void saveTrackOpfs(track).then(() => void refreshAll())}
                            className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
                          >
                            Save Offline
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === "library" && (
                <LibraryView
                  offlineTracks={offlineTracks}
                  localTracks={localTracks}
                  recentTracks={recentTracks}
                  likedTracks={likedTracks}
                  onPlayTrack={playTrack}
                  onDeleteOffline={async (name) => {
                    await deleteOpfsTrack(name);
                    notify("Deleted offline track");
                    await refreshAll();
                  }}
                  onPickLocalFolder={(files) => {
                    if (!files) return;
                    setLocalTracks(
                      Array.from(files)
                        .filter((f) => f.type.startsWith("audio/"))
                        .map((f) => ({ title: f.name, artist: "Local File", objectUrl: URL.createObjectURL(f) }))
                    );
                  }}
                  onOpenStore={() => setTab("store")}
                />
              )}

              {tab === "store" && (
                <StorePanel
                  extensions={extensions}
                  availableExtensions={availableExtensions}
                  repos={repos}
                  onRefresh={() => void refreshAll()}
                  onAddRepo={async (url) => {
                    await apiFetch("/api/v1/extensions/repos", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ url }),
                    });
                    await refreshAll();
                  }}
                  onUploadZip={async (file) => {
                    const fd = new FormData();
                    fd.append("file", file);
                    await fetch(`${BASE}/api/v1/extensions/upload`, { method: "POST", body: fd });
                    await refreshAll();
                  }}
                  onInstallExtension={async (id) => {
                    await apiFetch("/api/v1/extensions/install", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ id }),
                    });
                    notify(`Installed ${id}`);
                    await refreshAll();
                  }}
                  onToggleExtension={async (id, enabled) => {
                    await apiFetch(`/api/v1/extensions/${id}/toggle?enabled=${enabled}`, {
                      method: "POST",
                    });
                    await refreshAll();
                  }}
                  onApproveUpdate={async (id) => {
                    await apiFetch(`/api/v1/extensions/${id}/approve-update`, { method: "POST" });
                    await refreshAll();
                  }}
                  onMoveExtension={async (id, delta) => {
                    const idx = extensions.findIndex((e) => e.id === id);
                    const nextIdx = idx + delta;
                    if (idx < 0 || nextIdx < 0 || nextIdx >= extensions.length) return;
                    const reordered = [...extensions];
                    const [moved] = reordered.splice(idx, 1);
                    reordered.splice(nextIdx, 0, moved);
                    setExtensions(reordered);
                    await apiFetch("/api/v1/extensions/priority", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        area: "audio-source",
                        ordered_ids: reordered.map((e) => e.id),
                      }),
                    });
                    notify("Extension priority updated");
                  }}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {currentTrack && (
        <div
          className="fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96"
          style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 84px)" }}
        >
          <div className="glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
            <button onClick={() => setImmersive(true)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
              <img
                src={currentTrack.artwork || `${BASE}/icon.png`}
                alt=""
                className="h-10 w-10 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{currentTrack.title}</div>
                <div className="truncate text-xs text-white/55">{currentTrack.artist}</div>
              </div>
            </button>
            <div className="flex items-center gap-1">
              <button onClick={() => stepQueue(-1)} className="p-2 text-white/65 hover:text-white">
                <SkipBack className="h-4 w-4" />
              </button>
              <button onClick={togglePlay} className="grid h-9 w-9 place-items-center rounded-full bg-white text-black">
                {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
              </button>
              <button onClick={() => stepQueue(1)} className="p-2 text-white/65 hover:text-white">
                <SkipForward className="h-4 w-4" />
              </button>
              <button onClick={() => setCastOpen(true)} className="hidden p-2 text-white/65 hover:text-white sm:block">
                <Cast className="h-4 w-4" />
              </button>
              <button onClick={() => setImmersive(true)} className="p-2 text-white/65 hover:text-white">
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <FloatingDock
        className="md:hidden"
        tabs={[
          { id: "home", label: "Home", icon: <Home className="h-5 w-5" /> },
          {
            id: "library",
            label: "Your Library",
            icon: <Library className="h-5 w-5" />,
            activeMatch: tab === "library" || tab === "store",
          },
        ]}
        activeTab={tab}
        onSelect={(id) => setTab(id)}
        actionButton={{
          ariaLabel: "Search",
          icon: <Search className="h-5 w-5" />,
          active: tab === "search",
          onClick: () => setTab("search"),
        }}
      />

      <ProviderLoginModal
        open={loginModalOpen}
        guestEnabled={Boolean(auth?.public_guest_mode_enabled)}
        isAuthenticated={Boolean(auth?.authenticated)}
        oidc={auth?.oidc}
        onClose={auth?.authenticated ? () => setLoginModalOpen(false) : undefined}
        onAuthenticated={refreshAll}
        onShowPassQr={async () => {
          const qr = await apiFetch<{ invite_uri?: string; qr_png_base64?: string }>("/api/v1/pass/qr");
          setPassQr(qr);
        }}
      />

      <ProfileSheet
        open={profileOpen}
        user={auth}
        capabilities={capabilities}
        sessionUrl={sessionUrl}
        onClose={() => setProfileOpen(false)}
        onOpenLogin={() => setLoginModalOpen(true)}
        onOpenStore={() => setTab("store")}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenTv={() => setTvMode(true)}
        onOpenPassQr={async () => {
          const qr = await apiFetch<{ invite_uri?: string; qr_png_base64?: string }>("/api/v1/pass/qr");
          setPassQr(qr);
        }}
        onCreateSession={createGroupSession}
        onLogout={async () => {
          await apiFetch("/api/v1/auth/logout", { method: "POST" });
          setProfileOpen(false);
          await refreshAll();
        }}
      />

      <ModalSheet
        open={Boolean(passQr)}
        onClose={() => setPassQr(null)}
        title={
          <span className="flex items-center gap-2">
            <QrCode className="h-4 w-4 text-[#1ed760]" /> Revera PassSender
          </span>
        }
        subtitle="Scan in the Revera Android app to transfer cookies & extensions"
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4 text-center">
          {passQr?.qr_png_base64 ? (
            <div className="mx-auto inline-block rounded-2xl bg-white p-3 shadow-xl">
              <img
                src={`data:image/png;base64,${passQr.qr_png_base64}`}
                alt="Revera PassSender QR Code"
                className="h-52 w-52 object-contain"
              />
            </div>
          ) : (
            <div className="rounded-2xl bg-white/5 py-10 text-xs text-white/55">QR generation unavailable</div>
          )}
          {passQr?.invite_uri && (
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(passQr.invite_uri || "");
                notify("PassSender URI copied");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white/10 py-2.5 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Copy className="h-3.5 w-3.5" /> Copy Pairing URI
            </button>
          )}
        </div>
      </ModalSheet>

      <CastModal
        open={castOpen}
        onClose={() => setCastOpen(false)}
        currentTrack={currentTrack}
        audioElement={audioRef.current}
        onOpenTv={() => setTvMode(true)}
        onNotify={notify}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        prefs={prefs}
        onUpdatePrefs={updatePrefs}
        onNotify={notify}
      />

      <ModalSheet
        open={Boolean(drillCollection)}
        onClose={() => setDrillCollection(null)}
        title={drillCollection?.title || "Collection"}
      >
        <div className="space-y-2">
          {(drillCollection?.items || []).map((item, idx) => (
            <button
              key={`${item.title}-${idx}`}
              onClick={() => {
                setDrillCollection(null);
                void playTrack(item);
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.05] px-3 py-2.5 text-left hover:bg-white/10"
            >
              <img src={item.artwork || `${BASE}/icon.png`} alt="" className="h-10 w-10 rounded-xl object-cover" />
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{item.title}</div>
                <div className="truncate text-xs text-white/55">{item.artist}</div>
              </div>
            </button>
          ))}
        </div>
      </ModalSheet>

      <ImmersivePlayer
        open={immersive}
        onClose={() => setImmersive(false)}
        track={currentTrack}
        isPlaying={playing}
        colors={colors}
        amoled={prefs.amoled_mode}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        shuffle={shuffle}
        repeat={repeat}
        liked={liked}
        onTogglePlay={togglePlay}
        onPrev={() => stepQueue(-1)}
        onNext={() => stepQueue(1)}
        onSeek={seekTo}
        onVolumeChange={setVolume}
        onToggleShuffle={() => setShuffle((s) => !s)}
        onToggleRepeat={() => setRepeat((r) => !r)}
        onToggleLike={() => void toggleLike()}
        onCast={() => setCastOpen(true)}
        queue={queue}
        onReorderQueue={setQueue}
        onSelectTrack={playTrack}
        onRemoveQueueItem={(idx) => setQueue((q) => q.filter((_, i) => i !== idx))}
        lyricsLines={lyrics}
        romanizationLines={romanization}
        trackInfo={trackInfo}
      />
    </div>
  );
}

export default App;
