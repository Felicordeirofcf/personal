// Service worker da Área do Aluno: deixa o app abrir rápido e funcionar com internet fraca.
// Troque a versão quando mudar arquivos para os celulares baixarem a nova.
const VERSAO = 'aluno-v4';
const ARQUIVOS = [
  '/aluno/', '/aluno/index.html', '/aluno/config.js',
  '/aluno/evo.css', '/aluno/manifest.webmanifest',
  '/aluno/icon-192.png', '/aluno/icon-512.png', '/aluno/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Dados do Supabase sempre da rede (treino atualizado na hora).
  if (url.hostname.endsWith('supabase.co')) return;
  // Páginas e arquivos do app: tenta a rede primeiro, cai no cache se estiver sem internet.
  if (url.origin === location.origin) {
    e.respondWith(
      fetch(req).then((res) => {
        const copia = res.clone();
        caches.open(VERSAO).then((c) => c.put(req, copia));
        return res;
      }).catch(() => caches.match(req).then((r) => r || caches.match('/aluno/')))
    );
    return;
  }
  // Bibliotecas de CDN (Tailwind, Supabase, fontes): cache primeiro.
  e.respondWith(
    caches.match(req).then((r) => r || fetch(req).then((res) => {
      const copia = res.clone();
      caches.open(VERSAO).then((c) => c.put(req, copia));
      return res;
    }))
  );
});
