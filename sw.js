// Busca sempre a versão nova quando há internet; sem internet, usa a cópia guardada.
const VERSION = 'traco-v42';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => {
  // Apaga só as versões antigas do próprio Traço (nomes 'traco-v...').
  // Outros apps no mesmo endereço (nyxcodebea.github.io) guardam caches com outros nomes e ficam intactos.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => /^traco-v\d+$/.test(k) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // modelos de IA (pasta hf/) já ficam guardados pela própria biblioteca: não duplicar aqui
  if (new URL(req.url).pathname.includes('/hf/')) return;
  // o pacote de áudios já fica guardado pelo próprio app: não duplicar aqui
  if (/\/audio\/[0-9a-f]{64}\.mp3$/.test(new URL(req.url).pathname)) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.open(VERSION).then(c => c.match(req).then(hit => hit || c.match('index.html'))))
  );
});
