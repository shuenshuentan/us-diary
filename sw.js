// Offline shell for the app. Bump VERSION when you change files to refresh caches.
const VERSION = 'us-v480';
const SHELL = [
  './', 'index.html', 'style.css', 'app.js', 'config.js', 'questions.js',
  'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'fonts/figtree.woff2', 'fonts/permanent-marker.woff2', 'fonts/schoolbell.woff2', 'characters.js', 'webgame.js', 'doodle.js', 'moods.js', 'hands.js', 'recap.js', 'recap.css', 'snow.js', 'glass.js', 'glass.css', 'cucharita.js', 'cucharita.css', 'fonts/gloria-hallelujah.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Same-origin app files: network first so updates show up, cache as fallback.
  if (url.origin === self.location.origin) {
    e.respondWith(
      fetch(req, { cache: 'no-cache' })   // always ask GitHub for the newest file, never a stale copy
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }

  // The Supabase library from the CDN: cache first (versioned URL).
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy));
        return res;
      }))
    );
  }
  // Everything else (Supabase API calls) goes straight to the network.
});

// Notifications from your partner.
// Each besito and each reply is its own notification (sharing one tag made a new one silently replace the last).
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(
    self.registration.showNotification(d.title || 'Us', {
      body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: ['nudge', 'reply'].includes(d.tag) ? `${d.tag}-${Date.now()}` : d.tag, data: { url: d.url || './' },
    }).then(() => self.navigator?.setAppBadge?.())
  );
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const c = list[0];
    if (c) { c.navigate?.(url); return c.focus(); }
    return clients.openWindow(url);
  }));
});
