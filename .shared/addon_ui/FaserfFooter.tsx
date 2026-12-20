import type { ReactNode } from "react";

export interface FaserfFooterProps {
  repoUrl?: string;
  profileUrl?: string;
  sponsorUrl?: string;
  attributionUrl?: string;
  attributionLabel?: string;
  showAiNotice?: boolean;
  aiNotice?: string;
  children?: ReactNode;
  className?: string;
}

const DEFAULT_PROFILE = "https://github.com/FaserF";
const DEFAULT_SPONSOR = "https://fabiseitz.de/sponsor.html";
const DEFAULT_ATTRIBUTION = "https://github.com/FaserF/repo-template";
const DEFAULT_AI_NOTICE =
  "AI Transparency: Artificial intelligence assists in developing, reviewing, and maintaining FaserF open-source repositories under human oversight.";

/**
 * Mandatory unified FaserF footer for React / HA Add-on UIs.
 * Mirrors @faserf/astro-ui Footer.astro contract.
 */
export function FaserfFooter({
  repoUrl = DEFAULT_ATTRIBUTION,
  profileUrl = DEFAULT_PROFILE,
  sponsorUrl = DEFAULT_SPONSOR,
  attributionUrl = DEFAULT_ATTRIBUTION,
  attributionLabel = "FaserF/repo-template",
  showAiNotice = true,
  aiNotice = DEFAULT_AI_NOTICE,
  children,
  className = "",
}: FaserfFooterProps) {
  return (
    <footer
      data-faserf-footer
      className={`mt-8 border-t border-[var(--faserf-glass-border)] pt-4 text-center text-xs text-[var(--secondary-text-color)] ${className}`}
    >
      {children && <div className="mb-3">{children}</div>}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-faserf-footer-repo
          className="hover:text-[var(--faserf-accent,#03a9f4)] hover:underline"
        >
          GitHub Repository ↗
        </a>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-faserf-footer-profile
          className="hover:text-[var(--faserf-accent,#03a9f4)] hover:underline"
        >
          @FaserF ↗
        </a>
        <a
          href={sponsorUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-faserf-footer-sponsor
          className="font-semibold text-[var(--faserf-accent,#03a9f4)] hover:underline"
        >
          ♥ Support / Donate
        </a>
        <a
          href={attributionUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-faserf-footer-attribution
          className="hover:text-[var(--faserf-accent,#03a9f4)] hover:underline"
        >
          {attributionLabel}
        </a>
      </div>
      {showAiNotice && (
        <p data-faserf-ai-notice className="mx-auto mt-2 max-w-2xl text-[11px] opacity-80">
          {aiNotice}
        </p>
      )}
    </footer>
  );
}
