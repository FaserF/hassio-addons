import { useCallback, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { Cast, Disc3, Home, Library, ListMusic, QrCode, Search, Sliders, Tv, Users } from "lucide-react";
import { AppOverlays } from "./components/AppOverlays";
import { AppTabContent } from "./components/AppTabContent";
import { DemoSandboxView } from "./components/DemoSandboxView";
import { MeshBackdrop } from "./components/MeshBackdrop";
import { DesktopPlayerBar, MobileMiniPlayer } from "./components/PlayerBar";
import { RightDrawer } from "./components/RightDrawer";
import { type SettingsSubTab } from "./components/SettingsView";
import { type StoreRepoInfo } from "./components/StoreAndProfile";
import { TvLoginGate } from "./components/TvLoginGate";
import { TvView } from "./components/TvView";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PlayerProvider, usePlayer } from "./context/PlayerContext";
import { SettingsProvider, useSettings } from "./context/SettingsContext";
import {
  BASE,
  apiFetch,
  listOpfsTracks,
  type AvailableExtension,
  type ExtensionSummary,
  type HomeShelf,
  type TrackItem,
  type UiLook,
} from "./lib/api";
import { isDemoMode } from "./lib/demoBackend";
import { useMediaHubEffects, useTvPairToken } from "./lib/useMediaHubEffects";
import { FaserfFooter, OfflineStatusBanner, ResponsiveAppShell, ToastBar } from "./shared/addon_ui";

type Tab = "home" | "search" | "library" | "settings";

function MediaHubShell({ onNotify }: { onNotify: (msg: string) => void }) {
  const { auth, loginModalOpen, setLoginModalOpen, refreshAuth, logout } = useAuth();
  const { prefs, updatePrefs } = useSettings();
  const player = usePlayer();

  const isTvRoute = window.location.pathname.endsWith("/tv") || window.location.pathname.endsWith("/cast-receiver");
  const [tvMode, setTvMode] = useState(isTvRoute);
  const [tab, setTab] = useState<Tab>(prefs.default_tab === "store" ? "settings" : prefs.default_tab || "home");
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>(
    prefs.default_tab === "store" ? "store" : "appearance"
  );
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
  const { tvPairToken, clearTvPairToken } = useTvPairToken();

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

  useMediaHubEffects({
    refreshData,
    player,
    uiLook,
    setIsOnline,
    setShortcutsOpen,
    setTab: (next) => {
      if (next === "store") {
        setSettingsSubTab("store");
        setTab("settings");
      } else {
        setTab(next);
      }
    },
  });

  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    win.__reveraOpenSettingsTab = (sub: string) => {
      const allowed: SettingsSubTab[] = ["appearance", "playback", "accounts", "store", "system"];
      const target = allowed.includes(sub as SettingsSubTab) ? (sub as SettingsSubTab) : "appearance";
      setDrill(null);
      setSettingsSubTab(target);
      setTab("settings");
      setSettingsOpen(false);
    };
    win.__reveraSetPref = (key: string, rawVal: string) => {
      let val: unknown = rawVal;
      if (rawVal === "true") val = true;
      else if (rawVal === "false") val = false;
      else if (rawVal !== "" && !Number.isNaN(Number(rawVal))) val = Number(rawVal);
      void updatePrefs({ [key]: val });
    };
    win.__reveraTriggerSso = () => {
      setLinkProvider(null);
      setLoginModalOpen(true);
    };
    win.__reveraLogout = () => {
      void logout();
    };
    return () => {
      delete win.__reveraOpenSettingsTab;
      delete win.__reveraSetPref;
      delete win.__reveraTriggerSso;
      delete win.__reveraLogout;
    };
  }, [logout, setLoginModalOpen, updatePrefs]);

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

  const openSettings = (sub: SettingsSubTab = "appearance") => {
    setDrill(null);
    setSettingsSubTab(sub);
    setTab("settings");
    setSettingsOpen(false);
  };

  const pendingUpdateCount = extensions.filter((e) => Boolean(e.pending_update)).length;

  const dockTabs = [
    { id: "home" as Tab, label: "Home", icon: <Home className="h-4.5 w-4.5" /> },
    { id: "search" as Tab, label: "Search", icon: <Search className="h-4.5 w-4.5" /> },
    { id: "library" as Tab, label: "Library", icon: <Library className="h-4.5 w-4.5" /> },
  ];

  const navItems = [...dockTabs];

  const secondaryNav = [
    { id: "group", label: "Group Session", icon: <Users className="h-4 w-4" />, onClick: () => void startGroupSession() },
    { id: "cast", label: "Cast & AirPlay", icon: <Cast className="h-4 w-4" />, onClick: () => setCastOpen(true) },
    { id: "tv", label: "TV Mode", icon: <Tv className="h-4 w-4" />, onClick: () => setTvMode(true) },
    { id: "qr", label: "Mobile QR Pair", icon: <QrCode className="h-4 w-4" />, onClick: () => void openPassQr() },
    {
      id: "settings",
      label: "Settings & Store",
      icon: <Sliders className="h-4 w-4" />,
      badge: pendingUpdateCount || undefined,
      onClick: () => openSettings("appearance"),
    },
  ];

  return (
    <MotionConfig reducedMotion={prefs.animation_intensity === "off" ? "always" : prefs.animation_intensity === "reduced" ? "user" : "never"}>
      <ResponsiveAppShell<Tab>
        brandTitle="Revera"
        brandSubtitle="Media Hub"
        brandIcon={<Disc3 className="h-5 w-5" />}
        navItems={navItems}
        secondaryNavItems={secondaryNav}
        dockTabs={dockTabs}
        activeTab={tab}
        onSelectTab={(next) => {
          setDrill(null);
          setTab(next);
        }}
        density={prefs.density}
        amoled={prefs.amoled_mode}
        banners={
          !isOnline || player.wsPhase === "reconnecting" || player.wsPhase === "connecting" ? (
            <OfflineStatusBanner
              status={!isOnline ? "offline" : "connecting"}
              queuedCount={0}
              secondsToRetry={5}
              isRetrying={player.wsPhase === "connecting" || player.wsPhase === "reconnecting"}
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
              onClick={() => openSettings("appearance")}
              aria-label="Open settings"
              className="relative grid h-9 w-9 place-items-center rounded-full bg-white/[0.07] hover:bg-white/[0.14]"
            >
              <Sliders className="h-4 w-4" />
              {pendingUpdateCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-amber-400" />
              )}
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
        <AppTabContent
          tab={tab}
          settingsSubTab={settingsSubTab}
          drill={drill}
          homeLoading={homeLoading}
          shelves={shelves}
          recentTracks={recentTracks}
          likedTracks={likedTracks}
          offlineTracks={offlineTracks}
          localTracks={localTracks}
          extensions={extensions}
          availableExtensions={availableExtensions}
          repos={repos}
          query={query}
          prefs={prefs}
          auth={auth}
          onSetDrill={setDrill}
          onSetTab={setTab}
          onOpenStore={() => openSettings("store")}
          onSetQuery={setQuery}
          onSetLocalTracks={setLocalTracks}
          onSetOfflineTracks={setOfflineTracks}
          onPlayTrack={(t, list) => void player.playTrack(t, list)}
          onEnqueue={player.enqueueTrack}
          onUpdatePrefs={updatePrefs}
          onLinkProvider={(p) => { setLinkProvider(p); setLoginModalOpen(true); }}
          onOpenLogin={() => { setLinkProvider(null); setLoginModalOpen(true); }}
          onOpenPassQr={() => void openPassQr()}
          onRefreshData={refreshData}
          onNotify={onNotify}
        />
        <FaserfFooter repoUrl="https://github.com/FaserF/hassio-addons" />
      </ResponsiveAppShell>

      <AppOverlays
        auth={auth}
        loginModalOpen={loginModalOpen}
        prefs={prefs}
        player={player}
        capabilities={capabilities}
        immersive={immersive}
        castOpen={castOpen}
        settingsOpen={settingsOpen}
        shortcutsOpen={shortcutsOpen}
        profileOpen={profileOpen}
        linkProvider={linkProvider}
        sessionUrl={sessionUrl}
        passQr={passQr}
        tvPairToken={tvPairToken}
        onSetImmersive={setImmersive}
        onSetCastOpen={setCastOpen}
        onSetSettingsOpen={setSettingsOpen}
        onSetShortcutsOpen={setShortcutsOpen}
        onSetProfileOpen={setProfileOpen}
        onSetLoginModalOpen={setLoginModalOpen}
        onSetLinkProvider={setLinkProvider}
        onSetSessionUrl={setSessionUrl}
        onSetPassQr={setPassQr}
        onSetTvMode={setTvMode}
        onOpenStore={() => openSettings("store")}
        onUpdatePrefs={updatePrefs}
        onRefreshAuth={refreshAuth}
        onRefreshData={refreshData}
        onOpenPassQr={openPassQr}
        onCreateSession={startGroupSession}
        onLogout={logout}
        onClearTvPairToken={clearTvPairToken}
        onNotify={onNotify}
      />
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
  if (isDemoMode()) {
    return (
      <MotionConfig reducedMotion="user">
        <DemoSandboxView />
      </MotionConfig>
    );
  }
  return (
    <AuthProvider>
      <AppRoot />
    </AuthProvider>
  );
}
