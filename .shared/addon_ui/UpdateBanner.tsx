import { AlertTriangle, ArrowUpCircle, RefreshCw } from "lucide-react";
import { NonLinearLoader } from "./NonLinearLoader";

export interface PendingUpdateItem {
  id: string;
  name: string;
  currentVersion: string;
  nextVersion: string;
  escalated?: boolean;
  summary?: string;
}

export interface UpdateBannerProps {
  updates: PendingUpdateItem[];
  checking?: boolean;
  updatingAll?: boolean;
  onCheckUpdates: () => void;
  onUpdateOne: (id: string) => void;
  onUpdateAll?: () => void;
}

export function UpdateBanner({
  updates,
  checking = false,
  updatingAll = false,
  onCheckUpdates,
  onUpdateOne,
  onUpdateAll,
}: UpdateBannerProps) {
  return (
    <div
      className={`glass-panel space-y-3 rounded-2xl border p-4 ${
        updates.length > 0 ? "border-amber-400/35 bg-amber-500/[0.07]" : "border-white/10"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArrowUpCircle
            className={`h-4 w-4 ${updates.length > 0 ? "text-amber-300" : "text-[var(--faserf-accent,#1ed760)]"}`}
          />
          <span className="text-xs font-bold text-white">
            {updates.length > 0
              ? `${updates.length} update${updates.length === 1 ? "" : "s"} available`
              : "All extensions up to date"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={checking}
            onClick={onCheckUpdates}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15 disabled:opacity-60"
          >
            {checking ? <NonLinearLoader size="xs" label="Checking" /> : <RefreshCw className="h-3 w-3" />}
            Check for Updates
          </button>
          {updates.length > 1 && onUpdateAll && (
            <button
              type="button"
              disabled={updatingAll}
              onClick={onUpdateAll}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3.5 py-1.5 text-[11px] font-bold text-black hover:brightness-105 disabled:opacity-60"
            >
              {updatingAll && <NonLinearLoader size="xs" label="Updating" />}
              Update All
            </button>
          )}
        </div>
      </div>

      {updates.length > 0 && (
        <div className="space-y-2">
          {updates.map((u) => (
            <div
              key={u.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-black/30 px-3 py-2"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-white">
                  <span className="truncate">{u.name}</span>
                  <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                    v{u.currentVersion} → v{u.nextVersion}
                  </span>
                  {u.escalated && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-200">
                      <AlertTriangle className="h-2.5 w-2.5" /> New permissions
                    </span>
                  )}
                </div>
                {u.summary && <p className="mt-0.5 truncate text-[11px] text-white/60">{u.summary}</p>}
              </div>
              <button
                type="button"
                onClick={() => onUpdateOne(u.id)}
                className="shrink-0 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black hover:brightness-105"
              >
                Update
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
