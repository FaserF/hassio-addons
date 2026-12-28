// SPDX-License-Identifier: MIT
import { useEffect, useId, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, X } from "lucide-react";
import { QrCodeSvg } from "./QrCodeSvg";

export interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: string;
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/**
 * Accessible, mobile-safe dialog enforcing `max-h-[90dvh] overflow-y-auto`,
 * Escape dismissal, backdrop click dismissal, and safe viewport padding.
 */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-lg",
  children,
  footer,
}: ModalDialogProps) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-4"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[90dvh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-3xl border border-[var(--faserf-border)] bg-[var(--faserf-surface)] text-[var(--faserf-text)] shadow-2xl`}
      >
        <div className="flex items-start justify-between gap-3 border-b border-[var(--faserf-border)] px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate text-base font-semibold sm:text-lg">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--faserf-text-muted)]">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="shrink-0 rounded-xl p-1.5 text-[var(--faserf-text-muted)] hover:bg-[var(--faserf-surface-2)] hover:text-[var(--faserf-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--faserf-border)] px-5 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

export interface DeviceAuthDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badgeLabel?: string;
  userCode: string;
  verificationUrl: string;
  statusText?: string;
  actions?: ReactNode;
}

/**
 * Shared responsive device-code / OIDC / QR auth dialog preventing mid-code wrapping
 * and overflow on narrow phones (320-390px).
 */
export function DeviceAuthDialog({
  open,
  onClose,
  title,
  subtitle = "Scan the QR code or open the link below and enter the code.",
  badgeLabel = "DEVICE SIGN-IN",
  userCode,
  verificationUrl,
  statusText,
  actions,
}: DeviceAuthDialogProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard?.writeText(userCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
      maxWidthClass="max-w-md"
      footer={
        <>
          {actions}
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-3.5 py-1.5 text-xs font-medium text-[var(--faserf-text)]"
          >
            Close
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--faserf-accent,#7c3aed)]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--faserf-accent-text,#a78bfa)]">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />
          {badgeLabel}
        </span>
        {verificationUrl && (
          <div className="rounded-2xl bg-white p-2.5 shadow-inner">
            <QrCodeSvg value={verificationUrl} size={184} quietZone={4} />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <code className="whitespace-nowrap rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-4 py-2 font-mono text-2xl font-black tracking-[0.2em] text-[var(--faserf-text)]">
            {userCode}
          </code>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-3 py-2 text-xs font-semibold text-[var(--faserf-text)]"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>
        {verificationUrl && (
          <a
            href={verificationUrl}
            target="_blank"
            rel="noreferrer"
            className="max-w-full break-all font-mono text-xs text-[var(--faserf-accent-text,#a78bfa)] underline"
          >
            {verificationUrl}
          </a>
        )}
        {statusText && (
          <p className="text-xs text-[var(--faserf-text-muted)]">{statusText}</p>
        )}
      </div>
    </ModalDialog>
  );
}
