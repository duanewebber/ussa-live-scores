/* Live scores service worker: the page opens offline and shows the last scores it loaded. */
const V = 'ussa-v14';
const SHELL = ['/', '/manifest.webmanifest', '/favicon.png', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const DATA_HOSTS = ['raw.githubusercontent.com', 'api.github.com'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

function networkFirst(req, fallbackUrl) {
  return fetch(req).then(res => {
    if (res && res.ok) {
      const copy = res.clone();
      caches.open(V).then(c => c.put(fallbackUrl || req, copy)).catch(() => {});
    }
    return res;
  }).catch(() =>
    caches.match(fallbackUrl || req, { ignoreSearch: true, ignoreVary: true })
      .then(hit => hit || Response.error())
  );
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Pages: always try the network first so new versions arrive straight away.
  if (req.mode === 'navigate') {
    e.respondWith(networkFirst(req, '/'));
    return;
  }
  // Fixtures and scores from GitHub: fresh when online, last copy when offline.
  if (DATA_HOSTS.includes(url.hostname)) {
    // Conditional polls (If-None-Match) are left to the network.
    if (req.headers.has('If-None-Match')) return;
    e.respondWith(networkFirst(req, url.origin + url.pathname));
    return;
  }
  // Fonts and same-origin files: cached copy first, refreshed in the background.
  if (FONT_HOSTS.includes(url.hostname) || url.origin === self.location.origin) {
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(V).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => hit || Response.error());
        return hit || net;
      })
    );
  }
});

// "You're up next" alerts: tapping one opens (or focuses) the live page at the right match.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) { c.navigate ? c.navigate(url).catch(() => {}) : null; return c.focus(); } }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
