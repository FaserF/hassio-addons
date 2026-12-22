import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
}: ModalSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      lastFocusRef.current = document.activeElement as HTMLElement | null;
      if (!dlg.open) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
      }
    } else if (dlg.open) {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      lastFocusRef.current?.focus?.();
      lastFocusRef.current = null;
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={typeof title === "string" ? title : "Dialog"}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className={`faserf-dialog m-auto flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-0 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-black/65 backdrop:backdrop-blur-md sm:rounded-3xl ${maxWidthClass}`}
    >
      {(title || subtitle) && (
        <div className="flex items-center justify-between border-b border-[var(--faserf-border)] px-5 py-3">
          <div className="min-w-0">
            {title && (
              <div className="truncate text-base font-bold text-[var(--faserf-text)]">{title}</div>
            )}
            {subtitle && (
              <div className="truncate text-xs text-[var(--faserf-text-muted)]">{subtitle}</div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex min-h-[var(--faserf-tap-min,44px)] min-w-[var(--faserf-tap-min,44px)] items-center justify-center rounded-full bg-[var(--faserf-surface-3)] text-[var(--faserf-text-muted)] transition hover:text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] focus-visible:outline-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
