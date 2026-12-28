import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  RefreshCw,
  SkipForward,
} from "lucide-react";
import { formatVersionBadge, type UpdateSource } from "@faserf/update-client";
import { fmtBytes } from "@faserf/ui-core";
import { NonLinearLoader } from "./NonLinearLoader";

export interface PendingUpdateItem {
  id: string;
  name: string;
  currentVersion: string;
  nextVersion: string;
  escalated?: boolean;
  summary?: string;
  changelog?: string;
  addedPermissions?: string[];
  progress?: number;
  bytesDownloaded?: number;
  bytesTotal?: number;
  bytesPerSecond?: number;
  updating?: boolean;
  autoUpdate?: boolean;
  stale?: boolean;
  source?: UpdateSource;
}

export interface UpdateBannerProps {
  updates: PendingUpdateItem[];
  checking?: boolean;
  updatingAll?: boolean;
  lastCheckedAt?: string | null;
  checkStatus?: string;
  stale?: boolean;
  rateLimited?: boolean;
  defaultExpanded?: boolean;
  onCheckUpdates: () => void;
  onUpdateOne: (id: string) => void;
  onUpdateAll?: () => void;
  onOpenChangelog?: (id: string) => void;
  onSkipVersion?: (id: string, version: string) => void;
  onToggleAutoUpdate?: (id: string, enabled: boolean) => void;
}

function formatCheckedTime(raw?: string | null): string {
  if (!raw) return "Not checked yet";
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) return raw;
  return `Checked ${dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;
}

export function UpdateBanner({
  updates,
  checking = false,
  updatingAll = false,
  lastCheckedAt = null,
  checkStatus,
  stale = false,
  rateLimited = false,
  defaultExpanded = false,
  onCheckUpdates,
  onUpdateOne,
  onUpdateAll,
  onOpenChangelog,
  onSkipVersion,
  onToggleAutoUpdate,
}: UpdateBannerProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const hasUpdates = updates.length > 0;
  const escalatedCount = updates.filter(
    (u) => u.escalated || (u.addedPermissions?.length ?? 0) > 0,
  ).length;

  return (
    <div
      className={`glass-panel overflow-hidden rounded-2xl border transition-colors ${
        hasUpdates ? "border-amber-400/35 bg-amber-500/[0.07]" : "border-[var(--faserf-border)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => hasUpdates && setExpanded((v) => !v)}
          className={`flex min-w-0 flex-1 items-center gap-2.5 text-left ${hasUpdates ? "cursor-pointer" : "cursor-default"}`}
        >
          <ArrowUpCircle
            className={`h-4 w-4 shrink-0 ${hasUpdates ? "text-amber-300" : "text-[var(--faserf-accent,#1ed760)]"}`}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-white">
              <span className="truncate">
                {hasUpdates
                  ? `${updates.length} update${updates.length === 1 ? "" : "s"} available`
                  : "All components up to date"}
              </span>
              {escalatedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-200">
                  <AlertTriangle className="h-2.5 w-2.5" /> {escalatedCount} review
                </span>
              )}
              {(stale || rateLimited) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">
                  {rateLimited ? "Rate limited" : "Cached"}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-white/50">
              <Clock className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">
                {checkStatus || (checking ? "Checking repositories…" : formatCheckedTime(lastCheckedAt))}
              </span>
            </div>
          </div>
          {hasUpdates && (
            <span className="ml-1 text-white/55">
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </span>
          )}
        </button>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={checking}
            onClick={onCheckUpdates}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-white/15 disabled:opacity-60"
          >
            {checking ? <NonLinearLoader size="xs" label="Checking" /> : <RefreshCw className="h-3 w-3" />}
            <span className="hidden sm:inline">Check</span>
          </button>
          {hasUpdates && updates.length > 1 && onUpdateAll && (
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

      {hasUpdates && expanded && (
        <div className="space-y-2 border-t border-[var(--faserf-border)] px-3.5 py-3">
          {updates.map((u) => {
            const addedPerms = u.addedPermissions ?? [];
            const isEscalated = Boolean(u.escalated || addedPerms.length > 0);
            const pct = typeof u.progress === "number" ? Math.max(0, Math.min(100, u.progress)) : null;
            const hasBytes = typeof u.bytesDownloaded === "number" && (u.bytesTotal ?? 0) > 0;
            return (
              <div
                key={u.id}
                className="space-y-2 rounded-xl border border-[var(--faserf-border)] bg-black/30 px-3 py-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-white">
                      <span className="truncate">{u.name}</span>
                      <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-mono text-[10px] text-amber-200">
                        {formatVersionBadge(u.currentVersion)} → {formatVersionBadge(u.nextVersion)}
                      </span>
                      {isEscalated && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] text-red-200">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          {addedPerms.length > 0 ? `+${addedPerms.length} perm` : "New permissions"}
                        </span>
                      )}
                    </div>
                    {(u.changelog || u.summary) && (
                      <p className="line-clamp-3 text-[11px] leading-relaxed text-white/65">
                        {u.changelog || u.summary}
                      </p>
                    )}
                    {onOpenChangelog && (
                      <button
                        type="button"
                        onClick={() => onOpenChangelog(u.id)}
                        className="text-[11px] font-medium text-[var(--faserf-accent,#38bdf8)] hover:underline"
                      >
                        View changelog
                      </button>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {onSkipVersion && (
                      <button
                        type="button"
                        disabled={u.updating}
                        onClick={() => onSkipVersion(u.id, u.nextVersion)}
                        title="Skip this version"
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-1 text-[10px] font-medium text-white/70 hover:bg-white/15 hover:text-white disabled:opacity-40"
                      >
                        <SkipForward className="h-3 w-3" /> Skip
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={u.updating}
                      onClick={() => onUpdateOne(u.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[11px] font-bold text-black hover:brightness-105 disabled:opacity-60"
                    >
                      {u.updating ? <NonLinearLoader size="xs" label="Updating" /> : "Update"}
                    </button>
                  </div>
                </div>

                {(u.updating || pct !== null) && (
                  <div className="space-y-1">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full bg-amber-400 transition-all duration-300 ${
                          pct === null ? "w-2/3 animate-pulse" : ""
                        }`}
                        style={pct !== null ? { width: `${pct}%` } : undefined}
                      />
                    </div>
                    {(hasBytes || pct !== null) && (
                      <div className="flex justify-between font-mono text-[10px] text-white/55">
                        <span>
                          {hasBytes ? `${fmtBytes(u.bytesDownloaded!)} / ${fmtBytes(u.bytesTotal!)}` : ""}
                        </span>
                        <span>
                          {u.bytesPerSecond ? `${fmtBytes(u.bytesPerSecond)}/s · ` : ""}
                          {pct !== null ? `${pct}%` : ""}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {onToggleAutoUpdate && (
                  <label className="flex cursor-pointer items-center justify-between gap-2 border-t border-white/[0.07] pt-1.5 text-[10px] text-white/60">
                    <span>Auto-update this component</span>
                    <input
                      type="checkbox"
                      checked={Boolean(u.autoUpdate)}
                      onChange={(e) => onToggleAutoUpdate(u.id, e.target.checked)}
                      className="accent-amber-400"
                    />
                  </label>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
