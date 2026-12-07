/* Service worker : appli disponible hors ligne, données toujours fraîches */
const VERSION = "v78";
const SHELL = `shell-${VERSION}`;
const MEDIA = `media-${VERSION}`;
const ASSETS = ["./", "index.html", "config.js", "catalog.js", "tabs.js", "genres.js", "logo.png", "logo-white.png", "logo-mark.png", "manifest.webmanifest",
  "favicon.ico", "icons/favicon-16.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "icons/apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => ![SHELL, MEDIA].includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Données Google / Wikipédia : toujours le réseau (l’appli garde son propre cache)
  if (/googleapis\.com$|docs\.google\.com$|wikipedia\.org$|googleusercontent\.com$/.test(url.hostname) && !url.hostname.startsWith("fonts.")) return;

  // Fichiers de l’appli : réseau d’abord, cache en secours (mises à jour immédiates)
  if (url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(SHELL).then(c => c.put(req, copy)); return res;
    }).catch(() => caches.match(req).then(r => r || caches.match("index.html"))));
    return;
  }

  // Affiches, polices, bibliothèques : cache d’abord, mise à jour en arrière-plan
  if (req.destination === "image" || req.destination === "font" || req.destination === "style" || req.destination === "script") {
    e.respondWith(caches.open(MEDIA).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
