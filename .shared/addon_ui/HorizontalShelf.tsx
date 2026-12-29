import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface HorizontalShelfProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  headerAction?: ReactNode;
  children: ReactNode;
  className?: string;
  scrollStepPx?: number;
}

export function HorizontalShelf({
  title,
  subtitle,
  headerAction,
  children,
  className = "",
  scrollStepPx = 320,
}: HorizontalShelfProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);
  const dragState = useRef<{ down: boolean; startX: number; scrollLeft: number; moved: boolean }>({
    down: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  const updateEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(maxScroll - el.scrollLeft > 8);
  }, []);

  useEffect(() => {
    updateEdges();
    const el = scrollerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => updateEdges());
    ro.observe(el);
    return () => ro.disconnect();
  }, [updateEdges, children]);

  const scrollBy = (delta: number) => {
    scrollerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  return (
    <section className={`group/shelf relative ${className}`}>
      {(title || headerAction) && (
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="min-w-0">
            {title && <h2 className="truncate text-[19px] font-bold tracking-tight text-[var(--faserf-text)]">{title}</h2>}
            {subtitle && <p className="truncate text-xs text-[var(--faserf-text-muted)]">{subtitle}</p>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            {headerAction}
            {(canLeft || canRight) && (
              <div className="hidden items-center gap-1 sm:flex">
                <button
                  type="button"
                  aria-label="Scroll left"
                  disabled={!canLeft}
                  onClick={() => scrollBy(-scrollStepPx)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[var(--faserf-glass-surface-2)] text-[var(--faserf-text)] transition hover:bg-[var(--faserf-surface-3)] disabled:opacity-25"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Scroll right"
                  disabled={!canRight}
                  onClick={() => scrollBy(scrollStepPx)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-[var(--faserf-glass-surface-2)] text-[var(--faserf-text)] transition hover:bg-[var(--faserf-surface-3)] disabled:opacity-25"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="relative">
        <div
          ref={scrollerRef}
          onScroll={updateEdges}
          onWheel={(e) => {
            const el = scrollerRef.current;
            if (!el || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
            const maxScroll = el.scrollWidth - el.clientWidth;
            if (maxScroll <= 2) return;
            const atStart = el.scrollLeft <= 1 && e.deltaY < 0;
            const atEnd = el.scrollLeft >= maxScroll - 1 && e.deltaY > 0;
            if (!atStart && !atEnd) {
              el.scrollLeft += e.deltaY;
            }
          }}
          onMouseDown={(e) => {
            const el = scrollerRef.current;
            if (!el || e.button !== 0) return;
            dragState.current = { down: true, startX: e.pageX, scrollLeft: el.scrollLeft, moved: false };
          }}
          onMouseMove={(e) => {
            const el = scrollerRef.current;
            if (!el || !dragState.current.down) return;
            const dx = e.pageX - dragState.current.startX;
            if (Math.abs(dx) > 5) dragState.current.moved = true;
            if (dragState.current.moved) {
              el.scrollLeft = dragState.current.scrollLeft - dx;
            }
          }}
          onMouseUp={() => {
            dragState.current.down = false;
          }}
          onMouseLeave={() => {
            dragState.current.down = false;
          }}
          onClickCapture={(e) => {
            if (dragState.current.moved) {
              e.stopPropagation();
              dragState.current.moved = false;
            }
          }}
          className="no-scrollbar faserf-touch-scroll flex gap-3.5 overflow-x-auto pb-1 select-none"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
