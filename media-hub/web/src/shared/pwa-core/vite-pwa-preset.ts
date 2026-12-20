/**
 * Helper factory for vite-plugin-pwa configuration without hard runtime coupling
 * to workbox-build (avoids @babel/core v8 incompatibility).
 */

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

const DEFAULT_DENY_PATHS: RegExp[] = [
  /^\/api/,
  /^\/docs/,
  /^\/redoc/,
  /^\/openapi\.json/,
  /^\/auth/,
];

export function createFaserfPwaConfig(options: FaserfPwaPresetOptions) {
  return {
    registerType: "autoUpdate" as const,
    injectRegister: "auto" as const,
    strategies: "generateSW" as const,
    includeAssets: options.includeAssets ?? [
      "favicon.png",
      "apple-touch-icon.png",
      "pwa-192.png",
      "pwa-512.png",
      "maskable-icon.png",
    ],
    manifest: {
      name: options.name,
      short_name: options.shortName ?? options.name,
      description: options.description ?? "",
      theme_color: options.themeColor ?? "#03a9f4",
      background_color: options.backgroundColor ?? "#070a0f",
      display: "standalone" as const,
      icons: [
        { src: "pwa-192.png", sizes: "192x192", type: "image/png" },
        { src: "pwa-512.png", sizes: "512x512", type: "image/png" },
        { src: "maskable-icon.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    },
    workbox: {
      importScripts: [options.customSwPath ?? "sw-custom.js"],
      navigateFallbackDenylist: [...DEFAULT_DENY_PATHS, ...(options.denyPaths ?? [])],
      maximumFileSizeToCacheInBytes: options.maxCacheBytes ?? 8 * 1024 * 1024,
      globIgnores: ["**/auth-redirect.html"],
    },
  };
}
