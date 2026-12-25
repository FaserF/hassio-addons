import type { ReactNode } from "react";
import { Pencil, Trash2 } from "lucide-react";

export type RoutineStepRole = "trigger" | "condition" | "action" | "exit";

export interface RoutineStepCardProps {
  title: string;
  summary?: string;
  categoryLabel: string;
  role?: RoutineStepRole;
  stepNumber?: number;
  icon?: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  onClick?: () => void;
  className?: string;
  dataTestId?: string;
}

const ROLE_ACCENT_VAR: Record<RoutineStepRole, string> = {
  trigger: "var(--faserf-info, var(--faserf-accent))",
  condition: "var(--faserf-warn, var(--faserf-accent))",
  action: "var(--faserf-ok, var(--faserf-accent))",
  exit: "var(--faserf-accent)",
};

/**
 * Reusable FaserF v10 Glass visual step card for automation routines
 * (triggers, conditions, actions, and exit actions). Uses semantic CSS tokens
 * exclusively with 44px+ accessible touch targets.
 */
export function RoutineStepCard({
  title,
  summary,
  categoryLabel,
  role = "action",
  stepNumber,
  icon,
  onEdit,
  onDelete,
  onClick,
  className = "",
  dataTestId,
}: RoutineStepCardProps) {
  const accent = ROLE_ACCENT_VAR[role];
  const badgeText = stepNumber !== undefined ? `#${stepNumber} · ${categoryLabel}` : categoryLabel;
  const interactive = Boolean(onClick);

  return (
    <div
      data-testid={dataTestId}
      data-role={role}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={
        interactive && onClick
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      style={{
        borderColor: `color-mix(in oklch, ${accent} 30%, var(--faserf-border))`,
      }}
      className={`group flex items-center gap-3 rounded-[var(--faserf-radius-lg,18px)] border bg-[var(--faserf-glass-surface-2,var(--faserf-surface))] px-3.5 py-3 shadow-[var(--faserf-shadow-1)] backdrop-blur-md transition duration-200 motion-reduce:transition-none ${
        interactive
          ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[var(--faserf-shadow-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] motion-reduce:hover:translate-y-0"
          : ""
      } ${className}`}
    >
      {icon && (
        <div
          aria-hidden="true"
          style={{
            color: accent,
            backgroundColor: `color-mix(in oklch, ${accent} 16%, transparent)`,
            borderColor: `color-mix(in oklch, ${accent} 34%, transparent)`,
          }}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-[var(--faserf-radius-md,14px)] border"
        >
          {icon}
        </div>
      )}

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-1.5">
          <span
            style={{
              color: accent,
              backgroundColor: `color-mix(in oklch, ${accent} 16%, transparent)`,
            }}
            className="inline-flex max-w-full items-center truncate rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-tight"
          >
            {badgeText}
          </span>
        </div>
        <div className="truncate text-sm font-semibold text-[var(--faserf-text)]">{title}</div>
        {summary && (
          <div className="mt-0.5 line-clamp-2 text-xs text-[var(--faserf-text-muted)]">{summary}</div>
        )}
      </div>

      {(onEdit || onDelete) && (
        <div className="flex shrink-0 items-center gap-1">
          {onEdit && (
            <button
              type="button"
              aria-label={`Edit ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onEdit();
              }}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-surface-2)] hover:text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              aria-label={`Delete ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--faserf-err)] transition hover:bg-[var(--faserf-err-soft)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
