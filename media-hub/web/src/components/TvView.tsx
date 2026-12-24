import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Disc3,
  Home,
  Library,
  Music2,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Sliders,
  Smartphone,
} from "lucide-react";
import { BASE, HomeShelf, TrackItem, apiFetch } from "../lib/api";
import { HorizontalShelf, NonLinearLoader, TvShell } from "@faserf/addon-ui";
import { MeshBackdrop } from "./MeshBackdrop";
import { TvNowPlaying } from "./TvNowPlaying";

interface Props {
  shelves: HomeShelf[];
  recentTracks: TrackItem[];
  offlineTracks: TrackItem[];
  track: TrackItem | null;
  isPlaying: boolean;
  colors: [string, string, string];
  currentTime: number;
  duration: number;
  shuffle: boolean;
  repeat: boolean;
  liked: boolean;
  lyrics: string[];
  queue: TrackItem[];
  onPlayTrack: (t: TrackItem) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (s: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: () => void;
  onOpenSettings: () => void;
  onExitTv: () => void;
}

type TvTab = "home" | "search" | "library" | "now_playing";

export function TvView({
  shelves,
  recentTracks,
  offlineTracks,
  track,
  isPlaying,
  colors,
  currentTime,
  duration,
  shuffle,
  repeat,
  liked,
  lyrics,
  queue,
  onPlayTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onOpenSettings,
  onExitTv,
}: Props) {
  const [tab, setTab] = useState<TvTab>("home");
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<TrackItem[]>([]);

  const speedDial = [...recentTracks, ...offlineTracks].slice(0, 6);
  const allShelves: HomeShelf[] = [
    ...shelves,
    ...(recentTracks.length ? [{ id: "tv-recent", title: "Jump Back In", layout: "grid", items: recentTracks }] : []),
    ...(offlineTracks.length ? [{ id: "tv-offline", title: "Offline Library", layout: "grid", items: offlineTracks }] : []),
  ];

  const heroTrack = track || allShelves[0]?.items[0] || recentTracks[0] || null;

  const runSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await apiFetch<{ items?: TrackItem[]; results?: { result?: TrackItem[] }[] }>(
        `/api/v1/search?q=${encodeURIComponent(query)}`
      );
      setResults(
        Array.isArray(res.items) && res.items.length
          ? res.items
          : (res.results || []).flatMap((r) => (Array.isArray(r.result) ? r.result : []))
      );
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const navItems = [
    { id: "home", label: "Home", icon: <Home className="h-5 w-5" /> },
    { id: "search", label: "Search", icon: <Search className="h-5 w-5" /> },
    { id: "library", label: "Your Library", icon: <Library className="h-5 w-5" /> },
    { id: "now_playing", label: "Now Playing", icon: <Music2 className="h-5 w-5" /> },
    { id: "settings", label: "Settings", icon: <Sliders className="h-5 w-5" /> },
    { id: "exit", label: "Mobile UI", icon: <Smartphone className="h-5 w-5" /> },
  ];

  const miniBar =
    tab !== "now_playing" ? (
      <div className="fixed right-6 bottom-5 left-28 z-30">
        <button
          data-tv-focusable="true"
          onClick={() => setTab("now_playing")}
          className="tv-focus glass-pill flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-3 text-left"
        >
          <div className="flex min-w-0 items-center gap-3.5">
            <img src={track?.artwork || `${BASE}/icon.png`} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0">
              <div className="truncate text-base font-bold">{track?.title || "Revera Media Hub TV"}</div>
              <div className="truncate text-xs text-white/60">
                {track?.artist || "Press OK to open Now Playing · Use D-Pad to browse"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-white/10 p-2.5" onClick={(e) => { e.stopPropagation(); onPrev(); }}>
              <SkipBack className="h-4 w-4" />
            </span>
            <span
              className="rounded-full bg-[var(--faserf-accent)] p-3 text-black"
              onClick={(e) => { e.stopPropagation(); onTogglePlay(); }}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
            </span>
            <span className="rounded-full bg-white/10 p-2.5" onClick={(e) => { e.stopPropagation(); onNext(); }}>
              <SkipForward className="h-4 w-4" />
            </span>
          </div>
        </button>
      </div>
    ) : null;

  return (
    <div className="relative min-h-screen bg-[var(--faserf-bg)]">
      <MeshBackdrop colors={colors} amoled={false} />
      <TvShell
        items={navItems}
        activeId={tab}
        title="Revera TV"
        onSelect={(id) => {
          if (id === "exit") onExitTv();
          else if (id === "settings") onOpenSettings();
          else setTab(id as TvTab);
        }}
        onBack={() => (tab !== "home" ? setTab("home") : undefined)}
        onMediaToggle={onTogglePlay}
        onMediaNext={onNext}
        onMediaPrev={onPrev}
        bottomBar={miniBar}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {tab === "now_playing" ? (
              <TvNowPlaying
                track={track}
                isPlaying={isPlaying}
                colors={colors}
                currentTime={currentTime}
                duration={duration}
                shuffle={shuffle}
                repeat={repeat}
                liked={liked}
                lyrics={lyrics}
                queue={queue}
                onBack={() => setTab("home")}
                onTogglePlay={onTogglePlay}
                onPrev={onPrev}
                onNext={onNext}
                onSeek={onSeek}
                onToggleShuffle={onToggleShuffle}
                onToggleRepeat={onToggleRepeat}
                onToggleLike={onToggleLike}
                onSelectTrack={onPlayTrack}
              />
            ) : tab === "search" ? (
              <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">Search</h1>
                <div className="flex gap-3">
                  <input
                    data-tv-focusable="true"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void runSearch()}
                    placeholder="Search tracks, artists, or albums..."
                    className="tv-focus flex-1 rounded-2xl border border-white/15 bg-white/[0.08] px-5 py-3.5 text-base text-white outline-none placeholder:text-white/40"
                  />
                  <button
                    data-tv-focusable="true"
                    onClick={() => void runSearch()}
                    className="tv-focus flex items-center gap-2 rounded-2xl bg-[var(--faserf-accent)] px-7 py-3.5 text-base font-bold text-black"
                  >
                    {searching && <NonLinearLoader size="xs" label="Searching" />} Search
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {results.map((item, idx) => (
                    <button
                      key={`${item.title}-${idx}`}
                      data-tv-focusable="true"
                      onClick={() => {
                        onPlayTrack(item);
                        setTab("now_playing");
                      }}
                      className="tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]"
                    >
                      <div className="mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]">
                        {item.artwork ? (
                          <img src={item.artwork} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center">
                            <Disc3 className="h-10 w-10 text-white/40" />
                          </div>
                        )}
                      </div>
                      <div className="truncate text-sm font-bold">{item.title}</div>
                      <div className="truncate text-xs text-white/55">{item.artist}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : tab === "library" ? (
              <div className="space-y-6">
                <h1 className="text-3xl font-bold tracking-tight">Your Library</h1>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[...offlineTracks, ...recentTracks].map((item, idx) => (
                    <button
                      key={`lib-${idx}`}
                      data-tv-focusable="true"
                      onClick={() => {
                        onPlayTrack(item);
                        setTab("now_playing");
                      }}
                      className="tv-focus rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.12]"
                    >
                      <div className="mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]">
                        {item.artwork ? (
                          <img src={item.artwork} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full w-full place-items-center">
                            <Disc3 className="h-10 w-10 text-white/40" />
                          </div>
                        )}
                      </div>
                      <div className="truncate text-sm font-bold">{item.title}</div>
                      <div className="truncate text-xs text-white/55">{item.artist}</div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-8 pb-24">
                {heroTrack && (
                  <div className="glass-panel flex flex-col justify-between gap-6 rounded-3xl p-6 md:flex-row md:items-center">
                    <div className="flex items-center gap-5">
                      <img
                        src={heroTrack.artwork || `${BASE}/icon.png`}
                        alt={heroTrack.title}
                        className="h-24 w-24 shrink-0 rounded-2xl object-cover shadow-2xl"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold uppercase tracking-wider text-[var(--faserf-accent)]">
                          {track ? "Now Playing" : "Featured"}
                        </div>
                        <div className="truncate text-2xl font-bold">{heroTrack.title}</div>
                        <div className="truncate text-sm text-white/60">{heroTrack.artist}</div>
                      </div>
                    </div>
                    <button
                      data-tv-focusable="true"
                      onClick={() => {
                        onPlayTrack(heroTrack);
                        setTab("now_playing");
                      }}
                      className="tv-focus flex shrink-0 items-center gap-2 rounded-full bg-[var(--faserf-accent)] px-6 py-3 text-sm font-bold text-black"
                    >
                      <Play className="h-4 w-4 fill-current" /> Play Now
                    </button>
                  </div>
                )}

                {speedDial.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {speedDial.map((item, idx) => (
                      <button
                        key={`tv-sd-${idx}`}
                        data-tv-focusable="true"
                        onClick={() => {
                          onPlayTrack(item);
                          setTab("now_playing");
                        }}
                        className="tv-focus flex items-center gap-3 overflow-hidden rounded-2xl bg-white/[0.08] pr-3 text-left hover:bg-white/[0.14]"
                      >
                        <img src={item.artwork || `${BASE}/icon.png`} alt="" className="h-14 w-14 shrink-0 object-cover" />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold">{item.title}</div>
                          <div className="truncate text-xs text-white/55">{item.artist}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {allShelves.length === 0 ? (
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      { title: "Open Search", sub: "Find songs across installed plugins", go: "search" as TvTab },
                      { title: "Your Library", sub: "Offline & recently played tracks", go: "library" as TvTab },
                      { title: "Now Playing", sub: "Lyrics, Queue & Cast devices", go: "now_playing" as TvTab },
                    ].map((card) => (
                      <button
                        key={card.title}
                        data-tv-focusable="true"
                        onClick={() => setTab(card.go)}
                        className="tv-focus rounded-2xl bg-white/[0.06] p-5 text-left hover:bg-white/[0.12]"
                      >
                        <div className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]">
                          <Disc3 className="h-6 w-6" />
                        </div>
                        <div className="text-base font-bold">{card.title}</div>
                        <div className="mt-1 text-xs text-white/55">{card.sub}</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  allShelves.map((shelf) => (
                    <HorizontalShelf key={shelf.id} title={shelf.title}>
                      {shelf.items.map((item, idx) => (
                        <button
                          key={`${shelf.id}-${idx}`}
                          data-tv-focusable="true"
                          onClick={() => {
                            onPlayTrack(item);
                            setTab("now_playing");
                          }}
                          className="tv-focus w-44 shrink-0 rounded-2xl bg-white/[0.05] p-3 text-left hover:bg-white/[0.12]"
                        >
                          <div className="mb-2.5 aspect-square overflow-hidden rounded-xl bg-white/[0.06]">
                            {item.artwork ? (
                              <img src={item.artwork} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <div className="grid h-full w-full place-items-center">
                                <Disc3 className="h-10 w-10 text-white/40" />
                              </div>
                            )}
                          </div>
                          <div className="truncate text-sm font-bold">{item.title}</div>
                          <div className="truncate text-xs text-white/55">{item.artist}</div>
                        </button>
                      ))}
                    </HorizontalShelf>
                  ))
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </TvShell>
    </div>
  );
}
