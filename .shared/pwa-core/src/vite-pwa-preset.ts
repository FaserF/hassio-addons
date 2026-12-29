/**
 * vite-plugin-pwa (>= 1.0, tested against 2.x) option factory for FaserF apps.
 *
 * Returns a plain options object, so `@faserf/pwa-core` has no runtime coupling to
 * vite-plugin-pwa / workbox-build (declared as optional peer dependency).
 * Usage: `VitePWA(faserfPwa({ name: "My App", eco: "ha" }))`.
 *
 * Everything is relative (`id`/`scope`/`start_url` = base) so the same build works
 * on a sub-path (GitHub Pages) and behind Home Assistant Ingress.
 */
import { faserfPwaColors, type FaserfEco, type FaserfPwaColors } from "./pwa-colors";

export interface ManifestIcon {
  src: string;
  sizes: string;
  type: string;
  purpose?: "any" | "maskable" | "monochrome";
}

export interface ManifestShortcut {
  name: string;
  short_name?: string;
  description?: string;
  url: string;
  icons?: ManifestIcon[];
}

export interface ManifestScreenshot {
  src: string;
  sizes: string;
  type: string;
  form_factor?: "wide" | "narrow";
  label?: string;
}

export interface ManifestShareTarget {
  action: string;
  method?: "GET" | "POST";
  enctype?: "application/x-www-form-urlencoded" | "multipart/form-data";
  params: {
    title?: string;
    text?: string;
    url?: string;
    files?: Array<{ name: string; accept: string[] }>;
  };
}

export interface ManifestFileHandler {
  action: string;
  accept: Record<string, string[]>;
  icons?: ManifestIcon[];
  launch_type?: "single-client" | "multiple-clients";
}

export interface ManifestProtocolHandler {
  protocol: string;
  url: string;
}

export interface FaserfPwaOptions {
  name: string;
  shortName?: string;
  description?: string;
  eco?: FaserfEco;
  /** Deployment base. Relative (`./`, default) or absolute (`/repo-template/`). */
  base?: string;
  lang?: string;
  categories?: string[];
  displayOverride?: string[];
  launchHandler?: { client_mode: string | string[] };
  shareTarget?: ManifestShareTarget;
  fileHandlers?: ManifestFileHandler[];
  protocolHandlers?: ManifestProtocolHandler[];
  edgeSidePanel?: { preferred_width: number };
  shortcuts?: ManifestShortcut[];
  screenshots?: ManifestScreenshot[];
  /** `mpa` (default): network-only navigations with offline.html fallback. `spa`: app-shell index.html. */
  mode?: "mpa" | "spa";
  /** Which scheme the (single-valued) manifest colours follow. Meta tags carry both. */
  manifestScheme?: "light" | "dark";
  /** Override derived colours. */
  colors?: Partial<FaserfPwaColors>;
  /** Extra path segments excluded from navigation fallback (after base). */
  denySegments?: string[];
  /** Extra raw regexes appended to navigateFallbackDenylist. */
  denyPaths?: RegExp[];
  offlinePage?: string;
  customSwPath?: string;
  includeAssets?: string[];
  maxCacheBytes?: number;
}

/** Segments never served from the SW navigation fallback. */
export const DEFAULT_DENY_SEGMENTS: readonly string[] = [
  "api",
  "ws",
  "auth",
  "docs",
  "redoc",
  "openapi.json",
];

export const PWA_ICON_FILES = {
  any192: "icon-192.png",
  any512: "icon-512.png",
  maskable192: "icon-maskable-192.png",
  maskable512: "icon-maskable-512.png",
  monochrome: "icon-monochrome.png",
  appleTouch: "apple-touch-icon.png",
  favicon32: "favicon-32x32.png",
  favicon16: "favicon-16x16.png",
  faviconSvg: "favicon.svg",
  faviconIco: "favicon.ico",
} as const;

const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Build navigateFallbackDenylist regexes that match the given segments directly after
 * the deployment base.
 * - Absolute base (`/sub/`): anchored to that base.
 * - Relative base (`./`): base unknown at build time; matches the segment at any depth,
 *   except the Home Assistant Ingress prefix `/api/hassio_ingress/<token>` (which
 *   would otherwise deny every Ingress navigation).
 */
export function buildDenylist(
  segments: readonly string[] = DEFAULT_DENY_SEGMENTS,
  base = "./",
): RegExp[] {
  if (segments.length === 0) return [];
  const alt = segments.map(escapeRe).join("|");
  const end = "(?:[/?#]|$)";
  if (base.startsWith("/")) {
    const b = base.endsWith("/") ? base : `${base}/`;
    return [new RegExp(`^${escapeRe(b)}(?:${alt})${end}`)];
  }
  const ingress = "\\/api\\/hassio_ingress\\/";
  return [
    new RegExp(
      `^(?:${ingress}[^/?#]+)?(?:\\/(?!api\\/hassio_ingress\\/)[^/?#]+)*?` +
        `\\/(?!api\\/hassio_ingress\\/)(?:${alt})${end}`,
    ),
  ];
}

export function joinBase(base: string, file: string): string {
  if (base === "" || base === "./") return file;
  return base.endsWith("/") ? `${base}${file}` : `${base}/${file}`;
}

export function faserfManifestIcons(base = "./"): ManifestIcon[] {
  const p = (f: string): string => joinBase(base, f);
  const png = "image/png";
  return [
    { src: p(PWA_ICON_FILES.any192), sizes: "192x192", type: png, purpose: "any" },
    { src: p(PWA_ICON_FILES.any512), sizes: "512x512", type: png, purpose: "any" },
    { src: p(PWA_ICON_FILES.maskable192), sizes: "192x192", type: png, purpose: "maskable" },
    { src: p(PWA_ICON_FILES.maskable512), sizes: "512x512", type: png, purpose: "maskable" },
    { src: p(PWA_ICON_FILES.monochrome), sizes: "512x512", type: png, purpose: "monochrome" },
  ];
}

export function faserfPwa(options: FaserfPwaOptions) {
  const base = options.base ?? "./";
  const scope = base === "" ? "./" : base;
  const mode = options.mode ?? "mpa";
  const offline = options.offlinePage ?? "offline.html";
  const colors: FaserfPwaColors = { ...faserfPwaColors(options.eco ?? "app"), ...options.colors };
  const scheme = colors[options.manifestScheme ?? "dark"];
  const denylist = [
    ...buildDenylist([...DEFAULT_DENY_SEGMENTS, ...(options.denySegments ?? [])], base),
    ...(options.denyPaths ?? []),
  ];

  return {
    registerType: "prompt" as const,
    // registerFaserfSW() handles registration + update prompt (framework-agnostic).
    injectRegister: false as const,
    strategies: "generateSW" as const,
    includeAssets: options.includeAssets ?? [
      PWA_ICON_FILES.faviconSvg,
      PWA_ICON_FILES.faviconIco,
      PWA_ICON_FILES.favicon32,
      PWA_ICON_FILES.favicon16,
      PWA_ICON_FILES.appleTouch,
      offline,
    ],
    manifest: {
      id: scope,
      scope,
      start_url: scope,
      name: options.name,
      short_name: options.shortName ?? options.name,
      description: options.description ?? "",
      lang: options.lang ?? "en",
      dir: "auto" as const,
      theme_color: scheme.themeColor,
      background_color: scheme.backgroundColor,
      display: "standalone" as const,
      display_override: options.displayOverride ?? ["window-controls-overlay", "standalone"],
      launch_handler: options.launchHandler ?? { client_mode: "focus-existing" },
      ...(options.categories?.length ? { categories: options.categories } : {}),
      ...(options.shareTarget ? { share_target: options.shareTarget } : {}),
      ...(options.fileHandlers?.length ? { file_handlers: options.fileHandlers } : {}),
      ...(options.protocolHandlers?.length ? { protocol_handlers: options.protocolHandlers } : {}),
      ...(options.edgeSidePanel ? { edge_side_panel: options.edgeSidePanel } : {}),
      icons: faserfManifestIcons(base),
      ...(options.shortcuts?.length ? { shortcuts: options.shortcuts } : {}),
      ...(options.screenshots?.length ? { screenshots: options.screenshots } : {}),
    },
    workbox: {
      importScripts: [options.customSwPath ?? "sw-custom.js"],
      globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2,webmanifest}"],
      globIgnores: ["**/auth-redirect.html"],
      maximumFileSizeToCacheInBytes: options.maxCacheBytes ?? 8 * 1024 * 1024,
      cleanupOutdatedCaches: true,
      clientsClaim: true,
      skipWaiting: false,
      // SPA: app shell. MPA: a navigateFallback would replace every page (even online),
      // so the offline page is served via precacheFallback on network failure instead.
      navigateFallback: mode === "spa" ? "index.html" : null,
      navigateFallbackDenylist: denylist,
      runtimeCaching:
        mode === "mpa"
          ? [
              {
                // Online: plain network (nothing cached, auth redirects untouched).
                // Offline: the precached offline page.
                urlPattern: ({ request }: { request: Request }) => request.mode === "navigate",
                handler: "NetworkOnly" as const,
                options: { precacheFallback: { fallbackURL: offline } },
              },
            ]
          : [],
    },
  };
}

export type FaserfPwaConfig = ReturnType<typeof faserfPwa>;

/** @deprecated v4 API. Use `faserfPwa()`; kept for one major. */
export interface FaserfPwaPresetOptions {
  name: string;
  shortName?: string;
  description?: string;
  themeColor?: string;
  backgroundColor?: string;
  denyPaths?: RegExp[];
  customSwPath?: string;
  includeAssets?: string[];
  maxCacheBytes?: number;
}

/** @deprecated v4 API. Use `faserfPwa()`; kept for one major. */
export function createFaserfPwaConfig(options: FaserfPwaPresetOptions): FaserfPwaConfig {
  const cfg = faserfPwa({
    name: options.name,
    shortName: options.shortName,
    description: options.description,
    denyPaths: options.denyPaths,
    customSwPath: options.customSwPath,
    includeAssets: options.includeAssets,
    maxCacheBytes: options.maxCacheBytes,
  });
  if (options.themeColor) cfg.manifest.theme_color = options.themeColor;
  if (options.backgroundColor) cfg.manifest.background_color = options.backgroundColor;
  return cfg;
}
