import { Download, ExternalLink, Plus, RefreshCw, Store, Trash2 } from "lucide-react";

export const RECOMMENDED_REPOS = [
  { label: "Melzo-Extension", url: "https://github.com/prakha194/Melzo-Extension" },
  { label: "scadify-soundcloud", url: "https://github.com/TScadden/scadify-soundcloud" },
  { label: "solid-source-myspoti", url: "https://gitlab.com/solidsnakeater/solid-source-myspoti" },
  { label: "lossless-flac-myspoti", url: "https://gitlab.com/solidsnakeater/lossless-flac-myspoti" },
  { label: "youtubemusic-myspoti", url: "https://gitlab.com/solidsnakeater/youtubemusic-myspoti" },
  { label: "orpheon-fresh-home", url: "https://github.com/VanshBhardwaj24/orpheon-fresh-home" },
  { label: "ha-smarthome-launcher", url: "https://raw.githubusercontent.com/FaserF/ha-smarthome-launcher/main/revera_extensions/index.json" },
];

export interface StoreRepoInfo {
  url: string;
  extensions?: unknown[];
  error?: string | null;
}

export function repoHref(url: string): string {
  return url.startsWith("http://") || url.startsWith("https://") ? url : "";
}

interface ExtensionRepoCardProps {
  repoInput: string;
  normalizedRepos: StoreRepoInfo[];
  repoUrls: string[];
  onRepoInputChange: (value: string) => void;
  onRefresh: () => void;
  onAddRepo: (url: string) => Promise<void>;
  onUploadZip: (file: File) => Promise<void>;
  onRemoveRepo: (url: string) => Promise<void>;
}

export function ExtensionRepoCard({
  repoInput,
  normalizedRepos,
  repoUrls,
  onRepoInputChange,
  onRefresh,
  onAddRepo,
  onUploadZip,
  onRemoveRepo,
}: ExtensionRepoCardProps) {
  return (
    <div className="glass-panel space-y-3 rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold">
          <Store className="h-4 w-4 text-[#1ed760]" /> Extension Repositories
        </h3>
        <button
          type="button"
          onClick={onRefresh}
          className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs hover:bg-white/15"
        >
          <RefreshCw className="h-3 w-3" /> Sync
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          value={repoInput}
          onChange={(e) => onRepoInputChange(e.target.value)}
          placeholder="Add GitHub, GitLab, or index.json repo URL..."
          className="min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40"
        />
        <button
          type="button"
          onClick={async () => {
            if (!repoInput.trim()) return;
            await onAddRepo(repoInput.trim());
            onRepoInputChange("");
          }}
          className="rounded-full bg-[#1ed760] px-4 py-2 text-xs font-bold text-black"
        >
          Add Repo
        </button>
        <label className="flex cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-medium hover:bg-white/15">
          <Download className="h-3.5 w-3.5" /> .zip
          <input
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onUploadZip(f);
            }}
          />
        </label>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {RECOMMENDED_REPOS.filter((r) => !repoUrls.includes(r.url)).map((rec) => (
          <button
            key={rec.url}
            type="button"
            onClick={() => void onAddRepo(rec.url)}
            className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-white/75 hover:bg-white/10"
          >
            <Plus className="h-2.5 w-2.5 text-[#1ed760]" /> {rec.label}
          </button>
        ))}
      </div>
      {normalizedRepos.length > 0 && (
        <div className="space-y-1.5 pt-1">
          {normalizedRepos.map((r) => (
            <div
              key={r.url}
              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-1.5 text-[11px]"
            >
              <a
                href={repoHref(r.url)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-0 items-center gap-1.5 truncate text-white/80 hover:text-[#1ed760]"
              >
                <ExternalLink className="h-3 w-3 shrink-0" />
                <span className="truncate">{r.url}</span>
              </a>
              <div className="flex shrink-0 items-center gap-2">
                {Array.isArray(r.extensions) && (
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
                    {r.extensions.length} ext
                  </span>
                )}
                {r.error && (
                  <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-200">Error</span>
                )}
                <button
                  type="button"
                  aria-label="Remove repository"
                  onClick={() => void onRemoveRepo(r.url)}
                  className="rounded-full p-1 text-white/45 hover:bg-red-500/20 hover:text-red-200"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
