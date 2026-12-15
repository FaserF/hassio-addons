import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Cast,
  Home,
  Library,
  Maximize2,
  Pause,
  Play,
  QrCode,
  Search,
  SkipBack,
  SkipForward,
  Store,
  Tv,
  Users,
  X,
} from 'lucide-react';
import { ImmersivePlayer } from './components/ImmersivePlayer';
import { FloatingDock } from './shared/addon_ui';
import { HomeView } from './components/HomeView';
import { LibraryView } from './components/LibraryView';
import { OidcConfig, ProviderLoginModal } from './components/ProviderLoginModal';
import { ProfileSheet, StorePanel } from './components/StoreAndProfile';
import { TvView } from './components/TvView';
import {
  BASE,
  ExtensionSummary,
  HomeShelf,
  TrackItem,
  apiFetch,
  extractDominantColors,
  listOpfsTracks,
  saveTrackOpfs,
} from './lib/api';

type Tab = 'home' | 'search' | 'library' | 'store';

interface AuthInfo {
  authenticated: boolean;
  public_guest_mode_enabled?: boolean;
  display_name?: string;
  provider?: string;
  role?: string;
  avatar_url?: string;
  oidc?: OidcConfig;
}

export function App() {
  const isTvRoute =
    window.location.pathname.endsWith('/tv') || window.location.pathname.endsWith('/cast-receiver');
  const [tvMode, setTvMode] = useState(isTvRoute);
  const [tab, setTab] = useState<Tab>('home');
  const [homeLoading, setHomeLoading] = useState(true);
  const [shelves, setShelves] = useState<HomeShelf[]>([]);
  const [recentTracks, setRecentTracks] = useState<TrackItem[]>([]);
  const [extensions, setExtensions] = useState<ExtensionSummary[]>([]);
  const [repos, setRepos] = useState<string[]>([]);
  const [capabilities, setCapabilities] = useState<Record<string, string>>({});
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<TrackItem[]>([]);
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [playing, setPlaying] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [colors, setColors] = useState<[string, string, string]>(['#1ed760', '#4f46e5', '#0ea5e9']);
  const [lyrics, setLyrics] = useState<string[]>([]);
  const [offlineTracks, setOfflineTracks] = useState<TrackItem[]>([]);
  const [localTracks, setLocalTracks] = useState<TrackItem[]>([]);
  const [sessionUrl, setSessionUrl] = useState('');
  const [auth, setAuth] = useState<AuthInfo | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [passQr, setPassQr] = useState<{ payload?: string; qr_url?: string } | null>(null);
  const [toast, setToast] = useState('');
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const refreshAll = useCallback(async () => {
    try {
      const me = await apiFetch<AuthInfo>('/api/v1/auth/me');
      setAuth(me);
      if (!me.authenticated) {
        setLoginModalOpen(true);
        setHomeLoading(false);
        return;
      }
      setLoginModalOpen(false);
      const [statusRes, homeRes, extRes, histRes] = await Promise.all([
        apiFetch<{ capabilities: Record<string, string> }>('/api/v1/status'),
        apiFetch<{ shelves: HomeShelf[] }>('/api/v1/library/home'),
        apiFetch<{ extensions: ExtensionSummary[]; repos: string[] }>('/api/v1/extensions'),
        apiFetch<{ items?: TrackItem[]; recent?: TrackItem[] }>('/api/v1/history/recent').catch(
          () => ({ items: [] })
        ),
      ]);
      setCapabilities(statusRes.capabilities || {});
      setShelves(homeRes.shelves || []);
      setExtensions(extRes.extensions || []);
      setRepos(extRes.repos || []);
      setRecentTracks(histRes.items || []);
      const opfs = await listOpfsTracks();
      setOfflineTracks(opfs.map((f) => ({ title: f.name, artist: 'Offline OPFS' })));
    } catch {
      // ignore transient startup errors
    } finally {
      setHomeLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
    const wsProto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${wsProto}//${window.location.host}${BASE}/ws`);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data) as { event?: string };
        if (msg.event === 'extensions_changed' || msg.event === 'pass_received') void refreshAll();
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

  const playTrack = async (track: TrackItem) => {
    setCurrentTrack(track);
    if (!queue.some((t) => t.title === track.title && t.artist === track.artist)) {
      setQueue((q) => [...q, track]);
    }
    try {
      let src = track.objectUrl || '';
      if (!src) {
        const resolved = await apiFetch<{ source?: { result?: { url?: string } } }>(
          '/api/v1/resolve/audio',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: track.title, artist: track.artist, uri: track.uri }),
          }
        );
        src = resolved.source?.result?.url || '';
      }
      if (src && audioRef.current) {
        audioRef.current.src = src;
        await audioRef.current.play();
        setPlaying(true);
      }
      if ('mediaSession' in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          artwork: track.artwork ? [{ src: track.artwork }] : [],
        });
      }
      const lyr = await apiFetch<{ lyrics?: { result?: { lines?: string[] } }[] }>(
        '/api/v1/resolve/lyrics',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: track.title, artist: track.artist }),
        }
      ).catch(() => ({ lyrics: [] }));
      const firstLines =
        lyr.lyrics?.find((x) => Array.isArray(x.result?.lines))?.result?.lines || [];
      setLyrics(firstLines);
    } catch (e) {
      notify((e as Error).message);
    }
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

  const handleSearch = async () => {
    if (!query.trim()) return;
    try {
      const res = await apiFetch<{ results?: { result?: TrackItem[] }[] }>(
        `/api/v1/search?q=${encodeURIComponent(query)}`
      );
      setSearchResults(
        (res.results || []).flatMap((r) => (Array.isArray(r.result) ? r.result : []))
      );
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const createGroupSession = async () => {
    try {
      const res = await apiFetch<{ share_url: string }>('/api/v1/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'Live Collaborative Session' }),
      });
      setSessionUrl(res.share_url);
      notify('Collaborative session ready');
    } catch (e) {
      notify((e as Error).message);
    }
  };

  const stepQueue = (delta: number) => {
    if (!queue.length) return;
    const idx = currentTrack
      ? queue.findIndex((t) => t.title === currentTrack.title && t.artist === currentTrack.artist)
      : -1;
    const nextIdx = (idx + delta + queue.length) % queue.length;
    void playTrack(queue[nextIdx]);
  };

  if (tvMode) {
    return (
      <TvView
        shelves={shelves}
        track={currentTrack}
        isPlaying={playing}
        onPlayTrack={playTrack}
        onTogglePlay={togglePlay}
        onPrev={() => stepQueue(-1)}
        onNext={() => stepQueue(1)}
        onExitTv={() => setTvMode(false)}
      />
    );
  }

  const headerTitle =
    tab === 'home'
      ? 'Home'
      : tab === 'search'
        ? 'Search'
        : tab === 'library'
          ? 'Your Library'
          : 'Extension Store';

  return (
    <div className="relative min-h-screen bg-black text-white">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-72 opacity-45 transition-all duration-700"
        style={{ background: `radial-gradient(ellipse at top, ${colors[0]}33, transparent 70%)` }}
      />
      <audio ref={audioRef} x-webkit-airplay="allow" onEnded={() => setPlaying(false)} />

      <div className="relative mx-auto flex max-w-7xl">
        {/* Desktop / HA Ingress Left Sidebar */}
        <aside className="hidden w-60 shrink-0 flex-col gap-2 border-r border-white/[0.08] p-4 md:sticky md:top-0 md:flex md:h-screen">
          <div className="mb-4 flex items-center gap-3 px-2">
            <img
              src={`${BASE}/icon.png`}
              alt="Revera"
              className="h-9 w-9 rounded-xl object-cover"
            />
            <div className="min-w-0">
              <div className="truncate text-sm font-bold">Revera Hub</div>
              <div className="truncate text-[11px] text-white/50">
                {auth?.display_name || 'Home Assistant'}
              </div>
            </div>
          </div>
          {(
            [
              ['home', 'Home', Home],
              ['search', 'Search', Search],
              ['library', 'Your Library', Library],
              ['store', 'Extension Store', Store],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`revera-spring flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold ${
                tab === id
                  ? 'bg-white text-black'
                  : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
          <div className="mt-auto space-y-1.5 border-t border-white/[0.08] pt-3">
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

        {/* Main Content Canvas */}
        <main className="min-h-screen flex-1 px-4 pt-4 pb-40 md:px-8 md:pt-6 md:pb-28">
          <header className="mb-4 flex items-center justify-between">
            <h1 className="text-[26px] font-bold tracking-tight">{headerTitle}</h1>
            <div className="flex items-center gap-2">
              <button
                onClick={() => void createGroupSession()}
                title="Group Session"
                className="grid h-9 w-9 place-items-center rounded-full text-white/85 hover:bg-white/10"
              >
                <Users className="h-5 w-5" />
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
                  (auth?.display_name || 'R').slice(0, 1).toUpperCase()
                )}
              </button>
            </div>
          </header>

          {toast && (
            <div className="mb-4 rounded-2xl border border-[#1ed760]/30 bg-[#1ed760]/15 px-4 py-2 text-xs text-[#1ed760]">
              {toast}
            </div>
          )}

          {tab === 'home' && (
            <HomeView
              loading={homeLoading}
              shelves={shelves}
              recentTracks={recentTracks}
              offlineTracks={offlineTracks}
              onPlayTrack={playTrack}
              onOpenStore={() => setTab('store')}
            />
          )}

          {tab === 'search' && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
                  placeholder="Songs, artists, podcasts..."
                  className="flex-1 rounded-full border border-white/10 bg-white/[0.08] px-5 py-3 text-sm text-white outline-none placeholder:text-white/45"
                />
                <button
                  onClick={() => void handleSearch()}
                  className="rounded-full bg-[#1ed760] px-5 py-3 text-sm font-bold text-black"
                >
                  Search
                </button>
              </div>
              <div className="space-y-2">
                {searchResults.map((track, idx) => (
                  <div
                    key={`${track.title}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-2.5"
                  >
                    <button
                      onClick={() => void playTrack(track)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="truncate text-sm font-semibold">{track.title}</div>
                      <div className="truncate text-xs text-white/55">{track.artist}</div>
                    </button>
                    <button
                      onClick={() => void saveTrackOpfs(track).then(() => void refreshAll())}
                      className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium hover:bg-white/15"
                    >
                      Save Offline
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'library' && (
            <LibraryView
              offlineTracks={offlineTracks}
              localTracks={localTracks}
              recentTracks={recentTracks}
              onPlayTrack={playTrack}
              onPickLocalFolder={(files) => {
                if (!files) return;
                setLocalTracks(
                  Array.from(files)
                    .filter((f) => f.type.startsWith('audio/'))
                    .map((f) => ({
                      title: f.name,
                      artist: 'Local File',
                      objectUrl: URL.createObjectURL(f),
                    }))
                );
              }}
              onOpenStore={() => setTab('store')}
            />
          )}

          {tab === 'store' && (
            <StorePanel
              extensions={extensions}
              repos={repos}
              onRefresh={() => void refreshAll()}
              onAddRepo={async (url) => {
                await apiFetch('/api/v1/extensions/repos', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ url }),
                });
                await refreshAll();
              }}
              onUploadZip={async (file) => {
                const fd = new FormData();
                fd.append('file', file);
                await fetch(`${BASE}/api/v1/extensions/upload`, { method: 'POST', body: fd });
                await refreshAll();
              }}
              onToggleExtension={async (id, enabled) => {
                await apiFetch(`/api/v1/extensions/${id}/toggle`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ enabled }),
                });
                await refreshAll();
              }}
              onApproveUpdate={async (id) => {
                await apiFetch(`/api/v1/extensions/${id}/approve-update`, { method: 'POST' });
                await refreshAll();
              }}
            />
          )}
        </main>
      </div>

      {/* Floating Mini-Player (docked cleanly above bottom nav pill when active) */}
      {currentTrack && (
        <div
          className="fixed inset-x-3 z-30 md:right-6 md:bottom-5 md:left-auto md:w-96"
          style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 84px)' }}
        >
          <div className="glass-pill gpu-layer flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5">
            <button
              onClick={() => setImmersive(true)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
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
              <button
                onClick={togglePlay}
                className="grid h-9 w-9 place-items-center rounded-full bg-white text-black"
              >
                {playing ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 fill-current" />
                )}
              </button>
              <button onClick={() => stepQueue(1)} className="p-2 text-white/65 hover:text-white">
                <SkipForward className="h-4 w-4" />
              </button>
              <button
                onClick={() => setImmersive(true)}
                className="hidden p-2 text-white/65 hover:text-white sm:block"
              >
                <Cast className="h-4 w-4" />
              </button>
              <button
                onClick={() => setImmersive(true)}
                className="p-2 text-white/65 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Official Revera Mobile Floating Glass Bottom Navigation */}
      <FloatingDock
        className="md:hidden"
        tabs={[
          { id: 'home', label: 'Home', icon: <Home className="h-5 w-5" /> },
          {
            id: 'library',
            label: 'Your Library',
            icon: <Library className="h-5 w-5" />,
            activeMatch: tab === 'library' || tab === 'store',
          },
        ]}
        activeTab={tab}
        onSelect={(id) => setTab(id)}
        actionButton={{
          ariaLabel: 'Search',
          icon: <Search className="h-5 w-5" />,
          active: tab === 'search',
          onClick: () => setTab('search'),
        }}
      />

      <ProviderLoginModal
        open={loginModalOpen}
        guestEnabled={Boolean(auth?.public_guest_mode_enabled)}
        oidc={auth?.oidc}
        onClose={auth?.authenticated ? () => setLoginModalOpen(false) : undefined}
        onAuthenticated={refreshAll}
        onShowPassQr={async () => {
          const qr = await apiFetch<{ payload?: string; qr_url?: string }>('/api/v1/pass/qr');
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
        onOpenStore={() => setTab('store')}
        onOpenTv={() => setTvMode(true)}
        onOpenPassQr={async () => {
          const qr = await apiFetch<{ payload?: string; qr_url?: string }>('/api/v1/pass/qr');
          setPassQr(qr);
        }}
        onCreateSession={createGroupSession}
        onLogout={async () => {
          await apiFetch('/api/v1/auth/logout', { method: 'POST' });
          setProfileOpen(false);
          await refreshAll();
        }}
      />

      {passQr && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl">
          <div className="glass-panel w-full max-w-sm space-y-3 rounded-3xl p-5 text-center">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-bold">
                <QrCode className="h-4 w-4 text-[#1ed760]" /> Revera PassSender
              </span>
              <button onClick={() => setPassQr(null)} className="rounded-full bg-white/10 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-white/60">
              Scan in the Revera Android app to transfer cookies &amp; extensions.
            </p>
            <code className="block break-all rounded-2xl bg-black/60 p-3 text-[10px] text-[#1ed760]">
              {passQr.payload || passQr.qr_url}
            </code>
          </div>
        </div>
      )}

      <ImmersivePlayer
        open={immersive}
        onClose={() => setImmersive(false)}
        track={currentTrack}
        isPlaying={playing}
        onTogglePlay={togglePlay}
        onPrev={() => stepQueue(-1)}
        onNext={() => stepQueue(1)}
        onCast={() => notify('Use Cast button or TV mode to cast playback')}
        queue={queue}
        onReorderQueue={setQueue}
        onSelectTrack={playTrack}
        lyricsLines={lyrics}
        currentTime={0}
      />
    </div>
  );
}

export default App;
