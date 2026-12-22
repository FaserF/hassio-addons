export interface MockRouteResponse {
  status?: number;
  headers?: Record<string, string>;
  body: unknown;
}

export interface DemoHttpFixture {
  http_routes?: Record<string, unknown>;
}

export interface MockFetchController {
  fetch: typeof globalThis.fetch;
  reset: () => void;
  getLog: () => Array<{ method: string; path: string; status: number }>;
  restore?: () => void;
}

function cloneData<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

function normalizePath(input: RequestInfo | URL): string {
  const raw = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
  try {
    const parsed = new URL(raw, "http://demo.local");
    return parsed.pathname.replace(/\/+$/, "") || "/";
  } catch {
    return raw.split("?")[0].replace(/\/+$/, "") || "/";
  }
}

function isMockRouteResponse(val: unknown): val is MockRouteResponse {
  return Boolean(val && typeof val === "object" && "body" in (val as Record<string, unknown>));
}

/**
 * Create a deterministic in-memory `fetch` implementation backed by `fixture.http_routes`.
 * Supports `"METHOD /path"` keys (e.g. `"GET /api/status"`) as well as method-agnostic `"/api/status"` keys,
 * and persists POST/PUT/PATCH/DELETE mutations until `reset()` is called.
 */
export function createMockFetch(
  sourceFixture: DemoHttpFixture,
  fallbackFetch?: typeof globalThis.fetch,
): MockFetchController {
  const baseRoutes = cloneData(sourceFixture.http_routes ?? {});
  let routes: Record<string, unknown> = cloneData(baseRoutes);
  const log: Array<{ method: string; path: string; status: number }> = [];

  const mockFetch: typeof globalThis.fetch = async (input, init) => {
    const method = (init?.method || (typeof input !== "string" && !(input instanceof URL) ? input.method : "GET") || "GET").toUpperCase();
    const pathname = normalizePath(input);
    const keyed = `${method} ${pathname}`;
    const hasExact = Object.prototype.hasOwnProperty.call(routes, keyed);
    const hasPath = Object.prototype.hasOwnProperty.call(routes, pathname);

    if (hasExact || hasPath) {
      const targetKey = hasExact ? keyed : pathname;
      let entry = routes[targetKey];
      if ((method === "POST" || method === "PUT" || method === "PATCH") && typeof init?.body === "string") {
        try {
          const parsedBody = JSON.parse(init.body) as unknown;
          if (Array.isArray(entry) && parsedBody && typeof parsedBody === "object") {
            entry = [...entry, parsedBody];
            routes[targetKey] = entry;
          } else if (entry && typeof entry === "object" && !isMockRouteResponse(entry) && parsedBody && typeof parsedBody === "object") {
            entry = { ...(entry as Record<string, unknown>), ...(parsedBody as Record<string, unknown>) };
            routes[targetKey] = entry;
          }
        } catch {
          // Non-JSON body; serve configured mock payload unchanged.
        }
      }
      const status = isMockRouteResponse(entry) ? (entry.status ?? 200) : 200;
      const body = isMockRouteResponse(entry) ? entry.body : entry;
      const headers = new Headers({
        "Content-Type": "application/json",
        ...(isMockRouteResponse(entry) ? (entry.headers ?? {}) : {}),
      });
      log.unshift({ method, path: pathname, status });
      return new Response(typeof body === "string" ? body : JSON.stringify(body), { status, headers });
    }

    if (pathname.startsWith("/api/") || pathname.startsWith("/v1/")) {
      log.unshift({ method, path: pathname, status: 200 });
      return new Response(JSON.stringify({ ok: true, demo: true, path: pathname }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (fallbackFetch) {
      return fallbackFetch(input, init);
    }
    log.unshift({ method, path: pathname, status: 404 });
    return new Response(JSON.stringify({ error: "Not mocked", path: pathname }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  };

  return {
    fetch: mockFetch,
    reset: () => {
      routes = cloneData(baseRoutes);
      log.length = 0;
    },
    getLog: () => [...log],
  };
}

/** Install the demo fetch interceptor globally on `globalThis.fetch` and return a controller with `restore()`. */
export function installDemoFetchInterceptor(sourceFixture: DemoHttpFixture): MockFetchController {
  const originalFetch = globalThis.fetch?.bind(globalThis);
  const ctrl = createMockFetch(sourceFixture, originalFetch);
  globalThis.fetch = ctrl.fetch;
  ctrl.restore = () => {
    if (originalFetch) {
      globalThis.fetch = originalFetch;
    }
  };
  return ctrl;
}
