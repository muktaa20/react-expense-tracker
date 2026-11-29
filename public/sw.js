// Service worker: saves the app's files so it opens even with no internet.
// Change the version number to force everyone to get fresh files.
// Paths start with "./" so they work in any folder (e.g. GitHub Pages)
const CACHE = "expense-tracker-v2";

// Files to save right away (the build's JS/CSS files are saved the first time they load)
const CORE_FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./favicon.svg",
  "./icon-192.png",
  "./icon-512.png",
];

// 1. Install: save the core files
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE_FILES)));
  self.skipWaiting(); // start using the new version immediately
});

// 2. Activate: delete caches from older versions
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

// 3. Fetch: decide where each request is answered from
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Only handle our own GET requests
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Pages: try the internet first (fresh), fall back to the saved copy when offline
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Everything else (JS, CSS, icons): use the saved copy instantly,
  // and update it in the background for next time
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
