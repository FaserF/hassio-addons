import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Info,
  Puzzle,
  Settings2,
  Trash2,
} from "lucide-react";
import { BASE, type AvailableExtension, type ExtensionSummary, apiFetch } from "../lib/api";
import { UpdateBanner } from "../shared/addon_ui";
import { ExtensionDetailModal, type ExtDetailState } from "./ExtensionDetailModal";
import { ExtensionRepoCard, type StoreRepoInfo, repoHref } from "./ExtensionRepoCard";

export type { StoreRepoInfo } from "./ExtensionRepoCard";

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
  onSkipUpdate?: (id: string) => Promise<void>;
  onToggleAutoUpdate?: (id: string, enabled: boolean) => Promise<void>;
  onMoveExtension?: (id: string, delta: -1 | 1) => Promise<void>;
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
  onSkipUpdate,
  onToggleAutoUpdate,
  onMoveExtension,
}: StorePanelProps) {
  const [repoInput, setRepoInput] = useState("");
  const [checkingUpdates, setCheckingUpdates] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);
  const [updatingAll, setUpdatingAll] = useState(false);
  const [updatingIds, setUpdatingIds] = useState<Record<string, boolean>>({});
  const [detailTab, setDetailTab] = useState<"settings" | "overview">("settings");
  const [detailModal, setDetailModal] = useState<ExtDetailState | null>(null);
  const [loadingFreshDetail, setLoadingFreshDetail] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const inFlightDetailRef = useRef<Set<string>>(new Set());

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
      addedPermissions: e.pending_update?.added_permissions || [],
      summary: e.description,
      updating: Boolean(updatingIds[e.id]),
      autoUpdate: Boolean(e.settings?._auto_update),
    }));

  const checkUpdates = async () => {
    setCheckingUpdates(true);
    try {
      await apiFetch("/api/v1/extensions/check-updates", { method: "POST" });
      setLastCheckedAt(new Date().toISOString());
      onRefresh();
    } finally {
      setCheckingUpdates(false);
    }
  };

  const updateOne = async (id: string) => {
    setUpdatingIds((prev) => ({ ...prev, [id]: true }));
    try {
      await onApproveUpdate(id);
    } finally {
      setUpdatingIds((prev) => ({ ...prev, [id]: false }));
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

  const openDetails = (ext: ExtensionSummary, initialTab: "settings" | "overview" = "settings") => {
    setDetailTab(initialTab);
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
      settings: (ext.settings as Record<string, unknown>) || {},
      schema: ext.schema || [],
    });
    if (inFlightDetailRef.current.has(ext.id)) return;
    inFlightDetailRef.current.add(ext.id);
    setLoadingFreshDetail(true);
    void apiFetch<ExtDetailState>(`/api/v1/extensions/${ext.id}/settings`)
      .then((res) => {
        setDetailModal((prev) => (prev?.id === ext.id ? res : prev));
      })
      .catch(() => {
        // Keep instant optimistic details visible
      })
      .finally(() => {
        inFlightDetailRef.current.delete(ext.id);
        setLoadingFreshDetail(false);
      });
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
        lastCheckedAt={lastCheckedAt}
        onCheckUpdates={() => void checkUpdates()}
        onUpdateOne={(id) => void updateOne(id)}
        onUpdateAll={() => void updateAll()}
        onSkipVersion={onSkipUpdate ? (id) => void onSkipUpdate(id) : undefined}
        onToggleAutoUpdate={onToggleAutoUpdate ? (id, enabled) => void onToggleAutoUpdate(id, enabled) : undefined}
      />

      <ExtensionRepoCard
        repoInput={repoInput}
        normalizedRepos={normalizedRepos}
        repoUrls={repoUrls}
        onRepoInputChange={setRepoInput}
        onRefresh={onRefresh}
        onAddRepo={onAddRepo}
        onUploadZip={onUploadZip}
        onRemoveRepo={removeRepo}
      />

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

      <ExtensionDetailModal
        detailModal={detailModal}
        detailTab={detailTab}
        loadingFresh={loadingFreshDetail}
        savingSettings={savingSettings}
        onTabChange={setDetailTab}
        onClose={() => setDetailModal(null)}
        onSettingChange={(k, v) =>
          setDetailModal((prev) => (prev ? { ...prev, settings: { ...prev.settings, [k]: v } } : prev))
        }
        onSaveSettings={saveExtSettings}
      />
    </div>
  );
}
