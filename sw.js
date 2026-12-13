const C = 'trad-v1', L = 'https://cdnjs.cloudflare.com/ajax/libs/';
const SHELL = ['./', L+'leaflet/1.9.4/leaflet.min.css', L+'leaflet/1.9.4/leaflet.min.js', L+'proj4js/2.11.0/proj4.js', L+'jszip/3.10.1/jszip.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => e.waitUntil(clients.claim()));
// Visa sparad kopia direkt och uppdatera den när det finns nät
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request);
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { net.catch(() => {}); return hit; }
    return net;
  }));
});
