// Lets the app open without a connection. It always asks the network first, so a
// new version shows up on the next load with no version number to bump.
const CACHE = "wardrobe-matcher";

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll([
    "./", "manifest.webmanifest", "css/base.css", "css/screens.css", "assets/hanken-grotesk.woff2", "assets/icon.svg",
    "js/app.js", "js/ai.js", "js/backup.js", "js/garments.js", "js/item-form.js", "js/photos.js", "js/store.js", "js/ui.js",
    "js/data/catalog.js", "js/data/sample.js", "js/data/shopping.js",
    "js/engine/score.js", "js/engine/shop.js", "js/engine/suggest.js",
    "js/views/build.js", "js/views/closet.js", "js/views/saved.js", "js/views/setup.js", "js/views/shop.js", "js/views/today.js"
  ].map((path) => new Request(path, { cache: "reload" })))));
});
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request.url, { cache: "no-cache" });
      if (response.ok) event.waitUntil(cache.put(request, response.clone()));
      return response;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: true }) || (request.mode === "navigate" && await cache.match("./"));
      if (saved) return saved;
      throw error;
    }
  })());
});
