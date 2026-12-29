import type { VirtualSubAppSpec } from "./subapp-catalog";

export interface BuildSubAppManifestOptions {
  iconBaseUrl?: string;
  startUrl?: string;
  scope?: string;
  lang?: string;
}

export interface SubAppWebManifest {
  id: string;
  name: string;
  short_name: string;
  description: string;
  start_url: string;
  scope: string;
  display: "standalone";
  display_override: string[];
  launch_handler: { client_mode: "focus-existing" };
  theme_color: string;
  background_color: string;
  orientation: "any";
  lang?: string;
  icons: Array<{ src: string; sizes: string; type: string; purpose?: string }>;
  shortcuts: Array<{ name: string; url: string }>;
  protocol_handlers: Array<{ protocol: string; url: string }>;
  share_target?: {
    action: string;
    method: "GET";
    params: { title: string; text: string; url: string };
  };
}

function shortcutUrlFor(spec: VirtualSubAppSpec, deepLinkUri: string): string {
  const query = deepLinkUri.includes("?") ? deepLinkUri.split("?")[1] : "";
  return query ? `/?${query}` : "/";
}

/**
 * Generates a standards-compliant Web App Manifest for any standalone Sub-App PWA.
 */
export function buildSubAppManifest(
  spec: VirtualSubAppSpec,
  options: BuildSubAppManifestOptions = {},
): SubAppWebManifest {
  const startUrl = options.startUrl ?? "/";
  const scope = options.scope ?? "/";
  const iconSvg = options.iconBaseUrl
    ? `${options.iconBaseUrl.replace(/\/$/, "")}/${spec.id}.svg`
    : `/subapp-icon/${spec.id}.svg`;

  const manifest: SubAppWebManifest = {
    id: `faserf-subapp-${spec.id}`,
    name: spec.title,
    short_name: spec.shortTitle,
    description: spec.subtitle,
    start_url: startUrl,
    scope,
    display: "standalone",
    display_override: ["window-controls-overlay", "standalone"],
    launch_handler: { client_mode: "focus-existing" },
    theme_color: spec.accentColorHex,
    background_color: spec.backgroundColorHex,
    orientation: "any",
    icons: [
      { src: iconSvg, sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/pwa-192.png", sizes: "192x192", type: "image/png" },
      { src: "/pwa-512.png", sizes: "512x512", type: "image/png" },
      { src: "/maskable-icon.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: spec.shortcuts.map((s) => ({
      name: s.label,
      url: shortcutUrlFor(spec, s.deepLinkUri),
    })),
    protocol_handlers: [
      { protocol: "web+smarthome", url: `/#subapp=${spec.id}&link=%s` },
    ],
  };

  if (options.lang) manifest.lang = options.lang;
  if (spec.shareTargetMimeTypes.length > 0) {
    manifest.share_target = {
      action: "/",
      method: "GET",
      params: { title: "share_title", text: "share_text", url: "share_url" },
    };
  }
  return manifest;
}
