/* App shell cache only. API calls, config.json and anything cross-origin always go to the network. */
const VERSION = "8457160225";
const SHELL = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./main-fyn9m4v9.js","./main-66wv7maq.css"];
const CACHE = "dex5-shell-" + VERSION;

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("dex5-shell-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.endsWith("/config.json")) return;
  const rel = "./" + url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("./index.html")));
    return;
  }
  if (SHELL.includes(rel)) e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
