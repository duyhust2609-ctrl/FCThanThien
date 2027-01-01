// Đổi số phiên bản mỗi lần sửa app
const V = 'fctt-11', LOI = ['./', 'index.html', 'app.css', 'app.js', 'cau-hinh.js', 'du-lieu.json', 'logo.png', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(LOI)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x.startsWith('fctt-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), nha = u.origin === location.origin, chu = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (!nha && !chu)) return; // dữ liệu Sheet: app tự lưu
  const luu = r => { if (r.ok || r.type === 'opaque') { const b = r.clone(); caches.open(V).then(c => c.put(e.request, b)); } return r; };
  if (chu || /\/faces\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(luu)));
  else e.respondWith(fetch(e.request).then(luu).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
