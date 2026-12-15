import { useState } from 'react';
import { FolderOpen, HardDriveDownload, Play, Store } from 'lucide-react';
import { TrackItem } from '../lib/api';

interface LibraryViewProps {
  offlineTracks: TrackItem[];
  localTracks: TrackItem[];
  recentTracks: TrackItem[];
  onPlayTrack: (track: TrackItem) => void;
  onPickLocalFolder: (files: FileList | null) => void;
  onOpenStore: () => void;
}

const TABS = ['All', 'Offline', 'Local Files', 'Recent'] as const;

export function LibraryView({
  offlineTracks,
  localTracks,
  recentTracks,
  onPlayTrack,
  onPickLocalFolder,
  onOpenStore,
}: LibraryViewProps) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('All');

  const rows: { label: string; items: TrackItem[] }[] = [];
  if (tab === 'All' || tab === 'Offline') {
    rows.push({ label: `Offline Downloads (${offlineTracks.length})`, items: offlineTracks });
  }
  if (tab === 'All' || tab === 'Local Files') {
    rows.push({ label: `Local Device Audio (${localTracks.length})`, items: localTracks });
  }
  if (tab === 'All' || tab === 'Recent') {
    rows.push({ label: `Recently Played (${recentTracks.length})`, items: recentTracks });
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
                active
                  ? 'bg-white text-black'
                  : 'bg-white/[0.08] text-white/90 hover:bg-white/[0.14]'
              }`}
            >
              {chip}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2.5">
        <label className="revera-spring flex cursor-pointer items-center gap-2 rounded-full bg-white/[0.08] px-4 py-2 text-xs font-semibold hover:bg-white/[0.14]">
          <FolderOpen className="h-3.5 w-3.5 text-[#1ed760]" />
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
          <Store className="h-3.5 w-3.5 text-[#1ed760]" />
          Extension Store
        </button>
      </div>

      <div className="space-y-6">
        {rows.map((section) => (
          <section key={section.label} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/45">
              {section.label}
            </h3>
            {section.items.length === 0 ? (
              <div className="rounded-2xl bg-white/[0.03] px-4 py-4 text-xs text-white/45">
                Nothing here yet.
              </div>
            ) : (
              <div className="space-y-1.5">
                {section.items.map((item, idx) => (
                  <button
                    key={`${section.label}-${idx}`}
                    onClick={() => onPlayTrack(item)}
                    className="revera-spring flex w-full items-center justify-between gap-3 rounded-2xl bg-white/[0.04] px-3 py-2.5 text-left hover:bg-white/[0.09] active:scale-[0.99]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.artwork ? (
                        <img
                          src={item.artwork}
                          alt=""
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/[0.08]">
                          <HardDriveDownload className="h-4 w-4 text-white/55" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-white">
                          {item.title}
                        </div>
                        <div className="truncate text-xs text-white/55">{item.artist}</div>
                      </div>
                    </div>
                    <Play className="h-4 w-4 shrink-0 text-white/60" />
                  </button>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
