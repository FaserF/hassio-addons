import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Disc3, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import {
  FASERF_PHYSICS_SPRINGS,
  projectMomentum,
  rubberbandOffset,
} from "@faserf/ui-core";

export interface ImmersivePlayerSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: string;
  artwork?: string;
  isPlaying: boolean;
  isLive?: boolean;
  positionSec: number;
  durationSec: number;
  onSeek?: (sec: number) => void;
  onTogglePlayPause: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  headerActions?: ReactNode;
  transportExtras?: ReactNode;
  backdrop?: ReactNode;
  sidePanel?: ReactNode;
  className?: string;
}

const SHEET_SPRING_SPEC = FASERF_PHYSICS_SPRINGS.playerSheet;
const SHEET_DISMISS_THRESHOLD = 110;

interface DragSample {
  y: number;
  t: number;
}

function fmtTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

/**
 * Full-screen Apple Music Liquid Glass / Revera Immersive player sheet.
 * Uses native <dialog> top layer, focus restoration, reduced-motion awareness,
 * and continuous 1:1 pointer drag with rubber-band resistance + velocity-projected dismiss.
 */
export function ImmersivePlayerSheet({
  open,
  onClose,
  title,
  subtitle,
  badge,
  artwork,
  isPlaying,
  isLive = false,
  positionSec,
  durationSec,
  onSeek,
  onTogglePlayPause,
  onPrevious,
  onNext,
  headerActions,
  transportExtras,
  backdrop,
  sidePanel,
  className = "",
}: ImmersivePlayerSheetProps) {
  const reducedMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startY: number;
    height: number;
    samples: DragSample[];
  } | null>(null);
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);

  const safeDur = Math.max(1, Number.isFinite(durationSec) ? durationSec : 1);
  const safePos = Math.max(0, Math.min(Number.isFinite(positionSec) ? positionSec : 0, safeDur));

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

  const onHeaderPointerDown = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement | null)?.closest?.("button,a,input")) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const height = Math.max(240, dialogRef.current?.getBoundingClientRect().height || 640);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Synthetic pointer events in tests
    }
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      height,
      samples: [{ y: e.clientY, t: e.timeStamp || performance.now() }],
    };
    setDragging(true);
  }, []);

  const onHeaderPointerMove = useCallback((e: ReactPointerEvent<HTMLElement>) => {
    const st = dragRef.current;
    if (!st || st.pointerId !== e.pointerId) return;
    const dy = e.clientY - st.startY;
    const now = e.timeStamp || performance.now();
    st.samples.push({ y: e.clientY, t: now });
    if (st.samples.length > 6) st.samples.shift();
    setDragY(dy < 0 ? rubberbandOffset(dy, st.height, 0.55) : dy);
  }, []);

  const finishDrag = useCallback(
    (e: ReactPointerEvent<HTMLElement>, cancelled = false) => {
      const st = dragRef.current;
      if (!st || st.pointerId !== e.pointerId) return;
      dragRef.current = null;
      setDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore when capture unavailable
      }
      if (cancelled) {
        setDragY(0);
        return;
      }
      const dy = e.clientY - st.startY;
      const velocity = computeVelocity(st.samples);
      const projected = dy + projectMomentum(velocity, 0.992);
      setDragY(0);
      if (projected > SHEET_DISMISS_THRESHOLD || dy > SHEET_DISMISS_THRESHOLD) {
        onClose();
      }
    },
    [onClose],
  );

  const springTransition = reducedMotion
    ? { duration: 0 }
    : {
        type: "spring" as const,
        stiffness: SHEET_SPRING_SPEC.stiffness,
        damping: SHEET_SPRING_SPEC.damping,
        mass: SHEET_SPRING_SPEC.mass,
      };

  const sheetTransformTransition =
    dragging || reducedMotion
      ? "none"
      : `transform ${SHEET_SPRING_SPEC.durationMs}ms var(--faserf-spring-player-sheet, ${SHEET_SPRING_SPEC.linear})`;

  return (
    // @allow-inline-overlay — uses native <dialog> top layer via showModal()
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={title}
      data-dragging={dragging ? "true" : "false"}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = "";
      }}
      style={{
        transform: dragY !== 0 ? `translate3d(0, ${dragY.toFixed(1)}px, 0)` : undefined,
        transition: sheetTransformTransition,
      }}
      className={`faserf-dialog fixed inset-0 z-50 m-0 flex h-[100dvh] max-h-[100dvh] w-full max-w-none flex-col overflow-hidden rounded-none border-0 bg-[var(--faserf-bg)] p-0 text-[var(--faserf-text)] ${className}`}
    >
      {backdrop}

      <header
        data-player-drag-handle
        onPointerDown={onHeaderPointerDown}
        onPointerMove={onHeaderPointerMove}
        onPointerUp={(e) => finishDrag(e, false)}
        onPointerCancel={(e) => finishDrag(e, true)}
        style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top, 0px))" }}
        className="relative z-10 flex shrink-0 cursor-grab touch-none items-center justify-between gap-3 px-4 pb-3 active:cursor-grabbing"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close player"
          className="inline-flex min-h-[44px] items-center gap-1 rounded-full border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-2)] px-3 text-sm font-medium text-[var(--faserf-text)] backdrop-blur-xl transition hover:bg-[var(--faserf-glass-surface-3)] active:scale-95"
        >
          <ChevronDown className="h-5 w-5" aria-hidden="true" />
          <span className="hidden sm:inline">Close</span>
        </button>
        <div className="h-1.5 w-11 rounded-full bg-[var(--faserf-text-muted)]/35 sm:hidden" aria-hidden="true" />
        <div className="flex items-center gap-2">{headerActions}</div>
      </header>

      <div
        style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom, 0px))" }}
        className={`relative z-10 mx-auto grid w-full max-w-6xl flex-1 gap-6 overflow-y-auto px-5 pt-2 ${
          sidePanel ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-10" : "place-items-center"
        }`}
      >
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-6">
          <motion.div
            animate={{ scale: reducedMotion || isPlaying ? 1 : 0.91 }}
            transition={springTransition}
            className="relative aspect-square w-full max-w-[340px] overflow-hidden rounded-3xl bg-[var(--faserf-glass-surface-2)] shadow-[0_28px_72px_rgba(0,0,0,0.48)] sm:max-w-[380px]"
          >
            {artwork ? (
              <img
                src={artwork}
                alt={title}
                width={380}
                height={380}
                decoding="async"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[color-mix(in_oklch,var(--faserf-accent,var(--faserf-media-accent-fallback))_30%,var(--faserf-surface-2))] to-[var(--faserf-bg)]">
                <Disc3 className="h-24 w-24 text-[var(--faserf-accent,var(--faserf-media-accent-fallback))]/80" aria-hidden="true" />
              </div>
            )}
          </motion.div>

          <div className="w-full text-center lg:text-left">
            <h2 className="truncate text-2xl font-bold tracking-tight sm:text-3xl">{title}</h2>
            {subtitle && <p className="mt-0.5 truncate text-base text-[var(--faserf-text-muted)]">{subtitle}</p>}
            {badge && (
              <span className="mt-2 inline-flex items-center rounded-full border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-2)] px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-[var(--faserf-text-muted)] backdrop-blur-md">
                {badge}
              </span>
            )}
          </div>

          {!isLive && (
            <div className="w-full space-y-1.5">
              <input
                aria-label="Immersive seek"
                type="range"
                min={0}
                max={safeDur}
                step={0.5}
                value={safePos}
                onChange={(e) => onSeek?.(Number(e.target.value))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[var(--faserf-glass-surface-2)] accent-[var(--faserf-accent,var(--faserf-media-accent-fallback))]"
              />
              <div className="faserf-num flex justify-between text-xs font-medium text-[var(--faserf-text-muted)]">
                <span>{fmtTime(safePos)}</span>
                <span>-{fmtTime(Math.max(0, safeDur - safePos))}</span>
              </div>
            </div>
          )}

          <div className="flex w-full items-center justify-center gap-5 sm:gap-7">
            {onPrevious && (
              <button
                type="button"
                onClick={onPrevious}
                aria-label="Previous"
                className="grid min-h-[48px] min-w-[48px] place-items-center rounded-full text-[var(--faserf-text)] transition hover:bg-[var(--faserf-glass-surface-2)] active:scale-90"
              >
                <SkipBack className="h-7 w-7" fill="currentColor" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={onTogglePlayPause}
              aria-label={isPlaying ? "Pause" : "Play"}
              className="grid h-[72px] w-[72px] place-items-center rounded-full bg-[var(--faserf-accent,var(--faserf-media-accent-fallback))] text-[var(--faserf-on-accent)] shadow-[0_14px_38px_color-mix(in_oklch,var(--faserf-accent,var(--faserf-media-accent-fallback))_48%,transparent)] transition hover:brightness-110 active:scale-92"
            >
              {isPlaying ? <Pause className="h-8 w-8" fill="currentColor" aria-hidden="true" /> : <Play className="h-8 w-8 translate-x-[2px]" fill="currentColor" aria-hidden="true" />}
            </button>
            {onNext && (
              <button
                type="button"
                onClick={onNext}
                aria-label="Next"
                className="grid min-h-[48px] min-w-[48px] place-items-center rounded-full text-[var(--faserf-text)] transition hover:bg-[var(--faserf-glass-surface-2)] active:scale-90"
              >
                <SkipForward className="h-7 w-7" fill="currentColor" aria-hidden="true" />
              </button>
            )}
          </div>

          {transportExtras && <div className="flex w-full flex-wrap items-center justify-center gap-2">{transportExtras}</div>}
        </div>

        {sidePanel && (
          <div className="flex min-h-[340px] flex-col overflow-hidden rounded-3xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-surface-1)] backdrop-blur-2xl lg:h-[min(74dvh,680px)]">
            {sidePanel}
          </div>
        )}
      </div>
    </dialog>
  );
}
