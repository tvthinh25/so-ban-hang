// Cho app chạy khi không có mạng. Dữ liệu đơn hàng KHÔNG nằm ở đây (nằm trong localStorage của iPhone).
const CACHE = 'so-ban-hang-v2';
const FILES = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png',
  './fonts/be-vietnam-pro-latin-600-normal.woff2', './fonts/be-vietnam-pro-latin-800-normal.woff2', './fonts/be-vietnam-pro-vietnamese-600-normal.woff2', './fonts/be-vietnam-pro-vietnamese-800-normal.woff2', './fonts/nunito-latin-wght-normal.woff2', './fonts/nunito-vietnamese-wght-normal.woff2', './fonts/patrick-hand-latin-400-normal.woff2', './fonts/patrick-hand-vietnamese-400-normal.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Có mạng: lấy bản mới nhất rồi cất vào bộ nhớ. Không có mạng: dùng bản đã cất.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) { // không cất trang lỗi
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, {ignoreSearch: true})
        .then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined)))
  );
});
