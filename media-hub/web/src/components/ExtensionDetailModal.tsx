import { ExternalLink } from "lucide-react";
import { ModalSheet, SchemaSettingsForm, type SchemaField } from "../shared/addon_ui";
import { repoHref } from "./ExtensionRepoCard";

export interface ExtDetailState {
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

interface ExtensionDetailModalProps {
  detailModal: ExtDetailState | null;
  detailTab: "settings" | "overview";
  loadingFresh?: boolean;
  savingSettings: boolean;
  onTabChange: (tab: "settings" | "overview") => void;
  onClose: () => void;
  onSettingChange: (key: string, value: unknown) => void;
  onSaveSettings: () => Promise<void>;
}

export function ExtensionDetailModal({
  detailModal,
  detailTab,
  loadingFresh = false,
  savingSettings,
  onTabChange,
  onClose,
  onSettingChange,
  onSaveSettings,
}: ExtensionDetailModalProps) {
  return (
    <ModalSheet
      open={Boolean(detailModal)}
      onClose={onClose}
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
                onClick={() => onTabChange(t)}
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
              {loadingFresh && (
                <div className="rounded-xl bg-white/[0.06] px-3 py-1.5 text-[11px] text-white/60">
                  Syncing latest settings…
                </div>
              )}
              <SchemaSettingsForm
                schema={detailModal.schema}
                values={detailModal.settings}
                onChange={onSettingChange}
                emptyText="This extension does not declare any configurable settings."
              />
              {detailModal.schema.length > 0 && (
                <button
                  type="button"
                  disabled={savingSettings}
                  onClick={() => void onSaveSettings()}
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
  );
}
