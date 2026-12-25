import type { ReactNode } from "react";
import { AlertCircle, Loader2, Shield } from "lucide-react";
import { MeshBackdrop } from "./MeshBackdrop";

export interface SsoProviderOption {
  id: string;
  label: string;
  icon?: ReactNode;
  description?: string;
  variant?: "primary" | "secondary";
  onClick: () => void;
  disabled?: boolean;
}

export interface SsoLoginScreenProps {
  /** Application title displayed in the header. */
  appName: string;
  /** Short 1-line subtitle displayed under the title on mobile & desktop. */
  appSubtitle?: string;
  /** Optional square logo URL. */
  logoSrc?: string;
  /** Optional compact version label (e.g. "0.8.2"). */
  version?: string;
  /** Optional compact badge (e.g. release channel pill). */
  releaseBadge?: ReactNode;
  /** Ordered SSO providers. Primary appears first with accent styling. */
  providers: ReadonlyArray<SsoProviderOption>;
  /** Renders the branded Auto-SSO redirect splash instead of the chooser. */
  autoSsoPending?: boolean;
  /** Display name of the provider targeted by Auto-SSO. */
  autoSsoProviderName?: string;
  /** Invoked when user clicks "Choose another sign-in method" on the splash. */
  onCancelAutoSso?: () => void;
  /** Optional error banner message. */
  error?: string | null;
  /** Optional error heading override. */
  errorTitle?: string;
  /** Global loading state disabling provider buttons. */
  loading?: boolean;
  /** Optional desktop-only (>=1024px) left branding column for split view. */
  desktopBrandingSlot?: ReactNode;
  /** Optional top utility actions (e.g. ThemeSwitch, LangDropdown). */
  topBarActions?: ReactNode;
  /** Optional replacement content when user enters an alternate flow (MFA / break-glass / register). */
  customAuthSlot?: ReactNode;
  /** Optional compact break-glass or local access link rendered under providers. */
  breakglassSlot?: ReactNode;
  /** Optional extra auth elements (e.g. passkey / legacy widget) rendered below SSO buttons. */
  extraAuthSlot?: ReactNode;
  /** Optional footer slot (e.g. <FaserfFooter /> or privacy links). */
  footerSlot?: ReactNode;
  /** Render the @faserf/addon-ui GPU ribbon backdrop behind the card. Default: true. */
  showBackdrop?: boolean;
  /** Heading above the SSO buttons. */
  heading?: string;
  /** Helper caption under the heading. */
  subheading?: string;
  /** Cancel Auto-SSO label override. */
  cancelAutoSsoLabel?: string;
  className?: string;
}

/**
 * Centralized mobile-first SSO login screen backed by @faserf/tokens.
 * - Mobile (<=1024px): compact inline header + SSO buttons immediately above the fold, zero marketing clutter.
 * - Desktop (>=1024px): balanced 2-column split card when `desktopBrandingSlot` is provided.
 * - Auto-SSO splash: prevents page flash and exposes an accessible escape hatch.
 */
export function SsoLoginScreen({
  appName,
  appSubtitle,
  logoSrc,
  version,
  releaseBadge,
  providers,
  autoSsoPending = false,
  autoSsoProviderName = "SSO",
  onCancelAutoSso,
  error,
  errorTitle = "Authentication error",
  loading = false,
  desktopBrandingSlot,
  topBarActions,
  customAuthSlot,
  breakglassSlot,
  extraAuthSlot,
  footerSlot,
  showBackdrop = true,
  heading = "Sign in",
  subheading,
  cancelAutoSsoLabel = "Choose another sign-in method",
  className = "",
}: SsoLoginScreenProps) {
  const hasSplitDesktop = Boolean(desktopBrandingSlot) && !autoSsoPending;

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[var(--faserf-bg)] text-[var(--faserf-text)] pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)] ${className}`}
    >
      {showBackdrop && <MeshBackdrop resolutionScale={0.28} />}

      {topBarActions && (
        <header className="relative z-20 flex w-full items-center justify-end gap-2 px-4 py-3 sm:px-6">
          {topBarActions}
        </header>
      )}

      <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-4 sm:px-6 sm:py-8">
        {autoSsoPending ? (
          <section
            role="status"
            aria-live="polite"
            className="w-full max-w-[400px] rounded-[var(--faserf-radius-xl,24px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] p-6 text-center shadow-[var(--faserf-shadow-2)] sm:p-8"
          >
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)]">
              {logoSrc ? (
                <img src={logoSrc} alt={`${appName} logo`} className="h-9 w-9 object-contain" />
              ) : (
                <Shield className="h-7 w-7 text-[var(--faserf-accent)]" aria-hidden="true" />
              )}
            </div>
            <div className="mx-auto mb-4 flex items-center justify-center gap-2.5 text-[var(--faserf-accent)]">
              <Loader2 className="h-5 w-5 faserf-nonlinear-spin motion-reduce:animate-none" aria-hidden="true" />
              <span className="text-sm font-semibold text-[var(--faserf-text)]">
                Signing in with {autoSsoProviderName}…
              </span>
            </div>
            <p className="mb-6 text-xs leading-relaxed text-[var(--faserf-text-muted)]">
              Redirecting you securely. If nothing happens, choose another option below.
            </p>
            {onCancelAutoSso && (
              <button
                type="button"
                onClick={onCancelAutoSso}
                className="inline-flex min-h-[var(--faserf-tap-min,44px)] w-full cursor-pointer items-center justify-center rounded-[var(--faserf-radius-md,14px)] border border-[var(--faserf-border-strong)] bg-[var(--faserf-surface-2)] px-4 py-2.5 text-sm font-semibold text-[var(--faserf-text)] transition hover:border-[var(--faserf-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)]"
              >
                {cancelAutoSsoLabel}
              </button>
            )}
          </section>
        ) : (
          <section
            className={`w-full overflow-hidden rounded-[var(--faserf-radius-xl,24px)] border border-[var(--faserf-border)] bg-[var(--faserf-surface)] shadow-[var(--faserf-shadow-2)] ${
              hasSplitDesktop ? "max-w-[440px] lg:grid lg:max-w-[960px] lg:grid-cols-2" : "max-w-[440px]"
            }`}
          >
            {desktopBrandingSlot && (
              <aside className="hidden flex-col justify-between border-r border-[var(--faserf-border)] bg-[color-mix(in_oklch,var(--faserf-surface-2)_72%,transparent)] p-10 lg:flex">
                {desktopBrandingSlot}
              </aside>
            )}

            <div className="flex flex-col justify-center p-5 sm:p-8 lg:p-10">
              {/* Compact inline app identity (mobile-first; desktop keeps branding on left when split) */}
              <div className={`mb-5 flex items-center gap-3 ${hasSplitDesktop ? "lg:hidden" : ""}`}>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)]">
                  {logoSrc ? (
                    <img src={logoSrc} alt={`${appName} logo`} className="h-7 w-7 object-contain" />
                  ) : (
                    <Shield className="h-5 w-5 text-[var(--faserf-accent)]" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate text-xl font-extrabold tracking-tight text-[var(--faserf-text)]">
                      {appName}
                    </h1>
                    {version && (
                      <span className="shrink-0 rounded-full border border-[var(--faserf-border)] bg-[var(--faserf-surface-2)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--faserf-text-muted)]">
                        v{version}
                      </span>
                    )}
                  </div>
                  {appSubtitle && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--faserf-text-muted)]">
                      {appSubtitle}
                    </p>
                  )}
                </div>
              </div>

              {releaseBadge && (
                <div className={`mb-4 ${hasSplitDesktop ? "lg:hidden" : ""}`}>{releaseBadge}</div>
              )}

              {!customAuthSlot && (heading || subheading) && (
                <div className="mb-4">
                  <h2 className="text-lg font-bold tracking-tight text-[var(--faserf-text)] sm:text-xl">
                    {heading}
                  </h2>
                  {subheading && (
                    <p className="mt-1 text-sm text-[var(--faserf-text-muted)]">{subheading}</p>
                  )}
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-3 rounded-[var(--faserf-radius-md,14px)] border border-[color-mix(in_oklch,var(--faserf-err)_35%,transparent)] bg-[color-mix(in_oklch,var(--faserf-err)_10%,transparent)] p-3.5"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--faserf-err)]" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[var(--faserf-err)]">{errorTitle}</p>
                    <p className="mt-0.5 break-words text-xs leading-relaxed text-[var(--faserf-text-muted)]">
                      {error}
                    </p>
                  </div>
                </div>
              )}

              {customAuthSlot ? (
                <div className="space-y-4">{customAuthSlot}</div>
              ) : (
                <div className="space-y-3">
                  {providers.map((provider, idx) => {
                    const isPrimary = (provider.variant ?? (idx === 0 ? "primary" : "secondary")) === "primary";
                    return (
                      <button
                        key={provider.id}
                        type="button"
                        disabled={loading || provider.disabled}
                        onClick={provider.onClick}
                        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-[var(--faserf-radius-md,14px)] px-4 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--faserf-focus-ring)] disabled:cursor-not-allowed disabled:opacity-60 ${
                          isPrimary
                            ? "bg-[var(--faserf-accent)] text-[var(--faserf-on-accent,#020617)] shadow-[var(--faserf-shadow-1)] hover:bg-[var(--faserf-accent-hover)]"
                            : "border border-[var(--faserf-border-strong)] bg-[var(--faserf-surface-2)] text-[var(--faserf-text)] hover:border-[var(--faserf-accent)] hover:bg-[var(--faserf-surface-3)]"
                        }`}
                      >
                        {provider.icon && <span className="shrink-0" aria-hidden="true">{provider.icon}</span>}
                        <span className="truncate">{provider.label}</span>
                      </button>
                    );
                  })}

                  {extraAuthSlot}
                  {breakglassSlot && <div className="pt-2">{breakglassSlot}</div>}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {footerSlot && (
        <footer className="relative z-10 w-full px-4 pb-4 pt-2 text-center sm:px-6">
          {footerSlot}
        </footer>
      )}
    </div>
  );
}
