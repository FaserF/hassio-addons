import { useState } from "react";
import { FolderOpen, HardDriveDownload, Heart, Play, Store, Trash2 } from "lucide-react";
import { TrackItem } from "../lib/api";

interface LibraryViewProps {
  offlineTracks: TrackItem[];
  localTracks: TrackItem[];
  recentTracks: TrackItem[];
  likedTracks: TrackItem[];
  onPlayTrack: (track: TrackItem) => void;
  onDeleteOffline: (name: string) => Promise<void>;
  onPickLocalFolder: (files: FileList | null) => void;
  onOpenStore: () => void;
}

const TABS = ["All", "Liked", "Offline", "Local Files", "Recent"] as const;

export function LibraryView({
  offlineTracks,
  localTracks,
  recentTracks,
  likedTracks,
  onPlayTrack,
  onDeleteOffline,
  onPickLocalFolder,
  onOpenStore,
}: LibraryViewProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");

  const rows: { label: string; kind: "liked" | "offline" | "local" | "recent"; items: TrackItem[] }[] = [];
  if (tab === "All" || tab === "Liked") {
    rows.push({ label: `Liked Songs (${likedTracks.length})`, kind: "liked", items: likedTracks });
  }
  if (tab === "All" || tab === "Offline") {
    rows.push({ label: `Offline Downloads (${offlineTracks.length})`, kind: "offline", items: offlineTracks });
  }
  if (tab === "All" || tab === "Local Files") {
    rows.push({ label: `Local Device Audio (${localTracks.length})`, kind: "local", items: localTracks });
  }
  if (tab === "All" || tab === "Recent") {
    rows.push({ label: `Recently Played (${recentTracks.length})`, kind: "recent", items: recentTracks });
  }

  return (
    <div className="space-y-5">
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {TABS.map((chip) => {
          const active = tab === chip;
          return (
            <button
              key={chip}
              onClick={() => setTab(chip)}
              className={`revera-spring shrink-0 rounded-full px-4 py-1.5 text-[13px] font-semibold active:scale-95 ${
                active ? "bg-white text-black" : "bg-white/[0.08] text-white/90 hover:bg-white/[0.14]"
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <label className="revera-spring flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]">
          <FolderOpen className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
          Open Local Folder
          <input
            type="file"
            multiple
            accept="audio/*"
            onChange={(e) => onPickLocalFolder(e.target.files)}
            className="hidden"
          />
        </label>
        <button
          onClick={onOpenStore}
          className="revera-spring flex items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]"
        >
          <Store className="h-3.5 w-3.5 text-[var(--faserf-accent)]" />
          Launcher Store
        </button>
      </div>

      <div className="space-y-6">
        {rows.map((section) => (
          <section key={section.label} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">{section.label}</h3>
            {section.items.length === 0 ? (
              <div className="rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45">
                Nothing here yet.
              </div>
            ) : (
              <div className="space-y-1.5">
                {section.items.map((item, idx) => (
                  <div
                    key={`${section.label}-${idx}`}
                    className="revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 hover:bg-white/[0.09]"
                  >
                    <button
                      onClick={() => onPlayTrack(item)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    >
                      {item.artwork ? (
                        <img src={item.artwork} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]">
                          {section.kind === "liked" ? (
                            <Heart className="h-4 w-4 text-[var(--faserf-err)]" />
                          ) : (
                            <HardDriveDownload className="h-4 w-4 text-white/55" />
                          )}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">{item.title}</div>
                        <div className="truncate text-xs text-white/55">{item.artist}</div>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {section.kind === "offline" && (
                        <button
                          type="button"
                          aria-label="Delete offline track"
                          onClick={() => void onDeleteOffline(item.title)}
                          className="rounded-full p-2 text-white/45 hover:bg-white/10 hover:text-red-300"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onPlayTrack(item)}
                        className="rounded-full p-2 text-white/60 hover:text-white"
                      >
                        <Play className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
