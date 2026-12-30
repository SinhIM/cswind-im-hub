// Service worker IM Hub (bản thử): giữ VỎ ứng dụng (HTML/manifest/icon) trên máy → mở lại tức thì, kể cả mất mạng.
// Chiến lược stale-while-revalidate: trả bản đã lưu ngay, tải bản mới ở nền cho lần mở sau. Phiên bản đổi mỗi lần dựng → tự dọn bản cũ.
// KHÔNG lưu lời gọi máy chủ (script.google.com) hay dữ liệu người dùng.
const C = 'imhub-test-220247e781';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('imhub-test-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return; // máy chủ + trang khác: để trình duyệt tự xử lý
  e.respondWith(caches.open(C).then(async c => {
    const key = e.request.mode === 'navigate' ? './index.html' : e.request;
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(e.request.mode === 'navigate' ? './index.html' : e.request, { cache: 'no-cache' }).then(r => { if (r.ok && r.type === 'basic') c.put(key, r.clone()); return r; }).catch(() => hit);
    if (hit) { e.waitUntil(net); return hit; }
    return net;
  }));
});
