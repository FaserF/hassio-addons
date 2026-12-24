import { useState } from "react";
import { motion } from "motion/react";
import { Disc3, Play, Search, Sparkles, X } from "lucide-react";
import { HomeShelf, TrackItem } from "../lib/api";
import { HorizontalShelf } from "@faserf/addon-ui";

interface HomeViewProps {
  loading: boolean;
  shelves: HomeShelf[];
  recentTracks: TrackItem[];
  offlineTracks: TrackItem[];
  onPlayTrack: (track: TrackItem) => void;
  onOpenStore: () => void;
  onOpenSearch?: () => void;
}

const FILTERS = ["All", "Music", "Recent", "Offline"] as const;
const SPRING_CARD = { type: "spring" as const, stiffness: 360, damping: 28, mass: 0.75 };

export function HomeView({
  loading,
  shelves,
  recentTracks,
  offlineTracks,
  onPlayTrack,
  onOpenStore,
  onOpenSearch,
}: HomeViewProps) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [dismissedCta, setDismissedCta] = useState(false);

  const fallbackShelves: HomeShelf[] = [];
  if (recentTracks.length > 0) {
    fallbackShelves.push({
      id: "local-recent",
      title: "Jump Back In",
      layout: "featured",
      items: recentTracks.slice(0, 16),
    });
  }
  if (offlineTracks.length > 0) {
    fallbackShelves.push({
      id: "local-offline",
      title: "Downloaded & Ready Offline",
      layout: "grid",
      items: offlineTracks.slice(0, 16),
    });
  }

  const combined = [...shelves, ...fallbackShelves];
  const allShelves = combined.filter((shelf) => {
    if (filter === "All") return true;
    if (filter === "Recent") return shelf.id.includes("recent");
    if (filter === "Offline") return shelf.id.includes("offline");
    return !shelf.id.includes("offline");
  });

  const speedDial = [...recentTracks, ...offlineTracks].slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {FILTERS.map((chip) => {
          const active = filter === chip;
          return (
            <motion.button
              key={chip}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_CARD}
              onClick={() => setFilter(chip)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-colors ${
                active
                  ? "bg-white text-black"
                  : "bg-white/[0.08] text-white/90 hover:bg-white/[0.14]"
              }`}
            >
              {chip}
            </motion.button>
          );
        })}
      </div>

      {!loading && speedDial.length > 0 && filter === "All" && (
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {speedDial.map((item, idx) => (
            <motion.button
              key={`sd-${idx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...SPRING_CARD, delay: idx * 0.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onPlayTrack(item)}
              className="group flex items-center gap-2.5 overflow-hidden rounded-xl bg-white/[0.07] pr-2.5 text-left transition hover:bg-white/[0.13]"
            >
              {item.artwork ? (
                <img src={item.artwork} alt="" className="h-12 w-12 shrink-0 object-cover transition-transform duration-300 group-hover:scale-105" />
              ) : (
                <div className="grid h-12 w-12 shrink-0 place-items-center bg-white/[0.08]">
                  <Disc3 className="h-5 w-5 text-white/50" />
                </div>
              )}
              <span className="line-clamp-2 text-xs font-semibold leading-tight text-white">
                {item.title}
              </span>
            </motion.button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="revera-skeleton h-12 rounded-xl" />
            ))}
          </div>
          <div>
            <div className="revera-skeleton mb-3 h-5 w-36 rounded-md" />
            <div className="no-scrollbar flex gap-3.5 overflow-hidden">
              {[0, 1, 2].map((i) => (
                <div key={i} className="revera-skeleton aspect-[4/5] w-[74vw] max-w-[300px] shrink-0 rounded-2xl" />
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {shelves.length === 0 && !dismissedCta && (
            <div className="glass-panel flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
              <button onClick={onOpenStore} className="flex flex-1 items-center gap-3 text-left">
                <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--faserf-accent)]/15 text-[var(--faserf-accent)]">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Managed in SmartHome Launcher Store</div>
                  <div className="text-[11px] text-white/55">
                    Open Store to manage plugins, shelves &amp; audio extension sync
                  </div>
                </div>
              </button>
              <button
                onClick={() => setDismissedCta(true)}
                className="rounded-full p-1.5 text-white/45 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {allShelves.length === 0 ? (
            <div className="space-y-7">
              <div>
                <h2 className="mb-3 text-lg font-bold tracking-tight">Quick Picks</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                  {[
                    { title: "Search Any Song", sub: "Find tracks across plugins", action: onOpenSearch || onOpenStore, icon: Search },
                    { title: "Launcher Store", sub: "Open SmartHome Launcher Store", action: onOpenStore, icon: Disc3 },
                  ].map((card) => {
                    const Icon = card.icon;
                    return (
                      <button
                        key={card.title}
                        onClick={card.action}
                        className="revera-spring group rounded-2xl bg-white/[0.06] p-3 text-left hover:bg-white/[0.1] active:scale-[0.97]"
                      >
                        <div className="mb-2.5 grid aspect-square w-full place-items-center rounded-xl bg-gradient-to-br from-white/10 to-white/[0.02]">
                          <Icon className="h-9 w-9 text-white/50 transition-transform duration-300 group-hover:scale-110" />
                        </div>
                        <div className="truncate text-sm font-semibold">{card.title}</div>
                        <div className="truncate text-xs text-white/55">{card.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-7">
              {allShelves.map((shelf, sIdx) => {
                const isFeatured = sIdx === 0 || shelf.layout === "featured";
                return (
                  <HorizontalShelf key={shelf.id} title={shelf.title}>
                    {shelf.items.map((item, idx) => (
                      <motion.button
                        key={`${shelf.id}-${idx}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING_CARD, delay: Math.min(idx * 0.03, 0.25) }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => onPlayTrack(item)}
                        className={`group shrink-0 text-left ${
                          isFeatured ? "w-[72vw] max-w-[260px]" : "w-[39vw] max-w-[164px]"
                        }`}
                      >
                        <div
                          className={`relative overflow-hidden bg-white/[0.06] shadow-lg ${
                            isFeatured ? "aspect-[4/4.2] rounded-2xl" : "aspect-square rounded-xl"
                          }`}
                        >
                          {item.artwork ? (
                            <img
                              src={item.artwork}
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-emerald-500/20 via-indigo-500/15 to-black">
                              <Disc3 className="h-10 w-10 text-white/40" />
                            </div>
                          )}
                          <div className="absolute right-2.5 bottom-2.5 grid h-10 w-10 translate-y-1 place-items-center rounded-full bg-[var(--faserf-accent)] text-black opacity-0 shadow-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
                            <Play className="h-4 w-4 fill-current" />
                          </div>
                        </div>
                        <div className="mt-2 truncate text-[13px] font-semibold text-white">
                          {item.title}
                        </div>
                        <div className="truncate text-[12px] text-white/55">
                          {item.artist || item.subtitle || "Track"}
                        </div>
                      </motion.button>
                    ))}
                  </HorizontalShelf>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
