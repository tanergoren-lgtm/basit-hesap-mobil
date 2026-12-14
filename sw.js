// Basit Hesap — çevrimdışı çalışma için önbellek (önce ağ, yoksa önbellek)
const ONBELLEK = 'basit-hesap-0.17';
const OKUYUCU_ONB = 'basit-hesap-okuyucu';   // barkod okuyucu (cdn/fastly.jsdelivr.net): sürümler arasında silinmez
const DOSYALAR = ['./', 'index.html', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(ONBELLEK).then(c => c.addAll(DOSYALAR))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== ONBELLEK && k !== OKUYUCU_ONB).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/^https:\/\/(cdn|fastly)\.jsdelivr\.net\/npm\/.+@\d/.test(e.request.url)){   // sürümlü dosyalar: önce önbellek
    e.respondWith(caches.open(OKUYUCU_ONB).then(c => c.match(e.request).then(v => v || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (!e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request, {cache:'no-cache'}).then(r => { const kopya = r.clone(); caches.open(ONBELLEK).then(c => c.put(e.request, kopya)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('index.html')))
  );
});
