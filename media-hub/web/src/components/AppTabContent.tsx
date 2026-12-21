import { AnimatePresence, motion } from "framer-motion";
import {
  apiFetch,
  deleteOpfsTrack,
  type AvailableExtension,
  type ExtensionSummary,
  type HomeShelf,
  type TrackItem,
} from "../lib/api";
import { CollectionView } from "./CollectionView";
import { HomeView } from "./HomeView";
import { LibraryView } from "./LibraryView";
import { SearchView } from "./SearchView";
import { StorePanel, type StoreRepoInfo } from "./StoreAndProfile";

type Tab = "home" | "search" | "library" | "store";

interface AppTabContentProps {
  tab: Tab;
  drill: { title: string; items: TrackItem[] } | null;
  homeLoading: boolean;
  shelves: HomeShelf[];
  recentTracks: TrackItem[];
  likedTracks: TrackItem[];
  offlineTracks: TrackItem[];
  localTracks: TrackItem[];
  extensions: ExtensionSummary[];
  availableExtensions: AvailableExtension[];
  repos: (string | StoreRepoInfo)[];
  query: string;
  onSetDrill: (drill: { title: string; items: TrackItem[] } | null) => void;
  onSetTab: (tab: Tab) => void;
  onSetQuery: (query: string) => void;
  onSetLocalTracks: (updater: (prev: TrackItem[]) => TrackItem[]) => void;
  onSetOfflineTracks: (updater: (prev: TrackItem[]) => TrackItem[]) => void;
  onPlayTrack: (track: TrackItem, list?: TrackItem[]) => void;
  onEnqueue: (track: TrackItem) => void;
  onRefreshData: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AppTabContent({
  tab,
  drill,
  homeLoading,
  shelves,
  recentTracks,
  likedTracks,
  offlineTracks,
  localTracks,
  extensions,
  availableExtensions,
  repos,
  query,
  onSetDrill,
  onSetTab,
  onSetQuery,
  onSetLocalTracks,
  onSetOfflineTracks,
  onPlayTrack,
  onEnqueue,
  onRefreshData,
  onNotify,
}: AppTabContentProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={drill ? "drill" : tab}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
      >
        {drill ? (
          <CollectionView
            title={drill.title}
            items={drill.items}
            onBack={() => onSetDrill(null)}
            onPlayTrack={onPlayTrack}
            onEnqueue={onEnqueue}
          />
        ) : tab === "home" ? (
          <HomeView
            loading={homeLoading}
            shelves={shelves}
            recentTracks={recentTracks}
            offlineTracks={offlineTracks}
            onPlayTrack={(t) => onPlayTrack(t)}
            onOpenStore={() => onSetTab("store")}
            onOpenSearch={() => onSetTab("search")}
          />
        ) : tab === "search" ? (
          <SearchView
            query={query}
            onQueryChange={onSetQuery}
            onPlayTrack={onPlayTrack}
            onEnqueue={onEnqueue}
            onOpenCollection={(title, items) => onSetDrill({ title, items })}
          />
        ) : tab === "library" ? (
          <LibraryView
            likedTracks={likedTracks}
            recentTracks={recentTracks}
            offlineTracks={offlineTracks}
            localTracks={localTracks}
            onPlayTrack={(t) => onPlayTrack(t)}
            onPickLocalFolder={(files: FileList | null) => {
              if (!files) return;
              const items = Array.from(files).map((f) => ({
                title: f.name.replace(/\.[^.]+$/, ""),
                artist: "Local Device",
                objectUrl: URL.createObjectURL(f),
              }));
              onSetLocalTracks((prev) => [...items, ...prev]);
              onNotify(`Imported ${items.length} local file(s)`);
            }}
            onDeleteOffline={async (name: string) => {
              await deleteOpfsTrack(name);
              onSetOfflineTracks((prev) => prev.filter((x) => x.title !== name));
              onNotify("Deleted offline track");
            }}
            onOpenStore={() => onSetTab("store")}
          />
        ) : (
          <StorePanel
            extensions={extensions}
            availableExtensions={availableExtensions}
            repos={repos}
            onRefresh={() => void onRefreshData()}
            onAddRepo={async (url) => {
              await apiFetch("/api/v1/extensions/repos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ url }),
              });
              onNotify("Repository synced");
              await onRefreshData();
            }}
            onUploadZip={async (file) => {
              const fd = new FormData();
              fd.append("file", file);
              await apiFetch("/api/v1/extensions/upload", { method: "POST", body: fd });
              onNotify("Extension installed");
              await onRefreshData();
            }}
            onInstallExtension={async (id) => {
              await apiFetch("/api/v1/extensions/install", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });
              onNotify(`Installed ${id}`);
              await onRefreshData();
            }}
            onToggleExtension={async (id, enabled) => {
              await apiFetch(`/api/v1/extensions/${id}/toggle?enabled=${enabled}`, { method: "POST" });
              await onRefreshData();
            }}
            onApproveUpdate={async (id) => {
              await apiFetch(`/api/v1/extensions/${id}/approve-update`, { method: "POST" });
              onNotify("Extension updated");
              await onRefreshData();
            }}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
