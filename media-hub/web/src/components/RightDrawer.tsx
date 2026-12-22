import { useState } from "react";
import { Disc3, Info, ListMusic, Mic2, Trash2, X } from "lucide-react";
import type { TrackInfoEntry, TrackItem } from "../lib/api";

type DrawerTab = "queue" | "lyrics" | "info";

interface RightDrawerProps {
  queue: TrackItem[];
  currentTrack: TrackItem | null;
  lyrics: string[];
  romanization: string[];
  trackInfo: TrackInfoEntry[];
  onPlayTrack: (track: TrackItem) => void;
  onRemoveQueue: (idx: number) => void;
  onClearQueue: () => void;
  onClose?: () => void;
}

export function RightDrawer({
  queue,
  currentTrack,
  lyrics,
  romanization,
  trackInfo,
  onPlayTrack,
  onRemoveQueue,
  onClearQueue,
  onClose,
}: RightDrawerProps) {
  const [tab, setTab] = useState<DrawerTab>("queue");

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--faserf-glass-border)] px-3 py-3">
        <div className="flex items-center gap-1 rounded-xl bg-white/[0.06] p-1">
          {([
            { id: "queue", label: "Queue", icon: <ListMusic className="h-3.5 w-3.5" /> },
            { id: "lyrics", label: "Lyrics", icon: <Mic2 className="h-3.5 w-3.5" /> },
            { id: "info", label: "Info", icon: <Info className="h-3.5 w-3.5" /> },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                tab === t.id ? "bg-[var(--revera-accent)] text-black" : "text-white/75 hover:text-white"
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="grid h-7 w-7 place-items-center rounded-lg hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="faserf-touch-scroll flex-1 overflow-y-auto p-3">
        {tab === "queue" && (
          <div className="space-y-2">
            {queue.length > 0 && (
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--faserf-text-muted)]">
                  Up Next ({queue.length})
                </span>
                <button
                  type="button"
                  onClick={onClearQueue}
                  className="text-[11px] text-[var(--faserf-text-muted)] hover:text-white"
                >
                  Clear
                </button>
              </div>
            )}
            {queue.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--faserf-text-muted)]">Queue is empty.</p>
            ) : (
              queue.map((item, idx) => {
                const active =
                  currentTrack?.title === item.title && currentTrack?.artist === item.artist;
                return (
                  <div
                    key={`${item.title}-${idx}`}
                    className={`flex items-center gap-2.5 rounded-xl px-2 py-2 transition ${
                      active ? "bg-white/[0.12]" : "hover:bg-white/[0.06]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onPlayTrack(item)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      {item.artwork ? (
                        <img src={item.artwork} alt="" className="h-9 w-9 shrink-0 rounded-lg object-cover" />
                      ) : (
                        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/[0.08]">
                          <Disc3 className="h-4 w-4 text-white/40" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div
                          className={`truncate text-xs font-semibold ${
                            active ? "text-[var(--revera-accent)]" : ""
                          }`}
                        >
                          {item.title}
                        </div>
                        <div className="truncate text-[10px] text-[var(--faserf-text-muted)]">{item.artist}</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveQueue(idx)}
                      aria-label={`Remove ${item.title}`}
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-white/45 hover:bg-white/10 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        )}

        {tab === "lyrics" && (
          <div className="space-y-3 py-2">
            {lyrics.length === 0 ? (
              <p className="py-10 text-center text-xs text-[var(--faserf-text-muted)]">
                No lyrics available for this track.
              </p>
            ) : (
              lyrics.map((line, i) => (
                <div key={i} className="space-y-0.5">
                  <p className="text-sm font-semibold leading-snug text-white/95">{line}</p>
                  {romanization[i] && (
                    <p className="text-[11px] text-[var(--faserf-text-muted)]">{romanization[i]}</p>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === "info" && (
          <div className="space-y-3">
            {currentTrack ? (
              <div className="rounded-2xl bg-white/[0.05] p-3 text-xs space-y-1.5">
                <div className="font-bold text-sm">{currentTrack.title}</div>
                <div className="text-[var(--faserf-text-muted)]">{currentTrack.artist}</div>
                {currentTrack.album && <div>Album: {currentTrack.album}</div>}
                {currentTrack.provider && <div>Source: {currentTrack.provider}</div>}
                {currentTrack.isrc && <div className="font-mono text-[10px]">ISRC: {currentTrack.isrc}</div>}
              </div>
            ) : (
              <p className="py-10 text-center text-xs text-[var(--faserf-text-muted)]">Nothing playing.</p>
            )}
            {trackInfo.map((entry, idx) => (
              <div key={idx} className="rounded-2xl bg-white/[0.04] p-3 text-xs space-y-1">
                <div className="font-semibold text-[var(--revera-accent)]">
                  {entry.extension_name || entry.extension_id || "Plugin Info"}
                </div>
                <pre className="whitespace-pre-wrap break-words font-mono text-[10px] text-white/75">
                  {JSON.stringify(entry.result, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
