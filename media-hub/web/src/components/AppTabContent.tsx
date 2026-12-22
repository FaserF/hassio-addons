import { AnimatePresence, motion } from "framer-motion";
import type { AuthInfo } from "../context/AuthContext";
import {
  deleteOpfsTrack,
  type AvailableExtension,
  type ExtensionSummary,
  type HomeShelf,
  type TrackItem,
  type UiPrefs,
} from "../lib/api";
import { CollectionView } from "./CollectionView";
import { HomeView } from "./HomeView";
import { LibraryView } from "./LibraryView";
import { SearchView } from "./SearchView";
import { SettingsView, type SettingsSubTab } from "./SettingsView";
import { type StoreRepoInfo } from "./StoreAndProfile";

type Tab = "home" | "search" | "library" | "settings";

interface AppTabContentProps {
  tab: Tab;
  settingsSubTab?: SettingsSubTab;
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
  prefs: UiPrefs;
  auth: AuthInfo | null;
  onSetDrill: (drill: { title: string; items: TrackItem[] } | null) => void;
  onSetTab: (tab: Tab) => void;
  onOpenStore: () => void;
  onSetQuery: (query: string) => void;
  onSetLocalTracks: (updater: (prev: TrackItem[]) => TrackItem[]) => void;
  onSetOfflineTracks: (updater: (prev: TrackItem[]) => TrackItem[]) => void;
  onPlayTrack: (track: TrackItem, list?: TrackItem[]) => void;
  onEnqueue: (track: TrackItem) => void;
  onUpdatePrefs: (patch: Partial<UiPrefs>) => Promise<void>;
  onLinkProvider: (provider: "spotify" | "youtube_music") => void;
  onOpenLogin: () => void;
  onOpenPassQr: () => void;
  onRefreshData: () => Promise<void>;
  onNotify: (msg: string) => void;
}

export function AppTabContent({
  tab,
  settingsSubTab = "appearance",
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
  prefs,
  auth,
  onSetDrill,
  onSetTab,
  onOpenStore,
  onSetQuery,
  onSetLocalTracks,
  onSetOfflineTracks,
  onPlayTrack,
  onEnqueue,
  onUpdatePrefs,
  onLinkProvider,
  onOpenLogin,
  onOpenPassQr,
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
            onOpenStore={onOpenStore}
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
            onOpenStore={onOpenStore}
          />
        ) : (
          <SettingsView
            initialTab={settingsSubTab}
            prefs={prefs}
            auth={auth}
            extensions={extensions}
            availableExtensions={availableExtensions}
            repos={repos}
            onUpdatePrefs={onUpdatePrefs}
            onRefreshData={onRefreshData}
            onLinkProvider={onLinkProvider}
            onOpenLogin={onOpenLogin}
            onOpenPassQr={onOpenPassQr}
            onNotify={onNotify}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
