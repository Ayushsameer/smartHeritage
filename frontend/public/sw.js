// public/sw.js
// HeritageSmart Offline Service Worker (PWA)
// Enables zero-network operation for remote monuments (Ajanta, Hampi, Konark)
// Provides offline shell caching, tourist pass offline viewing, and background sync hooks.

const CACHE_NAME = "heritage-smart-v1";

const PRECACHE_ASSETS = [
  "/",
  "/offline",
  "/manifest.json",
  "/my-bookings",
  "/staff/scan",
  "/icons/icon-192.png",
  "/icons/icon-512.svg",
];

// 1. Install Event: Cache Core App Shell
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
      .catch((err) => console.warn("[ServiceWorker] Pre-cache warning:", err))
  );
});

// 2. Activate Event: Clean Stale Caches & Claim Clients
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

// 3. Fetch Event: Network-First for Navigation with Offline Fallback, Cache-First for Assets
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests, browser extensions, and Next.js internal dev bundles
  if (
    request.method !== "GET" ||
    !url.protocol.startsWith("http") ||
    url.pathname.startsWith("/_next/")
  ) {
    return;
  }

  // A. Navigation (HTML Pages)
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // If valid, cache a copy for offline access
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          // Device is offline: Try matching cached page first
          const cachedResponse = await caches.match(request);
          if (cachedResponse) return cachedResponse;

          // If specific route isn't cached, return dedicated offline experience
          const offlinePage = await caches.match("/offline");
          if (offlinePage) return offlinePage;

          // Ultimate fallback
          return new Response(
            "<html><body style='font-family:sans-serif;padding:2rem;text-align:center;'><h2>HeritageSmart · Offline Mode</h2><p>You are disconnected from the network. Please reconnect or open your cached offline tickets.</p><a href='/my-bookings'>View My Passes</a></body></html>",
            { headers: { "Content-Type": "text/html" } }
          );
        })
    );
    return;
  }

  // B. Static Assets (Scripts, Styles, Images, Fonts, Icons)
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.startsWith("/images/") ||
    url.pathname.endsWith(".js") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png")
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
    return;
  }

  // C. API requests: Try Network first; on failure, check if cached
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request))
    );
    return;
  }

  // Default: Network with Cache fallback
  event.respondWith(
    fetch(request).catch(() => caches.match(request))
  );
});

// 4. Background Sync Event (Triggered when network is restored)
self.addEventListener("sync", (event) => {
  if (event.tag === "sync-offline-scans") {
    event.waitUntil(
      self.clients.matchAll().then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: "SYNC_OFFLINE_SCANS_TRIGGER" });
        });
      })
    );
  }
});
