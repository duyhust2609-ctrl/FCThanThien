// Đổi số phiên bản mỗi lần sửa app, đổi luôn ?v= trong index.html
const V = 'fctt-12', LOI = ['./', 'index.html', 'app.css', 'app.js', 'cau-hinh.js', 'du-lieu.json', 'logo.png', 'icon-192.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(LOI.map(x => new Request(x, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => { const cu = k.some(x => +x.slice(5) < 12 && x.startsWith('fctt-')); return Promise.all(k.filter(x => x !== V && x.startsWith('fctt-')).map(x => caches.delete(x))).then(() => self.clients.claim()).then(async () => { // bản trước 12 chưa biết tự tải lại
  if (cu) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url.split('#')[0]).catch(() => {}); }); })));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), nha = u.origin === location.origin, chu = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (e.request.method !== 'GET' || (!nha && !chu)) return; // dữ liệu Sheet: app tự lưu
  const luu = r => { if (r.ok || r.type === 'opaque') { const b = r.clone(); caches.open(V).then(c => c.put(e.request, b)); } return r; };
  if (chu || /\/faces\//.test(u.pathname)) e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(luu)));
  else e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(luu).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
