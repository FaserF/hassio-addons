import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Cast,
  Disc3,
  FolderOpen,
  HardDriveDownload,
  Home,
  Maximize2,
  Moon,
  Pause,
  Play,
  Search,
  Share2,
  SkipBack,
  SkipForward,
  Store,
  Tv,
  User,
} from "lucide-react";
import {
  apiFetch,
  BASE,
  extractDominantColors,
  listOpfsTracks,
  saveTrackOpfs,
  type ExtensionSummary,
  type HomeShelf,
  type TrackItem,
} from "./lib/api";
import { MeshBackdrop } from "./components/MeshBackdrop";
import { ImmersivePlayer } from "./components/ImmersivePlayer";
import { TvView } from "./components/TvView";

type TabId = "home" | "search" | "offline" | "sessions" | "store";

export function App() {
  const isTvRoute =
    window.location.pathname.endsWith("/tv") ||
    new URLSearchParams(window.location.search).get("tv") === "1";

  const [tvMode, setTvMode] = useState(isTvRoute);
  const [tab, setTab] = useState<TabId>("home");
  const [amoled, setAmoled] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [colors, setColors] = useState<[string, string, string]>(["#1ed760", "#4f46e5", "#0ea5e9"]);

  const [authUser, setAuthUser] = useState<{ authenticated: boolean; display_name?: string; role?: string; public_guest_mode_enabled?: boolean }>({ authenticated: false });
  const [offlineMode, setOfflineMode] = useState(!navigator.onLine);
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginProvider, setLoginProvider] = useState("spotify");
  const [loginAccount, setLoginAccount] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [shelves, setShelves] = useState<HomeShelf[]>([]);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<TrackItem[]>([]);
  const [queue, setQueue] = useState<TrackItem[]>([]);
  const [currentTrack, setCurrentTrack] = useState<TrackItem | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [lyricsLines, setLyricsLines] = useState<string[]>([]);

  const [opfsTracks, setOpfsTracks] = useState<{ name: string; getFile: () => Promise<File> }[]>([]);
  const [sessionTitle, setSessionTitle] = useState("Weekend Party Mix");
  const [sessionUrl, setSessionUrl] = useState("");
  const [extensions, setExtensions] = useState<ExtensionSummary[]>([]);
  const [repoUrl, setRepoUrl] = useState("");

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const folderRef = useRef<HTMLInputElement | null>(null);

  const loadAll = useCallback(async () => {
    try {
      const me = await apiFetch<typeof authUser>("/api/v1/auth/me");
      setOfflineMode(false);
      setAuthUser(me);
      if (!me.authenticated) {
        setLoginOpen(true);
        return;
      }
      const home = await apiFetch<{ shelves?: HomeShelf[] }>("/api/v1/library/home");
      setShelves(home.shelves || []);
      const opfs = await listOpfsTracks();
      setOpfsTracks(opfs);
      try {
        const ext = await apiFetch<{ extensions?: ExtensionSummary[] }>("/api/v1/extensions");
        setExtensions(ext.extensions || []);
      } catch {
        // Non-admin/guest users cannot access /api/v1/extensions
      }
    } catch {
      setOfflineMode(true);
      setTab("offline");
      listOpfsTracks().then(setOpfsTracks).catch(() => {});
    }
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register(`${BASE}/sw.js`).catch(() => {});
    }
    if (navigator.storage?.persist) {
      navigator.storage.persist().catch(() => {});
    }
    loadAll();

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${proto}//${window.location.host}${BASE}/ws`);
    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.event === "extensions_updated") loadAll();
      } catch {
        // Ignore malformed WS frame
      }
    };
    return () => ws.close();
  }, [loadAll]);

  const playTrack = useCallback(async (track: TrackItem) => {
    setCurrentTrack(track);
    extractDominantColors(track.artwork || "").then(setColors);

    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        artwork: track.artwork ? [{ src: track.artwork }] : [],
      });
    }
    const bridge = (window as unknown as { ReveraNative?: { updatePlayback: (t: string, a: string, p: boolean) => void } }).ReveraNative;
    bridge?.updatePlayback(track.title, track.artist, true);

    const audio = audioRef.current;
    if (!audio) return;
    if (track.objectUrl) {
      audio.src = track.objectUrl;
      await audio.play().catch(() => {});
      setIsPlaying(true);
      return;
    }

    try {
      const res = await apiFetch<{ resolved: boolean; source?: { result?: { url?: string } } }>("/api/v1/resolve/audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(track),
      });
      const url = res.source?.result?.url;
      if (url) {
        audio.src = url;
        await audio.play().catch(() => {});
        setIsPlaying(true);
      }
      const lyr = await apiFetch<{ lyrics?: { result?: { lines?: string[]; text?: string } }[] }>("/api/v1/resolve/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(track),
      });
      const first = lyr.lyrics?.[0]?.result;
      if (first?.lines) setLyricsLines(first.lines);
      else if (first?.text) setLyricsLines(first.text.split("\n"));
      else setLyricsLines([]);
    } catch {
      // Extension resolution optional
    }
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, []);

  const handleCast = useCallback(async () => {
    const audio = audioRef.current as (HTMLAudioElement & { remote?: { prompt: () => Promise<void> } }) | null;
    if (audio?.remote?.prompt) {
      audio.remote.prompt().catch(() => {});
    }
    if (audio?.src) {
      await apiFetch("/api/v1/cast/remote-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ track_url: audio.src }),
      }).catch(() => {});
    }
  }, []);

  if (tvMode) {
    return (
      <>
        <MeshBackdrop colors={colors} amoled={amoled} />
        <TvView
          shelves={shelves}
          track={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={playTrack}
          onTogglePlay={togglePlay}
          onPrev={() => queue[0] && playTrack(queue[0])}
          onNext={() => queue[1] && playTrack(queue[1])}
          onExitTv={() => setTvMode(false)}
        />
        <audio
          ref={audioRef}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onEnded={() => setIsPlaying(false)}
          playsInline
          className="hidden"
        />
      </>
    );
  }

  return (
    <div className="min-h-screen pb-28">
      <MeshBackdrop colors={colors} amoled={amoled} />

      <div className="mx-auto max-w-6xl space-y-5 p-4 md:p-6">
        <header className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-3.5">
          <div className="flex items-center gap-3">
            <img src="icon.png" alt="Revera" className="h-9 w-9 rounded-xl" />
            <div>
              <div className="text-sm font-bold tracking-tight text-white">Revera Media Hub</div>
              <div className="text-xs text-zinc-400">
                {authUser.authenticated ? `${authUser.display_name} · ${authUser.role}` : "Sign in required"}
              </div>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["home", "Home", Home],
                ["search", "Search", Search],
                ["offline", "Offline", HardDriveDownload],
                ["sessions", "Sessions", Share2],
                ["store", "Store", Store],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  tab === id ? "bg-emerald-400 text-black" : "bg-white/5 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
              </button>
            ))}
            <button
              onClick={() => setTvMode(true)}
              className="rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10"
              title="10-Foot TV Mode"
            >
              <Tv className="h-4 w-4" />
            </button>
            <button
              onClick={() => setAmoled((v) => !v)}
              className="rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10"
              title="Toggle AMOLED"
            >
              <Moon className="h-4 w-4" />
            </button>
            <button
              onClick={() => setLoginOpen(true)}
              className="rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10"
              title="Account"
            >
              <User className="h-4 w-4" />
            </button>
          </nav>
        </header>

        {tab === "home" && (
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-3xl p-6"
          >
            <h2 className="text-lg font-bold">Home Recommendations</h2>
            <div className="mt-4 space-y-6">
              {shelves.length ? (
                shelves.map((shelf) => (
                  <div key={shelf.id}>
                    <h3 className="mb-3 text-sm font-semibold text-zinc-300">{shelf.title}</h3>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                      {shelf.items.map((item, i) => (
                        <motion.button
                          whileHover={{ y: -4 }}
                          whileTap={{ scale: 0.97 }}
                          key={`${shelf.id}-${i}`}
                          onClick={() => {
                            setQueue((q) => [item, ...q]);
                            playTrack(item);
                          }}
                          className="w-44 shrink-0 rounded-2xl bg-white/5 p-3 text-left transition hover:bg-white/10"
                        >
                          <img
                            src={item.artwork || "icon.png"}
                            alt={item.title}
                            className="aspect-square w-full rounded-xl object-cover"
                          />
                          <div className="mt-2.5 truncate text-sm font-semibold">{item.title}</div>
                          <div className="truncate text-xs text-zinc-400">{item.subtitle || item.artist}</div>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-zinc-400">
                  No Home extension shelves active yet. Add e.g. orpheon-fresh-home in Store.
                </p>
              )}
            </div>
          </motion.section>
        )}

        {tab === "search" && (
          <section className="glass-panel rounded-3xl p-6">
            <div className="flex gap-2">
              <input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search tracks across installed plugins..."
                className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2.5 text-sm outline-none focus:border-emerald-400"
              />
              <button
                onClick={async () => {
                  const res = await apiFetch<{ extensions?: { result?: TrackItem[] | { items?: TrackItem[] } }[] }>(
                    `/api/v1/search?q=${encodeURIComponent(searchQ)}`
                  );
                  const rows: TrackItem[] = [];
                  (res.extensions || []).forEach((e) => {
                    const arr = Array.isArray(e.result) ? e.result : e.result?.items || [];
                    rows.push(...arr.slice(0, 12));
                  });
                  setSearchResults(rows);
                }}
                className="rounded-xl bg-emerald-400 px-5 py-2.5 text-sm font-bold text-black"
              >
                Search
              </button>
            </div>
            <div className="mt-4 divide-y divide-white/5">
              {searchResults.map((it, idx) => (
                <div key={idx} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-semibold">{it.title}</div>
                    <div className="text-xs text-zinc-400">{it.artist}</div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveTrackOpfs(it).then(() => listOpfsTracks().then(setOpfsTracks))}
                      className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold"
                    >
                      Save OPFS
                    </button>
                    <button
                      onClick={() => playTrack(it)}
                      className="rounded-xl bg-emerald-400 px-3 py-1.5 text-xs font-bold text-black"
                    >
                      Play
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "offline" && (
          <section className="glass-panel rounded-3xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Client OPFS Offline Cache &amp; Local Files</h2>
                <p className="text-xs text-zinc-400">
                  Offline downloads are persisted strictly on this client device (OPFS/IndexedDB), never stored permanently on the server.
                </p>
              </div>
              <button
                onClick={() => folderRef.current?.click()}
                className="flex items-center gap-2 rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-black"
              >
                <FolderOpen className="h-4 w-4" /> Play Local Folder
              </button>
              <input
                ref={folderRef}
                type="file"
                webkitdirectory=""
                multiple
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const files = Array.from(e.target.files || []);
                  if (files[0]) {
                    playTrack({ title: files[0].name, artist: "Local Device", objectUrl: URL.createObjectURL(files[0]) });
                  }
                }}
              />
            </div>
            <div className="mt-4 divide-y divide-white/5">
              {opfsTracks.map((t) => (
                <div key={t.name} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{t.name}</span>
                  <button
                    onClick={async () => {
                      const f = await t.getFile();
                      playTrack({ title: t.name, artist: "Client OPFS", objectUrl: URL.createObjectURL(f) });
                    }}
                    className="rounded-xl bg-white/10 px-3 py-1 text-xs font-semibold"
                  >
                    Play Offline
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === "sessions" && (
          <section className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold">Cross-Platform Group Sessions</h2>
            <div className="mt-3 flex gap-2">
              <input
                value={sessionTitle}
                onChange={(e) => setSessionTitle(e.target.value)}
                className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm"
              />
              <button
                onClick={async () => {
                  const res = await apiFetch<{ share_url: string }>("/api/v1/sessions", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ title: sessionTitle }),
                  });
                  setSessionUrl(res.share_url);
                }}
                className="rounded-xl bg-emerald-400 px-5 py-2 text-sm font-bold text-black"
              >
                Create Session
              </button>
            </div>
            {sessionUrl && (
              <a href={sessionUrl} target="_blank" rel="noreferrer" className="mt-3 inline-block text-sm text-emerald-400 underline">
                {sessionUrl}
              </a>
            )}
          </section>
        )}

        {tab === "store" && (
          <section className="glass-panel rounded-3xl p-6">
            <h2 className="text-lg font-bold">1:1 Revera Extension Store</h2>
            <div className="mt-3 flex gap-2">
              <input
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="Add repository index.json URL..."
                className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-2 text-sm"
              />
              <button
                onClick={async () => {
                  if (!repoUrl.trim()) return;
                  await apiFetch("/api/v1/extensions/repos", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ url: repoUrl.trim() }),
                  });
                  setRepoUrl("");
                  loadAll();
                }}
                className="rounded-xl bg-emerald-400 px-4 py-2 text-xs font-bold text-black"
              >
                Add Repo
              </button>
            </div>
            <div className="mt-4 divide-y divide-white/5">
              {extensions.map((ext) => (
                <div key={ext.id} className="flex items-center justify-between py-3">
                  <div>
                    <div className="text-sm font-semibold">
                      {ext.name} <span className="text-xs text-zinc-400">v{ext.version}</span>
                    </div>
                    {ext.last_error && (
                      <div className="text-xs text-rose-400">
                        Error ({ext.error_count}/3): {ext.last_error}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/v1/extensions/${encodeURIComponent(ext.id)}/toggle?enabled=${!ext.enabled}`, { method: "POST" });
                      loadAll();
                    }}
                    className="rounded-xl bg-white/10 px-3 py-1.5 text-xs font-semibold"
                  >
                    {ext.enabled ? "Disable" : "Enable"}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <motion.div
        layout
        className="glass-panel fixed inset-x-3 bottom-3 z-30 mx-auto flex max-w-5xl items-center justify-between gap-3 rounded-2xl px-4 py-2.5 shadow-2xl"
      >
        <div className="flex min-w-0 items-center gap-3">
          <Disc3 className={`h-9 w-9 shrink-0 text-emerald-400 ${isPlaying ? "animate-spin" : ""}`} />
          <div className="min-w-0">
            <div className="truncate text-sm font-bold">{currentTrack?.title || "Not Playing"}</div>
            <div className="truncate text-xs text-zinc-400">{currentTrack?.artist || "Revera Media Hub"}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => queue[0] && playTrack(queue[0])} className="rounded-xl bg-white/10 p-2">
            <SkipBack className="h-4 w-4" />
          </button>
          <button onClick={togglePlay} className="rounded-xl bg-emerald-400 p-2.5 text-black">
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <button onClick={() => queue[1] && playTrack(queue[1])} className="rounded-xl bg-white/10 p-2">
            <SkipForward className="h-4 w-4" />
          </button>
          <button onClick={handleCast} className="rounded-xl bg-white/10 p-2" title="Cast / AirPlay">
            <Cast className="h-4 w-4" />
          </button>
          <button onClick={() => setImmersive(true)} className="rounded-xl bg-white/10 p-2" title="Immersive Player">
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </motion.div>

      <ImmersivePlayer
        open={immersive}
        onClose={() => setImmersive(false)}
        track={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onPrev={() => queue[0] && playTrack(queue[0])}
        onNext={() => queue[1] && playTrack(queue[1])}
        onCast={handleCast}
        queue={queue}
        onReorderQueue={setQueue}
        onSelectTrack={playTrack}
        lyricsLines={lyricsLines}
        currentTime={currentTime}
      />

      {loginOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-4 backdrop-blur-md">
          <div className="glass-panel w-full max-w-md space-y-3 rounded-3xl p-6">
            <h3 className="text-lg font-bold">Sign in to Revera Media Hub</h3>
            <select
              value={loginProvider}
              onChange={(e) => setLoginProvider(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
            >
              <option value="spotify">Spotify</option>
              <option value="youtube_music">YouTube Music</option>
            </select>
            <input
              value={loginAccount}
              onChange={(e) => setLoginAccount(e.target.value)}
              placeholder="Account URL or handle (e.g. faserf)"
              className="w-full rounded-xl border border-white/10 bg-black/50 px-3 py-2 text-sm"
            />
            {loginErr && <p className="text-xs text-rose-400">{loginErr}</p>}
            <button
              onClick={async () => {
                setLoginErr("");
                try {
                  await apiFetch("/api/v1/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ provider: loginProvider, account: loginAccount }),
                  });
                  setLoginOpen(false);
                  loadAll();
                } catch (e) {
                  setLoginErr((e as Error).message);
                }
              }}
              className="w-full rounded-xl bg-emerald-400 py-2.5 text-sm font-bold text-black"
            >
              Sign In
            </button>
            {authUser.public_guest_mode_enabled && (
              <button
                onClick={async () => {
                  await apiFetch("/api/v1/auth/guest", { method: "POST" });
                  setLoginOpen(false);
                  loadAll();
                }}
                className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-semibold"
              >
                Continue as Guest (Anonymous Plugins Only)
              </button>
            )}
            <button onClick={() => setLoginOpen(false)} className="w-full text-xs text-zinc-400">
              Close
            </button>
          </div>
        </div>
      )}

      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={() => setIsPlaying(false)}
        playsInline
        x-webkit-airplay="allow"
        className="hidden"
      />
    </div>
  );
}
