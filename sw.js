// Busca na rede primeiro (pega atualizações) e usa a cópia salva sem internet
const CACHE = 'gymaster-11';
const ARQUIVOS = ['./', 'index.html', 'estilo.css', 'exercicios.js', 'app.js', 'musculos.js', 'instrucoes.js', 'camera.js', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  // Fotos dos exercícios: depois de vistas uma vez, ficam guardadas para usar sem internet
  if (e.request.url.startsWith('https://raw.githubusercontent.com/yuhonas/free-exercise-db/')) {
    e.respondWith(caches.open('gymaster-fotos').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    })));
    return;
  }
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
