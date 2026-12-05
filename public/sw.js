const VERSION = "v2";
const SHELL_CACHE = `zrinka-shell-${VERSION}`;
const PAGES_CACHE = `zrinka-pages-${VERSION}`;
const STATIC_CACHE = `zrinka-static-${VERSION}`;
const MEDIA_CACHE = `zrinka-media-${VERSION}`;

const ACTIVE_CACHES = new Set([SHELL_CACHE, PAGES_CACHE, STATIC_CACHE, MEDIA_CACHE]);

const PRECACHE_URLS = [
  "/offline",
  "/manifest.webmanifest",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/images/red-hat-silhouette.png",
  "/images/portrait.jpg",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then(async (cache) => {
      await Promise.all(
        PRECACHE_URLS.map(async (url) => {
          try {
            const response = await fetch(url, { cache: "reload" });
            if (response.ok) {
              await cache.put(url, response);
            }
          } catch {
            // Skip unavailable assets during offline/dev install
          }
        })
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => !ACTIVE_CACHES.has(k)).map((k) => caches.delete(k)));
      if (self.registration.navigationPreload) {
        try {
          await self.registration.navigationPreload.enable();
        } catch {
          // Ignore browsers without navigation preload support
        }
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function isCacheableStatic(pathname) {
  return pathname.startsWith("/_next/static/") || pathname.startsWith("/icons/");
}

function isCacheableMedia(pathname) {
  return (
    pathname.startsWith("/images/") ||
    pathname.startsWith("/_next/image") ||
    /\.(?:png|jpg|jpeg|webp|svg|ico|woff2?)$/i.test(pathname)
  );
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  const networkPromise = fetch(request)
    .then((response) => {
      if (response && response.ok) {
        cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    })
    .catch(() => null);

  return cached || (await networkPromise) || Response.error();
}

async function networkFirstNavigation(event) {
  const request = event.request;
  const cache = await caches.open(PAGES_CACHE);

  try {
    const preload = event.preloadResponse ? await event.preloadResponse : null;
    const response = preload || (await fetch(request));
    if (response && response.ok && response.type === "basic") {
      cache.put(request, response.clone()).catch(() => {});
    }
    return response;
  } catch {
    const cachedPage = await cache.match(request);
    if (cachedPage) return cachedPage;

    const url = new URL(request.url);
    const offlineFallback =
      (await caches.match("/offline")) ||
      (await cache.match("/")) ||
      new Response(
        "<!doctype html><meta charset='utf-8'><title>Offline</title><body style='font-family:Georgia,serif;background:#f8f6f3;color:#161312;padding:48px;text-align:center'><h1>Offline</h1><p>Please check your connection and reload.</p></body>",
        { headers: { "Content-Type": "text/html; charset=utf-8" } }
      );
    if (url.pathname === "/offline") return offlineFallback;
    return offlineFallback;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept API calls, Admin Console routes, or Next.js HMR dev sockets
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/admin") ||
    url.pathname.startsWith("/_next/webpack-hmr") ||
    url.pathname === "/sw.js"
  ) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(event));
    return;
  }

  if (isCacheableStatic(url.pathname)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (isCacheableMedia(url.pathname)) {
    event.respondWith(staleWhileRevalidate(request, MEDIA_CACHE));
  }
});
