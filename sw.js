// Offline shell for the app. Bump VERSION when you change files to refresh caches.
const VERSION = 'us-v525';
const SHELL = [
  './', 'index.html', 'style.css', 'app.js', 'config.js', 'questions.js',
  'manifest.webmanifest', 'icons/apple-touch-icon.png', 'icons/icon-192.png', 'fonts/figtree.woff2', 'fonts/permanent-marker.woff2', 'fonts/schoolbell.woff2', 'characters.js', 'webgame.js', 'doodle.js', 'moods.js', 'hands.js', 'recap.js', 'recap.css', 'snow.js', 'glass.js', 'glass.css', 'cucharita.js', 'cucharita.css', 'viajes.js', 'viajes.css', 'ciclo.js', 'gotita.js', 'ciclo.css', 'quiz.js', 'capsule.js', 'capsule.css', 'quizset.js', 'quiz.css', 'fonts/gloria-hallelujah.woff2',
];

// The Supabase library keeps its own cache, so a new version of the app doesn't have to download it again.
const LIB = 'us-lib';
const same = (res) => (res.headers.get('etag') || '').replace(/^W\//, '');
// Downloads every app file, and only then stores them, so the cache never holds a mix of two versions.
async function fill(files) {
  const c = await caches.open(VERSION);
  await Promise.all(files.map(([path, res]) => c.put(path, res)));
}
async function getAll(opts, tail = '') {
  return Promise.all(SHELL.map(async (path) => {
    const res = await fetch(path + tail, opts);
    if (!res.ok) throw new Error(`${path}: ${res.status}`);
    return [path, res];
  }));
}

self.addEventListener('install', (e) => {
  // ?version skips any older copy still sitting on GitHub's servers or on the phone.
  e.waitUntil(getAll({ cache: 'reload' }, `?${VERSION}`).then(fill).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const lib = await caches.open(LIB);
    for (const k of await caches.keys()) {
      if (k === VERSION || k === LIB) continue;
      const old = await caches.open(k);
      for (const req of await old.keys()) if (new URL(req.url).hostname === 'cdn.jsdelivr.net') await lib.put(req, await old.match(req));
      await caches.delete(k);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // The app's own files open straight from the phone, so opening doesn't wait on GitHub. A new version arrives
  // whole when VERSION changes (install, above) and the page reloads into it. Anything not in SHELL: network first.
  if (url.origin === self.location.origin) {
    const open = req.mode === 'navigate';
    if (open) e.waitUntil(freshen());
    e.respondWith((async () => {
      const c = await caches.open(VERSION);
      const hit = await c.match(open ? 'index.html' : req, { ignoreSearch: true });
      if (hit) return hit;
      try { return await fetch(req, { cache: 'no-cache' }); } catch (err) {
        if (open) return (await caches.match('index.html')) || Response.error();
        return Response.error();
      }
    })());
    return;
  }

  // The Supabase library from the CDN: cache first (versioned URL).
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(LIB).then((c) => c.put(req, copy));
        return res;
      }))
    );
  }
  // Everything else (Supabase API calls) goes straight to the network.
});

// Safety net for a change shipped without a new VERSION: a few seconds after opening, ask GitHub whether any file
// is different, and if so store the whole new set for the next open.
let checking = false;
async function freshen() {
  if (checking) return;
  checking = true;
  try {
    await new Promise((ok) => setTimeout(ok, 5000));
    const c = await caches.open(VERSION);
    const files = await getAll({ cache: 'no-cache' });
    for (const [path, res] of files) {
      const had = await c.match(path);
      if (!had || same(had) !== same(res)) { await fill(files); break; }
    }
  } catch {} finally { checking = false; }
}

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
