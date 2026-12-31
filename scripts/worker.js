// The packaging script adds the content version and exact public file list.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(paths.map(path => new Request(path, { cache: 'reload' })));
  })());
});

// Leave an older release active until its open windows have closed.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith('leos-web-') && key !== version);
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!paths.includes(path)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    const cached = await cache.match(path);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok && response.status === 200) await cache.put(path, response.clone());
    return response;
  })());
});
