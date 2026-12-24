/* App shell cache only. API calls, config.json and anything cross-origin always go to the network. A new build is a new VERSION: it installs behind the open page and takes over. */
const VERSION = "a2ece1beaf";
const SHELL = ["./","./index.html","./cashtracker.html","./kpi.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./favicon-32.png","./apple-touch-icon.png","./logo-mark-120.png","./logo-mark-160.png","./logo-mark-192.png","./logo-mark-240.png","./logo-mark-288.png","./logo-mark-40.png","./logo-mark-80.png","./logo-mark-96.png","./main-6jhy0twc.js","./main-yj5efj1v.css","./cashtracker-1k3a98wj.js","./kpi-50exenn8.js"];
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
    // the app's own pages come from this version's cache, so they open at once and always with the scripts that belong to them
    const page = rel === "./" ? "./index.html" : rel.endsWith(".html") && SHELL.includes(rel) ? rel : null;
    e.respondWith(page
      ? caches.open(CACHE).then((c) => c.match(page)).then((hit) => hit || fetch(req))
      : fetch(req).catch(() => caches.match("./index.html")));
    return;
  }
  if (SHELL.includes(rel)) e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
});
