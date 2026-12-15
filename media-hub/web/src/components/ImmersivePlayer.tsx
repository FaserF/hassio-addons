import { AnimatePresence, motion, Reorder } from "framer-motion";
import { ChevronDown, Cast, Pause, Play, SkipBack, SkipForward, Sparkles } from "lucide-react";
import { BASE, type TrackItem } from "../lib/api";
import { MeshBackdrop } from "./MeshBackdrop";

interface Props {
  open: boolean;
  onClose: () => void;
  track: TrackItem | null;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onCast: () => void;
  queue: TrackItem[];
  onReorderQueue: (next: TrackItem[]) => void;
  onSelectTrack: (t: TrackItem) => void;
  lyricsLines: string[];
  currentTime: number;
}

const SPRING = { type: "spring" as const, stiffness: 320, damping: 32, mass: 0.9 };

export function ImmersivePlayer({
  open,
  onClose,
  track,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  onCast,
  queue,
  onReorderQueue,
  onSelectTrack,
  lyricsLines,
  currentTime,
}: Props) {
  const activeIdx = lyricsLines.length
    ? Math.min(lyricsLines.length - 1, Math.floor(currentTime / 4))
    : 0;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="immersive"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 48 }}
          transition={SPRING}
          drag="y"
          dragConstraints={{ top: 0, bottom: 0 }}
          dragElastic={{ top: 0, bottom: 0.35 }}
          onDragEnd={(_, info) => {
            if (info.offset.y > 110) onClose();
          }}
          className="gpu-layer fixed inset-0 z-40 flex flex-col overflow-y-auto bg-black/80 p-6 backdrop-blur-3xl md:p-10"
        >
          <MeshBackdrop colors={["#1ed760", "#4f46e5", "#f43f72"]} amoled={false} />
          <div className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
            <button
              onClick={onClose}
              className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              <ChevronDown className="h-4 w-4" /> Classic View
            </button>
            <button
              onClick={onCast}
              className="glass-panel flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-zinc-200 transition hover:bg-white/10"
            >
              <Cast className="h-4 w-4 text-emerald-400" /> Cast / AirPlay
            </button>
          </div>

          <div className="relative z-10 mx-auto mt-8 grid w-full max-w-5xl flex-1 grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div className="flex flex-col items-center text-center">
              <motion.img
                src={track?.artwork || `${BASE}/icon.png`}
                alt={track?.title || "Cover"}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -70) onNext();
                  else if (info.offset.x > 70) onPrev();
                }}
                animate={{ scale: isPlaying ? 1 : 0.93 }}
                transition={SPRING}
                className="gpu-layer aspect-square w-64 cursor-grab rounded-3xl object-cover shadow-[0_32px_90px_rgba(0,0,0,0.7)] active:cursor-grabbing sm:w-80"
              />
              <h2 className="mt-6 text-2xl font-bold tracking-tight text-white">
                {track?.title || "Not Playing"}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">{track?.artist || "Select a track"}</p>

              <div className="mt-6 flex items-center gap-5">
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onPrev}
                  className="glass-panel rounded-full p-3.5 text-zinc-200"
                >
                  <SkipBack className="h-5 w-5" />
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={onTogglePlay}
                  className="rounded-full bg-emerald-400 p-5 text-black shadow-lg shadow-emerald-500/30"
                >
                  {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={onNext}
                  className="glass-panel rounded-full p-3.5 text-zinc-200"
                >
                  <SkipForward className="h-5 w-5" />
                </motion.button>
              </div>
            </div>

            <div className="flex flex-col gap-5">
              <div className="glass-panel max-h-64 overflow-y-auto rounded-3xl p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" /> Swept Synced Lyrics
                </div>
                {lyricsLines.length ? (
                  <div className="space-y-2.5">
                    {lyricsLines.map((line, i) => (
                      <motion.p
                        key={`${i}-${line.slice(0, 12)}`}
                        animate={{
                          opacity: i === activeIdx ? 1 : 0.42,
                          scale: i === activeIdx ? 1.02 : 1,
                        }}
                        transition={{ duration: 0.25 }}
                        className={`text-base font-medium ${i === activeIdx ? "text-white" : "text-zinc-400"}`}
                      >
                        {line}
                      </motion.p>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-400">Synced lyrics &amp; annotations appear here when resolved by a lyrics extension.</p>
                )}
              </div>

              <div className="glass-panel max-h-56 overflow-y-auto rounded-3xl p-5">
                <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Live Draggable Queue ({queue.length})
                </div>
                <Reorder.Group axis="y" values={queue} onReorder={onReorderQueue} className="space-y-2">
                  {queue.map((item, idx) => (
                    <Reorder.Item
                      key={`${item.title}-${idx}`}
                      value={item}
                      onClick={() => onSelectTrack(item)}
                      className="flex cursor-grab items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm active:cursor-grabbing"
                    >
                      <span className="truncate font-medium text-zinc-200">{item.title}</span>
                      <span className="ml-3 shrink-0 text-xs text-zinc-400">{item.artist}</span>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
