const cacheName = 'japan-life-v5'
const home = self.registration.scope
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'])
  ))
})
self.addEventListener("activate", event => event.waitUntil(Promise.all([caches.delete("japan-life-v1"),caches.delete("japan-life-v2"),caches.delete("japan-life-v3"),caches.delete("japan-life-v4"),self.clients.claim()])))
self.addEventListener('fetch', event => {
  const req = event.request
  if (req.method !== 'GET' || !req.url.startsWith(home)) return
  const path = req.url.slice(home.length).split('?')[0]
  if (!['', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].includes(path)) return
  const key = path === 'index.html' ? home : home + path
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(req)
      if (response.ok) await cache.put(key, response.clone()).catch(() => {})
      return response
    } catch {
      return await cache.match(key) || Response.error()
    }
  })())
})
