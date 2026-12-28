import { useEffect, useRef } from "react";
import { AlertCircle, AlertTriangle, Trash2, X } from "lucide-react";

export interface ConfirmModalProps {
  open: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "warning" | "primary";
  icon?: "alert" | "warning" | "trash";
  busy?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

/**
 * Accessible native <dialog> confirmation modal replacing window.confirm().
 */
export function ConfirmModal({
  open,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  icon = "alert",
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const ref = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const iconBg =
    icon === "trash"
      ? "bg-[var(--faserf-err-soft)] text-[var(--faserf-err)]"
      : icon === "warning"
        ? "bg-[var(--faserf-warn-soft)] text-[var(--faserf-warn)]"
        : "bg-[var(--faserf-info-soft)] text-[var(--faserf-info)]";

  const confirmStyle =
    variant === "danger"
      ? "bg-[var(--faserf-err)] text-[var(--faserf-on-err)]"
      : variant === "warning"
        ? "bg-[var(--faserf-warn)] text-[var(--faserf-on-warn)]"
        : "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent)]";

  return (
    <dialog
      ref={ref}
      className="faserf-dialog"
      aria-labelledby="faserf-confirm-title"
      aria-describedby="faserf-confirm-msg"
      onClose={() => {
        if (ref.current) ref.current.returnValue = "";
      }}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !busy) onCancel();
      }}
    >
      <div className="relative p-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          aria-label="Close dialog"
          className="absolute right-3 top-3 grid min-h-[44px] min-w-[44px] place-items-center rounded-full text-[var(--faserf-text-muted)] transition hover:bg-[var(--faserf-surface-2)] hover:text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-6 flex items-start gap-4 pr-8">
          <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${iconBg}`}>
            {icon === "trash" ? (
              <Trash2 className="h-5 w-5" />
            ) : icon === "warning" ? (
              <AlertCircle className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3 id="faserf-confirm-title" className="m-0 text-base font-bold text-[var(--faserf-text)]">
              {title}
            </h3>
            <p id="faserf-confirm-msg" className="mt-1.5 text-sm leading-relaxed text-[var(--faserf-text-muted)]">
              {message}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5">
          <button
            type="button"
            autoFocus={variant === "danger"}
            disabled={busy}
            onClick={onCancel}
            className="min-h-[44px] rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 text-sm font-semibold text-[var(--faserf-text)] transition hover:border-[var(--faserf-border-strong)] disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className={`min-h-[44px] rounded-full px-5 text-sm font-semibold transition hover:opacity-90 disabled:opacity-50 ${confirmStyle}`}
          >
            {busy ? "Working..." : confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
