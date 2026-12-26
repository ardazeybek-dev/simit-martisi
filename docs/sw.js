// Simit Martısı service worker: oyunu çevrimdışı da açılabilir yapar.
const VERSION = 'simit-martisi-v3.14.21';
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const CORE = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'js/i18n.js', 'js/main.js', 'js/scene.js', 'js/models.js', 'js/pool.js', 'js/fx.js', 'js/audio.js', 'js/util.js', 'js/weather.js', 'js/shiplights.js', 'js/board.js', 'js/net.js', 'js/cities.js', 'js/worldmap.js', 'js/mapsets.js', 'js/japan.js', 'js/italy.js', 'js/egypt.js', 'js/brazil.js', 'js/usa.js', 'js/france.js', 'js/england.js', 'js/spain.js', 'js/germany.js', 'js/events.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  // dil dosyaları da: çevrimdışı açılışta oyun Türkçeye düşmesin
  'js/lang/az.js', 'js/lang/el.js', 'js/lang/fr.js', 'js/lang/hi.js', 'js/lang/id.js', 'js/lang/it.js', 'js/lang/ja.js', 'js/lang/ko.js', 'js/lang/nl.js', 'js/lang/pl.js', 'js/lang/pt.js', 'js/lang/ro.js', 'js/lang/ru.js', 'js/lang/uk.js', 'js/lang/vi.js', 'js/lang/zh.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION);
    await c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))); // tarayıcı önbelleğindeki eski sürüm yeni önbelleğe girmesin
    try { await c.add(new Request(THREE_URL, { mode: 'cors' })); } catch (err) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // sürüm sabit CDN dosyası: önce önbellek
  if (url.hostname === 'cdn.jsdelivr.net') {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return res; })));
    return;
  }
  // yazı tipleri: önbellekten ver, arkada tazele
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  // kendi dosyalarımız: önce ağ (yeni sürüm hemen gelsin), ağ yoksa önbellek
  if (url.origin === self.location.origin) {
    e.respondWith(fetch(req.mode === 'navigate' ? req.url : req, { cache: 'no-cache' }) /* HTTP önbelleğini (Pages: 10 dk) doğrula: yeni sürüm ilk açılışta gelsin */.then(res => {
      if (res.ok) { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  }
});
