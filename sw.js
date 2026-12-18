// Guarda o app no aparelho para funcionar sem internet.
const VERSION = 'traco-v4';
const CORE = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/core.js', 'js/data.js',
  'vendor/hanzi-writer.min.js', 'vendor/ts-fsrs.umd.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-latin-ext-wght-normal.woff2', 'fonts/caveat-latin-600-normal.woff2', 'img/panda.svg', 'fonts/noto-sans-latin-ext-400-normal.woff2', 'fonts/noto-sans-latin-ext-500-normal.woff2', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') {
          const copy = res.clone();
          caches.open(VERSION).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
