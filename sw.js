/* Keeps the whole app on the phone. Change VERSION with every release: that is what makes phones fetch the update.
   The workout log is not kept here, so an update can never touch it. */
const VERSION = '1.11.0', NAME = 'iron-gauntlet-' + VERSION;
const FILES = ['./', 'index.html', 'app.css', 'config.js', 'data.js', 'pics.js', 'rules.js', 'plan.js', 'store.js', 'app.js', 'manifest.webmanifest', 'fonts/piazzolla.woff2', 'fonts/figtree.ttf', 'fonts/OFL.txt', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];
/* The pictures have their own box, so they never hold up an install and are not fetched again with every update. Raise the number in PICBOX only when the pictures change. */
const PICBOX = 'iron-gauntlet-pictures-1', PICTURES = ['pics/small1.webp', 'pics/small2.webp', 'pics/extra1.webp', 'pics/big1.webp', 'pics/big2.webp', 'pics/big3.webp', 'pics/big4.webp', 'pics/big5.webp', 'pics/big6.webp', 'pics/big7.webp'];
async function picture(f) { const c = await caches.open(PICBOX), had = await c.match(f, { ignoreSearch: true }); if (had) return had; const r = await fetch(f, { cache: 'no-cache' }); if (r.status === 200) await c.put(f, r.clone()).catch(() => { }); return r; }
async function keepPictures() { for (const f of PICTURES) await picture(f); }
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('iron-gauntlet-') && k !== NAME && k !== PICBOX).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'use-new-version') self.skipWaiting(); if (e.data === 'keep-pictures') e.waitUntil(keepPictures().catch(() => { })); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const pic = PICTURES.find(f => new URL(f, self.registration.scope).pathname === u.pathname); if (pic) return e.respondWith(picture(pic));
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('index.html') : null)).then(r => r || fetch(e.request))));
});
