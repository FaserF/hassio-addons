import { useEffect, useMemo, useRef, useState } from "react";

export interface AddonCommandItem {
  id: string;
  title: string;
  subtitle?: string;
  group?: string;
  shortcut?: string;
  onSelect: () => void;
}

export interface CommandPaletteProps {
  open: boolean;
  items: AddonCommandItem[];
  onClose: () => void;
  placeholder?: string;
}

export function CommandPalette({
  open,
  items,
  onClose,
  placeholder = "Search views, actions...",
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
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
      inputRef.current?.focus();
    } else if (dlg.open) {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      setQuery("");
      lastFocusRef.current?.focus?.();
      lastFocusRef.current = null;
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 20);
    return items
      .filter((it) => `${it.title} ${it.subtitle ?? ""} ${it.group ?? ""}`.toLowerCase().includes(q))
      .slice(0, 25);
  }, [items, query]);

  return (
    <dialog
      ref={dialogRef}
      aria-label="Command palette"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      className="faserf-dialog mx-auto mt-[12dvh] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-0 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-black/55 backdrop:backdrop-blur-md"
    >
      <div className="flex items-center gap-3 border-b border-[var(--faserf-border)] px-4 py-3">
        <span className="opacity-60" aria-hidden="true">⌕</span>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && filtered.length > 0) {
              const first = filtered[0];
              setQuery("");
              onClose();
              first.onSelect();
            }
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)]"
        />
        <kbd className="rounded border border-[var(--faserf-border)] px-1.5 py-0.5 text-[10px] opacity-75">
          ESC
        </kbd>
      </div>
      <div className="max-h-80 overflow-y-auto p-1.5">
        {filtered.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-[var(--faserf-text-muted)]">
            No matching results.
          </div>
        ) : (
          filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setQuery("");
                onClose();
                item.onSelect();
              }}
              className="flex min-h-[var(--faserf-tap-min,44px)] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors hover:bg-[var(--faserf-surface-3)] focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)]"
            >
              <div>
                <div className="font-semibold">{item.title}</div>
                {item.subtitle || item.group ? (
                  <div className="text-xs text-[var(--faserf-text-muted)]">
                    {item.group ? `${item.group} · ` : ""}
                    {item.subtitle ?? ""}
                  </div>
                ) : null}
              </div>
              {item.shortcut ? (
                <kbd className="rounded border border-[var(--faserf-border)] px-1.5 py-0.5 text-[10px] opacity-75">
                  {item.shortcut}
                </kbd>
              ) : null}
            </button>
          ))
        )}
      </div>
    </dialog>
  );
}
