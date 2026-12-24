import { motion } from "motion/react";
import {
  Cast,
  Disc3,
  Download,
  Heart,
  ListMusic,
  Maximize2,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { TrackItem } from "../lib/api";
import { EqualizerBars } from "@faserf/addon-ui";
import { FASERF_SPRINGS } from "@faserf/ui-core/motion";

function fmt(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface PlayerBarProps {
  track: TrackItem;
  playing: boolean;
  currentTime: number;
  duration: number;
  buffered: number;
  volume: number;
  shuffle: boolean;
  repeat: boolean;
  liked: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSeek: (sec: number) => void;
  onVolume: (v: number) => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleLike: () => void;
  onDownload: () => void;
  onOpenCast: () => void;
  onToggleDrawer: () => void;
  onExpand: () => void;
}

export function DesktopPlayerBar(p: PlayerBarProps) {
  const pct = p.duration > 0 ? Math.min(100, (p.currentTime / p.duration) * 100) : 0;

  return (
    <div className="flex h-[84px] items-center justify-between gap-4 px-5">
      {/* Track Info */}
      <div className="flex w-[28%] min-w-0 items-center gap-3">
        <motion.button
          type="button"
          layoutId="player-artwork"
          onClick={p.onExpand}
          animate={{ scale: p.playing ? 1 : 0.94 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={FASERF_SPRINGS.fluid}
          className="h-13 w-13 shrink-0 overflow-hidden rounded-xl bg-white/[0.08] shadow-lg"
        >
          {p.track.artwork ? (
            <img src={p.track.artwork} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <Disc3 className="h-6 w-6 text-white/40" />
            </div>
          )}
        </motion.button>
        <div className="min-w-0">
          <button type="button" onClick={p.onExpand} className="flex items-center gap-1.5 truncate text-left text-sm font-bold hover:underline">
            <span className="truncate">{p.track.title}</span>
            {p.playing && <EqualizerBars playing={p.playing} size="xs" />}
          </button>
          <div className="truncate text-xs text-[var(--faserf-text-muted)]">{p.track.artist}</div>
        </div>
        <button
          type="button"
          onClick={p.onToggleLike}
          aria-label="Toggle favorite"
          className={`shrink-0 p-1.5 transition ${p.liked ? "text-[var(--revera-accent)]" : "text-white/60 hover:text-white"}`}
        >
          <Heart className={`h-4 w-4 ${p.liked ? "fill-current" : ""}`} />
        </button>
      </div>

      {/* Transport + Scrubber */}
      <div className="flex max-w-xl flex-1 flex-col items-center gap-1.5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={p.onToggleShuffle}
            aria-label="Toggle shuffle"
            className={p.shuffle ? "text-[var(--revera-accent)]" : "text-white/65 hover:text-white"}
          >
            <Shuffle className="h-4 w-4" />
          </button>
          <button type="button" onClick={p.onPrev} aria-label="Previous track" className="text-white/85 hover:text-white">
            <SkipBack className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={p.onTogglePlay}
            aria-label={p.playing ? "Pause" : "Play"}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition hover:scale-105"
          >
            {p.playing ? <Pause className="h-4.5 w-4.5 fill-current" /> : <Play className="ml-0.5 h-4.5 w-4.5 fill-current" />}
          </button>
          <button type="button" onClick={p.onNext} aria-label="Next track" className="text-white/85 hover:text-white">
            <SkipForward className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={p.onToggleRepeat}
            aria-label="Toggle repeat"
            className={p.repeat ? "text-[var(--revera-accent)]" : "text-white/65 hover:text-white"}
          >
            <Repeat className="h-4 w-4" />
          </button>
        </div>

        <div className="flex w-full items-center gap-2.5">
          <span className="faserf-num w-9 text-right text-[10px] text-[var(--faserf-text-muted)]">
            {fmt(p.currentTime)}
          </span>
          <div className="relative flex h-4 flex-1 items-center">
            <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full bg-white/25" style={{ width: `${p.buffered}%` }} />
              <div className="relative h-full rounded-full bg-[var(--revera-accent)]" style={{ width: `${pct}%` }} />
            </div>
            <input
              type="range"
              aria-label="Seek position"
              min={0}
              max={p.duration || 100}
              step={0.5}
              value={p.currentTime}
              onChange={(e) => p.onSeek(Number(e.target.value))}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            />
          </div>
          <span className="faserf-num w-9 text-[10px] text-[var(--faserf-text-muted)]">{fmt(p.duration)}</span>
        </div>
      </div>

      {/* Right Utilities */}
      <div className="flex w-[28%] items-center justify-end gap-2">
        <button type="button" onClick={p.onDownload} title="Save offline (OPFS)" className="p-1.5 text-white/65 hover:text-white">
          <Download className="h-4 w-4" />
        </button>
        <button type="button" onClick={p.onToggleDrawer} title="Queue & Lyrics" className="p-1.5 text-white/65 hover:text-white">
          <ListMusic className="h-4 w-4" />
        </button>
        <button type="button" onClick={p.onOpenCast} title="Cast" className="p-1.5 text-white/65 hover:text-white">
          <Cast className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => p.onVolume(p.volume > 0 ? 0 : 1)}
          aria-label="Toggle mute"
          className="p-1.5 text-white/65 hover:text-white"
        >
          {p.volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
        <input
          type="range"
          aria-label="Volume"
          min={0}
          max={1}
          step={0.02}
          value={p.volume}
          onChange={(e) => p.onVolume(Number(e.target.value))}
          className="h-1 w-20 cursor-pointer accent-[var(--revera-accent)]"
        />
        <button type="button" onClick={p.onExpand} title="Fullscreen player" className="p-1.5 text-white/65 hover:text-white">
          <Maximize2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function MobileMiniPlayer({
  track,
  playing,
  progress = 0,
  onTogglePlay,
  onPrev,
  onNext,
  onExpand,
}: {
  track: TrackItem;
  playing: boolean;
  progress?: number;
  onTogglePlay: () => void;
  onPrev?: () => void;
  onNext: () => void;
  onExpand: () => void;
}) {
  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.28}
      onDragEnd={(_, info) => {
        if (info.offset.x < -56) onNext();
        else if (info.offset.x > 56 && onPrev) onPrev();
      }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="glass-pill relative flex items-center gap-2.5 overflow-hidden rounded-2xl p-2 pr-3"
    >
      <span
        className="pointer-events-none absolute top-0 left-0 h-[2px] bg-[var(--revera-accent,var(--faserf-accent))] transition-[width] duration-300"
        style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
      />
      <button type="button" onClick={onExpand} className="flex min-w-0 flex-1 items-center gap-2.5 text-left">
        <motion.div
          layoutId="player-artwork-mobile"
          animate={{ scale: playing ? 1 : 0.93 }}
          transition={FASERF_SPRINGS.fluid}
          className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-white/10"
        >
          {track.artwork ? (
            <img src={track.artwork} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <Disc3 className="h-5 w-5 text-white/50" />
            </div>
          )}
        </motion.div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 truncate text-xs font-bold">
            <span className="truncate">{track.title}</span>
            {playing && <EqualizerBars playing={playing} size="xs" />}
          </div>
          <div className="truncate text-[10px] text-white/60">{track.artist}</div>
        </div>
      </button>
      <motion.button whileTap={{ scale: 0.86 }} type="button" onClick={onTogglePlay} aria-label={playing ? "Pause" : "Play"} className="p-1.5">
        {playing ? <Pause className="h-5 w-5 fill-current" /> : <Play className="h-5 w-5 fill-current" />}
      </motion.button>
      <motion.button whileTap={{ scale: 0.86 }} type="button" onClick={onNext} aria-label="Next track" className="p-1.5">
        <SkipForward className="h-4.5 w-4.5" />
      </motion.button>
    </motion.div>
  );
}
