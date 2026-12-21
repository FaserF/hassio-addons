import { useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Download,
  ExternalLink,
  Info,
  Plus,
  Puzzle,
  RefreshCw,
  Settings2,
  Store,
  Trash2,
} from "lucide-react";
import { BASE, type AvailableExtension, type ExtensionSummary, apiFetch } from "../lib/api";
import { ModalSheet, SchemaSettingsForm, UpdateBanner, type SchemaField } from "../shared/addon_ui";

const RECOMMENDED_REPOS = [
  { label: "Melzo-Extension", url: "https://github.com/prakha194/Melzo-Extension" },
  { label: "scadify-soundcloud", url: "https://github.com/TScadden/scadify-soundcloud" },
  { label: "solid-source-myspoti", url: "https://gitlab.com/solidsnakeater/solid-source-myspoti" },
  { label: "lossless-flac-myspoti", url: "https://gitlab.com/solidsnakeater/lossless-flac-myspoti" },
  { label: "youtubemusic-myspoti", url: "https://gitlab.com/solidsnakeater/youtubemusic-myspoti" },
  { label: "orpheon-fresh-home", url: "https://github.com/VanshBhardwaj24/orpheon-fresh-home" },
  { label: "ha-revera", url: "https://raw.githubusercontent.com/FaserF/ha-revera/main/revera_extensions/index.json" },
];

export interface StoreRepoInfo {
  url: string;
  extensions?: unknown[];
  error?: string | null;
}

interface StorePanelProps {
  extensions: ExtensionSummary[];
  availableExtensions?: AvailableExtension[];
  repos: (string | StoreRepoInfo)[];
  onRefresh: () => void;
  onAddRepo: (url: string) => Promise<void>;
  onUploadZip: (file: File) => Promise<void>;
  onInstallExtension?: (id: string) => Promise<void>;
  onToggleExtension: (id: string, enabled: boolean) => Promise<void>;
  onApproveUpdate: (id: string) => Promise<void>;
  onMoveExtension?: (id: string, delta: -1 | 1) => Promise<void>;
}

interface ExtDetailState {
  id: string;
  name: string;
  version?: string;
  author?: string;
  description?: string;
  homepage?: string;
  repo_url?: string;
  has_icon?: boolean;
  actions?: string[];
  permissions?: string[];
  sha256?: string;
  settings: Record<string, unknown>;
  schema: SchemaField[];
}

function repoHref(url: string): string {
  return url.startsWith("http://") || url.startsWith("https://") ? url : "";
}

export function ExtensionStorePanel({
  extensions,
  availableExtensions = [],
  repos,
  onRefresh,
  onAddRepo,
  onUploadZip,
  onInstallExtension,
  onToggleExtension,
  onApproveUpdate,
  onMoveExtension,
}: StorePanelProps) {
  const [repoInput, setRepoInput] = useState("");
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [updatingAll, setUpdatingAll] = useState(false);
  const [detailTab, setDetailTab] = useState<"settings" | "overview">("settings");
  const [detailModal, setDetailModal] = useState<ExtDetailState | null>(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const normalizedRepos: StoreRepoInfo[] = repos
    .map((r) => (typeof r === "string" ? { url: r } : r))
    .filter((r) => Boolean(r.url));
  const repoUrls = normalizedRepos.map((r) => r.url);

  const pendingUpdates = extensions
    .filter((e) => Boolean(e.pending_update))
    .map((e) => ({
      id: e.id,
      name: e.name,
      currentVersion: e.version,
      nextVersion: e.pending_update?.version || "latest",
      escalated: Boolean(e.pending_update?.escalated || (e.pending_update?.added_permissions?.length ?? 0) > 0),
      summary: e.description,
    }));

  const checkUpdates = async () => {
    setCheckingUpdates(true);
    try {
      await apiFetch("/api/v1/extensions/check-updates", { method: "POST" });
      onRefresh();
    } finally {
      setCheckingUpdates(false);
    }
  };

  const updateAll = async () => {
    setUpdatingAll(true);
    try {
      await apiFetch("/api/v1/extensions/update-all", { method: "POST" });
      onRefresh();
    } finally {
      setUpdatingAll(false);
    }
  };

  const openDetails = async (ext: ExtensionSummary, initialTab: "settings" | "overview" = "settings") => {
    setDetailTab(initialTab);
    try {
      const res = await apiFetch<ExtDetailState>(`/api/v1/extensions/${ext.id}/settings`);
      setDetailModal(res);
    } catch {
      setDetailModal({
        id: ext.id,
        name: ext.name,
        version: ext.version,
        author: ext.author,
        description: ext.description,
        homepage: ext.homepage,
        repo_url: ext.repo_url,
        has_icon: ext.has_icon,
        actions: ext.actions,
        permissions: ext.permissions,
        sha256: ext.sha256,
        settings: {},
        schema: [],
      });
    }
  };

  const saveExtSettings = async () => {
    if (!detailModal) return;
    setSavingSettings(true);
    try {
      await apiFetch(`/api/v1/extensions/${detailModal.id}/settings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings: detailModal.settings }),
      });
      setDetailModal(null);
      onRefresh();
    } finally {
      setSavingSettings(false);
    }
  };

  const uninstallExt = async (id: string) => {
    setRemovingId(id);
    try {
      await apiFetch(`/api/v1/extensions/${id}`, { method: "DELETE" });
      if (detailModal?.id === id) setDetailModal(null);
      onRefresh();
    } finally {
      setRemovingId(null);
    }
  };

  const removeRepo = async (url: string) => {
    await apiFetch(`/api/v1/extensions/repos?url=${encodeURIComponent(url)}`, { method: "DELETE" });
    onRefresh();
  };

  return (
    <div className="space-y-4">
      <UpdateBanner
        updates={pendingUpdates}
        checking={checkingUpdates}
        updatingAll={updatingAll}
        onCheckUpdates={() => void checkUpdates()}
        onUpdateOne={(id) => void onApproveUpdate(id)}
        onUpdateAll={() => void updateAll()}
      />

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
            onChange={(e) => setRepoInput(e.target.value)}
            placeholder="Add GitHub, GitLab, or index.json repo URL..."
            className="min-w-[180px] flex-1 rounded-full border border-white/10 bg-white/[0.06] px-4 py-2 text-xs text-white outline-none placeholder:text-white/40"
          />
          <button
            type="button"
            onClick={async () => {
              if (!repoInput.trim()) return;
              await onAddRepo(repoInput.trim());
              setRepoInput("");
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
                    onClick={() => void removeRepo(r.url)}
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

      {availableExtensions.length > 0 && onInstallExtension && (
        <div className="space-y-2">
          <div className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">
            Available from Repos ({availableExtensions.length})
          </div>
          {availableExtensions.map((item) => (
            <div key={item.id} className="glass-panel flex items-center justify-between gap-3 rounded-2xl p-3.5">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
                  <span className="truncate">{item.name}</span>
                  <span className="text-[11px] text-white/45">v{item.version}</span>
                </div>
                <div className="truncate text-xs text-white/55">by {item.author}</div>
                {item.description && <p className="mt-1 line-clamp-2 text-[11px] text-white/60">{item.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => void onInstallExtension(item.id)}
                className="shrink-0 rounded-full bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black hover:brightness-105"
              >
                Install
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2.5">
        <div className="px-1 text-xs font-bold uppercase tracking-wider text-white/55">
          Installed Extensions ({extensions.length})
        </div>
        {extensions.map((ext, idx) => {
          const link = repoHref(ext.homepage || ext.repo_url || "");
          return (
            <div key={ext.id} className="glass-panel space-y-2.5 rounded-2xl p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.06]">
                    {ext.has_icon ? (
                      <img src={`${BASE}/api/v1/extensions/${ext.id}/icon`} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Puzzle className="h-5 w-5 text-[#1ed760]" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-bold">
                      <span className="truncate">{ext.name}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] font-medium text-white/70">
                        v{ext.version}
                      </span>
                      {ext.private && (
                        <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-300">Private</span>
                      )}
                      {ext.pending_update && (
                        <button
                          type="button"
                          onClick={() => void onApproveUpdate(ext.id)}
                          className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold text-black"
                        >
                          Update → v{ext.pending_update.version}
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-white/55">
                      <span>by {ext.author}</span>
                      {link && (
                        <a
                          href={link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[#1ed760] hover:underline"
                        >
                          <ExternalLink className="h-2.5 w-2.5" /> Repo
                        </a>
                      )}
                      {(ext.settings_count ?? 0) > 0 && (
                        <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] text-sky-300">
                          {ext.settings_count} setting{ext.settings_count === 1 ? "" : "s"}
                        </span>
                      )}
                    </div>
                    {ext.description && (
                      <p className="line-clamp-2 text-xs leading-relaxed text-white/70">{ext.description}</p>
                    )}
                    {ext.actions && ext.actions.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {ext.actions.slice(0, 6).map((act) => (
                          <span key={act} className="rounded-full bg-white/[0.06] px-2 py-0.5 text-[10px] text-white/60">
                            {act}
                          </span>
                        ))}
                      </div>
                    )}
                    {ext.error_count > 0 && (
                      <div className="flex items-center gap-1 text-[11px] text-amber-300">
                        <AlertTriangle className="h-3 w-3" /> Errors: {ext.error_count}/3 ({ext.last_error})
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] pt-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void openDetails(ext, "settings")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/[0.09] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15"
                  >
                    <Settings2 className="h-3 w-3" /> Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => void openDetails(ext, "overview")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-medium text-white/75 hover:bg-white/12"
                  >
                    <Info className="h-3 w-3" /> Details
                  </button>
                  {onMoveExtension && (
                    <>
                      <button
                        type="button"
                        aria-label="Move priority up"
                        disabled={idx === 0}
                        onClick={() => void onMoveExtension(ext.id, -1)}
                        className="rounded-full bg-white/[0.07] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move priority down"
                        disabled={idx === extensions.length - 1}
                        onClick={() => void onMoveExtension(ext.id, 1)}
                        className="rounded-full bg-white/[0.07] p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {!ext.private && (
                    <button
                      type="button"
                      disabled={removingId === ext.id}
                      onClick={() => void uninstallExt(ext.id)}
                      aria-label={`Uninstall ${ext.name}`}
                      className="rounded-full bg-white/[0.06] p-1.5 text-white/55 hover:bg-red-500/20 hover:text-red-200 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void onToggleExtension(ext.id, !ext.enabled)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      ext.enabled ? "bg-[#1ed760] text-black" : "bg-white/10 text-white/75"
                    }`}
                  >
                    {ext.enabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <ModalSheet
        open={Boolean(detailModal)}
        onClose={() => setDetailModal(null)}
        title={detailModal ? detailModal.name : "Extension Details"}
        subtitle={detailModal ? `v${detailModal.version || "1.0.0"} · by ${detailModal.author || "Community"}` : undefined}
      >
        {detailModal && (
          <div className="space-y-4">
            <div className="flex gap-1.5 rounded-full bg-white/[0.06] p-1">
              {(["settings", "overview"] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setDetailTab(t)}
                  className={`flex-1 rounded-full py-1.5 text-xs font-semibold capitalize transition ${
                    detailTab === t ? "bg-white text-black" : "text-white/70 hover:text-white"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            {detailTab === "settings" ? (
              <>
                <SchemaSettingsForm
                  schema={detailModal.schema}
                  values={detailModal.settings}
                  onChange={(k, v) =>
                    setDetailModal((prev) => (prev ? { ...prev, settings: { ...prev.settings, [k]: v } } : prev))
                  }
                  emptyText="This extension does not declare any configurable settings."
                />
                {detailModal.schema.length > 0 && (
                  <button
                    type="button"
                    disabled={savingSettings}
                    onClick={() => void saveExtSettings()}
                    className="w-full rounded-full bg-[#1ed760] py-2.5 text-xs font-bold text-black disabled:opacity-60"
                  >
                    {savingSettings ? "Saving…" : "Save Extension Settings"}
                  </button>
                )}
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <p className="leading-relaxed text-white/80">
                  {detailModal.description || "No description provided in manifest."}
                </p>
                {(detailModal.homepage || detailModal.repo_url) && (
                  <div className="flex flex-wrap gap-2">
                    {repoHref(detailModal.homepage || detailModal.repo_url || "") && (
                      <a
                        href={repoHref(detailModal.homepage || detailModal.repo_url || "")}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#1ed760]/15 px-3 py-1.5 text-[11px] font-semibold text-[#1ed760] hover:bg-[#1ed760]/25"
                      >
                        <ExternalLink className="h-3 w-3" /> Open Repository
                      </a>
                    )}
                  </div>
                )}
                {detailModal.actions && detailModal.actions.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">Declared Hooks</div>
                    <div className="flex flex-wrap gap-1.5">
                      {detailModal.actions.map((a) => (
                        <span key={a} className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] text-white/80">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {detailModal.permissions && detailModal.permissions.length > 0 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">Permissions &amp; Hosts</div>
                    <div className="flex flex-wrap gap-1.5">
                      {detailModal.permissions.map((p) => (
                        <span key={p} className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] text-amber-200">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {detailModal.sha256 && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">SHA-256</div>
                    <div className="break-all rounded-xl bg-black/40 p-2 font-mono text-[10px] text-white/55">
                      {detailModal.sha256}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </ModalSheet>
    </div>
  );
}
