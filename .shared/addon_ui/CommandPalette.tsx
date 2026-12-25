import { useEffect, useId, useMemo, useRef, useState } from "react";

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
  const [activeIndex, setActiveIndex] = useState(0);
  const listboxId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open) {
      let active: Element | null = document.activeElement;
      while (active && "shadowRoot" in active && (active as HTMLElement).shadowRoot?.activeElement) {
        active = (active as HTMLElement).shadowRoot!.activeElement;
      }
      lastFocusRef.current = active as HTMLElement | null;
      setActiveIndex(0);
      if (!dlg.open) {
        if (typeof dlg.showModal === "function") dlg.showModal();
        else dlg.setAttribute("open", "");
      }
      inputRef.current?.focus();
    } else if (dlg.open) {
      if (typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
      setQuery("");
      setActiveIndex(0);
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

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(Math.max(0, filtered.length - 1));
    }
  }, [filtered.length, activeIndex]);

  useEffect(() => {
    if (open && filtered.length > 0) {
      optionRefs.current[activeIndex]?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeIndex, filtered.length, open]);

  const activeItem = filtered[activeIndex];
  const activeOptionId = activeItem ? `${listboxId}-opt-${activeItem.id}` : undefined;

  const selectItem = (item: AddonCommandItem) => {
    setQuery("");
    setActiveIndex(0);
    onClose();
    item.onSelect();
  };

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
      className="faserf-dialog mx-auto mt-[12dvh] w-[min(32rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-0 text-[var(--faserf-text)] shadow-[var(--faserf-shadow-4)] backdrop:bg-[var(--faserf-overlay,rgba(0,0,0,0.6))] backdrop:backdrop-blur-md motion-reduce:transition-none motion-reduce:backdrop:backdrop-blur-none"
    >
      <div className="flex items-center gap-3 border-b border-[var(--faserf-border)] px-4 py-3">
        <span className="opacity-60" aria-hidden="true">⌕</span>
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              onClose();
            } else if (e.key === "ArrowDown" && filtered.length > 0) {
              e.preventDefault();
              setActiveIndex((prev) => (prev + 1) % filtered.length);
            } else if (e.key === "ArrowUp" && filtered.length > 0) {
              e.preventDefault();
              setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
            } else if (e.key === "Home" && filtered.length > 0) {
              e.preventDefault();
              setActiveIndex(0);
            } else if (e.key === "End" && filtered.length > 0) {
              e.preventDefault();
              setActiveIndex(filtered.length - 1);
            } else if (e.key === "Enter" && activeItem) {
              e.preventDefault();
              selectItem(activeItem);
            }
          }}
          placeholder={placeholder}
          className="w-full bg-transparent text-sm text-[var(--faserf-text)] focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)]"
        />
        <kbd className="rounded border border-[var(--faserf-border)] px-1.5 py-0.5 text-[10px] opacity-75">
          ESC
        </kbd>
      </div>
      <div
        id={listboxId}
        role="listbox"
        aria-label="Command results"
        className="max-h-80 overflow-y-auto overscroll-contain p-1.5"
      >
        {filtered.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-[var(--faserf-text-muted)]" role="status">
            No matching results.
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.id}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                id={`${listboxId}-opt-${item.id}`}
                type="button"
                role="option"
                aria-selected={isActive}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectItem(item)}
                className={`flex min-h-[var(--faserf-tap-min,44px)] w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm transition-colors hover:bg-[var(--faserf-surface-3)] focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                  isActive ? "bg-[var(--faserf-accent-soft)] text-[var(--faserf-text)]" : ""
                }`}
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
            );
          })
        )}
      </div>
    </dialog>
  );
}
