// Kelime Atölyesi service worker: uygulama dosyalarını önbelleğe alır, internet olmadan da açılır.
// Yapay zeka istekleri (başka alan adları) asla önbelleğe alınmaz.
const CACHE = 'kelime-atolyesi-v10';
const CORE = ['./', './index.html', './theme.js', './manifest.webmanifest', './favicon-64.png', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  // cache: 'reload' → tarayıcının HTTP önbelleğindeki eski kopyalar değil, sunucudaki güncel dosyalar alınır.
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Sayfa istekleri: önce ağ (güncel sürüm), olmazsa önbellek
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copy));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./'))),
    );
    return;
  }

  // Diğer dosyalar (JS, CSS, ikon): önce önbellek, yoksa ağdan alıp sakla
  event.respondWith(
    caches.match(req).then(
      (cached) =>
        cached ||
        fetch(req).then((res) => {
          if (res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        }),
    ),
  );
});
