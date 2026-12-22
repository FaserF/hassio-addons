import { ArrowLeft, Disc3, Play, Plus, Shuffle } from "lucide-react";
import type { TrackItem } from "../lib/api";

interface CollectionViewProps {
  title: string;
  subtitle?: string;
  items: TrackItem[];
  onBack: () => void;
  onPlayTrack: (track: TrackItem, list?: TrackItem[]) => void;
  onEnqueue: (track: TrackItem) => void;
}

export function CollectionView({
  title,
  subtitle,
  items,
  onBack,
  onPlayTrack,
  onEnqueue,
}: CollectionViewProps) {
  const heroArt = items.find((t) => t.artwork)?.artwork;

  const playShuffle = () => {
    if (items.length === 0) return;
    const shuffled = [...items].sort(() => Math.random() - 0.5);
    onPlayTrack(shuffled[0]!, shuffled);
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 py-1.5 text-xs font-semibold hover:bg-white/[0.15]"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back
      </button>

      <div className="faserf-glass relative flex flex-col gap-5 overflow-hidden rounded-3xl p-5 sm:flex-row sm:items-end sm:p-7">
        {heroArt && (
          <div
            className="pointer-events-none absolute inset-0 opacity-25 blur-3xl"
            style={{ backgroundImage: `url(${heroArt})`, backgroundSize: "cover", backgroundPosition: "center" }}
          />
        )}
        <div className="relative z-10 h-36 w-36 shrink-0 overflow-hidden rounded-2xl bg-white/[0.08] shadow-2xl sm:h-44 sm:w-44">
          {heroArt ? (
            <img src={heroArt} alt={title} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center">
              <Disc3 className="h-14 w-14 text-white/40" />
            </div>
          )}
        </div>
        <div className="relative z-10 min-w-0 flex-1 space-y-2.5">
          <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--revera-accent)]">
            Collection
          </span>
          <h2 className="truncate text-2xl font-extrabold tracking-tight sm:text-4xl">{title}</h2>
          <p className="text-xs text-[var(--faserf-text-muted)]">
            {subtitle || `${items.length} track${items.length === 1 ? "" : "s"}`}
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => items[0] && onPlayTrack(items[0], items)}
              className="inline-flex items-center gap-2 rounded-full bg-[var(--revera-accent)] px-5 py-2.5 text-sm font-bold text-black disabled:opacity-40"
            >
              <Play className="h-4 w-4 fill-current" /> Play All
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={playShuffle}
              className="inline-flex items-center gap-2 rounded-full bg-white/[0.12] px-4 py-2.5 text-sm font-semibold hover:bg-white/[0.18] disabled:opacity-40"
            >
              <Shuffle className="h-4 w-4" /> Shuffle
            </button>
          </div>
        </div>
      </div>

      <div className="faserf-glass divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
        {items.map((item, idx) => (
          <div
            key={`${item.title}-${idx}`}
            className="flex items-center gap-3 px-4 py-2.5 transition hover:bg-white/[0.07]"
          >
            <span className="faserf-num w-6 shrink-0 text-center text-xs text-[var(--faserf-text-muted)]">
              {idx + 1}
            </span>
            <button
              type="button"
              onClick={() => onPlayTrack(item, items)}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              {item.artwork ? (
                <img src={item.artwork} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              ) : (
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-white/[0.06]">
                  <Disc3 className="h-4 w-4 text-white/40" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold">{item.title}</div>
                <div className="truncate text-xs text-[var(--faserf-text-muted)]">{item.artist}</div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => onEnqueue(item)}
              title="Add to queue"
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/[0.06] hover:bg-white/15"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
