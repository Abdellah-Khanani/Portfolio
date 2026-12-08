/* Marechiaro Social: opens even with a weak signal. Network first, the last copy when offline. */
const CACHE = "mc-social-v12";
const SHELL = ["./", "./solo.js?v=7", "./solo.css?v=2", "../admin/panel.css?v=3", "../admin/social.css?v=8", "../admin/app.js?v=32", "../admin/social.js?v=14", "./icon-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
 const r = e.request;
 if (r.method !== "GET" || !r.url.startsWith("http")) return;
 e.respondWith(fetch(r).then(res => {
  if (res.ok && (new URL(r.url).origin === location.origin || /fonts\.(googleapis|gstatic)|unpkg\.com/.test(r.url))) { const c = res.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
  return res;
 }).catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("./") : Response.error()))));
});
