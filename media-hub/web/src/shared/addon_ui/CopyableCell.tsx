import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

export interface CopyableCellProps {
  value: string;
  display?: React.ReactNode;
  className?: string;
  ariaLabel?: string;
}

export function CopyableCell({ value, display, className = "", ariaLabel }: CopyableCellProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    try {
      await globalThis.navigator?.clipboard?.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Copied!" : `Copy ${value}`}
      aria-label={ariaLabel ?? `Copy ${value}`}
      className={`group inline-flex max-w-full items-center gap-1.5 rounded-md px-1.5 py-0.5 text-left transition-colors hover:bg-white/10 ${className}`}
    >
      <span className="truncate font-mono text-xs">{display ?? value}</span>
      {copied ? (
        <Check className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
      ) : (
        <Copy className="w-3.5 h-3.5 shrink-0 opacity-50 transition-opacity group-hover:opacity-100" />
      )}
    </button>
  );
}
