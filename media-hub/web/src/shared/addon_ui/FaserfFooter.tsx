import { createElement, type ReactNode } from "react";
import "@faserf/ui-core";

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
 * Wraps the shared <faserf-footer> web component from @faserf/ui-core.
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
  return createElement(
    "faserf-footer",
    {
      className,
      "repo-url": repoUrl,
      "profile-url": profileUrl,
      "sponsor-url": sponsorUrl,
      "attribution-url": attributionUrl,
      "attribution-label": attributionLabel,
      "show-ai-notice": showAiNotice ? true : undefined,
      "ai-notice": aiNotice,
      "data-faserf-footer": "",
    },
    children,
  );
}
