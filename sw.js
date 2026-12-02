// Mnemo offline support: the app shell is served from the network when possible,
// from the cache when offline. AI, transcription and sync always go to the network.
const CACHE = 'mnemo-shell-v6';
const SHELL = ['./', 'index.html', 'world.js', 'qr.js', 'icon.svg', 'manifest.webmanifest'];
const LIBS = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Network first, but never wait more than 1.5 s when a copy is cached: on a slow connection (roaming, a crowded venue)
// Mnemo opens at once from the cache and updates in the background; if a new version arrived, the page is told.
const WAIT = 1500;
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.pathname.startsWith('/.netlify/')) return;
  const same = u.origin === self.location.origin;
  if (!same && !LIBS.test(r.url)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // every page load of the app is one cache entry, whatever the query string (?demo…)
    const key = r.mode === 'navigate' ? new URL(u.pathname, u.origin).href : r;
    const cached = await cache.match(key, { ignoreSearch: true }) || (r.mode === 'navigate' ? await cache.match('index.html') : undefined);
    const net = fetch(r).then(res => {
      if (res.ok && (same || res.type === 'cors' || res.type === 'opaque')) { const copy = res.clone(); e.waitUntil(cache.put(key, copy)); }
      return res;
    });
    if (!cached) return net.catch(() => Response.error());
    const first = await Promise.race([net.catch(() => null), new Promise(ok => setTimeout(() => ok(null), WAIT))]);
    if (first) return first;
    // slow or offline: answer from the cache now; when the network answers, tell the page if the app changed
    if (r.mode === 'navigate') e.waitUntil(net.then(res => {
      const a = cached.headers.get('etag') || cached.headers.get('last-modified'), b = res.headers.get('etag') || res.headers.get('last-modified');
      if (res.ok && a !== b) return self.clients.matchAll({ type: 'window' }).then(l => l.forEach(c => c.postMessage({ type: 'mnemo-update' })));
    }).catch(() => {}));
    return cached;
  })());
});
// Morning reminder: tapping the notification opens (or focuses) Mnemo on Today.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const w = l.find(c => 'focus' in c);
    if (w) { w.navigate && w.navigate('./#today'); return w.focus(); }
    return self.clients.openWindow('./#today');
  }));
});
