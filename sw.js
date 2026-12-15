// Service Worker: Die Startseite wird immer frisch vom Server geholt (sonst bliebe nach einem
// Update die alte Version hängen). Die übrigen Dateien haben eindeutige Namen je Version und
// dürfen aus dem Speicher kommen. Anfragen an Deezer und MusicBrainz werden nicht angefasst.
const CACHE = 'discofieber-v2'

self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
)

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return
  const fresh = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')
  e.respondWith(
    fetch(e.request, fresh ? { cache: 'no-store' } : undefined)
      .then((res) => {
        const copy = res.clone()
        caches.open(CACHE).then((c) => c.put(e.request, copy))
        return res
      })
      .catch(() => caches.match(e.request)),
  )
})
