/**
 * Framework-agnostic `<head>` meta & link tag descriptors for FaserF PWAs.
 *
 * Emits light/dark `theme-color` pairs derived from `@faserf/tokens` v5 eco accents,
 * `color-scheme`, base-relative manifest, SVG/PNG favicons, and `apple-touch-icon`.
 */
import { faserfPwaColors, type FaserfEco, type FaserfPwaColors } from "./pwa-colors";
import { joinBase, PWA_ICON_FILES } from "./vite-pwa-preset";

export interface PwaHeadTag {
  tag: "meta" | "link";
  attrs: Record<string, string>;
}

export interface PwaHeadOptions {
  /** Deployment base (default `./`). */
  base?: string;
  /** Eco preset controlling light/dark `theme-color` values (default `app`). */
  eco?: FaserfEco;
  /** Override derived colours. */
  colors?: Partial<FaserfPwaColors>;
  /** Include `favicon.svg` link (default `true`). */
  hasSvgIcon?: boolean;
  /** Include `apple-mobile-web-app-title` when set. */
  appTitle?: string;
  /** Manifest filename relative to `base` (default `manifest.webmanifest`). */
  manifestPath?: string;
}

export function pwaHeadTags(options: PwaHeadOptions = {}): PwaHeadTag[] {
  const base = options.base ?? "./";
  const colors: FaserfPwaColors = { ...faserfPwaColors(options.eco ?? "app"), ...options.colors };
  const manifestPath = options.manifestPath ?? "manifest.webmanifest";
  const hasSvgIcon = options.hasSvgIcon ?? true;
  const p = (file: string): string => joinBase(base, file);

  const tags: PwaHeadTag[] = [
    { tag: "meta", attrs: { name: "color-scheme", content: "light dark" } },
    {
      tag: "meta",
      attrs: {
        name: "theme-color",
        media: "(prefers-color-scheme: light)",
        content: colors.light.themeColor,
      },
    },
    {
      tag: "meta",
      attrs: {
        name: "theme-color",
        media: "(prefers-color-scheme: dark)",
        content: colors.dark.themeColor,
      },
    },
    { tag: "link", attrs: { rel: "manifest", href: p(manifestPath) } },
  ];

  if (hasSvgIcon) {
    tags.push({
      tag: "link",
      attrs: { rel: "icon", type: "image/svg+xml", href: p(PWA_ICON_FILES.faviconSvg) },
    });
  }

  tags.push(
    {
      tag: "link",
      attrs: {
        rel: "icon",
        type: "image/png",
        sizes: "32x32",
        href: p(PWA_ICON_FILES.favicon32),
      },
    },
    {
      tag: "link",
      attrs: {
        rel: "icon",
        type: "image/png",
        sizes: "16x16",
        href: p(PWA_ICON_FILES.favicon16),
      },
    },
    {
      tag: "link",
      attrs: {
        rel: "apple-touch-icon",
        sizes: "180x180",
        href: p(PWA_ICON_FILES.appleTouch),
      },
    },
  );

  if (options.appTitle) {
    tags.push({
      tag: "meta",
      attrs: { name: "apple-mobile-web-app-title", content: options.appTitle },
    });
  }

  return tags;
}

const escapeAttr = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

/** Serialize `PwaHeadTag[]` to HTML lines for static templates / SSR. */
export function renderPwaHeadHtml(tags: readonly PwaHeadTag[]): string {
  return tags
    .map(({ tag, attrs }) => {
      const serialized = Object.entries(attrs)
        .map(([k, v]) => `${k}="${escapeAttr(v)}"`)
        .join(" ");
      return `<${tag} ${serialized}>`;
    })
    .join("\n");
}
