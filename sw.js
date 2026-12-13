const CACHE_NAME = "zulfikar-media-v23";
const APP_SHELL = [
  "./",
  "./index.html",\n  "./ar/",\n  "./ar/index.html",
  "./teachers.html",
  "./help.html",
  "./tasbih.html",
  "./ibadah.html",
  "./knowledge.html",
  "./library.html",
  "./reader.html",
  "./hadith.html",
  "./privacy.html",
  "./terms.html",
  "./site.css",
  "./app-enhancements.css",
  "./app-enhancements.js",
  "./manifest.webmanifest",
  "./zulfikar-logo-128.jpg",
  "./islamic-architecture.svg"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(request)
      .then(response => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then(cached => cached || caches.match("./")))
  );
});
