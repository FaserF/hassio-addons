import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, Reorder } from "motion/react";
import {
  Cast,
  ChevronDown,
  Heart,
  Info,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Trash2,
  Volume2,
} from "lucide-react";
import { BASE, type TrackInfoEntry, type TrackItem } from "../lib/api";
import { MeshBackdrop } from "./MeshBackdrop";
import { FASERF_SPRINGS } from "@faserf/ui-core/motion";

interface Props {
  open: boolean;
  onClose: () => void;
  track: TrackItem | null;
  isPlaying: boolean;
  colors: [string, string, string];
  amoled?: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  liked: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (seconds: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: () => void;
  onCast: () => void;
  queue: TrackItem[];
  onReorderQueue: (next: TrackItem[]) => void;
  onSelectTrack: (t: TrackItem) => void;
  onRemoveQueueItem?: (idx: number) => void;
  lyricsLines: string[];
  romanizationLines?: string[];
  trackInfo?: TrackInfoEntry[];
}

const SPRING = { type: "spring" as const, stiffness: 320, damping: 32, mass: 0.9 };

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function ImmersivePlayer({
  open,
  onClose,
  track,
  isPlaying,
  colors,
  amoled = false,
  currentTime,
  duration,
  volume,
  shuffle,
  repeat,
  liked,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onCast,
  queue,
  onReorderQueue,
  onSelectTrack,
  onRemoveQueueItem,
  lyricsLines,
  romanizationLines = [],
  trackInfo = [],
}: Props) {
  const [showRomanized, setShowRomanized] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const activeLyricRef = useRef<HTMLParagraphElement | null>(null);
  const displayLyrics = showRomanized && romanizationLines.length ? romanizationLines : lyricsLines;
  const activeIdx = displayLyrics.length
    ? Math.min(displayLyrics.length - 1, Math.floor((duration > 0 ? (currentTime / duration) * displayLyrics.length : currentTime / 4)))
    : 0;

  useEffect(() => {
    if (open && activeLyricRef.current) {
      activeLyricRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [open, activeIdx]);

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="immersive"
          initial={{ opacity: 0, y: 56 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 56 }}
          transition={SPRING}
          className={`gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto p-5 pb-[max(2rem,env(safe-area-inset-bottom,0px))] backdrop-blur-3xl md:p-10 ${
            amoled ? "bg-black/95" : "bg-black/82"
          }`}
        >
          <MeshBackdrop colors={colors} amoled={amoled} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize player"
            className="relative z-10 mx-auto mb-3 h-1.5 w-12 shrink-0 rounded-full bg-white/30 md:hidden"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
            <button
              onClick={onClose}
              className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              <ChevronDown className="h-4 w-4" /> Minimize
            </button>
            <div className="flex items-center gap-2">
              {track?.provider && (
                <span className="hidden rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white/75 sm:inline-flex">
                  {track.provider}
                </span>
              )}
              {trackInfo.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowInfo((v) => !v)}
                  className="glass-panel flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10"
                >
                  <Info className="h-3.5 w-3.5 text-sky-400" /> Track Info
                </button>
              )}
              <button
                onClick={onCast}
                className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
              >
                <Cast className="h-4 w-4 text-[var(--faserf-accent)]" /> Cast / AirPlay
              </button>
            </div>
          </div>

          <div className="relative z-10 mx-auto mt-6 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                <div
                  className={`pointer-events-none absolute -inset-4 rounded-[2rem] opacity-60 blur-2xl transition-opacity duration-700 ${
                    isPlaying ? "faserf-ambient-glow" : "opacity-25"
                  }`}
                  style={{ background: `radial-gradient(circle, ${colors[0]}, ${colors[1]} 60%, transparent)` }}
                />
                <motion.img
                  key={track?.uri || track?.title || "cover"}
                  layoutId="player-artwork"
                  src={track?.artwork || `${BASE}/icon.png`}
                  alt={track?.title || "Cover"}
                  initial={{ opacity: 0.65, scale: 0.86 }}
                  animate={{ opacity: 1, scale: isPlaying ? 1 : 0.88 }}
                  transition={FASERF_SPRINGS.fluid}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -70) onNext();
                    else if (info.offset.x > 70) onPrev();
                  }}
                  className="gpu-layer relative aspect-square w-64 cursor-grab rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.75)] active:cursor-grabbing sm:w-80"
                />
              </div>

              <div className="mt-6 flex w-full max-w-sm items-center justify-between gap-3 px-1 text-left">
                <div className="min-w-0">
                  <h2 className="truncate text-2xl font-bold tracking-tight text-white">
                    {track?.title || "Not Playing"}
                  </h2>
                  <p className="mt-0.5 truncate text-sm text-zinc-400">{track?.artist || "Select a track"}</p>
                </div>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={onToggleLike}
                  aria-label="Like track"
                  className={`shrink-0 rounded-full p-2.5 transition ${
                    liked ? "text-[var(--faserf-err)]" : "text-white/50 hover:text-white"
                  }`}
                >
                  <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
                </motion.button>
              </div>

              {/* Interactive Seekbar */}
              <div className="mt-5 w-full max-w-sm space-y-1.5 px-1">
                <div className="relative flex items-center">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full bg-[var(--faserf-accent)] transition-[width] duration-150" style={{ width: `${pct}%` }} />
                  </div>
                  <input
                    type="range"
                    aria-label="Seek"
                    min={0}
                    max={Math.max(duration, 1)}
                    step={0.5}
                    value={Math.min(currentTime, Math.max(duration, 1))}
                    onChange={(e) => onSeek(Number(e.target.value))}
                    className="absolute inset-0 h-5 w-full cursor-pointer opacity-0"
                  />
                </div>
                <div className="flex justify-between text-[11px] font-medium tabular-nums text-white/50">
                  <span>{formatTime(currentTime)}</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>

              {/* Transport Controls */}
              <div className="mt-4 flex items-center gap-4 sm:gap-5">
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={onToggleShuffle}
                  aria-label="Shuffle"
                  className={`rounded-full p-2.5 transition ${shuffle ? "text-[var(--faserf-accent)]" : "text-white/50 hover:text-white"}`}
                >
                  <Shuffle className="h-4 w-4" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onPrev}
                  aria-label="Previous"
                  className="glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15"
                >
                  <SkipBack className="h-5 w-5" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={onTogglePlay}
                  aria-label={isPlaying ? "Pause" : "Play"}
                  className="rounded-full bg-[var(--faserf-accent)] p-5 text-black shadow-xl shadow-emerald-500/30 hover:brightness-105"
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 fill-current" />}
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onNext}
                  aria-label="Next"
                  className="glass-panel rounded-full p-3.5 text-zinc-200 hover:bg-white/15"
                >
                  <SkipForward className="h-5 w-5" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.88 }}
                  onClick={onToggleRepeat}
                  aria-label="Repeat"
                  className={`rounded-full p-2.5 transition ${repeat ? "text-[var(--faserf-accent)]" : "text-white/50 hover:text-white"}`}
                >
                  <Repeat className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Volume Slider */}
              <div className="mt-5 flex w-full max-w-xs items-center gap-3 px-2">
                <Volume2 className="h-4 w-4 shrink-0 text-white/55" />
                <input
                  type="range"
                  aria-label="Volume"
                  min={0}
                  max={1}
                  step={0.02}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-[var(--faserf-accent)]"
                />
              </div>
            </div>

            <div className="flex flex-col gap-5">
              {showInfo && trackInfo.length > 0 && (
                <div className="glass-panel space-y-2 rounded-3xl p-4 text-xs">
                  <div className="font-bold uppercase tracking-wider text-sky-400">Audio &amp; Metadata Info</div>
                  {trackInfo.map((ti, idx) => (
                    <div key={idx} className="rounded-xl bg-white/5 p-2.5 text-white/80">
                      <div className="font-semibold text-white">{ti.extension_name || ti.extension_id}</div>
                      <div className="mt-1 break-words text-[11px] text-white/60">
                        {JSON.stringify(ti.result || {})}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="glass-panel no-scrollbar max-h-64 overflow-y-auto rounded-3xl p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--faserf-accent)]">
                    <Sparkles className="h-3.5 w-3.5" /> Synced Lyrics
                  </div>
                  {romanizationLines.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowRomanized((r) => !r)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        showRomanized ? "bg-[var(--faserf-accent)] text-black" : "bg-white/10 text-white/75"
                      }`}
                    >
                      Romanize
                    </button>
                  )}
                </div>
                {displayLyrics.length ? (
                  <div className="space-y-3">
                    {displayLyrics.map((line, i) => {
                      const active = i === activeIdx;
                      return (
                        <motion.p
                          key={`${i}-${line.slice(0, 12)}`}
                          ref={active ? activeLyricRef : null}
                          animate={{
                            opacity: active ? 1 : 0.38,
                            scale: active ? 1.02 : 1,
                          }}
                          transition={{ duration: 0.25 }}
                          className={`text-base font-semibold leading-snug ${active ? "text-white" : "text-zinc-400"}`}
                        >
                          {line}
                        </motion.p>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-400">
                    Synced lyrics appear here when resolved by an active lyrics extension.
                  </p>
                )}
              </div>

              <div className="glass-panel no-scrollbar max-h-60 overflow-y-auto rounded-3xl p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  <ListMusic className="h-3.5 w-3.5" /> Up Next ({queue.length})
                </div>
                {queue.length === 0 ? (
                  <p className="text-sm text-zinc-400">Queue is empty.</p>
                ) : (
                  <Reorder.Group axis="y" values={queue} onReorder={onReorderQueue} className="space-y-2">
                    {queue.map((item, idx) => {
                      const isCurrent = track?.title === item.title && track?.artist === item.artist;
                      return (
                        <Reorder.Item
                          key={`${item.title}-${item.artist}-${idx}`}
                          value={item}
                          className={`flex cursor-grab items-center justify-between gap-2 rounded-2xl px-3 py-2 text-sm transition active:cursor-grabbing ${
                            isCurrent ? "border border-[var(--faserf-accent)]/40 bg-[var(--faserf-accent)]/12" : "bg-white/5 hover:bg-white/10"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onSelectTrack(item)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                          >
                            <img
                              src={item.artwork || `${BASE}/icon.png`}
                              alt=""
                              className="h-8 w-8 shrink-0 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <div className={`truncate font-medium ${isCurrent ? "text-[var(--faserf-accent)]" : "text-zinc-200"}`}>
                                {item.title}
                              </div>
                              <div className="truncate text-xs text-zinc-400">{item.artist}</div>
                            </div>
                          </button>
                          {onRemoveQueueItem && (
                            <button
                              type="button"
                              aria-label="Remove from queue"
                              onClick={() => onRemoveQueueItem(idx)}
                              className="shrink-0 rounded-full p-1.5 text-white/40 hover:bg-white/10 hover:text-red-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </Reorder.Item>
                      );
                    })}
                  </Reorder.Group>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
