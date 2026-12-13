// Network first, so a new version shows at the next visit; the saved copy serves when there is no network.
const PREFIX = "notedrift-", CACHE = PREFIX + "1";   // the cache storage is shared by the whole github.io origin
const FILES = ["./", "style.css", "app.js", "notes.js", "i18n.js", "manifest.webmanifest", "fonts/clefs.woff2",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => await caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })) || Response.error()));
});
