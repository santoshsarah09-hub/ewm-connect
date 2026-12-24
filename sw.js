/* EWM Connect service worker: keeps the app and the lessons on the phone so it opens fast and works with weak or no internet.
   Change VERSION when app.js or style.css change (and the ?v= in index.html). */
const VERSION = 'ewm-v4';
const SHELL = ['./', 'index.html', 'style.css?v=4', 'app.js?v=4', 'manifest.webmanifest', 'data/config.json', 'data/lessons.json',
  'assets/logo.png', 'assets/emblem.png', 'assets/favicon-64.png', 'assets/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k); await self.clients.claim(); })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // YouTube and the Google Sheet go straight to the network
  e.respondWith((async () => {
    const c = await caches.open(VERSION);
    const fresh = r.mode === 'navigate' || u.pathname.includes('/data/'); // pages and lesson data: try the network first
    const net = fetch(fresh ? new Request(r.url, { cache: 'no-cache' }) : r)
      .then(res => { if (res && res.ok) c.put(r, res.clone()); return res; }).catch(() => null);
    const hit = await c.match(r, { ignoreSearch: r.mode === 'navigate' }) || (r.mode === 'navigate' ? await c.match('./') : null);
    if (!hit) return (await net) || new Response('', { status: 504 });
    if (fresh) return (await Promise.race([net, new Promise(res => setTimeout(() => res(null), 2000))])) || hit;
    e.waitUntil(net); // saved copy now, fresh copy next time
    return hit;
  })());
});
