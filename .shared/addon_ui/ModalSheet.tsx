import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { X } from "lucide-react";

export type SheetTier = "mini" | "standard" | "fullscreen";

export interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: string;
  tier?: SheetTier;
  onTierChange?: (tier: SheetTier) => void;
  onSwipeSkip?: (direction: "next" | "prev") => void;
  maxWidthClass?: string;
  children: ReactNode;
}

const TIER_HEIGHT_CLASS: Record<SheetTier, string> = {
  mini: "max-h-[36dvh]",
  standard: "max-h-[88dvh]",
  fullscreen: "h-[100dvh] max-h-[100dvh] rounded-none sm:rounded-none",
};

export function ModalSheet({
  open,
  onClose,
  title,
  subtitle,
  tier = "standard",
  onTierChange,
  onSwipeSkip,
  maxWidthClass = "max-w-lg",
  children,
}: ModalSheetProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dragStartRef = useRef<{ x: number; y: number } | null>(null);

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

  const handleHeaderPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handleHeaderPointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (onSwipeSkip && Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy)) {
      onSwipeSkip(dx < 0 ? "next" : "prev");
      return;
    }
    if (dy > 90) {
      if (tier === "fullscreen" && onTierChange) onTierChange("standard");
      else if (tier === "standard" && onTierChange) onTierChange("mini");
      else onClose();
    } else if (dy < -72 && onTierChange) {
      if (tier === "mini") onTierChange("standard");
      else if (tier === "standard") onTierChange("fullscreen");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={typeof title === "string" ? title : "Dialog"}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className={`faserf-dialog faserf-glass-refractive faserf-safe-bottom m-auto flex w-full flex-col overflow-hidden rounded-t-3xl p-0 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-black/65 backdrop:backdrop-blur-md sm:rounded-3xl ${TIER_HEIGHT_CLASS[tier]} ${maxWidthClass}`}
    >
      {(title || subtitle || onTierChange) && (
        <div
          onPointerDown={handleHeaderPointerDown}
          onPointerUp={handleHeaderPointerUp}
          className="flex cursor-grab select-none flex-col border-b border-[var(--faserf-border)] px-5 py-2.5 active:cursor-grabbing"
        >
          <span className="mx-auto mb-2 h-1 w-10 rounded-full bg-[var(--faserf-border-strong)] opacity-60 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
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
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}
