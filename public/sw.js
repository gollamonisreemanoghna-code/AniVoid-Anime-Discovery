const CACHE_NAME = 'anivoid-offline-v1';
const DYNAMIC_CACHE = 'anivoid-dynamic-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install Event - Pre-cache essential static shell assets
self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[AniVoid ServiceWorker] Pre-caching static assets');
      return cache.addAll(STATIC_ASSETS);
    })
  );
});

// Activate Event - Clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME && name !== DYNAMIC_CACHE) {
            console.log('[AniVoid ServiceWorker] Removing old cache:', name);
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event - Stale-while-revalidate for API & network-first for navigation
self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Handle GET requests only
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Network First, fallback to cache for API or external images
  if (url.hostname.includes('jikan.moe') || url.hostname.includes('unsplash') || url.hostname.includes('myanimelist')) {
    event.respondWith(
      fetch(req)
        .then((networkRes) => {
          if (networkRes && networkRes.status === 200) {
            const resClone = networkRes.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => {
              cache.put(req, resClone);
            });
          }
          return networkRes;
        })
        .catch(async () => {
          console.log('[AniVoid SW] Network failed, serving cached resource:', req.url);
          const cached = await caches.match(req);
          if (cached) return cached;
          
          // Return generic JSON fallback if API call failed
          if (url.hostname.includes('jikan.moe')) {
            return new Response(JSON.stringify({ data: [], error: 'Offline mode active' }), {
              headers: { 'Content-Type': 'application/json' }
            });
          }
        })
    );
    return;
  }

  // Cache First with Network Fallback for local static assets
  event.respondWith(
    caches.match(req).then((cachedRes) => {
      if (cachedRes) return cachedRes;

      return fetch(req).then((networkRes) => {
        if (!networkRes || networkRes.status !== 200 || networkRes.type !== 'basic') {
          return networkRes;
        }
        const resClone = networkRes.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(req, resClone));
        return networkRes;
      }).catch(() => {
        if (req.headers.get('accept')?.includes('text/html')) {
          return caches.match('/index.html');
        }
      });
    })
  );
});
