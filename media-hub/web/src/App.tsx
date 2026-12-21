import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { Cast, Copy, Disc3, Home, Library, ListMusic, QrCode, Search, Sliders, Store, Tv, Users } from "lucide-react";
import { CastModal } from "./components/CastModal";
import { CollectionView } from "./components/CollectionView";
import { HomeView } from "./components/HomeView";
import { ImmersivePlayer } from "./components/ImmersivePlayer";
import { LibraryView } from "./components/LibraryView";
import { MeshBackdrop } from "./components/MeshBackdrop";
import { DesktopPlayerBar, MobileMiniPlayer } from "./components/PlayerBar";
import { ProviderLoginModal } from "./components/ProviderLoginModal";
import { RightDrawer } from "./components/RightDrawer";
import { SearchView } from "./components/SearchView";
import { SettingsModal } from "./components/SettingsModal";
import { ProfileSheet, StorePanel, type StoreRepoInfo } from "./components/StoreAndProfile";
import { TvLoginGate, TvPairApproveModal } from "./components/TvLoginGate";
import { TvView } from "./components/TvView";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import {
  BASE,
  apiFetch,
  deleteOpfsTrack,
  listOpfsTracks,
  type AvailableExtension,
  type ExtensionSummary,
  type HomeShelf,
  type TrackItem,
  type UiLook,
} from "./lib/api";
import {
  FaserfFooter,
  KeyboardShortcutsModal,
  ModalSheet,
  OfflineStatusBanner,
  ResponsiveAppShell,
  ToastBar,
} from "./shared/addon_ui";

type Tab = "home" | "search" | "library" | "store";

function MediaHubShell({ onNotify }: { onNotify: (msg: string) => void }) {
  const { auth, loginModalOpen, setLoginModalOpen, refreshAuth, logout } = useAuth();
  const { prefs, updatePrefs } = useSettings();
  const player = usePlayer();

  const isTvRoute = window.location.pathname.endsWith("/tv") || window.location.pathname.endsWith("/cast-receiver");
  const [tvMode, setTvMode] = useState(isTvRoute);
  const [tab, setTab] = useState<Tab>(prefs.default_tab || "home");
  const [homeLoading, setHomeLoading] = useState(true);
  const [shelves, setShelves] = useState<HomeShelf[]>([]);
  const [recentTracks, setRecentTracks] = useState<TrackItem[]>([]);
  const [likedTracks, setLikedTracks] = useState<TrackItem[]>([]);
  const [offlineTracks, setOfflineTracks] = useState<TrackItem[]>([]);
  const [localTracks, setLocalTracks] = useState<TrackItem[]>([]);
  const [extensions, setExtensions] = useState<ExtensionSummary[]>([]);
  const [availableExtensions, setAvailableExtensions] = useState<AvailableExtension[]>([]);
  const [repos, setRepos] = useState<(string | StoreRepoInfo)[]>([]);
  const [capabilities, setCapabilities] = useState<Record<string, unknown>>({});
  const [uiLook, setUiLook] = useState<UiLook | null>(null);
  const [query, setQuery] = useState("");
  const [drill, setDrill] = useState<{ title: string; items: TrackItem[] } | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [immersive, setImmersive] = useState(false);
  const [castOpen, setCastOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== "undefined" ? navigator.onLine : true));
  const [profileOpen, setProfileOpen] = useState(false);
  const [linkProvider, setLinkProvider] = useState<"spotify" | "youtube_music" | null>(null);
  const [sessionUrl, setSessionUrl] = useState("");
  const [passQr, setPassQr] = useState<{ invite_uri?: string; qr_png_base64?: string } | null>(null);
  const [tvPairToken, setTvPairToken] = useState(() => {
    const param = new URLSearchParams(window.location.search).get("tv_pair") || "";
    if (param) {
      sessionStorage.setItem("revera_tv_pair", param);
      return param;
    }
    return sessionStorage.getItem("revera_tv_pair") || "";
  });

  const clearTvPairToken = useCallback(() => {
    setTvPairToken("");
    sessionStorage.removeItem("revera_tv_pair");
    const u = new URL(window.location.href);
    if (u.searchParams.has("tv_pair")) {
      u.searchParams.delete("tv_pair");
      window.history.replaceState({}, "", `${u.pathname}${u.search}${u.hash}`);
    }
  }, []);

  const refreshData = useCallback(async () => {
    if (!auth?.authenticated) {
      setHomeLoading(false);
      return;
    }
    try {
      const [statusRes, homeRes, extRes, histRes] = await Promise.all([
        apiFetch<{ capabilities: Record<string, unknown> }>("/api/v1/status"),
        apiFetch<{ shelves: HomeShelf[]; ui_look?: UiLook }>("/api/v1/library/home"),
        apiFetch<{
          extensions: ExtensionSummary[];
          available_extensions?: AvailableExtension[];
          repos: { url?: string }[] | string[];
        }>("/api/v1/extensions").catch(() => ({ extensions: [], available_extensions: [], repos: [] })),
        apiFetch<{ items?: TrackItem[]; liked?: TrackItem[] }>("/api/v1/history/recent").catch(() => ({
          items: [],
          liked: [],
        })),
      ]);
      setCapabilities(statusRes.capabilities || {});
      setShelves(homeRes.shelves || []);
      if (homeRes.ui_look) setUiLook(homeRes.ui_look);
      setExtensions(extRes.extensions || []);
      setAvailableExtensions(extRes.available_extensions || []);
      setRepos((extRes.repos || []).map((r) => (typeof r === "string" ? { url: r } : (r as StoreRepoInfo))).filter((r) => Boolean(r.url)));
      setRecentTracks(histRes.items || []);
      setLikedTracks(histRes.liked || []);
      const opfs = await listOpfsTracks();
      setOfflineTracks(opfs.map((f) => ({ title: f.name, artist: "Offline OPFS" })));
    } catch {
      // ignore transient errors
    } finally {
      setHomeLoading(false);
    }
  }, [auth?.authenticated]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  useEffect(() => {
    const wsProto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${wsProto}//${window.location.host}${BASE}/ws`);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as { event?: string };
        if (msg.event === "extensions_changed" || msg.event === "extensions_updated" || msg.event === "pass_received") {
          void refreshData();
        }
      } catch {
        // ignore invalid frames
      }
    };
    return () => ws.close();
  }, [refreshData]);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    const onKey = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      if (ev.key === "?") {
        ev.preventDefault();
        setShortcutsOpen((v) => !v);
      } else if (ev.key === " ") {
        ev.preventDefault();
        player.togglePlay();
      } else if (ev.key === "/") {
        ev.preventDefault();
        setTab("search");
      } else if (ev.key === "n") {
        player.nextTrack();
      } else if (ev.key === "p") {
        player.prevTrack();
      } else if (ev.key === "m") {
        player.setVolume(player.volume > 0 ? 0 : 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("keydown", onKey);
    };
  }, [player]);

  useEffect(() => {
    if (uiLook?.colors?.accent) {
      document.documentElement.style.setProperty("--revera-accent", uiLook.colors.accent);
    }
  }, [uiLook]);

  const startGroupSession = async () => {
    const res = await apiFetch<{ share_url?: string; token?: string }>("/api/v1/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Revera Group Session" }),
    });
    const url = res.share_url || `${window.location.origin}${BASE}/session/${res.token}`;
    setSessionUrl(url);
    onNotify("Group session created");
  };

  const openPassQr = async () => {
    const res = await apiFetch<{ invite_uri?: string; qr_png_base64?: string }>("/api/v1/pass/qr");
    setPassQr(res);
  };

  if (tvMode) {
    if (auth && !auth.authenticated) {
      return (
        <TvLoginGate
          guestEnabled={Boolean(auth.public_guest_mode_enabled)}
          onAuthenticated={async () => { await refreshAuth(); await refreshData(); }}
          onExitTv={() => { setTvMode(false); setLoginModalOpen(true); }}
        />
      );
    }
    return (
      <TvView
        shelves={shelves} recentTracks={recentTracks} offlineTracks={offlineTracks}
        track={player.currentTrack} isPlaying={player.playing} colors={player.colors}
        currentTime={player.currentTime} duration={player.duration}
        shuffle={player.shuffle} repeat={player.repeat} liked={player.liked}
        lyrics={player.lyrics} queue={player.queue}
        onPlayTrack={(t) => void player.playTrack(t)}
        onTogglePlay={player.togglePlay} onPrev={player.prevTrack} onNext={player.nextTrack}
        onSeek={player.seek} onToggleShuffle={player.toggleShuffle} onToggleRepeat={player.toggleRepeat}
        onToggleLike={() => void player.toggleLike()}
        onOpenSettings={() => setSettingsOpen(true)} onExitTv={() => setTvMode(false)}
      />
    );
  }

  const navItems = [
    { id: "home" as Tab, label: "Home", icon: <Home className="h-4.5 w-4.5" /> },
    { id: "search" as Tab, label: "Search", icon: <Search className="h-4.5 w-4.5" /> },
    { id: "library" as Tab, label: "Library", icon: <Library className="h-4.5 w-4.5" /> },
    { id: "store" as Tab, label: "Store", icon: <Store className="h-4.5 w-4.5" />, badge: extensions.length || undefined },
  ];

  const secondaryNav = [
    { id: "group", label: "Group Session", icon: <Users className="h-4 w-4" />, onClick: () => void startGroupSession() },
    { id: "cast", label: "Cast & AirPlay", icon: <Cast className="h-4 w-4" />, onClick: () => setCastOpen(true) },
    { id: "tv", label: "TV Mode", icon: <Tv className="h-4 w-4" />, onClick: () => setTvMode(true) },
    { id: "qr", label: "Mobile QR Pair", icon: <QrCode className="h-4 w-4" />, onClick: () => void openPassQr() },
    { id: "settings", label: "Settings", icon: <Sliders className="h-4 w-4" />, onClick: () => setSettingsOpen(true) },
  ];

  return (
    <MotionConfig reducedMotion={prefs.animation_intensity === "off" ? "always" : prefs.animation_intensity === "reduced" ? "user" : "never"}>
      <ResponsiveAppShell<Tab>
        brandTitle="Revera"
        brandSubtitle="Media Hub"
        brandIcon={<Disc3 className="h-5 w-5" />}
        navItems={navItems}
        secondaryNavItems={secondaryNav}
        dockTabs={navItems}
        activeTab={tab}
        onSelectTab={(next) => {
          setDrill(null);
          setTab(next);
        }}
        density={prefs.density}
        amoled={prefs.amoled_mode}
        banners={
          !isOnline ? (
            <OfflineStatusBanner
              status="offline"
              queuedCount={0}
              secondsToRetry={5}
              isRetrying={false}
              onRetryNow={() => void refreshData()}
            />
          ) : undefined
        }
        backdrop={
          prefs.mesh_backdrop && !prefs.amoled_mode ? (
            <MeshBackdrop colors={player.colors} amoled={prefs.amoled_mode} />
          ) : undefined
        }
        headerLeft={
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDrill(null);
              setTab("search");
            }}
            className="hidden max-w-md flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3.5 py-2 lg:flex"
          >
            <Search className="h-4 w-4 shrink-0 text-white/55" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                if (tab !== "search") setTab("search");
              }}
              placeholder="Search music, artists, albums..."
              className="w-full bg-transparent text-xs outline-none placeholder:text-white/45"
            />
          </form>
        }
        headerActions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCastOpen(true)}
              aria-label="Open cast"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.07] hover:bg-white/[0.14]"
            >
              <Cast className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-label="Toggle queue panel"
              className={`hidden h-9 w-9 place-items-center rounded-full lg:grid ${
                drawerOpen ? "bg-[var(--revera-accent)] text-black" : "bg-white/[0.07] hover:bg-white/[0.14]"
              }`}
            >
              <ListMusic className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open settings"
              className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.07] hover:bg-white/[0.14]"
            >
              <Sliders className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-label="Open profile"
              className="grid h-9 w-9 place-items-center rounded-full bg-[var(--revera-accent)] text-xs font-extrabold text-black"
            >
              {(auth?.display_name || "R").slice(0, 1).toUpperCase()}
            </button>
          </div>
        }
        rightDrawer={
          <RightDrawer
            queue={player.queue}
            currentTrack={player.currentTrack}
            lyrics={player.lyrics}
            romanization={player.romanization}
            trackInfo={player.trackInfo}
            onPlayTrack={(t) => void player.playTrack(t)}
            onRemoveQueue={player.removeFromQueue}
            onClearQueue={player.clearQueue}
            onClose={() => setDrawerOpen(false)}
          />
        }
        rightDrawerOpen={drawerOpen}
        bottomBar={
          player.currentTrack ? (
            <DesktopPlayerBar
              track={player.currentTrack}
              playing={player.playing}
              currentTime={player.currentTime}
              duration={player.duration}
              buffered={player.buffered}
              volume={player.volume}
              shuffle={player.shuffle}
              repeat={player.repeat}
              liked={player.liked}
              onTogglePlay={player.togglePlay}
              onPrev={player.prevTrack}
              onNext={player.nextTrack}
              onSeek={player.seek}
              onVolume={player.setVolume}
              onToggleShuffle={player.toggleShuffle}
              onToggleRepeat={player.toggleRepeat}
              onToggleLike={() => void player.toggleLike()}
              onDownload={() => void player.downloadCurrent()}
              onOpenCast={() => setCastOpen(true)}
              onToggleDrawer={() => setDrawerOpen((v) => !v)}
              onExpand={() => setImmersive(true)}
            />
          ) : undefined
        }
        mobileMiniBar={
          player.currentTrack ? (
            <MobileMiniPlayer
              track={player.currentTrack}
              playing={player.playing}
              progress={player.duration > 0 ? (player.currentTime / player.duration) * 100 : 0}
              onTogglePlay={player.togglePlay}
              onPrev={player.prevTrack}
              onNext={player.nextTrack}
              onExpand={() => setImmersive(true)}
            />
          ) : undefined
        }
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={drill ? "drill" : tab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
        {drill ? (
          <CollectionView
            title={drill.title}
            items={drill.items}
            onBack={() => setDrill(null)}
            onPlayTrack={(t, list) => void player.playTrack(t, list)}
            onEnqueue={player.enqueueTrack}
          />
        ) : tab === "home" ? (
          <HomeView
            loading={homeLoading}
            shelves={shelves}
            recentTracks={recentTracks}
            offlineTracks={offlineTracks}
            onPlayTrack={(t) => void player.playTrack(t)}
            onOpenStore={() => setTab("store")}
            onOpenSearch={() => setTab("search")}
          />
        ) : tab === "search" ? (
          <SearchView
            query={query}
            onQueryChange={setQuery}
            onPlayTrack={(t, list) => void player.playTrack(t, list)}
            onEnqueue={player.enqueueTrack}
            onOpenCollection={(title, items) => setDrill({ title, items })}
          />
        ) : tab === "library" ? (
          <LibraryView
            likedTracks={likedTracks}
            recentTracks={recentTracks}
            offlineTracks={offlineTracks}
            localTracks={localTracks}
            onPlayTrack={(t) => void player.playTrack(t)}
            onPickLocalFolder={(files: FileList | null) => {
              if (!files) return;
              const items = Array.from(files).map((f) => ({
                title: f.name.replace(/\.[^.]+$/, ""),
                artist: "Local Device",
                objectUrl: URL.createObjectURL(f),
              }));
              setLocalTracks((prev) => [...items, ...prev]);
              onNotify(`Imported ${items.length} local file(s)`);
            }}
            onDeleteOffline={async (name: string) => {
              await deleteOpfsTrack(name);
              setOfflineTracks((prev) => prev.filter((x) => x.title !== name));
              onNotify("Deleted offline track");
            }}
            onOpenStore={() => setTab("store")}
          />
        ) : (
          <StorePanel
            extensions={extensions}
            availableExtensions={availableExtensions}
            repos={repos}
            onRefresh={() => void refreshData()}
            onAddRepo={async (url) => {
              await apiFetch("/api/v1/extensions/repos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url }),
              });
              onNotify("Repository synced");
              await refreshData();
            }}
            onUploadZip={async (file) => {
              const fd = new FormData();
              fd.append("file", file);
              await apiFetch("/api/v1/extensions/upload", { method: "POST", body: fd });
              onNotify("Extension installed");
              await refreshData();
            }}
            onInstallExtension={async (id) => {
              await apiFetch("/api/v1/extensions/install", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });
              onNotify(`Installed ${id}`);
              await refreshData();
            }}
            onToggleExtension={async (id, enabled) => {
              await apiFetch(`/api/v1/extensions/${id}/toggle?enabled=${enabled}`, { method: "POST" });
              await refreshData();
            }}
            onApproveUpdate={async (id) => {
              await apiFetch(`/api/v1/extensions/${id}/approve-update`, { method: "POST" });
              onNotify("Extension updated");
              await refreshData();
            }}
          />
        )}
          </motion.div>
        </AnimatePresence>
        <FaserfFooter repoUrl="https://github.com/FaserF/hassio-addons" />
      </ResponsiveAppShell>

      <ImmersivePlayer
        open={immersive} onClose={() => setImmersive(false)}
        track={player.currentTrack} isPlaying={player.playing} colors={player.colors} amoled={prefs.amoled_mode}
        currentTime={player.currentTime} duration={player.duration} volume={player.volume}
        shuffle={player.shuffle} repeat={player.repeat} liked={player.liked}
        onTogglePlay={player.togglePlay} onPrev={player.prevTrack} onNext={player.nextTrack}
        onSeek={player.seek} onVolumeChange={player.setVolume}
        onToggleShuffle={player.toggleShuffle} onToggleRepeat={player.toggleRepeat}
        onToggleLike={() => void player.toggleLike()} onCast={() => setCastOpen(true)}
        queue={player.queue} onReorderQueue={player.reorderQueue}
        onSelectTrack={(t) => void player.playTrack(t)} onRemoveQueueItem={player.removeFromQueue}
        lyricsLines={player.lyrics} romanizationLines={player.romanization} trackInfo={player.trackInfo}
      />

      <CastModal
        open={castOpen} onClose={() => setCastOpen(false)} currentTrack={player.currentTrack}
        audioElement={player.audioElement} onOpenTv={() => setTvMode(true)} onNotify={onNotify}
      />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} prefs={prefs} onUpdatePrefs={updatePrefs} onNotify={onNotify} />
      <ProviderLoginModal
        open={loginModalOpen} guestEnabled={Boolean(auth?.public_guest_mode_enabled)}
        isAuthenticated={Boolean(auth?.authenticated)} initialProvider={linkProvider} oidc={auth?.oidc}
        onClose={() => { setLoginModalOpen(false); setLinkProvider(null); }}
        onAuthenticated={async () => { setLinkProvider(null); await refreshAuth(); await refreshData(); }}
        onShowPassQr={() => void openPassQr()}
      />
      <ProfileSheet
        open={profileOpen}
        user={auth ? { display_name: auth.display_name, provider: auth.provider, role: auth.role } : null}
        capabilities={capabilities} sessionUrl={sessionUrl}
        onClose={() => setProfileOpen(false)}
        onOpenLogin={() => { setProfileOpen(false); setLinkProvider(null); setLoginModalOpen(true); }}
        onLinkProvider={(p) => { setProfileOpen(false); setLinkProvider(p); setLoginModalOpen(true); }}
        onOpenStore={() => { setProfileOpen(false); setTab("store"); }}
        onOpenSettings={() => { setProfileOpen(false); setSettingsOpen(true); }}
        onOpenTv={() => { setProfileOpen(false); setTvMode(true); }}
        onOpenPassQr={() => void openPassQr()} onCreateSession={startGroupSession} onLogout={logout}
      />

      <KeyboardShortcutsModal
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
        shortcuts={[
          { keys: ["Space"], description: "Play / Pause", group: "Playback" },
          { keys: ["N", "P"], description: "Next / Previous Track", group: "Playback" },
          { keys: ["M"], description: "Mute / Unmute", group: "Playback" },
          { keys: ["/"], description: "Open Search", group: "Navigation" },
          { keys: ["?"], description: "Toggle Keyboard Shortcuts", group: "General" },
        ]}
      />

      <ModalSheet open={Boolean(sessionUrl)} onClose={() => setSessionUrl("")} title="Group Session Share Link">
        <div className="space-y-3">
          <div className="break-all rounded-xl bg-white/10 p-3 font-mono text-xs">{sessionUrl}</div>
          <button type="button" onClick={() => { void navigator.clipboard?.writeText(sessionUrl); onNotify("Link copied"); }} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--revera-accent)] py-2.5 text-sm font-bold text-black">
            <Copy className="h-4 w-4" /> Copy Link
          </button>
        </div>
      </ModalSheet>
      <ModalSheet open={Boolean(passQr)} onClose={() => setPassQr(null)} title="Mobile QR Pair">
        <div className="flex flex-col items-center gap-3 text-center">
          {passQr?.qr_png_base64 && <img src={`data:image/png;base64,${passQr.qr_png_base64}`} alt="QR Pair" className="h-52 w-52 rounded-2xl bg-white p-2" />}
          <p className="text-xs text-white/70">Scan with the Revera Android app to transfer session cookies and extensions.</p>
        </div>
      </ModalSheet>
      {auth?.authenticated && tvPairToken && (
        <TvPairApproveModal token={tvPairToken} displayName={auth.display_name || auth.provider || "Owner"} onApproved={() => { clearTvPairToken(); onNotify("TV signed in!"); }} onCancel={clearTvPairToken} />
      )}
    </MotionConfig>
  );
}

function AppRoot() {
  const [toast, setToast] = useState("");
  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3200);
  }, []);
  const { auth } = useAuth();

  return (
    <SettingsProvider enabled={Boolean(auth?.authenticated)}>
      <PlayerProvider authenticated={Boolean(auth?.authenticated)} onNotify={notify}>
        <MediaHubShell onNotify={notify} />
        <ToastBar message={toast} />
      </PlayerProvider>
    </SettingsProvider>
  );
}

export function App() {
  return (
    <AuthProvider>
      <AppRoot />
    </AuthProvider>
  );
}
