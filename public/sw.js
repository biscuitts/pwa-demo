const STATIC_CACHE = 'pwa-demo-static-v2';
const DATA_CACHE = 'pwa-demo-data-v1';
const SYNC_TAG = 'demo-background-sync';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/data/example.json'
];
const BUILD_MANIFEST_CANDIDATES = ['/asset-manifest.json', '/.vite/manifest.json'];
let queuedTasks = [];

self.addEventListener('install', (event) => {
  console.log('[SW] Install event');
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      try {
        await cache.addAll(APP_SHELL);
      } catch (error) {
        console.warn('[SW] Precache shell failed; will retry later', error);
      }
      await precacheBuildAssets(cache);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Activate event');
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (![STATIC_CACHE, DATA_CACHE].includes(key)) {
              console.log('[SW] Removing old cache', key);
              return caches.delete(key);
            }
            return undefined;
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return;
  }

  event.respondWith(handleFetch(event.request));
});

self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_TAG) {
    console.log('[SW] Background sync event fired');
    event.waitUntil(processQueuedTasks('sync-event'));
  }
});

self.addEventListener('message', (event) => {
  const { data } = event;
  if (!data) return;
  if (data.type === 'queue-sync') {
    queuedTasks = data.payload || [];
    console.log('[SW] Tasks queued for background sync', queuedTasks);
    return;
  }
  if (data.type === 'trigger-sync') {
    event.waitUntil(processQueuedTasks('manual-trigger'));
  }
});

async function handleFetch(request) {
  const url = new URL(request.url);

  if (request.mode === 'navigate') {
    return networkFirst(request);
  }

  if (url.origin === self.location.origin && url.pathname.startsWith('/data/')) {
    return staleWhileRevalidate(request);
  }

  if (url.origin === self.location.origin) {
    return cacheFirst(request);
  }

  console.log('[SW] Passing through request to network', url.href);
  return fetch(request);
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) {
    console.log('[SW] Serving from cache', request.url);
    return cached;
  }
  try {
    const response = await fetch(request);
    console.log('[SW] Network fetch and cache', request.url);
    cache.put(request, response.clone());
    return response;
  } catch (error) {
    console.warn('[SW] Network failed and no cache for', request.url, error);
    return new Response('<h1>Offline</h1><p>The requested asset is not cached yet.</p>', {
      headers: { 'Content-Type': 'text/html' },
      status: 503
    });
  }
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(DATA_CACHE);
  const cached = await cache.match(request);
  const networkFetch = fetch(request)
    .then((response) => {
      cache.put(request, response.clone());
      console.log('[SW] Updated cache from network', request.url);
      return response;
    })
    .catch((error) => {
      console.warn('[SW] Network failed for data request', request.url, error);
      return undefined;
    });

  if (cached) {
    console.log('[SW] Serving cached data', request.url);
    networkFetch.catch(() => undefined);
    return cached;
  }

  const fresh = await networkFetch;
  if (fresh) {
    return fresh;
  }
  return new Response(JSON.stringify({ error: 'offline' }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200
  });
}

async function networkFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  try {
    const response = await fetch(request);
    cache.put(request, response.clone());
    console.log('[SW] Updated navigation cache', request.url);
    return response;
  } catch (error) {
    console.warn('[SW] Network failed for navigation request', request.url, error);
    const cached = await cache.match(request);
    if (cached) {
      return cached;
    }
    return new Response('<h1>Offline</h1><p>No cached version available yet.</p>', {
      headers: { 'Content-Type': 'text/html' },
      status: 503
    });
  }
}

async function processQueuedTasks(source) {
  if (!queuedTasks.length) {
    console.log('[SW] Background sync executed with empty queue');
    return;
  }

  console.log('[SW] Background sync executed', { source, queuedTasks });
  queuedTasks = [];
  const clients = await self.clients.matchAll({ includeUncontrolled: true });
  for (const client of clients) {
    client.postMessage({ type: 'sync-complete', source });
  }
}

async function precacheBuildAssets(cache) {
  for (const manifestPath of BUILD_MANIFEST_CANDIDATES) {
    try {
      const response = await fetch(manifestPath, { cache: 'no-store' });
      if (!response.ok) {
        continue;
      }
      const manifest = await response.json();
      const assetSet = new Set();
      Object.values(manifest).forEach((entry) => {
        if (entry?.file) {
          assetSet.add(entry.file.startsWith('/') ? entry.file : `/${entry.file}`);
        }
        if (Array.isArray(entry?.css)) {
          entry.css.forEach((cssPath) => {
            assetSet.add(cssPath.startsWith('/') ? cssPath : `/${cssPath}`);
          });
        }
      });
      await Promise.all(
        Array.from(assetSet).map(async (asset) => {
          try {
            await cache.add(asset);
          } catch (error) {
            console.warn('[SW] Failed to precache asset', asset, error);
          }
        })
      );
      console.log('[SW] Precached build assets from manifest');
      return;
    } catch (error) {
      console.warn('[SW] Unable to read build manifest', manifestPath, error);
    }
  }
  console.warn('[SW] No build manifest found; runtime caching will handle assets');
}
