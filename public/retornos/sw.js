// Guarda o aplicativo no celular para abrir no Wi-Fi da mesa, mesmo sem internet
const NOME = 'retornos-c4cca1c693', ARQUIVOS = ["/retornos/","/retornos/painel.js","/retornos/instalar.js","/retornos/estilo.css","/retornos/icones/192.png","/retornos/r1/","/retornos/r2/","/retornos/r3/","/retornos/r4/","/retornos/r5/","/retornos/r6/","/retornos/r7/","/retornos/r8/","/retornos/todos/"];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NOME).then((c) => c.addAll(ARQUIVOS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('retornos-') && k !== NOME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Perfil do iPhone montado nesta pagina
  if (u.origin === location.origin && u.pathname.endsWith('.mobileconfig')) {
    e.respondWith(caches.open('perfil-ios').then((c) => c.match(u.pathname)).then((r) => r || new Response('Abra a página de instalação de novo.', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })));
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin || !ARQUIVOS.includes(u.pathname)) return;
  e.respondWith(caches.open(NOME).then((c) => c.match(u.pathname)).then((r) => r || fetch(e.request)));
});
