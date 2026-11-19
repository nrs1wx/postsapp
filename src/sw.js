import {
  precacheAndRoute,
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  matchPrecache,
} from "workbox-precaching";
import { registerRoute, NavigationRoute, setCatchHandler } from "workbox-routing";
import { NetworkFirst, NetworkOnly, CacheFirst } from "workbox-strategies";
import { ExpirationPlugin } from "workbox-expiration";
import { CacheableResponsePlugin } from "workbox-cacheable-response";

const CACHE_VERSION = "v1";
const API_CACHE = `posts-api-${CACHE_VERSION}`;
const STATIC_CACHE = `static-assets-${CACHE_VERSION}`;
const CURRENT_CACHES = [API_CACHE, STATIC_CACHE];
const MANAGED_PREFIXES = ["posts-api-", "static-assets-"];
const API_ORIGIN = "https://jsonplaceholder.typicode.com";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.add("/logo.svg"))
      .catch(() => undefined)
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                MANAGED_PREFIXES.some((prefix) => name.startsWith(prefix)) &&
                !CURRENT_CACHES.includes(name)
            )
            .map((name) => caches.delete(name))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST, { cleanUrls: false });

registerRoute(
  ({ url }) =>
    url.hostname.endsWith("googleapis.com") ||
    url.hostname.endsWith("firebaseapp.com") ||
    url.hostname.endsWith("firebaseio.com") ||
    url.hostname.endsWith("google.com") ||
    url.hostname.endsWith("gstatic.com") ||
    url.pathname.startsWith("/__/"),
  new NetworkOnly()
);

registerRoute(({ url }) => url.pathname === "/ping.txt", new NetworkOnly());

const markCachedResponse = {
  cachedResponseWillBeUsed: async ({ cachedResponse }) => {
    if (!cachedResponse) {
      return cachedResponse;
    }
    const headers = new Headers(cachedResponse.headers);
    headers.set("x-sw-cache", "hit");
    return new Response(await cachedResponse.blob(), {
      status: cachedResponse.status,
      statusText: cachedResponse.statusText,
      headers,
    });
  },
};

registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    url.origin === API_ORIGIN &&
    url.pathname.startsWith("/posts"),
  new NetworkFirst({
    cacheName: API_CACHE,
    networkTimeoutSeconds: 5,
    matchOptions: { ignoreVary: true },
    plugins: [
      new CacheableResponsePlugin({ statuses: [200] }),
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 7 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
      markCachedResponse,
    ],
  })
);

registerRoute(
  ({ request, url }) =>
    request.method === "GET" &&
    url.origin === self.location.origin &&
    (request.destination === "image" ||
      request.destination === "font" ||
      url.pathname === "/logo.svg"),
  new CacheFirst({
    cacheName: STATIC_CACHE,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 60,
        maxAgeSeconds: 30 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  })
);

registerRoute(
  new NavigationRoute(createHandlerBoundToURL("/index.html"), {
    denylist: [/^\/__\//, /\/[^/?]+\.[^/]+$/],
  })
);

setCatchHandler(async ({ request }) => {
  if (request.destination === "document") {
    const offlinePage = await matchPrecache("/offline.html");
    if (offlinePage) {
      return offlinePage;
    }
  }
  return Response.error();
});
