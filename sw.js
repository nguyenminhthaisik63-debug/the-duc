const APP_VERSION = 'v4';
const CACHE_NAME = `suc-khoe-pwa-${APP_VERSION}`;
const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// Luôn ưu tiên mạng (bỏ qua HTTP cache) cho manifest và icon để cập nhật tên/icon nhanh nhất
function isMetadataOrIcon(pathname) {
  return (
    pathname.endsWith('/manifest.json') ||
    pathname.endsWith('/icon-192.png') ||
    pathname.endsWith('/icon-512.png')
  );
}

// Fetch có giới hạn thời gian để không bị treo khi mạng yếu/chập chờn
function fetchWithTimeout(request, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return fetch(request, { signal: controller.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          CORE_ASSETS.map((assetUrl) =>
            fetch(new Request(assetUrl, { cache: 'reload' }))
              .then((res) => (res.ok ? cache.put(assetUrl, res) : null))
              .catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 1. manifest.json & icons: Network-First (cache: 'no-store') -> fallback offline cache
  if (isMetadataOrIcon(url.pathname)) {
    event.respondWith(
      fetchWithTimeout(new Request(req.url, { cache: 'no-store' }), 3500)
        .then((networkRes) => {
          if (networkRes && networkRes.ok) {
            const copy = networkRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(url.pathname, copy));
          }
          return networkRes;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  // 2. HTML / CSS / JS: Network-First (cache: 'no-cache') để luôn nhận bản cập nhật mới khi có mạng,
  // tự động dùng bản cache ngay lập tức khi mất mạng hoặc mạng treo quá 3.5 giây.
  event.respondWith(
    fetchWithTimeout(new Request(req.url, { cache: 'no-cache' }), 3500)
      .then((networkRes) => {
        if (networkRes && networkRes.status === 200 && networkRes.type === 'basic') {
          const copy = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return networkRes;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
          return new Response('Offline', { status: 503, statusText: 'Offline' });
        })
      )
  );
});
