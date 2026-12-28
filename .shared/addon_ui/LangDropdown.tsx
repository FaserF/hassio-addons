import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Globe } from "lucide-react";

export interface LangOption {
  code: string;
  label: string;
}

export interface LangDropdownProps {
  value: string;
  onChange: (code: string) => void;
  languages?: ReadonlyArray<LangOption>;
  className?: string;
}

const DEFAULT_LANGUAGES: ReadonlyArray<LangOption> = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
];

export function LangDropdown({
  value,
  onChange,
  languages = DEFAULT_LANGUAGES,
  className = "",
}: LangDropdownProps) {
  const menuId = useId();
  const anchorName = `--faserf-lang-${menuId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const focusItem = (index: number) => {
    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
    if (!items || !items.length) return;
    const bounded = ((index % items.length) + items.length) % items.length;
    items[bounded]?.focus();
  };

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []);
    const idx = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      focusItem(idx + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      focusItem(idx - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusItem(0);
    } else if (e.key === "End") {
      e.preventDefault();
      focusItem(items.length - 1);
    } else if (e.key === "Escape") {
      e.preventDefault();
      menuRef.current?.hidePopover?.();
      setOpen(false);
      triggerRef.current?.focus();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={menuId}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label="Select language"
        style={{ anchorName } as React.CSSProperties}
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            menuRef.current?.showPopover?.();
            setOpen(true);
            requestAnimationFrame(() => focusItem(0));
          }
        }}
        className="inline-flex min-h-[var(--faserf-tap-min,44px)] min-w-[var(--faserf-tap-min,44px)] items-center justify-center gap-1.5 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-3 text-xs font-bold uppercase text-[var(--faserf-text)] transition-colors hover:border-[var(--faserf-accent)] active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] focus-visible:outline-offset-2"
      >
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{value.toUpperCase()}</span>
      </button>
      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        role="menu"
        aria-label="Available languages"
        style={
          {
            positionAnchor: anchorName,
            "--faserf-popover-anchor": anchorName,
            "--faserf-popover-origin": "top right",
          } as React.CSSProperties
        }
        onKeyDown={onMenuKeyDown}
        onToggle={(e) => {
          const next = (e.nativeEvent as Event & { newState?: string }).newState;
          if (next) setOpen(next === "open");
        }}
        className="faserf-popover-menu z-50 min-w-[160px] rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] p-1 shadow-[var(--faserf-shadow-3)]"
      >
        {languages.map((lang) => {
          const active = lang.code === value;
          return (
            <button
              key={lang.code}
              type="button"
              role="menuitem"
              aria-current={active ? "true" : undefined}
              onClick={() => {
                onChange(lang.code);
                menuRef.current?.hidePopover?.();
                setOpen(false);
                triggerRef.current?.focus();
              }}
              className={`flex min-h-[var(--faserf-tap-min,44px)] w-full items-center gap-2 rounded-lg px-3 text-left text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-[var(--faserf-focus-ring)] ${
                active
                  ? "bg-[var(--faserf-accent-soft)] font-semibold text-[var(--faserf-accent-text)]"
                  : "text-[var(--faserf-text)] hover:bg-[var(--faserf-surface-3)]"
              }`}
            >
              <span className="font-mono text-[11px] font-bold opacity-80">{lang.code.toUpperCase()}</span>
              <span>{lang.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
