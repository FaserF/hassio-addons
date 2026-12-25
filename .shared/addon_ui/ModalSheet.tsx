import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import {
  FASERF_PHYSICS_SPRINGS,
  projectMomentum,
  rubberbandOffset,
} from "@faserf/ui-core";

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

const DRAG_DISMISS_THRESHOLD = 96;
const DRAG_EXPAND_THRESHOLD = -72;
const SWIPE_SKIP_THRESHOLD = 72;

interface DragSample {
  y: number;
  t: number;
}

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
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    height: number;
    samples: DragSample[];
  } | null>(null);

  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      if (!lastFocusRef.current) {
        lastFocusRef.current = document.activeElement as HTMLElement | null;
      }
      setDragY(0);
      setDragging(false);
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

  const computeVelocity = (samples: DragSample[]): number => {
    if (samples.length < 2) return 0;
    const last = samples[samples.length - 1];
    const first = samples[0];
    const dt = (last.t - first.t) / 1000;
    return dt > 0.004 ? (last.y - first.y) / dt : 0;
  };

  const handleHeaderPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const dlg = dialogRef.current;
    const height = Math.max(160, dlg?.getBoundingClientRect().height || 420);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in tests may not support pointer capture
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      height,
      samples: [{ y: e.clientY, t: e.timeStamp || performance.now() }],
    };
    setDragging(true);
  }, []);

  const handleHeaderPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dy = e.clientY - st.startY;
    const now = e.timeStamp || performance.now();
    st.samples.push({ y: e.clientY, t: now });
    if (st.samples.length > 6) st.samples.shift();

    // Rubber-band resistance when dragging upward past the snap top
    const nextY = dy < 0 ? rubberbandOffset(dy, st.height, 0.55) : dy;
    setDragY(nextY);
  }, []);

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, cancelled = false) => {
      const st = dragRef.current;
      if (!st || st.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore when capture was not held
      }
      if (cancelled) {
        setDragY(0);
        return;
      }

      const dx = e.clientX - st.startX;
      const dy = e.clientY - st.startY;
      if (onSwipeSkip && Math.abs(dx) > SWIPE_SKIP_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
        setDragY(0);
        onSwipeSkip(dx < 0 ? "next" : "prev");
        return;
      }

      const velocity = computeVelocity(st.samples);
      const projected = dy + projectMomentum(velocity, 0.992);

      if (projected > DRAG_DISMISS_THRESHOLD || dy > DRAG_DISMISS_THRESHOLD) {
        setDragY(0);
        if (tier === "fullscreen" && onTierChange) onTierChange("standard");
        else if (tier === "standard" && onTierChange) onTierChange("mini");
        else onClose();
        return;
      }
      if (onTierChange && (projected < DRAG_EXPAND_THRESHOLD || dy < DRAG_EXPAND_THRESHOLD)) {
        setDragY(0);
        if (tier === "mini") onTierChange("standard");
        else if (tier === "standard") onTierChange("fullscreen");
        return;
      }
      setDragY(0);
    },
    [onClose, onSwipeSkip, onTierChange, tier],
  );

  const spring = FASERF_PHYSICS_SPRINGS.playerSheet;
  const sheetTransition =
    dragging || reducedMotion
      ? "none"
      : `transform ${spring.durationMs}ms var(--faserf-spring-player-sheet, ${spring.linear})`;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? "Dialog" : undefined}
      data-sheet-tier={tier}
      data-dragging={dragging ? "true" : "false"}
      style={{
        transform: dragY !== 0 ? `translate3d(0, ${dragY.toFixed(1)}px, 0)` : undefined,
        transition: sheetTransition,
      }}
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
      className={`faserf-dialog faserf-glass-refractive faserf-safe-bottom m-auto flex w-full flex-col overflow-hidden rounded-t-3xl p-0 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-[var(--faserf-overlay,oklch(0_0_0/0.65))] backdrop:backdrop-blur-md motion-reduce:backdrop:backdrop-blur-none sm:rounded-3xl ${TIER_HEIGHT_CLASS[tier]} ${maxWidthClass}`}
    >
      {(title || subtitle || onTierChange) && (
        <div
          data-sheet-handle
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={(e) => finishDrag(e, false)}
          onPointerCancel={(e) => finishDrag(e, true)}
          className="flex cursor-grab touch-none select-none flex-col border-b border-[var(--faserf-border)] px-5 py-2.5 active:cursor-grabbing"
        >
          <span className="mx-auto mb-2 h-1 w-10 rounded-full bg-[var(--faserf-border-strong)] opacity-60 sm:hidden" />
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {title && (
                <h2 id={titleId} className="m-0 truncate text-base font-bold text-[var(--faserf-text)]">
                  {title}
                </h2>
              )}
              {subtitle && (
                <div className="truncate text-xs text-[var(--faserf-text-muted)]">{subtitle}</div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="inline-flex min-h-[var(--faserf-tap-min,44px)] min-w-[var(--faserf-tap-min,44px)] items-center justify-center rounded-full bg-[var(--faserf-surface-3)] text-[var(--faserf-text-muted)] transition hover:text-[var(--faserf-text)] active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] focus-visible:outline-offset-2"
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
