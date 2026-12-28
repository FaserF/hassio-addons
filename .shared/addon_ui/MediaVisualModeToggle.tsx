import type { ReactNode } from "react";
import { Film, Headphones, PictureInPicture2, Sparkles } from "lucide-react";

export type MediaVisualMode = "audio" | "video" | "pip" | "ambilight";

export interface MediaVisualModeOption {
  id: MediaVisualMode;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface MediaVisualModeToggleProps {
  value: MediaVisualMode;
  onChange: (mode: MediaVisualMode) => void;
  options?: MediaVisualModeOption[];
  ariaLabel?: string;
  className?: string;
  dataTestId?: string;
}

const DEFAULT_OPTIONS: MediaVisualModeOption[] = [
  { id: "video", label: "Video", icon: <Film className="h-4 w-4" /> },
  { id: "audio", label: "Audio", icon: <Headphones className="h-4 w-4" /> },
  { id: "pip", label: "PiP", icon: <PictureInPicture2 className="h-4 w-4" /> },
  { id: "ambilight", label: "Ambilight", icon: <Sparkles className="h-4 w-4" /> },
];

/**
 * Accessible segmented pill toggle for switching unified Cinema / Video / Music
 * playback and Ambilight visual modes.
 */
export function MediaVisualModeToggle({
  value,
  onChange,
  options = DEFAULT_OPTIONS,
  ariaLabel = "Playback visual mode",
  className = "",
  dataTestId,
}: MediaVisualModeToggleProps) {
  return (
    <div
      data-testid={dataTestId}
      role="radiogroup"
      aria-label={ariaLabel}
      className={`inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-[var(--faserf-glass-border,var(--faserf-border))] bg-[var(--faserf-glass-surface-2,var(--faserf-surface-2))] p-1 backdrop-blur-md ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={opt.disabled}
            onClick={() => onChange(opt.id)}
            className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] disabled:cursor-not-allowed disabled:opacity-45 ${
              selected
                ? "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent)] shadow-[var(--faserf-shadow-2)]"
                : "text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface)] hover:text-[var(--faserf-text)]"
            }`}
          >
            {opt.icon && <span aria-hidden="true">{opt.icon}</span>}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
