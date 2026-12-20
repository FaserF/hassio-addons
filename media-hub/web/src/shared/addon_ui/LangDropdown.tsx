import { useEffect, useRef, useState } from "react";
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

/**
 * Dynamic multi-language glass dropdown matching @faserf/astro-ui Navbar.astro.
 */
export function LangDropdown({
  value,
  onChange,
  languages = DEFAULT_LANGUAGES,
  className = "",
}: LangDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[var(--faserf-glass-border)] bg-[var(--faserf-surface-3,rgba(127,127,127,0.1))] px-2.5 text-xs font-bold uppercase text-[var(--primary-text-color)] transition-colors hover:border-[var(--faserf-accent,#03a9f4)]"
      >
        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{value.toUpperCase()}</span>
      </button>
      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-50 mt-1.5 min-w-[148px] rounded-xl border border-[var(--faserf-glass-border)] bg-[var(--faserf-glass-elevated)] p-1 shadow-[var(--faserf-shadow-float)] backdrop-blur-xl"
        >
          {languages.map((lang) => {
            const active = lang.code === value;
            return (
              <li key={lang.code} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(lang.code);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                    active
                      ? "bg-[color-mix(in_srgb,var(--faserf-accent,#03a9f4)_16%,transparent)] font-semibold text-[var(--faserf-accent,#03a9f4)]"
                      : "text-[var(--primary-text-color)] hover:bg-[var(--faserf-surface-3,rgba(127,127,127,0.1))]"
                  }`}
                >
                  <span className="font-mono text-[11px] font-bold opacity-80">{lang.code.toUpperCase()}</span>
                  <span>{lang.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
