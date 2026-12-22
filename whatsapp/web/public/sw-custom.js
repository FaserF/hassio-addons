/**
 * sw-custom.js — Scope-safe custom Service Worker handlers for FaserF standalone PWAs.
 * Supports subdirectory and Home Assistant Ingress hosting via self.registration.scope.
 */

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  if (event.action === 'dismiss') return;

  const data = event.notification.data || {};
  const actionUrls = data.actionUrls || {};
  const rawPath = (event.action && actionUrls[event.action]) || data.url || '/';
  const isExternal = rawPath.startsWith('http://') || rawPath.startsWith('https://');

  const scopePathname = new URL(self.registration.scope).pathname;
  const scopeBase = scopePathname.endsWith('/') ? scopePathname.slice(0, -1) : scopePathname;
  const resolvedPath =
    !isExternal && scopeBase && !rawPath.startsWith(scopeBase)
      ? scopeBase + (rawPath.startsWith('/') ? rawPath : '/' + rawPath)
      : rawPath;
  const targetUrl = new URL(resolvedPath, self.location.origin).toString();

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      if (isExternal) {
        return self.clients.openWindow ? self.clients.openWindow(targetUrl) : undefined;
      }
      for (const client of windowClients) {
        if (client.url.startsWith(self.location.origin) && 'focus' in client) {
          if ('navigate' in client && client.url !== targetUrl) {
            return client
              .navigate(targetUrl)
              .then((navigated) => (navigated || client).focus())
              .catch(() => {
                try {
                  client.postMessage({ type: 'NAVIGATE', url: targetUrl });
                } catch {
                  // Ignore non-responsive client
                }
                return client.focus();
              });
          }
          try {
            client.postMessage({ type: 'NAVIGATE', url: targetUrl });
          } catch {
            // Ignore non-responsive client
          }
          return client.focus();
        }
      }
      return self.clients.openWindow ? self.clients.openWindow(targetUrl) : undefined;
    })
  );
});
