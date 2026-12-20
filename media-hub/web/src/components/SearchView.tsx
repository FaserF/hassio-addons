import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Disc3, Play, Plus, Search, X } from "lucide-react";
import { apiFetch, type TrackItem } from "../lib/api";
import { NonLinearLoader } from "../shared/addon_ui";

const TYPES = ["all", "track", "album", "artist", "playlist"] as const;
const HISTORY_KEY = "revera_recent_searches";

interface SearchViewProps {
  query: string;
  onQueryChange: (q: string) => void;
  onPlayTrack: (track: TrackItem, list?: TrackItem[]) => void;
  onEnqueue: (track: TrackItem) => void;
  onOpenCollection?: (title: string, items: TrackItem[]) => void;
}

export function SearchView({
  query,
  onQueryChange,
  onPlayTrack,
  onEnqueue,
  onOpenCollection,
}: SearchViewProps) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<TrackItem[]>([]);
  const [sources, setSources] = useState<string[]>([]);
  const [typeFilter, setTypeFilter] = useState<(typeof TYPES)[number]>("all");
  const [sourceFilter, setSourceFilter] = useState("");
  const [recent, setRecent] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]") as string[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setItems([]);
      setSources([]);
      return;
    }
    const timer = window.setTimeout(() => {
      setLoading(true);
      const params = new URLSearchParams({ q, limit: "30" });
      if (typeFilter !== "all") params.set("item_type", typeFilter);
      if (sourceFilter) params.set("source", sourceFilter);
      void apiFetch<{ items?: TrackItem[]; sources?: string[] }>(`/api/v1/search?${params.toString()}`)
        .then((res) => {
          setItems(res.items || []);
          setSources(res.sources || []);
          setRecent((prev) => {
            const next = [q, ...prev.filter((x) => x !== q)].slice(0, 8);
            try {
              localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
            } catch {
              // ignore storage errors
            }
            return next;
          });
        })
        .catch(() => setItems([]))
        .finally(() => setLoading(false));
    }, 260);
    return () => window.clearTimeout(timer);
  }, [query, typeFilter, sourceFilter]);

  return (
    <div className="space-y-4">
      <div className="faserf-glass flex items-center gap-2.5 rounded-2xl px-4 py-3">
        <Search className="h-4.5 w-4.5 shrink-0 text-[var(--faserf-text-muted)]" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search songs, artists, albums across all plugins..."
          aria-label="Search music"
          className="w-full bg-transparent text-sm outline-none placeholder:text-[var(--faserf-text-muted)]"
        />
        {loading && <NonLinearLoader size="xs" label="Searching" />}
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="Clear search"
            className="rounded-full p-1 hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {TYPES.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
              typeFilter === t
                ? "bg-[var(--revera-accent)] text-black"
                : "bg-white/[0.08] text-white/85 hover:bg-white/[0.14]"
            }`}
          >
            {t}
          </button>
        ))}
        {sources.length > 1 && (
          <>
            <span className="mx-1 h-4 w-px shrink-0 bg-white/15" />
            <button
              type="button"
              onClick={() => setSourceFilter("")}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                !sourceFilter ? "bg-white text-black" : "bg-white/[0.06] text-white/75"
              }`}
            >
              All sources
            </button>
            {sources.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSourceFilter(src)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                  sourceFilter === src ? "bg-white text-black" : "bg-white/[0.06] text-white/75"
                }`}
              >
                {src.split(".").pop()}
              </button>
            ))}
          </>
        )}
      </div>

      {!query.trim() && recent.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--faserf-text-muted)]">
              Recent Searches
            </h3>
            <button
              type="button"
              onClick={() => {
                setRecent([]);
                localStorage.removeItem(HISTORY_KEY);
              }}
              className="text-[11px] text-[var(--faserf-text-muted)] hover:text-white"
            >
              Clear
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => onQueryChange(r)}
                className="rounded-full bg-white/[0.07] px-3.5 py-1.5 text-xs font-medium hover:bg-white/[0.14]"
              >
                {r}
              </button>
            ))}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <div className="faserf-glass divide-y divide-white/[0.06] overflow-hidden rounded-2xl">
          {items.map((item, idx) => (
            <motion.div
              key={`${item.title}-${item.artist}-${idx}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.14, delay: Math.min(idx * 0.015, 0.2) }}
              className="group flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-white/[0.07]"
            >
              <button
                type="button"
                onClick={() =>
                  item.type === "album" || item.type === "playlist"
                    ? onOpenCollection?.(item.title, items)
                    : onPlayTrack(item, items)
                }
                className="flex min-w-0 flex-1 items-center gap-3 text-left"
              >
                {item.artwork ? (
                  <img src={item.artwork} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                ) : (
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]">
                    <Disc3 className="h-5 w-5 text-white/45" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">{item.title}</div>
                  <div className="truncate text-xs text-[var(--faserf-text-muted)]">
                    {item.artist}
                    {item.album ? ` · ${item.album}` : ""}
                    {item.provider ? ` · ${item.provider.split(".").pop()}` : ""}
                  </div>
                </div>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => onEnqueue(item)}
                  title="Add to queue"
                  aria-label={`Add ${item.title} to queue`}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white/[0.06] text-white/80 hover:bg-white/15"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onPlayTrack(item, items)}
                  aria-label={`Play ${item.title}`}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[var(--revera-accent)] text-black"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {query.trim() && !loading && items.length === 0 && (
        <div className="faserf-glass rounded-2xl p-8 text-center text-sm text-[var(--faserf-text-muted)]">
          No results found for &ldquo;{query}&rdquo;. Ensure search plugins (e.g. SoundCloud, YouTube Music) are enabled in the Store.
        </div>
      )}
    </div>
  );
}
