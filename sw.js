/* catetin.id — service worker: simpan tampilan aplikasi supaya cepat & bisa dibuka tanpa sinyal */
const VERSI = 'catetin-v92';
const SHELL = ['./', './index.html', './config.js', './manifest.json', './icon-192.png?v=77', './icon-512.png?v=77', './apple-touch-icon.png?v=77', './tema/kulit.webp', './tema/logam.webp', './tema/kertas.webp', './tema/turus.svg', './tema/kulit-abu.jpg', './kartu/mini/bibit.jpg', './kartu/mini/bni-k1.jpg', './kartu/mini/bni.jpg', './kartu/mini/bri.jpg', './kartu/mini/emas.jpg', './kartu/mini/jago.jpg', './kartu/mini/kaltim.jpg', './kartu/mini/mandiri.jpg', './kartu/mini/nikah.jpg', './kartu/mini/rumah.jpg', './kartu/mini/shopee.jpg', './kartu/mini/spaylater.jpg', './kartu/mini/tunai.jpg', './laporan.js', './font/plus-jakarta-sans-latin-wght-normal.woff2', './font/plus-jakarta-sans-latin-wght-italic.woff2', './pintasan/catat-180.png', './pintasan/keluar-192.png', './pintasan/scan-192.png', './pintasan/chat-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^catetin-v\d+$/.test(k) && k !== VERSI).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('google.com') || url.hostname.endsWith('googleusercontent.com')) return; // server data: selalu online
  const sameOrigin = url.origin === self.location.origin;
  const halaman = req.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(url.pathname) || url.pathname.endsWith('config.js');
  if (sameOrigin && halaman) {
    // utamakan versi terbaru, pakai simpanan bila offline
    // no-cache: tanya server dulu, jangan pakai simpanan 10 menit dari GitHub Pages
    e.respondWith(fetch(req.url, { cache: 'no-cache' }).then(r => { const k = r.clone(); caches.open(VERSI).then(c => c.put(req, k)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  // ikon, font, dll: pakai simpanan, perbarui di belakang
  e.respondWith(caches.match(req).then(hit => {
    const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) { const k = r.clone(); caches.open(VERSI).then(c => c.put(req, k)); } return r; }).catch(() => hit);
    return hit || net;
  }));
});
