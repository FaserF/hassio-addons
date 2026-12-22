import { useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";

export interface SecretTokenFieldProps {
  label?: string;
  value: string;
  masked?: boolean;
  onCopy?: () => void;
  className?: string;
}

/**
 * Masked secret/API-key field with reveal toggle and clipboard copy.
 */
export function SecretTokenField({
  label,
  value,
  masked = true,
  onCopy,
  className = "",
}: SecretTokenFieldProps) {
  const [hidden, setHidden] = useState(masked);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      onCopy?.();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const display = hidden ? "•".repeat(Math.min(28, Math.max(12, value.length || 12))) : value || "—";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label ? <span className="text-xs font-semibold text-[var(--faserf-text-muted)]">{label}</span> : null}
      <div className="flex items-center gap-1.5 rounded-[var(--faserf-radius-sm,10px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] pl-3 pr-1">
        <code className="min-w-0 flex-1 truncate py-2 font-mono text-xs text-[var(--faserf-text)]">{display}</code>
        <button
          type="button"
          onClick={() => setHidden((v) => !v)}
          aria-label={hidden ? "Reveal secret" : "Hide secret"}
          className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-lg text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface-3)] hover:text-[var(--faserf-text)]"
        >
          {hidden ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
        </button>
        <button
          type="button"
          disabled={!value}
          onClick={() => void handleCopy()}
          aria-label="Copy secret"
          className="grid min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-lg text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface-3)] hover:text-[var(--faserf-text)] disabled:opacity-40"
        >
          {copied ? <Check className="h-4 w-4 text-[var(--faserf-ok)]" /> : <Copy className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
