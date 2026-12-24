import { useState, type ReactNode } from "react";

export type ShowcaseViewport = "desktop" | "mobile" | "tv" | "ha_ingress";

const VIEWPORT_META: Record<ShowcaseViewport, { label: string; frameClass: string }> = {
  desktop: { label: "Desktop PWA", frameClass: "w-full max-w-5xl rounded-2xl" },
  mobile: { label: "Mobile Sheet", frameClass: "w-[390px] max-w-full rounded-[2rem]" },
  tv: { label: "10-Foot TV", frameClass: "w-full max-w-4xl aspect-video rounded-xl" },
  ha_ingress: { label: "HA Ingress", frameClass: "w-full max-w-5xl rounded-xl border-l-[56px] border-l-[var(--faserf-surface-2)]" },
};

export function ShowcaseViewportSwitcher({ children }: { children: ReactNode }) {
  const [viewport, setViewport] = useState<ShowcaseViewport>("desktop");
  const meta = VIEWPORT_META[viewport];

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="faserf-glass-refractive flex flex-wrap items-center gap-1 rounded-full p-1">
        {(Object.keys(VIEWPORT_META) as ShowcaseViewport[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setViewport(key)}
            aria-pressed={viewport === key}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              viewport === key
                ? "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent)]"
                : "text-[var(--faserf-text-muted)] hover:text-[var(--faserf-text)]"
            }`}
          >
            {VIEWPORT_META[key].label}
          </button>
        ))}
      </div>
      <div
        data-viewport={viewport}
        className={`overflow-hidden border border-[var(--faserf-glass-border-strong)] bg-[var(--faserf-bg)] shadow-[var(--faserf-shadow-4)] transition-all duration-300 ${meta.frameClass}`}
      >
        {children}
      </div>
    </div>
  );
}
