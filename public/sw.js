const CACHE_NAME = 'journey-data-shell-v3'
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
  '/story-assets/balanced_median.png',
  '/story-assets/castle.png',
  '/story-assets/clouds.png',
  '/story-assets/king.png',
  '/story-assets/king2.0.png',
  '/story-assets/king_sword.png',
  '/story-assets/kinght.png',
  '/story-assets/merchant_a.png',
  '/story-assets/merchant_b.png',
  '/story-assets/repeating_mode.png',
  '/story-assets/ring.png',
  '/story-assets/team_a.png',
  '/story-assets/team_b.png',
  '/story-assets/wise_mean.png',
  '/story-assets/wizard.png'
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((cacheName) => cacheName !== CACHE_NAME)
          .map((cacheName) => caches.delete(cacheName))
      )
    ).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event

  if (request.method !== 'GET') {
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('/index.html')))
    )
    return
  }

  const url = new URL(request.url)

  if (url.origin === self.location.origin) {
    const isHashedAsset = url.pathname.startsWith('/assets/')

    if (isHashedAsset) {
      event.respondWith(
        caches.match(request).then((cached) => {
          if (cached) {
            return cached
          }

          return fetch(request).then((response) => {
            if (!response || response.status !== 200 || response.type === 'opaque') {
              return response
            }

            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
            return response
          })
        })
      )
      return
    }

    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) {
          return cached
        }

        return fetch(request).then((response) => {
          if (!response || response.status !== 200 || response.type === 'opaque') {
            return response
          }

          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
          return response
        })
      })
    )
  }
})
