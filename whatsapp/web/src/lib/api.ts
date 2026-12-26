export function getBasePath(): string {
  const base = document.querySelector("base")?.getAttribute("href");
  if (base) return base.endsWith("/") ? base : `${base}/`;
  const p = window.location.pathname;
  return p.endsWith("/") ? p : `${p}/`;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const clean = path.replace(/^\/+/, "");
  const res = await fetch(`${getBasePath()}${clean}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...(init?.headers || {}),
    },
  });
  if (res.status === 401) {
    window.location.href = `${getBasePath()}login`; // @allow-window-location
    throw new Error("Unauthorized");
  }
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}
