// Busca na rede primeiro (pega atualizações) e usa a cópia salva sem internet
const CACHE = 'gymaster-42';
const ARQUIVOS = ['./', 'index.html', 'estilo.css', 'exercicios.js', 'app.js', 'extras.js', 'perfil.js', 'animacoes.js', 'senha.js', 'seguranca.js', 'musculos.js', 'instrucoes.js', 'camera.js', 'manifest.webmanifest', 'icone-180.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(k => Promise.all(k.filter(x => /^gymaster-\d+$/.test(x) && x !== CACHE).map(x => caches.delete(x))))
  // As fotos antigas dos exercícios não são mais usadas: libera o espaço no telefone
  .then(() => caches.open('gymaster-fotos')).then(c => c.keys().then(k => Promise.all(k.filter(r => !r.url.startsWith(self.registration.scope)).map(r => c.delete(r)))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  // Bonecos: depois de vistos uma vez, ficam guardados para usar sem internet
  if (e.request.url.startsWith(self.registration.scope + 'anim/')) {
    e.respondWith(caches.open('gymaster-fotos').then(async c => (await c.match(e.request, { ignoreVary: true })) || fetch(e.request).then(r => {
      if (r.ok) c.put(e.request, r.clone());
      return r;
    })));
    return;
  }
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const ac = new AbortController(), prazo = setTimeout(() => ac.abort(), 4000);
  e.respondWith(fetch(e.request, { cache: 'no-cache', signal: ac.signal }).then(r => {
    clearTimeout(prazo);
    if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }))));
});
