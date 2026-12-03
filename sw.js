/* 水鸟定位 · 离线缓存
   野外常常没有信号，页面必须能从本地缓存起来。
   改动 index.html 后把 CACHE 的版本号 +1，用户下次联网打开才会换新。 */
const CACHE = 'waterbird-v2';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== location.origin) return;   // 外链（方舟云图等）不接管

  e.respondWith(
    caches.match(req).then(hit => {
      const net = fetch(req)
        .then(res => {
          if (res && res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
          return res;
        })
        .catch(() => {
          /* 断网且未命中缓存：导航请求退回首页，避免白屏 */
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('离线', { status: 503, statusText: 'Offline' });
        });
      return hit || net;
    })
  );
});
