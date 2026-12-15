import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, SkipBack, SkipForward, Tv } from 'lucide-react';
import type { HomeShelf, TrackItem } from '../lib/api';

interface Props {
  shelves: HomeShelf[];
  track: TrackItem | null;
  isPlaying: boolean;
  onPlayTrack: (t: TrackItem) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onExitTv: () => void;
}

export function TvView({
  shelves,
  track,
  isPlaying,
  onPlayTrack,
  onTogglePlay,
  onPrev,
  onNext,
  onExitTv,
}: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'MediaPlayPause') {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === 'MediaTrackNext') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'MediaTrackPrevious') {
        e.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onTogglePlay, onNext, onPrev]);

  return (
    <div className="min-h-screen p-8 md:p-12">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <div className="flex items-center gap-3">
          <Tv className="h-8 w-8 text-emerald-400" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Revera TV</h1>
            <p className="text-sm text-zinc-400">10-Foot D-Pad Remote Mode · Standalone Playback</p>
          </div>
        </div>
        <button
          onClick={onExitTv}
          className="tv-focus glass-panel rounded-2xl px-5 py-3 text-sm font-semibold text-zinc-200"
        >
          Desktop / Mobile UI
        </button>
      </div>

      <div className="mx-auto mt-8 grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="glass-panel flex flex-col items-center rounded-3xl p-8 text-center">
          <motion.img
            src={track?.artwork || 'icon.png'}
            alt={track?.title || 'Cover'}
            animate={{ scale: isPlaying ? 1 : 0.94 }}
            className="gpu-layer aspect-square w-52 rounded-2xl object-cover shadow-2xl"
          />
          <h2 className="mt-5 text-xl font-bold">{track?.title || 'Ready to Play'}</h2>
          <p className="text-sm text-zinc-400">{track?.artist || 'Use D-Pad to pick a track'}</p>
          <div className="mt-6 flex items-center gap-4">
            <button onClick={onPrev} className="tv-focus glass-panel rounded-full p-4">
              <SkipBack className="h-6 w-6" />
            </button>
            <button
              onClick={onTogglePlay}
              className="tv-focus rounded-full bg-emerald-400 p-5 text-black"
            >
              {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7" />}
            </button>
            <button onClick={onNext} className="tv-focus glass-panel rounded-full p-4">
              <SkipForward className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="glass-panel rounded-3xl p-8 lg:col-span-2">
          <h3 className="text-lg font-bold">Home Shelves</h3>
          <div className="mt-4 space-y-6">
            {shelves.length ? (
              shelves.map((shelf) => (
                <div key={shelf.id}>
                  <h4 className="mb-3 text-sm font-semibold text-zinc-300">{shelf.title}</h4>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    {shelf.items.slice(0, 6).map((item, idx) => (
                      <button
                        key={`${shelf.id}-${idx}`}
                        onClick={() => onPlayTrack(item)}
                        className="tv-focus rounded-2xl bg-white/5 p-3 text-left transition hover:bg-white/10"
                      >
                        <img
                          src={item.artwork || 'icon.png'}
                          alt={item.title}
                          className="aspect-square w-full rounded-xl object-cover"
                        />
                        <div className="mt-2 truncate text-sm font-semibold">{item.title}</div>
                        <div className="truncate text-xs text-zinc-400">{item.artist}</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-zinc-400">
                No Home shelves loaded yet. Install orpheon-fresh-home in Store or connect a
                session.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
