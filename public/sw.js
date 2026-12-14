// Service worker TembusSKD: situs tetap bisa dipakai saat offline.
// Versi dan daftar aset di bawah diisi saat build (astro.config.mjs) dengan semua berkas di dist.
const VERSI = '__VERSI__';
const ASET = __ASET__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(ASET)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Halaman: jaringan dulu agar selalu terbaru; offline pakai salinan (abaikan ?pilih=... dsb.).
    e.respondWith(
      fetch(req)
        .then((res) => {
          const salin = res.clone();
          if (res.ok) caches.open(VERSI).then((c) => c.put(new URL(req.url).pathname, salin));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r ?? caches.match('/'))),
    );
    return;
  }
  // Aset (nama berkas ber-hash): cache dulu.
  e.respondWith(caches.match(req).then((r) => r ?? fetch(req)));
});
