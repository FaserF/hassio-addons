import { useEffect, useRef, useState } from "react";
import { Check, Copy, Eye, EyeOff } from "lucide-react";
import { SpoilerVeilEngine } from "@faserf/ui-core";

export interface SecretTokenFieldProps {
  label?: string;
  value: string;
  masked?: boolean;
  spoilerVeil?: boolean;
  autoReveilMs?: number;
  onCopy?: () => void;
  className?: string;
}

/**
 * Masked secret/API-key field with interactive Spoiler Particle Veil,
 * tap-to-disperse ripple reveal, 15s auto-re-veil, and clipboard copy.
 */
export function SecretTokenField({
  label,
  value,
  masked = true,
  spoilerVeil = true,
  autoReveilMs = 15_000,
  onCopy,
  className = "",
}: SecretTokenFieldProps) {
  const [hidden, setHidden] = useState(masked);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const veilRef = useRef<SpoilerVeilEngine | null>(null);

  useEffect(() => {
    if (!spoilerVeil || !canvasRef.current) return;
    const engine = new SpoilerVeilEngine(canvasRef.current, {
      autoReveilMs,
      onStateChange: (veiled) => setHidden(veiled),
    });
    if (!masked) engine.reveal();
    engine.start();
    veilRef.current = engine;
    return () => {
      engine.destroy();
      veilRef.current = null;
    };
  }, [spoilerVeil, autoReveilMs, masked]);

  const toggleReveal = () => {
    if (spoilerVeil && veilRef.current) {
      if (veilRef.current.isVeiled()) veilRef.current.reveal();
      else veilRef.current.veil();
      return;
    }
    setHidden((v) => !v);
  };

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
      <div className="faserf-glass-refractive relative flex items-center gap-1.5 overflow-hidden rounded-[var(--faserf-radius-sm,10px)] pl-3 pr-1">
        <button
          type="button"
          onClick={toggleReveal}
          className="relative min-w-0 flex-1 overflow-hidden py-2 text-left"
          aria-label={hidden ? "Tap to reveal secret" : "Tap to veil secret"}
        >
          <code className={`faserf-tabular block truncate font-mono text-xs text-[var(--faserf-text)] ${hidden && spoilerVeil ? "blur-[6px]" : ""}`}>
            {display}
          </code>
          {spoilerVeil && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            />
          )}
        </button>
        <button
          type="button"
          onClick={toggleReveal}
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
