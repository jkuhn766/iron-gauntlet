/* Keeps the whole app on the phone. Change VERSION with every release: that is what makes phones fetch the update.
   The workout log is not kept here, so an update can never touch it. */
const VERSION = '1.2.0', NAME = 'iron-gauntlet-' + VERSION;
const FILES = ['./', 'index.html', 'app.css', 'config.js', 'data.js', 'rules.js', 'plan.js', 'store.js', 'app.js', 'manifest.webmanifest', 'fonts/piazzolla.woff2', 'fonts/figtree.ttf', 'fonts/OFL.txt', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('iron-gauntlet-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'use-new-version') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('index.html') : null)).then(r => r || fetch(e.request))));
});
