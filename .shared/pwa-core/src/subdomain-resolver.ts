import {
  ALL_SUBAPP_SPECS,
  findSubAppById,
  findSubAppBySlug,
  type VirtualSubAppSpec,
} from "./subapp-catalog";

export interface InjectedSubAppGlobal {
  id: string;
  launcherOrigin?: string | null;
  baseDomain?: string | null;
  domains?: Record<string, string>;
}

export interface ResolveSubAppOptions {
  hostname?: string;
  pathname?: string;
  search?: string;
  baseDomain?: string | null;
  subappDomains?: Record<string, string>;
  launcherOrigin?: string | null;
  injected?: InjectedSubAppGlobal | null;
}

export interface ResolvedSubAppContext {
  isSubApp: boolean;
  subApp: VirtualSubAppSpec | null;
  launcherOrigin: string | null;
  mode: "standalone-subapp" | "launcher-hub";
  isHaIngress: boolean;
}

const HA_INGRESS_PATTERN = /^\/api\/hassio_ingress\/[^/]+/i;

function normalizeHost(raw: string | undefined | null): string {
  return (raw ?? "").trim().toLowerCase().replace(/:\d+$/, "");
}

function readWindowInjected(): InjectedSubAppGlobal | null {
  if (typeof window === "undefined") return null;
  const win = window as unknown as { __FASERF_SUBAPP__?: InjectedSubAppGlobal };
  return win.__FASERF_SUBAPP__ ?? null;
}

/**
 * Resolves whether the current origin/URL is running as a standalone Sub-App PWA
 * or the full Launcher Hub. Always preserves Home Assistant Ingress paths.
 */
export function resolveSubAppContext(options: ResolveSubAppOptions = {}): ResolvedSubAppContext {
  const loc = typeof window !== "undefined" ? window.location : undefined;
  const hostname = normalizeHost(options.hostname ?? loc?.hostname);
  const pathname = options.pathname ?? loc?.pathname ?? "/";
  const search = options.search ?? loc?.search ?? "";
  const isHaIngress = HA_INGRESS_PATTERN.test(pathname);
  const injected = options.injected !== undefined ? options.injected : readWindowInjected();
  const baseDomain = normalizeHost(options.baseDomain ?? injected?.baseDomain ?? "");
  const explicitDomains = options.subappDomains ?? injected?.domains ?? {};
  const fallbackLauncherOrigin = options.launcherOrigin ?? injected?.launcherOrigin ?? null;

  if (isHaIngress) {
    return {
      isSubApp: false,
      subApp: null,
      launcherOrigin: fallbackLauncherOrigin,
      mode: "launcher-hub",
      isHaIngress: true,
    };
  }

  // 1. Server-injected sub-app descriptor takes top priority.
  if (injected?.id) {
    const found = findSubAppById(injected.id);
    if (found) {
      return {
        isSubApp: true,
        subApp: found,
        launcherOrigin: fallbackLauncherOrigin,
        mode: "standalone-subapp",
        isHaIngress: false,
      };
    }
  }

  // 2. Explicit query override (?subapp=<id|slug>) for local debugging / preview.
  if (search) {
    const params = new URLSearchParams(search);
    const paramVal = params.get("subapp")?.trim().toLowerCase();
    if (paramVal) {
      const found = findSubAppById(paramVal) ?? findSubAppBySlug(paramVal);
      if (found) {
        return {
          isSubApp: true,
          subApp: found,
          launcherOrigin: fallbackLauncherOrigin,
          mode: "standalone-subapp",
          isHaIngress: false,
        };
      }
    }
  }

  // 3. Explicit domain override map (`subappDomains`: { id: "custom.example.com" }).
  if (hostname) {
    for (const [id, rawDomain] of Object.entries(explicitDomains)) {
      if (normalizeHost(rawDomain) === hostname) {
        const found = findSubAppById(id) ?? findSubAppBySlug(id);
        if (found) {
          return {
            isSubApp: true,
            subApp: found,
            launcherOrigin: fallbackLauncherOrigin,
            mode: "standalone-subapp",
            isHaIngress: false,
          };
        }
      }
    }

    // 4. Wildcard base domain match (`<slug>.<baseDomain>`).
    if (baseDomain && hostname.endsWith(`.${baseDomain}`)) {
      const slug = hostname.slice(0, -(baseDomain.length + 1));
      if (slug && !slug.includes(".")) {
        const found = findSubAppBySlug(slug);
        if (found) {
          return {
            isSubApp: true,
            subApp: found,
            launcherOrigin: fallbackLauncherOrigin ?? `https://${baseDomain}`,
            mode: "standalone-subapp",
            isHaIngress: false,
          };
        }
      }
    }

    // 5. Localhost subdomain heuristic (`music.localhost`).
    if (hostname.endsWith(".localhost")) {
      const slug = hostname.slice(0, -".localhost".length);
      if (slug && !slug.includes(".")) {
        const found = findSubAppBySlug(slug);
        if (found) {
          return {
            isSubApp: true,
            subApp: found,
            launcherOrigin: fallbackLauncherOrigin,
            mode: "standalone-subapp",
            isHaIngress: false,
          };
        }
      }
    }
  }

  return {
    isSubApp: false,
    subApp: null,
    launcherOrigin: fallbackLauncherOrigin,
    mode: "launcher-hub",
    isHaIngress: false,
  };
}

export function buildSubAppOriginUrl(
  subAppOrId: VirtualSubAppSpec | string,
  baseDomain?: string | null,
  explicitDomains: Record<string, string> = {},
): string | null {
  const spec = typeof subAppOrId === "string" ? findSubAppById(subAppOrId) : subAppOrId;
  if (!spec) return null;
  const override = explicitDomains[spec.id] ?? explicitDomains[spec.pwaSubdomainSlug];
  if (override) {
    return override.startsWith("http://") || override.startsWith("https://")
      ? override
      : `https://${override}`;
  }
  const cleanBase = normalizeHost(baseDomain);
  if (!cleanBase) return null;
  return `https://${spec.pwaSubdomainSlug}.${cleanBase}`;
}

export function listConfiguredSubAppLinks(
  baseDomain?: string | null,
  explicitDomains: Record<string, string> = {},
): Array<{ spec: VirtualSubAppSpec; url: string }> {
  const out: Array<{ spec: VirtualSubAppSpec; url: string }> = [];
  for (const spec of ALL_SUBAPP_SPECS) {
    const url = buildSubAppOriginUrl(spec, baseDomain, explicitDomains);
    if (url) out.push({ spec, url });
  }
  return out;
}
