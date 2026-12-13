// Network first, so a new version shows at the next visit; the saved copy serves when there is no network.
// GitHub Pages lets browsers keep each file ten minutes on its own, which can mix two versions of the app: every file
// is checked with the server ("no-cache"), and saved under its address without the version added when publishing.
const PREFIX = "notedrift-", CACHE = PREFIX + "2";   // the cache storage is shared by the whole github.io origin
const FILES = ["./", "style.css", "app.js", "notes.js", "i18n.js", "manifest.webmanifest", "fonts/clefs.woff2",
  "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png"];
addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => skipWaiting())));
addEventListener("activate", e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)))).then(() => clients.claim())));
addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(registration.scope)) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request.url.split("?")[0], copy))); }
    return r;
  }).catch(async () => await caches.open(CACHE).then(c => c.match(e.request.url.split("?")[0])) || Response.error()));
});
